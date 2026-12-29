import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiHandlers, apiGet, apiPost, apiError } from "@/lib/api-route";
import { PostSchema } from "@/lib/api-schemas/social";
import { blockedUserIds, profileMapFor, signedMediaUrl, toProfile } from "@/lib/social.server";

const FeedInput = z.object({ category: z.string().optional(), limit: z.number().int().min(1).max(50).optional() });
const CreatePostInput = z.object({
  content: z.string().trim().min(1).max(280),
  category: z.string().trim().min(1).max(40),
  mediaPath: z.string().max(512).optional(),
});

export const Route = createFileRoute("/api/public/feed")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listFeed",
        public: true,
        input: FeedInput,
        output: z.object({ posts: z.array(PostSchema) }),
        handler: async ({ input, userId, supabase }) => {
          const blocked = await blockedUserIds(supabase, userId);
          let query = supabase.from("posts").select("*").order("created_at", { ascending: false }).limit(input.limit ?? 30);
          if (input.category && input.category !== "for-you" && input.category !== "following") {
            query = query.eq("category_tag", input.category);
          }
          if (input.category === "following") {
            if (!userId) return { posts: [] };
            const { data: follows, error: followError } = await supabase.from("follows").select("following_id").eq("follower_id", userId);
            if (followError) throw followError;
            const ids = (follows ?? []).map((row) => row.following_id);
            if (!ids.length) return { posts: [] };
            query = query.in("author_id", ids);
          }
          const { data: rows, error } = await query;
          if (error) throw error;
          const visible = (rows ?? []).filter((row) => !blocked.includes(row.author_id));
          const profiles = await profileMapFor(supabase, visible.map((row) => row.author_id));
          const postIds = visible.map((row) => row.id);
          const [likesResult, commentsResult] = postIds.length
            ? await Promise.all([
                supabase.from("post_likes").select("post_id,user_id").in("post_id", postIds),
                supabase.from("post_comments").select("post_id").in("post_id", postIds),
              ])
            : [{ data: [], error: null }, { data: [], error: null }];
          if (likesResult.error) throw likesResult.error;
          if (commentsResult.error) throw commentsResult.error;
          const likes = likesResult.data ?? [];
          const comments = commentsResult.data ?? [];
          const posts = await Promise.all(visible.map(async (row) => {
            const author = profiles.get(row.author_id);
            if (!author) return null;
            return {
              id: row.id,
              authorId: row.author_id,
              author: await toProfile(supabase, author, userId),
              content: row.content,
              category: row.category_tag,
              mediaUrl: await signedMediaUrl(supabase, row.media_url, userId !== null),
              createdAt: row.created_at,
              likeCount: likes.filter((like) => like.post_id === row.id).length,
              commentCount: comments.filter((comment) => comment.post_id === row.id).length,
              isLiked: Boolean(userId && likes.some((like) => like.post_id === row.id && like.user_id === userId)),
            };
          }));
          return { posts: posts.filter((post) => post !== null) };
        },
      }),
      apiPost({
        name: "createPost",
        input: CreatePostInput,
        output: PostSchema,
        handler: async ({ input, userId, supabase }) => {
          if (input.mediaPath && !input.mediaPath.startsWith(`${userId}/`)) throw apiError(403, "Not allowed");
          const { data: row, error } = await supabase
            .from("posts")
            .insert({ author_id: userId, content: input.content, category_tag: input.category, media_url: input.mediaPath ?? null })
            .select("*")
            .single();
          if (error) throw error;
          const author = await profileMapFor(supabase, [userId]);
          const profile = author.get(userId);
          if (!profile) throw apiError(404, "Profile not found");
          return {
            id: row.id,
            authorId: userId,
            author: await toProfile(supabase, profile, userId),
            content: row.content,
            category: row.category_tag,
            mediaUrl: await signedMediaUrl(supabase, row.media_url, true),
            createdAt: row.created_at,
            likeCount: 0,
            commentCount: 0,
            isLiked: false,
          };
        },
      }),
    ),
  },
});
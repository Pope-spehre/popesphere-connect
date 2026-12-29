import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiDelete, apiHandlers, apiGet, apiPost } from "@/lib/api-route";
import { PostSchema } from "@/lib/api-schemas/social";
import { blockedUserIds, profileMapFor, signedMediaUrl, toProfile } from "@/lib/social.server";

const SaveInput = z.object({ postId: z.uuid() });

export const Route = createFileRoute("/api/public/saves")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listSavedPosts",
        output: z.object({ posts: z.array(PostSchema) }),
        handler: async ({ userId, supabase }) => {
          const blocked = await blockedUserIds(supabase, userId);
          const { data: saves, error: savesError } = await supabase.from("post_saves").select("post_id,created_at").eq("user_id", userId).order("created_at", { ascending: false }).limit(100);
          if (savesError) throw savesError;
          const ids = (saves ?? []).map((row) => row.post_id);
          if (!ids.length) return { posts: [] };
          const { data: rows, error } = await supabase.from("posts").select("*").in("id", ids).order("created_at", { ascending: false });
          if (error) throw error;
          const visible = (rows ?? []).filter((row) => !blocked.includes(row.author_id));
          const profiles = await profileMapFor(supabase, visible.map((row) => row.author_id));
          const postIds = visible.map((row) => row.id);
          const [likesResult, commentsResult] = postIds.length ? await Promise.all([
            supabase.from("post_likes").select("post_id,user_id").in("post_id", postIds),
            supabase.from("post_comments").select("post_id").in("post_id", postIds),
          ]) : [{ data: [], error: null }, { data: [], error: null }];
          if (likesResult.error) throw likesResult.error;
          if (commentsResult.error) throw commentsResult.error;
          const posts = await Promise.all(visible.map(async (row) => {
            const author = profiles.get(row.author_id);
            if (!author) return null;
            return {
              id: row.id,
              authorId: row.author_id,
              author: await toProfile(supabase, author, userId),
              content: row.content,
              category: row.category_tag,
              mediaUrl: await signedMediaUrl(supabase, row.media_url, true),
              createdAt: row.created_at,
              likeCount: (likesResult.data ?? []).filter((like) => like.post_id === row.id).length,
              commentCount: (commentsResult.data ?? []).filter((comment) => comment.post_id === row.id).length,
              isLiked: (likesResult.data ?? []).some((like) => like.post_id === row.id && like.user_id === userId),
            };
          }));
          return { posts: posts.filter((post) => post !== null) };
        },
      }),
      apiPost({
        name: "savePost",
        input: SaveInput,
        output: z.object({ saved: z.literal(true) }),
        handler: async ({ input, userId, supabase }) => {
          const { error } = await supabase.from("post_saves").upsert({ user_id: userId, post_id: input.postId }, { onConflict: "user_id,post_id", ignoreDuplicates: true });
          if (error) throw error;
          return { saved: true as const };
        },
      }),
      apiDelete({
        name: "unsavePost",
        input: SaveInput,
        output: z.object({ saved: z.literal(false) }),
        handler: async ({ input, userId, supabase }) => {
          const { error } = await supabase.from("post_saves").delete().eq("user_id", userId).eq("post_id", input.postId);
          if (error) throw error;
          return { saved: false as const };
        },
      }),
    ),
  },
});
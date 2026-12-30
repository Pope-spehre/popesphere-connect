import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiDelete, apiError, apiHandlers, apiGet, apiPatch } from "@/lib/api-route";
import { PostSchema } from "@/lib/api-schemas/social";
import { blockedUserIds, profileMapFor, signedMediaUrl, toProfile } from "@/lib/social.server";

const PostId = z.object({ postId: z.uuid() });
const EditInput = PostId.extend({ content: z.string().trim().min(1).max(280), category: z.string().trim().min(1).max(40) });

export const Route = createFileRoute("/api/public/posts/$postId")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getPost",
        public: true,
        input: PostId,
        output: PostSchema,
        handler: async ({ input, userId, supabase }) => {
          const blocked = await blockedUserIds(supabase, userId);
          const { data: row, error } = await supabase.from("posts").select("*").eq("id", input.postId).maybeSingle();
          if (error) throw error;
          if (!row || blocked.includes(row.author_id)) throw apiError(404, "Post not found");
          const profiles = await profileMapFor(supabase, [row.author_id]);
          const author = profiles.get(row.author_id);
          if (!author) throw apiError(404, "Profile not found");
          const [{ count: likeCount, error: likeError }, { count: commentCount, error: commentError }, { data: liked, error: likedError }] = await Promise.all([
            supabase.from("post_likes").select("post_id", { count: "exact", head: true }).eq("post_id", row.id),
            supabase.from("post_comments").select("post_id", { count: "exact", head: true }).eq("post_id", row.id),
            userId ? supabase.from("post_likes").select("post_id").eq("post_id", row.id).eq("user_id", userId).maybeSingle() : Promise.resolve({ data: null, error: null }),
          ]);
          if (likeError) throw likeError;
          if (commentError) throw commentError;
          if (likedError) throw likedError;
          return { id: row.id, authorId: row.author_id, author: await toProfile(supabase, author, userId), content: row.content, category: row.category_tag, mediaUrl: await signedMediaUrl(supabase, row.media_url, userId !== null), createdAt: row.created_at, likeCount: likeCount ?? 0, commentCount: commentCount ?? 0, isLiked: Boolean(liked) };
        },
      }),
      apiPatch({
        name: "editPost",
        input: EditInput,
        output: PostSchema,
        handler: async ({ input, userId, supabase }) => {
          const { data: row, error } = await supabase
            .from("posts")
            .update({ content: input.content, category_tag: input.category })
            .eq("id", input.postId)
            .eq("author_id", userId)
            .select("*")
            .maybeSingle();
          if (error) throw error;
          if (!row) throw apiError(404, "Post not found");
          const profiles = await profileMapFor(supabase, [row.author_id]);
          const author = profiles.get(row.author_id);
          if (!author) throw apiError(404, "Profile not found");
          const [{ count: likeCount, error: likeError }, { count: commentCount, error: commentError }] = await Promise.all([
            supabase.from("post_likes").select("post_id", { count: "exact", head: true }).eq("post_id", row.id),
            supabase.from("post_comments").select("post_id", { count: "exact", head: true }).eq("post_id", row.id),
          ]);
          if (likeError) throw likeError;
          if (commentError) throw commentError;
          const { data: liked, error: likedError } = await supabase.from("post_likes").select("post_id").eq("post_id", row.id).eq("user_id", userId).maybeSingle();
          if (likedError) throw likedError;
          return { id: row.id, authorId: row.author_id, author: await toProfile(supabase, author, userId), content: row.content, category: row.category_tag, mediaUrl: await signedMediaUrl(supabase, row.media_url, true), createdAt: row.created_at, likeCount: likeCount ?? 0, commentCount: commentCount ?? 0, isLiked: Boolean(liked) };
        },
      }),
      apiDelete({
        name: "deletePost",
        input: PostId,
        output: z.object({ deleted: z.literal(true) }),
        handler: async ({ input, userId, supabase }) => {
          const { data: row, error } = await supabase.from("posts").select("media_url").eq("id", input.postId).eq("author_id", userId).maybeSingle();
          if (error) throw error;
          if (!row) throw apiError(404, "Post not found");
          const { error: deleteLikesError } = await supabase.from("post_likes").delete().eq("post_id", input.postId).eq("user_id", userId);
          if (deleteLikesError) throw deleteLikesError;
          const { error: deletePostError } = await supabase.from("posts").delete().eq("id", input.postId).eq("author_id", userId);
          if (deletePostError) throw deletePostError;
          if (row.media_url?.startsWith(`${userId}/`)) await supabase.storage.from("media").remove([row.media_url]);
          return { deleted: true as const };
        },
      }),
    ),
  },
});
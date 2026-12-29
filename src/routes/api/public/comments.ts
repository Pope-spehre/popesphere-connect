import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiHandlers, apiGet, apiPost } from "@/lib/api-route";
import { CommentSchema } from "@/lib/api-schemas/social";
import { blockedUserIds, profileMapFor, toProfile } from "@/lib/social.server";

const ListInput = z.object({ postId: z.uuid() });
const CreateInput = ListInput.extend({ content: z.string().trim().min(1).max(1000) });

export const Route = createFileRoute("/api/public/comments")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listComments",
        public: true,
        input: ListInput,
        output: z.object({ comments: z.array(CommentSchema) }),
        handler: async ({ input, userId, supabase }) => {
          const blocked = await blockedUserIds(supabase, userId);
          const { data, error } = await supabase.from("post_comments").select("*").eq("post_id", input.postId).order("created_at", { ascending: true }).limit(200);
          if (error) throw error;
          const visible = (data ?? []).filter((row) => !blocked.includes(row.author_id));
          const profiles = await profileMapFor(supabase, visible.map((row) => row.author_id));
          const comments = await Promise.all(visible.map(async (row) => {
            const author = profiles.get(row.author_id);
            return author ? { id: row.id, postId: row.post_id, authorId: row.author_id, author: await toProfile(supabase, author, userId), content: row.content, createdAt: row.created_at } : null;
          }));
          return { comments: comments.filter((comment) => comment !== null) };
        },
      }),
      apiPost({
        name: "createComment",
        input: CreateInput,
        output: CommentSchema,
        handler: async ({ input, userId, supabase }) => {
          const { data: row, error } = await supabase.from("post_comments").insert({ post_id: input.postId, author_id: userId, content: input.content }).select("*").single();
          if (error) throw error;
          const profiles = await profileMapFor(supabase, [userId]);
          const author = profiles.get(userId);
          if (!author) throw new Error("Profile unavailable");
          return { id: row.id, postId: row.post_id, authorId: row.author_id, author: await toProfile(supabase, author, userId), content: row.content, createdAt: row.created_at };
        },
      }),
    ),
  },
});
import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiDelete, apiHandlers, apiPut } from "@/lib/api-route";

const LikeInput = z.object({ postId: z.uuid() });

export const Route = createFileRoute("/api/public/likes")({
  server: {
    handlers: apiHandlers(
      apiPut({
        name: "likePost",
        input: LikeInput,
        output: z.object({ liked: z.literal(true) }),
        handler: async ({ input, userId, supabase }) => {
          const { error } = await supabase.from("post_likes").upsert({ post_id: input.postId, user_id: userId }, { onConflict: "post_id,user_id", ignoreDuplicates: true });
          if (error) throw error;
          return { liked: true as const };
        },
      }),
      apiDelete({
        name: "unlikePost",
        input: LikeInput,
        output: z.object({ liked: z.literal(false) }),
        handler: async ({ input, userId, supabase }) => {
          const { error } = await supabase.from("post_likes").delete().eq("post_id", input.postId).eq("user_id", userId);
          if (error) throw error;
          return { liked: false as const };
        },
      }),
    ),
  },
});
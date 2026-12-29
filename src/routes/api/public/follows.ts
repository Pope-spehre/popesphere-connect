import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiDelete, apiHandlers, apiPost } from "@/lib/api-route";

const FollowInput = z.object({ profileId: z.uuid() });

export const Route = createFileRoute("/api/public/follows")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "followProfile",
        input: FollowInput,
        output: z.object({ following: z.literal(true) }),
        handler: async ({ input, userId, supabase }) => {
          const { error } = await supabase.from("follows").upsert({ follower_id: userId, following_id: input.profileId }, { onConflict: "follower_id,following_id", ignoreDuplicates: true });
          if (error) throw error;
          return { following: true as const };
        },
      }),
      apiDelete({
        name: "unfollowProfile",
        input: FollowInput,
        output: z.object({ following: z.literal(false) }),
        handler: async ({ input, userId, supabase }) => {
          const { error } = await supabase.from("follows").delete().eq("follower_id", userId).eq("following_id", input.profileId);
          if (error) throw error;
          return { following: false as const };
        },
      }),
    ),
  },
});
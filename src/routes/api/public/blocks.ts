import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiDelete, apiHandlers, apiPut } from "@/lib/api-route";

const BlockInput = z.object({ profileId: z.uuid() });

export const Route = createFileRoute("/api/public/blocks")({
  server: {
    handlers: apiHandlers(
      apiPut({
        name: "blockProfile",
        input: BlockInput,
        output: z.object({ blocked: z.literal(true) }),
        handler: async ({ input, userId, supabase }) => {
          const { error } = await supabase.from("user_blocks").upsert({ blocker_id: userId, blocked_id: input.profileId }, { onConflict: "blocker_id,blocked_id", ignoreDuplicates: true });
          if (error) throw error;
          return { blocked: true as const };
        },
      }),
      apiDelete({
        name: "unblockProfile",
        input: BlockInput,
        output: z.object({ blocked: z.literal(false) }),
        handler: async ({ input, userId, supabase }) => {
          const { error } = await supabase.from("user_blocks").delete().eq("blocker_id", userId).eq("blocked_id", input.profileId);
          if (error) throw error;
          return { blocked: false as const };
        },
      }),
    ),
  },
});
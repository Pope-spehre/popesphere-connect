import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiDelete, apiHandlers, apiGet, apiPut } from "@/lib/api-route";
import { ProfileSummarySchema } from "@/lib/api-schemas/social";
import { profileMapFor, toProfile } from "@/lib/social.server";

const BlockInput = z.object({ profileId: z.uuid() });

export const Route = createFileRoute("/api/public/blocks")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listBlockedProfiles",
        output: z.object({ profiles: z.array(ProfileSummarySchema) }),
        handler: async ({ userId, supabase }) => {
          const { data: blocks, error } = await supabase.from("user_blocks").select("blocked_id").eq("blocker_id", userId);
          if (error) throw error;
          const profiles = await profileMapFor(supabase, (blocks ?? []).map((row) => row.blocked_id));
          const entries = await Promise.all([...profiles.values()].map((profile) => toProfile(supabase, profile, userId)));
          return { profiles: entries };
        },
      }),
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
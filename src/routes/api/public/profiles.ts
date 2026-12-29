import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiHandlers, apiGet, apiPatch, apiError } from "@/lib/api-route";
import { MemberProfileSchema, ProfileSummarySchema } from "@/lib/api-schemas/social";
import { blockedUserIds, profileMapFor, toProfile } from "@/lib/social.server";

const SearchInput = z.object({ query: z.string().trim().max(64).optional(), profileId: z.uuid().optional() });
const UpdateInput = z.object({
  displayName: z.string().trim().min(1).max(64),
  username: z.string().trim().toLowerCase().regex(/^[a-z0-9_]{3,24}$/),
  bio: z.string().trim().max(240),
  website: z.string().trim().max(200).nullable().optional(),
  avatarPath: z.string().max(512).nullable().optional(),
});

export const Route = createFileRoute("/api/public/profiles")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "searchProfiles",
        public: true,
        input: SearchInput,
        output: z.object({ profiles: z.array(MemberProfileSchema) }),
        handler: async ({ input, userId, supabase }) => {
          const blocked = await blockedUserIds(supabase, userId);
          const safeQuery = input.query?.replace(/[%,_()]/g, "").trim();
          let query = supabase.from("profiles").select("*").order("created_at", { ascending: false }).limit(24);
          if (input.profileId) query = query.eq("id", input.profileId);
          else if (safeQuery) query = query.or(`username.ilike.%${safeQuery}%,display_name.ilike.%${safeQuery}%`);
          const { data: allProfiles, error } = await query;
          if (error) throw error;
          const visible = (allProfiles ?? []).filter((profile) => !blocked.includes(profile.id));
          const ids = visible.map((profile) => profile.id);
          const [followersResult, followingResult, postsResult, ownFollowsResult] = ids.length
            ? await Promise.all([
                supabase.from("follows").select("follower_id,following_id").in("following_id", ids),
                supabase.from("follows").select("follower_id,following_id").in("follower_id", ids),
                supabase.from("posts").select("author_id").in("author_id", ids),
                userId ? supabase.from("follows").select("following_id").eq("follower_id", userId).in("following_id", ids) : Promise.resolve({ data: [], error: null }),
              ])
            : [{ data: [], error: null }, { data: [], error: null }, { data: [], error: null }, { data: [], error: null }];
          for (const result of [followersResult, followingResult, postsResult, ownFollowsResult]) if (result.error) throw result.error;
          const followed = new Set((ownFollowsResult.data ?? []).map((row) => row.following_id));
          const blockedSet = new Set(blocked);
          const profiles = await Promise.all(visible.map(async (profile) => {
            const summary = await toProfile(supabase, profile, userId);
            return {
              ...summary,
              followerCount: (followersResult.data ?? []).filter((row) => row.following_id === profile.id).length,
              followingCount: (followingResult.data ?? []).filter((row) => row.follower_id === profile.id).length,
              postCount: (postsResult.data ?? []).filter((row) => row.author_id === profile.id).length,
              isFollowing: followed.has(profile.id),
              isBlocked: blockedSet.has(profile.id),
            };
          }));
          return { profiles };
        },
      }),
      apiPatch({
        name: "updateMyProfile",
        input: UpdateInput,
        output: ProfileSummarySchema,
        handler: async ({ input, userId, supabase }) => {
          if (input.avatarPath && !input.avatarPath.startsWith(`${userId}/`)) throw apiError(403, "Not allowed");
          const { data: existing, error: existingError } = await supabase.from("profiles").select("id").eq("id", userId).maybeSingle();
          if (existingError) throw existingError;
          const dataResult = existing
            ? await supabase.from("profiles").update({
                display_name: input.displayName,
                username: input.username,
                bio: input.bio,
                ...(input.website !== undefined ? { website: input.website } : {}),
                ...(input.avatarPath !== undefined ? { avatar_url: input.avatarPath } : {}),
              }).eq("id", userId).select("*").single()
            : await supabase.from("profiles").insert({
                id: userId,
                display_name: input.displayName,
                username: input.username,
                bio: input.bio,
                website: input.website ?? null,
                avatar_url: input.avatarPath ?? null,
              }).select("*").single();
          const { data, error } = dataResult;
          if (error) throw error;
          return toProfile(supabase, data, userId);
        },
      }),
    ),
  },
});
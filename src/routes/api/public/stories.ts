import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiHandlers, apiGet, apiPost } from "@/lib/api-route";
import { StorySchema } from "@/lib/api-schemas/social";
import { blockedUserIds, profileMapFor, signedMediaUrl, toProfile } from "@/lib/social.server";

const CreateStoryInput = z.object({ caption: z.string().trim().max(90).optional(), mediaPath: z.string().max(512).optional() }).refine((value) => Boolean(value.caption || value.mediaPath), "Add text or a photo.");

export const Route = createFileRoute("/api/public/stories")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listStories",
        public: true,
        output: z.object({ stories: z.array(StorySchema) }),
        handler: async ({ userId, supabase }) => {
          const blocked = await blockedUserIds(supabase, userId);
          const { data: rows, error } = await supabase.from("stories").select("*").gt("expires_at", new Date().toISOString()).order("created_at", { ascending: false }).limit(80);
          if (error) throw error;
          const visible = (rows ?? []).filter((row) => !blocked.includes(row.author_id));
          const profiles = await profileMapFor(supabase, visible.map((row) => row.author_id));
          const storyIds = visible.map((row) => row.id);
          const viewsResult = userId && storyIds.length
            ? await supabase.from("story_views").select("story_id").eq("viewer_id", userId).in("story_id", storyIds)
            : { data: [], error: null };
          if (viewsResult.error) throw viewsResult.error;
          const seen = new Set((viewsResult.data ?? []).map((row) => row.story_id));
          const stories = await Promise.all(visible.map(async (row) => {
            const author = profiles.get(row.author_id);
            return author ? {
              id: row.id,
              authorId: row.author_id,
              author: await toProfile(supabase, author, userId),
              caption: row.caption,
              mediaUrl: await signedMediaUrl(supabase, row.media_url, userId !== null),
              createdAt: row.created_at,
              expiresAt: row.expires_at,
              viewed: seen.has(row.id),
            } : null;
          }));
          return { stories: stories.filter((story) => story !== null) };
        },
      }),
      apiPost({
        name: "createStory",
        input: CreateStoryInput,
        output: StorySchema,
        handler: async ({ input, userId, supabase }) => {
          if (input.mediaPath && !input.mediaPath.startsWith(`${userId}/`)) throw apiError(403, "Not allowed");
          const { data: row, error } = await supabase.from("stories").insert({ author_id: userId, caption: input.caption ?? "", media_url: input.mediaPath ?? null }).select("*").single();
          if (error) throw error;
          const profiles = await profileMapFor(supabase, [userId]);
          const author = profiles.get(userId);
          if (!author) throw apiError(404, "Profile not found");
          return { id: row.id, authorId: userId, author: await toProfile(supabase, author, userId), caption: row.caption, mediaUrl: await signedMediaUrl(supabase, row.media_url, true), createdAt: row.created_at, expiresAt: row.expires_at, viewed: false };
        },
      }),
    ),
  },
});
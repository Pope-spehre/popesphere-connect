import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiDelete, apiError, apiHandlers, apiPost } from "@/lib/api-route";

const StoryId = z.object({ storyId: z.uuid() });

export const Route = createFileRoute("/api/public/stories/$storyId")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "recordStoryView",
        input: StoryId,
        output: z.object({ viewed: z.literal(true) }),
        handler: async ({ input, userId, supabase }) => {
          const { error } = await supabase.from("story_views").upsert({ story_id: input.storyId, viewer_id: userId }, { onConflict: "story_id,viewer_id", ignoreDuplicates: true });
          if (error) throw error;
          return { viewed: true as const };
        },
      }),
      apiDelete({
        name: "deleteStory",
        input: StoryId,
        output: z.object({ deleted: z.literal(true) }),
        handler: async ({ input, userId, supabase }) => {
          const { data: story, error } = await supabase.from("stories").select("media_url").eq("id", input.storyId).eq("author_id", userId).maybeSingle();
          if (error) throw error;
          if (!story) throw apiError(404, "Story not found");
          const { error: deleteViewsError } = await supabase.from("story_views").delete().eq("story_id", input.storyId).eq("viewer_id", userId);
          if (deleteViewsError) throw deleteViewsError;
          const { error: deleteStoryError } = await supabase.from("stories").delete().eq("id", input.storyId).eq("author_id", userId);
          if (deleteStoryError) throw deleteStoryError;
          if (story.media_url?.startsWith(`${userId}/`)) await supabase.storage.from("media").remove([story.media_url]);
          return { deleted: true as const };
        },
      }),
    ),
  },
});
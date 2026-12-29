import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiHandlers, apiDelete } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/account")({
  server: {
    handlers: apiHandlers(
      apiDelete({
        name: "deleteMyAccount",
        output: z.object({ deleted: z.literal(true) }),
        handler: async ({ userId }) => {
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          const { data: memberships, error: membershipsError } = await supabaseAdmin.from("conversation_members").select("conversation_id").eq("user_id", userId);
          if (membershipsError) throw membershipsError;
          const conversationIds = [...new Set((memberships ?? []).map((row) => row.conversation_id))];
          const operations = [
            supabaseAdmin.from("posts").delete().eq("author_id", userId),
            supabaseAdmin.from("post_comments").delete().eq("author_id", userId),
            supabaseAdmin.from("post_likes").delete().eq("user_id", userId),
            supabaseAdmin.from("stories").delete().eq("author_id", userId),
            supabaseAdmin.from("story_views").delete().eq("viewer_id", userId),
            supabaseAdmin.from("follows").delete().or(`follower_id.eq.${userId},following_id.eq.${userId}`),
            supabaseAdmin.from("user_blocks").delete().or(`blocker_id.eq.${userId},blocked_id.eq.${userId}`),
            supabaseAdmin.from("content_reports").delete().or(`reporter_id.eq.${userId},reported_user_id.eq.${userId}`),
            supabaseAdmin.from("messages").delete().eq("sender_id", userId),
          ];
          for (const result of await Promise.all(operations)) if (result.error) throw result.error;
          const mediaPaths: string[] = [];
          for (const folder of ["posts", "stories", "messages", "avatars"]) {
            const { data: files, error } = await supabaseAdmin.storage.from("media").list(`${userId}/${folder}`, { limit: 1000 });
            if (error) throw error;
            mediaPaths.push(...(files ?? []).filter((file) => file.id !== null).map((file) => `${userId}/${folder}/${file.name}`));
          }
          if (mediaPaths.length) {
            const { error } = await supabaseAdmin.storage.from("media").remove(mediaPaths);
            if (error) throw error;
          }
          if (conversationIds.length) {
            const { error } = await supabaseAdmin.from("conversation_members").delete().eq("user_id", userId);
            if (error) throw error;
          }
          const { error: profileError } = await supabaseAdmin.from("profiles").delete().eq("id", userId);
          if (profileError) throw profileError;
          const { error: authError } = await supabaseAdmin.auth.admin.deleteUser(userId);
          if (authError) throw authError;
          return { deleted: true as const };
        },
      }),
    ),
  },
});
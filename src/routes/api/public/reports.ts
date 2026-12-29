import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiHandlers, apiPost } from "@/lib/api-route";
import { ReportReasonSchema, ReportTargetSchema } from "@/lib/api-schemas/social";

const ReportInput = z.object({
  targetType: ReportTargetSchema,
  targetId: z.uuid(),
  reportedUserId: z.uuid(),
  reason: ReportReasonSchema,
  details: z.string().trim().max(1000).optional(),
});

export const Route = createFileRoute("/api/public/reports")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "reportContent",
        input: ReportInput,
        output: z.object({ submitted: z.literal(true) }),
        handler: async ({ input, userId, supabase }) => {
          let authorId: string | null = null;
          if (input.targetType === "user") {
            const { data } = await supabase.from("profiles").select("id").eq("id", input.targetId).maybeSingle();
            authorId = data?.id ?? null;
          } else if (input.targetType === "post") {
            const { data } = await supabase.from("posts").select("author_id").eq("id", input.targetId).maybeSingle();
            authorId = data?.author_id ?? null;
          } else if (input.targetType === "story") {
            const { data } = await supabase.from("stories").select("author_id").eq("id", input.targetId).maybeSingle();
            authorId = data?.author_id ?? null;
          } else if (input.targetType === "comment") {
            const { data } = await supabase.from("post_comments").select("author_id").eq("id", input.targetId).maybeSingle();
            authorId = data?.author_id ?? null;
          } else {
            const { data } = await supabase.from("messages").select("sender_id").eq("id", input.targetId).maybeSingle();
            authorId = data?.sender_id ?? null;
          }
          if (!authorId || authorId !== input.reportedUserId) throw apiError(404, "Content not found");
          const { error } = await supabase.from("content_reports").insert({
            reporter_id: userId,
            reported_user_id: authorId,
            target_type: input.targetType,
            target_id: input.targetId,
            reason: input.reason,
            details: input.details ?? "",
          });
          if (error) throw error;
          return { submitted: true as const };
        },
      }),
    ),
  },
});
import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiHandlers, apiGet, apiPost } from "@/lib/api-route";
import { MessageSchema } from "@/lib/api-schemas/social";
import { blockedUserIds, signedMediaUrl } from "@/lib/social.server";

const ListInput = z.object({ conversationId: z.uuid() });
const SendInput = ListInput.extend({ content: z.string().trim().max(2000).optional(), mediaPath: z.string().max(512).optional() }).refine((value) => Boolean(value.content || value.mediaPath), "Write a message or attach a photo.");

export const Route = createFileRoute("/api/public/messages")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listMessages",
        input: ListInput,
        output: z.object({ messages: z.array(MessageSchema) }),
        handler: async ({ input, userId, supabase }) => {
          const blocked = await blockedUserIds(supabase, userId);
          const { data: rows, error } = await supabase.from("messages").select("*").eq("conversation_id", input.conversationId).order("created_at", { ascending: true }).limit(200);
          if (error) throw error;
          const visible = (rows ?? []).filter((row) => row.sender_id === userId || !blocked.includes(row.sender_id));
          const messages = await Promise.all(visible.map(async (row) => ({
            id: row.id,
            conversationId: row.conversation_id,
            senderId: row.sender_id,
            content: row.content,
            mediaUrl: await signedMediaUrl(supabase, row.media_url, true),
            createdAt: row.created_at,
          })));
          return { messages };
        },
      }),
      apiPost({
        name: "sendMessage",
        input: SendInput,
        output: MessageSchema,
        handler: async ({ input, userId, supabase }) => {
          if (input.mediaPath && !input.mediaPath.startsWith(`${userId}/`)) throw apiError(403, "Not allowed");
          const { data: row, error } = await supabase.from("messages").insert({
            conversation_id: input.conversationId,
            sender_id: userId,
            content: input.content ?? "",
            media_url: input.mediaPath ?? null,
          }).select("*").single();
          if (error) throw error;
          return { id: row.id, conversationId: row.conversation_id, senderId: row.sender_id, content: row.content, mediaUrl: await signedMediaUrl(supabase, row.media_url, true), createdAt: row.created_at };
        },
      }),
    ),
  },
});
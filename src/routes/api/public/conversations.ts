import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiError, apiHandlers, apiGet, apiPost } from "@/lib/api-route";
import { ConversationSchema } from "@/lib/api-schemas/social";
import { blockedUserIds, profileMapFor, toProfile } from "@/lib/social.server";

const OpenConversationInput = z.object({ profileId: z.uuid() });

export const Route = createFileRoute("/api/public/conversations")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listConversations",
        output: z.object({ conversations: z.array(ConversationSchema) }),
        handler: async ({ userId, supabase }) => {
          const blocked = await blockedUserIds(supabase, userId);
          const { data: ownMemberships, error: ownError } = await supabase.from("conversation_members").select("conversation_id").eq("user_id", userId);
          if (ownError) throw ownError;
          const ids = [...new Set((ownMemberships ?? []).map((row) => row.conversation_id))];
          if (!ids.length) return { conversations: [] };
          const { data: memberships, error: membersError } = await supabase.from("conversation_members").select("conversation_id,user_id").in("conversation_id", ids).neq("user_id", userId);
          if (membersError) throw membersError;
          const peers = (memberships ?? []).filter((row) => !blocked.includes(row.user_id));
          const profiles = await profileMapFor(supabase, peers.map((row) => row.user_id));
          const conversations = await Promise.all(peers.map(async (membership) => {
            const profile = profiles.get(membership.user_id);
            if (!profile) return null;
            const { data: latest, error } = await supabase.from("messages").select("content,created_at").eq("conversation_id", membership.conversation_id).order("created_at", { ascending: false }).limit(1).maybeSingle();
            if (error) throw error;
            return {
              id: membership.conversation_id,
              peer: await toProfile(supabase, profile, userId),
              lastMessage: latest?.content ?? "",
              lastMessageAt: latest?.created_at ?? null,
            };
          }));
          return { conversations: conversations.filter((conversation) => conversation !== null) };
        },
      }),
      apiPost({
        name: "openConversation",
        input: OpenConversationInput,
        output: ConversationSchema,
        handler: async ({ input, userId, supabase }) => {
          if (input.profileId === userId) throw apiError(400, "You cannot message yourself");
          const blocked = await blockedUserIds(supabase, userId);
          if (blocked.includes(input.profileId)) throw apiError(403, "Unblock this member before messaging");
          const profiles = await profileMapFor(supabase, [input.profileId]);
          const peer = profiles.get(input.profileId);
          if (!peer) throw apiError(404, "Member not found");
          const { data: ownMemberships, error: ownError } = await supabase.from("conversation_members").select("conversation_id").eq("user_id", userId);
          if (ownError) throw ownError;
          const ids = [...new Set((ownMemberships ?? []).map((row) => row.conversation_id))];
          if (ids.length) {
            const { data: peerMemberships, error: peerError } = await supabase.from("conversation_members").select("conversation_id").eq("user_id", input.profileId).in("conversation_id", ids);
            if (peerError) throw peerError;
            const existing = peerMemberships?.[0]?.conversation_id;
            if (existing) return { id: existing, peer: await toProfile(supabase, peer, userId), lastMessage: "", lastMessageAt: null };
          }
          const { data: conversation, error: conversationError } = await supabase.from("conversations").insert({ created_by: userId }).select("id").single();
          if (conversationError) throw conversationError;
          const { error: membersError } = await supabase.from("conversation_members").insert([
            { conversation_id: conversation.id, user_id: userId },
            { conversation_id: conversation.id, user_id: input.profileId },
          ]);
          if (membersError) {
            await supabase.from("conversations").delete().eq("id", conversation.id).eq("created_by", userId);
            throw membersError;
          }
          return { id: conversation.id, peer: await toProfile(supabase, peer, userId), lastMessage: "", lastMessageAt: null };
        },
      }),
    ),
  },
});
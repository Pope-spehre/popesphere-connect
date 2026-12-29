import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";
import type { ProfileSummary } from "@/lib/api-schemas/social";

export type SocialClient = SupabaseClient<Database>;
export type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"];

export async function toProfile(client: SocialClient, profile: ProfileRow, userId: string | null): Promise<ProfileSummary> {
  return {
    id: profile.id,
    username: profile.username,
    displayName: profile.display_name,
    bio: profile.bio,
    avatarUrl: await profileMediaUrl(client, profile.avatar_url, userId !== null),
    coverUrl: await profileMediaUrl(client, profile.cover_url, userId !== null),
    website: profile.website,
  };
}

async function profileMediaUrl(client: SocialClient, value: string | null, signedIn: boolean): Promise<string | null> {
  if (!value) return null;
  if (/^https:\/\//i.test(value)) return value;
  return signedMediaUrl(client, value, signedIn);
}

export async function profileMapFor(client: SocialClient, ids: string[]): Promise<Map<string, ProfileRow>> {
  const unique = [...new Set(ids)];
  if (!unique.length) return new Map();
  const { data, error } = await client.from("profiles").select("*").in("id", unique);
  if (error) throw error;
  return new Map((data ?? []).map((profile) => [profile.id, profile]));
}

export async function signedMediaUrl(client: SocialClient, path: string | null, signedIn: boolean): Promise<string | null> {
  if (!path || !signedIn) return null;
  const { data, error } = await client.storage.from("media").createSignedUrl(path, 60 * 60);
  return error ? null : data.signedUrl;
}

export async function blockedUserIds(client: SocialClient, userId: string | null): Promise<string[]> {
  if (!userId) return [];
  const { data, error } = await client.from("user_blocks").select("blocked_id").eq("blocker_id", userId);
  if (error) throw error;
  return (data ?? []).map((row) => row.blocked_id);
}

export function relativeTimestamp(value: string): string {
  const minutes = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 60_000));
  if (minutes < 1) return "now";
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h`;
  return `${Math.floor(hours / 24)}d`;
}
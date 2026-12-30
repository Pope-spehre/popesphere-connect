import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSession, signOut } from "@/lib/supabase-auth";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type PropsWithChildren } from "react";

import { searchProfiles, updateMyProfile, type SearchProfilesOutput } from "./api.gen";
import { syncPendingActions } from "./social-cache";
import { useNetworkState } from "./use-network";

export type Member = SearchProfilesOutput["profiles"][number];

type SocialSessionValue = {
  session: ReturnType<typeof useSession>["session"];
  loading: boolean;
  profile: Member | null;
  profileLoading: boolean;
  refreshProfile: () => Promise<void>;
};

const SocialSessionContext = createContext<SocialSessionValue | null>(null);
const PROFILE_DRAFT_KEY = "popesphere:native:pending-profile:v1";

function fallbackUsername(email?: string): string {
  const base = (email?.split("@")[0] ?? "member").toLowerCase().replace(/[^a-z0-9_]/g, "").slice(0, 17);
  return `${base || "member"}_${Date.now().toString(36).slice(-5)}`.slice(0, 24);
}

export function SocialSessionProvider({ children }: PropsWithChildren) {
  const { session, loading } = useSession();
  const { connected } = useNetworkState();
  const [profile, setProfile] = useState<Member | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const requestedFor = useRef<string | null>(null);

  const refreshProfile = useCallback(async () => {
    const user = session?.user;
    if (!user) {
      setProfile(null);
      setProfileLoading(false);
      return;
    }
    setProfileLoading(true);
    try {
      const { profiles } = await searchProfiles({ profileId: user.id });
      let nextProfile = profiles[0] ?? null;
      if (!nextProfile) {
        const draftText = await AsyncStorage.getItem(PROFILE_DRAFT_KEY);
        const draft = draftText ? (JSON.parse(draftText) as { displayName?: string; username?: string }) : null;
        nextProfile = await updateMyProfile({
          displayName: draft?.displayName?.trim() || user.email?.split("@")[0] || "PopeSphere member",
          username: draft?.username?.trim().toLowerCase() || fallbackUsername(user.email),
          bio: "",
        });
        await AsyncStorage.removeItem(PROFILE_DRAFT_KEY);
      }
      setProfile(nextProfile);
    } catch {
      setProfile(null);
    } finally {
      setProfileLoading(false);
    }
  }, [session]);

  useEffect(() => {
    if (loading) return;
    if (!session) {
      setProfile(null);
      requestedFor.current = null;
      return;
    }
    if (requestedFor.current === session.user.id) return;
    requestedFor.current = session.user.id;
    void refreshProfile();
  }, [loading, refreshProfile, session]);

  useEffect(() => {
    if (connected && session?.user.id) void syncPendingActions(session.user.id);
  }, [connected, session?.user.id]);

  useEffect(() => {
    const { AppState } = require("react-native") as typeof import("react-native");
    const listener = AppState.addEventListener("change", (state) => {
      if (state === "active" && session?.user.id) void syncPendingActions(session.user.id);
    });
    return () => listener.remove();
  }, [session?.user.id]);

  const value = useMemo(() => ({ session, loading, profile, profileLoading, refreshProfile }), [session, loading, profile, profileLoading, refreshProfile]);
  return <SocialSessionContext.Provider value={value}>{children}</SocialSessionContext.Provider>;
}

export function useSocialSession(): SocialSessionValue {
  const value = useContext(SocialSessionContext);
  if (!value) throw new Error("SocialSessionProvider is missing");
  return value;
}

export { PROFILE_DRAFT_KEY, signOut };
import type { AndroidSymbol, SFSymbol } from "expo-symbols";

export const tabAccent = "#ff3366";
export const tabAccentTint = "#ffe0e8";

export const mainTabs = [
  { name: "index", title: "Home", sf: "house" as SFSymbol, md: "home" as AndroidSymbol, web: "home" },
  { name: "explore", title: "Explore", sf: "safari" as SFSymbol, md: "explore" as AndroidSymbol, web: "explore" },
  { name: "messages", title: "Messages", sf: "bubble.left.and.bubble.right" as SFSymbol, md: "chat_bubble_outline" as AndroidSymbol, web: "chat_bubble_outline" },
  { name: "profile", title: "Profile", sf: "person.crop.circle" as SFSymbol, md: "account_circle" as AndroidSymbol, web: "account_circle" },
] as const;

export const createTabAction = {
  title: "Create",
  sf: "plus" as SFSymbol,
  md: "add",
  web: "add",
  href: "/create" as const,
};
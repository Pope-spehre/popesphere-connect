import AsyncStorage from "@react-native-async-storage/async-storage";

import {
  createPost,
  createStory,
  likePost,
  sendMessage,
  unlikePost,
  type CreatePostInput,
  type CreateStoryInput,
  type SendMessageInput,
} from "./api.gen";

const FEED_CACHE_KEY = "popesphere:native:feed:v1";
const STORY_CACHE_KEY = "popesphere:native:stories:v1";
const PENDING_KEY = "popesphere:native:pending:v1";

export type CachedFeedPost = {
  id: string;
  authorId: string;
  author: { id: string; username: string; displayName: string; bio: string; avatarUrl: string | null; coverUrl: string | null; website: string | null };
  content: string;
  category: string;
  mediaUrl: string | null;
  createdAt: string;
  likeCount: number;
  commentCount: number;
  isLiked: boolean;
  pending?: boolean;
  saved?: boolean;
};

export type CachedStory = {
  id: string;
  authorId: string;
  author: { id: string; username: string; displayName: string; bio: string; avatarUrl: string | null; coverUrl: string | null; website: string | null };
  caption: string;
  mediaUrl: string | null;
  createdAt: string;
  expiresAt: string;
  viewed: boolean;
};

type PendingAction =
  | { id: string; userId: string; kind: "createPost"; input: CreatePostInput }
  | { id: string; userId: string; kind: "createStory"; input: CreateStoryInput }
  | { id: string; userId: string; kind: "likePost"; postId: string }
  | { id: string; userId: string; kind: "unlikePost"; postId: string }
  | { id: string; userId: string; kind: "sendMessage"; input: SendMessageInput };

async function readJson<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export const readCachedFeed = () => readJson<CachedFeedPost[]>(FEED_CACHE_KEY, []);
export const saveCachedFeed = (posts: CachedFeedPost[]) => AsyncStorage.setItem(FEED_CACHE_KEY, JSON.stringify(posts));
export const readCachedStories = () => readJson<CachedStory[]>(STORY_CACHE_KEY, []);
export const saveCachedStories = (stories: CachedStory[]) => AsyncStorage.setItem(STORY_CACHE_KEY, JSON.stringify(stories));

export async function queueAction(action: PendingAction): Promise<void> {
  const pending = await readJson<PendingAction[]>(PENDING_KEY, []);
  await AsyncStorage.setItem(PENDING_KEY, JSON.stringify([...pending, action]));
}

export async function syncPendingActions(userId: string): Promise<number> {
  const pending = await readJson<PendingAction[]>(PENDING_KEY, []);
  let synced = 0;
  const remaining: PendingAction[] = [];
  for (const action of pending) {
    if (action.userId !== userId) {
      remaining.push(action);
      continue;
    }
    try {
      if (action.kind === "createPost") await createPost(action.input);
      if (action.kind === "createStory") await createStory(action.input);
      if (action.kind === "likePost") await likePost({ postId: action.postId });
      if (action.kind === "unlikePost") await unlikePost({ postId: action.postId });
      if (action.kind === "sendMessage") await sendMessage(action.input);
      synced += 1;
    } catch {
      remaining.push(action);
      remaining.push(...pending.slice(pending.indexOf(action) + 1).filter((next) => next.userId === userId));
      break;
    }
  }
  await AsyncStorage.setItem(PENDING_KEY, JSON.stringify(remaining));
  return synced;
}

export async function pendingCount(userId?: string): Promise<number> {
  const pending = await readJson<PendingAction[]>(PENDING_KEY, []);
  return userId ? pending.filter((action) => action.userId === userId).length : pending.length;
}
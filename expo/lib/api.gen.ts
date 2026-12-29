// lovable-skill: expo-backend-api@14. Generated from src/routes/api/public/ by `bun run gen:api`; do not edit.
import { api, setTokenProvider } from "./lovable-api";
import { getAccessToken } from "./api-auth";

export { ApiError } from "./lovable-api";

setTokenProvider(getAccessToken);

// An enum value in a response that this build was not generated with reaches screens as this literal.
export const UNKNOWN_ENUM_VALUE = "__unknown__";

interface EnumShape {
  enum?: unknown[];
  props?: Record<string, EnumShape>;
  items?: EnumShape;
  anyOf?: Record<string, EnumShape>;
}

function _knownEnums(value: unknown, shape: EnumShape): unknown {
  if (shape.enum) return shape.enum.includes(value) ? value : UNKNOWN_ENUM_VALUE;
  if (shape.anyOf) {
    const branch = shape.anyOf[value === null ? "null" : Array.isArray(value) ? "array" : typeof value];
    return branch ? _knownEnums(value, branch) : value;
  }
  if (Array.isArray(value)) {
    const items = shape.items;
    return items ? value.map((item) => _knownEnums(item, items)) : value;
  }
  if (value !== null && typeof value === "object" && shape.props) {
    const record = value as Record<string, unknown>;
    for (const [key, prop] of Object.entries(shape.props)) {
      if (Object.prototype.hasOwnProperty.call(record, key)) record[key] = _knownEnums(record[key], prop);
    }
  }
  return value;
}

export interface BlockProfileInput {
  profileId: string;
}
export interface BlockProfileOutput {
  blocked: true | "__unknown__";
}
export function blockProfile(input: BlockProfileInput): Promise<BlockProfileOutput> {
  return api.put<BlockProfileOutput>(`/api/public/blocks`, input).then((data) => _knownEnums(data, {"props":{"blocked":{"enum":[true]}}}) as BlockProfileOutput);
}

export interface CreateCommentInput {
  postId: string;
  content: string;
}
export interface CreateCommentOutput {
  id: string;
  postId: string;
  authorId: string;
  author: {
    id: string;
    username: string;
    displayName: string;
    bio: string;
    avatarUrl: string | null;
    coverUrl: string | null;
    website: string | null;
  };
  content: string;
  createdAt: string;
}
export function createComment(input: CreateCommentInput): Promise<CreateCommentOutput> {
  return api.post<CreateCommentOutput>(`/api/public/comments`, input);
}

export interface CreatePostInput {
  content: string;
  category: string;
  mediaPath?: string;
}
export interface CreatePostOutput {
  id: string;
  authorId: string;
  author: {
    id: string;
    username: string;
    displayName: string;
    bio: string;
    avatarUrl: string | null;
    coverUrl: string | null;
    website: string | null;
  };
  content: string;
  category: string;
  mediaUrl: string | null;
  createdAt: string;
  likeCount: number;
  commentCount: number;
  isLiked: boolean;
}
export function createPost(input: CreatePostInput): Promise<CreatePostOutput> {
  return api.post<CreatePostOutput>(`/api/public/feed`, input);
}

export interface CreateStoryInput {
  caption?: string;
  mediaPath?: string;
}
export interface CreateStoryOutput {
  id: string;
  authorId: string;
  author: {
    id: string;
    username: string;
    displayName: string;
    bio: string;
    avatarUrl: string | null;
    coverUrl: string | null;
    website: string | null;
  };
  caption: string;
  mediaUrl: string | null;
  createdAt: string;
  expiresAt: string;
  viewed: boolean;
}
export function createStory(input: CreateStoryInput = {}): Promise<CreateStoryOutput> {
  return api.post<CreateStoryOutput>(`/api/public/stories`, input);
}

export interface DeleteMyAccountOutput {
  deleted: true | "__unknown__";
}
export function deleteMyAccount(): Promise<DeleteMyAccountOutput> {
  return api.delete<DeleteMyAccountOutput>(`/api/public/account`).then((data) => _knownEnums(data, {"props":{"deleted":{"enum":[true]}}}) as DeleteMyAccountOutput);
}

export interface DeletePostInput {
  postId: string;
}
export interface DeletePostOutput {
  deleted: true | "__unknown__";
}
export function deletePost(input: DeletePostInput): Promise<DeletePostOutput> {
  const { postId, ...rest } = input;
  return api.delete<DeletePostOutput>(`/api/public/posts/${encodeURIComponent(String(postId))}` + "?input=" + encodeURIComponent(JSON.stringify(rest))).then((data) => _knownEnums(data, {"props":{"deleted":{"enum":[true]}}}) as DeletePostOutput);
}

export interface DeleteStoryInput {
  storyId: string;
}
export interface DeleteStoryOutput {
  deleted: true | "__unknown__";
}
export function deleteStory(input: DeleteStoryInput): Promise<DeleteStoryOutput> {
  const { storyId, ...rest } = input;
  return api.delete<DeleteStoryOutput>(`/api/public/stories/${encodeURIComponent(String(storyId))}` + "?input=" + encodeURIComponent(JSON.stringify(rest))).then((data) => _knownEnums(data, {"props":{"deleted":{"enum":[true]}}}) as DeleteStoryOutput);
}

export interface EditPostInput {
  postId: string;
  content: string;
  category: string;
}
export interface EditPostOutput {
  id: string;
  authorId: string;
  author: {
    id: string;
    username: string;
    displayName: string;
    bio: string;
    avatarUrl: string | null;
    coverUrl: string | null;
    website: string | null;
  };
  content: string;
  category: string;
  mediaUrl: string | null;
  createdAt: string;
  likeCount: number;
  commentCount: number;
  isLiked: boolean;
}
export function editPost(input: EditPostInput): Promise<EditPostOutput> {
  const { postId, ...rest } = input;
  return api.patch<EditPostOutput>(`/api/public/posts/${encodeURIComponent(String(postId))}`, rest);
}

export interface FollowProfileInput {
  profileId: string;
}
export interface FollowProfileOutput {
  following: true | "__unknown__";
}
export function followProfile(input: FollowProfileInput): Promise<FollowProfileOutput> {
  return api.post<FollowProfileOutput>(`/api/public/follows`, input).then((data) => _knownEnums(data, {"props":{"following":{"enum":[true]}}}) as FollowProfileOutput);
}

export interface LikePostInput {
  postId: string;
}
export interface LikePostOutput {
  liked: true | "__unknown__";
}
export function likePost(input: LikePostInput): Promise<LikePostOutput> {
  return api.put<LikePostOutput>(`/api/public/likes`, input).then((data) => _knownEnums(data, {"props":{"liked":{"enum":[true]}}}) as LikePostOutput);
}

export interface ListCommentsInput {
  postId: string;
}
export interface ListCommentsOutput {
  comments: {
    id: string;
    postId: string;
    authorId: string;
    author: {
      id: string;
      username: string;
      displayName: string;
      bio: string;
      avatarUrl: string | null;
      coverUrl: string | null;
      website: string | null;
    };
    content: string;
    createdAt: string;
  }[];
}
export function listComments(input: ListCommentsInput): Promise<ListCommentsOutput> {
  return api.get<ListCommentsOutput>(`/api/public/comments` + "?input=" + encodeURIComponent(JSON.stringify(input)));
}

export interface ListConversationsOutput {
  conversations: {
    id: string;
    peer: {
      id: string;
      username: string;
      displayName: string;
      bio: string;
      avatarUrl: string | null;
      coverUrl: string | null;
      website: string | null;
    };
    lastMessage: string;
    lastMessageAt: string | null;
  }[];
}
export function listConversations(): Promise<ListConversationsOutput> {
  return api.get<ListConversationsOutput>(`/api/public/conversations`);
}

export interface ListFeedInput {
  category?: string;
  limit?: number;
}
export interface ListFeedOutput {
  posts: {
    id: string;
    authorId: string;
    author: {
      id: string;
      username: string;
      displayName: string;
      bio: string;
      avatarUrl: string | null;
      coverUrl: string | null;
      website: string | null;
    };
    content: string;
    category: string;
    mediaUrl: string | null;
    createdAt: string;
    likeCount: number;
    commentCount: number;
    isLiked: boolean;
  }[];
}
export function listFeed(input: ListFeedInput = {}): Promise<ListFeedOutput> {
  return api.get<ListFeedOutput>(`/api/public/feed` + "?input=" + encodeURIComponent(JSON.stringify(input)));
}

export interface ListMessagesInput {
  conversationId: string;
}
export interface ListMessagesOutput {
  messages: {
    id: string;
    conversationId: string;
    senderId: string;
    content: string;
    mediaUrl: string | null;
    createdAt: string;
  }[];
}
export function listMessages(input: ListMessagesInput): Promise<ListMessagesOutput> {
  return api.get<ListMessagesOutput>(`/api/public/messages` + "?input=" + encodeURIComponent(JSON.stringify(input)));
}

export interface ListStoriesOutput {
  stories: {
    id: string;
    authorId: string;
    author: {
      id: string;
      username: string;
      displayName: string;
      bio: string;
      avatarUrl: string | null;
      coverUrl: string | null;
      website: string | null;
    };
    caption: string;
    mediaUrl: string | null;
    createdAt: string;
    expiresAt: string;
    viewed: boolean;
  }[];
}
export function listStories(): Promise<ListStoriesOutput> {
  return api.get<ListStoriesOutput>(`/api/public/stories`);
}

export interface OpenConversationInput {
  profileId: string;
}
export interface OpenConversationOutput {
  id: string;
  peer: {
    id: string;
    username: string;
    displayName: string;
    bio: string;
    avatarUrl: string | null;
    coverUrl: string | null;
    website: string | null;
  };
  lastMessage: string;
  lastMessageAt: string | null;
}
export function openConversation(input: OpenConversationInput): Promise<OpenConversationOutput> {
  return api.post<OpenConversationOutput>(`/api/public/conversations`, input);
}

export interface RecordStoryViewInput {
  storyId: string;
}
export interface RecordStoryViewOutput {
  viewed: true | "__unknown__";
}
export function recordStoryView(input: RecordStoryViewInput): Promise<RecordStoryViewOutput> {
  const { storyId, ...rest } = input;
  return api.post<RecordStoryViewOutput>(`/api/public/stories/${encodeURIComponent(String(storyId))}`, rest).then((data) => _knownEnums(data, {"props":{"viewed":{"enum":[true]}}}) as RecordStoryViewOutput);
}

export interface ReportContentInput {
  targetType: "post" | "story" | "comment" | "message" | "user";
  targetId: string;
  reportedUserId: string;
  reason: "spam" | "harassment" | "hate" | "nudity" | "violence" | "other";
  details?: string;
}
export interface ReportContentOutput {
  submitted: true | "__unknown__";
}
export function reportContent(input: ReportContentInput): Promise<ReportContentOutput> {
  return api.post<ReportContentOutput>(`/api/public/reports`, input).then((data) => _knownEnums(data, {"props":{"submitted":{"enum":[true]}}}) as ReportContentOutput);
}

export interface SearchProfilesInput {
  query?: string;
  profileId?: string;
}
export interface SearchProfilesOutput {
  profiles: {
    id: string;
    username: string;
    displayName: string;
    bio: string;
    avatarUrl: string | null;
    coverUrl: string | null;
    website: string | null;
    followerCount: number;
    followingCount: number;
    postCount: number;
    isFollowing: boolean;
    isBlocked: boolean;
  }[];
}
export function searchProfiles(input: SearchProfilesInput = {}): Promise<SearchProfilesOutput> {
  return api.get<SearchProfilesOutput>(`/api/public/profiles` + "?input=" + encodeURIComponent(JSON.stringify(input)));
}

export interface SendMessageInput {
  conversationId: string;
  content?: string;
  mediaPath?: string;
}
export interface SendMessageOutput {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  mediaUrl: string | null;
  createdAt: string;
}
export function sendMessage(input: SendMessageInput): Promise<SendMessageOutput> {
  return api.post<SendMessageOutput>(`/api/public/messages`, input);
}

export interface UnblockProfileInput {
  profileId: string;
}
export interface UnblockProfileOutput {
  blocked: false | "__unknown__";
}
export function unblockProfile(input: UnblockProfileInput): Promise<UnblockProfileOutput> {
  return api.delete<UnblockProfileOutput>(`/api/public/blocks` + "?input=" + encodeURIComponent(JSON.stringify(input))).then((data) => _knownEnums(data, {"props":{"blocked":{"enum":[false]}}}) as UnblockProfileOutput);
}

export interface UnfollowProfileInput {
  profileId: string;
}
export interface UnfollowProfileOutput {
  following: false | "__unknown__";
}
export function unfollowProfile(input: UnfollowProfileInput): Promise<UnfollowProfileOutput> {
  return api.delete<UnfollowProfileOutput>(`/api/public/follows` + "?input=" + encodeURIComponent(JSON.stringify(input))).then((data) => _knownEnums(data, {"props":{"following":{"enum":[false]}}}) as UnfollowProfileOutput);
}

export interface UnlikePostInput {
  postId: string;
}
export interface UnlikePostOutput {
  liked: false | "__unknown__";
}
export function unlikePost(input: UnlikePostInput): Promise<UnlikePostOutput> {
  return api.delete<UnlikePostOutput>(`/api/public/likes` + "?input=" + encodeURIComponent(JSON.stringify(input))).then((data) => _knownEnums(data, {"props":{"liked":{"enum":[false]}}}) as UnlikePostOutput);
}

export interface UpdateMyProfileInput {
  displayName: string;
  username: string;
  bio: string;
  website?: string | null;
  avatarPath?: string | null;
}
export interface UpdateMyProfileOutput {
  id: string;
  username: string;
  displayName: string;
  bio: string;
  avatarUrl: string | null;
  coverUrl: string | null;
  website: string | null;
}
export function updateMyProfile(input: UpdateMyProfileInput): Promise<UpdateMyProfileOutput> {
  return api.patch<UpdateMyProfileOutput>(`/api/public/profiles`, input);
}

export interface UploadMediaInput {
  folder: "posts" | "stories" | "messages" | "avatars";
  contentType: "image/jpeg" | "image/png" | "image/webp";
  base64: string;
}
export interface UploadMediaOutput {
  path: string;
  url: string;
}
export function uploadMedia(input: UploadMediaInput): Promise<UploadMediaOutput> {
  return api.post<UploadMediaOutput>(`/api/public/media`, input);
}

import { z } from "zod/v4";

export const ProfileSummarySchema = z.object({
  id: z.uuid(),
  username: z.string(),
  displayName: z.string(),
  bio: z.string(),
  avatarUrl: z.string().nullable(),
  coverUrl: z.string().nullable(),
  website: z.string().nullable(),
});

export const MemberProfileSchema = ProfileSummarySchema.extend({
  followerCount: z.number().int().nonnegative(),
  followingCount: z.number().int().nonnegative(),
  postCount: z.number().int().nonnegative(),
  isFollowing: z.boolean(),
  isBlocked: z.boolean(),
});

export const PostSchema = z.object({
  id: z.uuid(),
  authorId: z.uuid(),
  author: ProfileSummarySchema,
  content: z.string(),
  category: z.string(),
  mediaUrl: z.string().nullable(),
  createdAt: z.iso.datetime({ offset: true }),
  likeCount: z.number().int().nonnegative(),
  commentCount: z.number().int().nonnegative(),
  isLiked: z.boolean(),
});

export const StorySchema = z.object({
  id: z.uuid(),
  authorId: z.uuid(),
  author: ProfileSummarySchema,
  caption: z.string(),
  mediaUrl: z.string().nullable(),
  createdAt: z.iso.datetime({ offset: true }),
  expiresAt: z.iso.datetime({ offset: true }),
  viewed: z.boolean(),
});

export const CommentSchema = z.object({
  id: z.uuid(),
  postId: z.uuid(),
  authorId: z.uuid(),
  author: ProfileSummarySchema,
  content: z.string(),
  createdAt: z.iso.datetime({ offset: true }),
});

export const ConversationSchema = z.object({
  id: z.uuid(),
  peer: ProfileSummarySchema,
  lastMessage: z.string(),
  lastMessageAt: z.iso.datetime({ offset: true }).nullable(),
});

export const MessageSchema = z.object({
  id: z.uuid(),
  conversationId: z.uuid(),
  senderId: z.uuid(),
  content: z.string(),
  mediaUrl: z.string().nullable(),
  createdAt: z.iso.datetime({ offset: true }),
});

export const ReportTargetSchema = z.enum(["post", "story", "comment", "message", "user"]);
export const ReportReasonSchema = z.enum(["spam", "harassment", "hate", "nudity", "violence", "other"]);

export type ProfileSummary = z.infer<typeof ProfileSummarySchema>;
export type MemberProfile = z.infer<typeof MemberProfileSchema>;
export type PostDto = z.infer<typeof PostSchema>;
export type StoryDto = z.infer<typeof StorySchema>;
export type CommentDto = z.infer<typeof CommentSchema>;
export type ConversationDto = z.infer<typeof ConversationSchema>;
export type MessageDto = z.infer<typeof MessageSchema>;
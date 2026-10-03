create table public.profiles (
  id uuid primary key,
  username text not null unique,
  display_name text not null,
  avatar_url text,
  cover_url text,
  bio text not null default '',
  website text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.profiles to anon;
grant select, insert, update, delete on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;
create policy "Profiles are publicly readable" on public.profiles for select to anon, authenticated using (true);
create policy "Members create their own profile" on public.profiles for insert to authenticated with check (auth.uid() = id);
create policy "Members update their own profile" on public.profiles for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);
create policy "Members delete their own profile" on public.profiles for delete to authenticated using (auth.uid() = id);

create table public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null,
  content text not null default '',
  media_url text,
  category_tag text not null default 'Creative',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.posts to anon;
grant select, insert, update, delete on public.posts to authenticated;
grant all on public.posts to service_role;
alter table public.posts enable row level security;
create policy "Published posts are publicly readable" on public.posts for select to anon, authenticated using (true);
create policy "Members create their own posts" on public.posts for insert to authenticated with check (auth.uid() = author_id);
create policy "Members update their own posts" on public.posts for update to authenticated using (auth.uid() = author_id) with check (auth.uid() = author_id);
create policy "Members delete their own posts" on public.posts for delete to authenticated using (auth.uid() = author_id);

create table public.post_likes (
  post_id uuid not null,
  user_id uuid not null,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);
grant select on public.post_likes to anon;
grant select, insert, delete on public.post_likes to authenticated;
grant all on public.post_likes to service_role;
alter table public.post_likes enable row level security;
create policy "Likes are publicly readable" on public.post_likes for select to anon, authenticated using (true);
create policy "Members like as themselves" on public.post_likes for insert to authenticated with check (auth.uid() = user_id);
create policy "Members remove their own likes" on public.post_likes for delete to authenticated using (auth.uid() = user_id);

create table public.post_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null,
  author_id uuid not null,
  content text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.post_comments to anon;
grant select, insert, update, delete on public.post_comments to authenticated;
grant all on public.post_comments to service_role;
alter table public.post_comments enable row level security;
create policy "Comments are publicly readable" on public.post_comments for select to anon, authenticated using (true);
create policy "Members create their own comments" on public.post_comments for insert to authenticated with check (auth.uid() = author_id);
create policy "Members update their own comments" on public.post_comments for update to authenticated using (auth.uid() = author_id) with check (auth.uid() = author_id);
create policy "Members delete their own comments" on public.post_comments for delete to authenticated using (auth.uid() = author_id);

create table public.stories (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null,
  media_url text,
  caption text not null default '',
  expires_at timestamptz not null default (now() + interval '24 hours'),
  created_at timestamptz not null default now()
);
grant select on public.stories to anon;
grant select, insert, update, delete on public.stories to authenticated;
grant all on public.stories to service_role;
alter table public.stories enable row level security;
create policy "Active stories are publicly readable" on public.stories for select to anon, authenticated using (expires_at > now() or auth.uid() = author_id);
create policy "Members create their own stories" on public.stories for insert to authenticated with check (auth.uid() = author_id);
create policy "Members update their own stories" on public.stories for update to authenticated using (auth.uid() = author_id) with check (auth.uid() = author_id);
create policy "Members delete their own stories" on public.stories for delete to authenticated using (auth.uid() = author_id);

create table public.story_views (
  story_id uuid not null,
  viewer_id uuid not null,
  viewed_at timestamptz not null default now(),
  primary key (story_id, viewer_id)
);
grant select, insert, delete on public.story_views to authenticated;
grant all on public.story_views to service_role;
alter table public.story_views enable row level security;
create policy "Members view their own story views" on public.story_views for select to authenticated using (auth.uid() = viewer_id);
create policy "Members record their own story views" on public.story_views for insert to authenticated with check (auth.uid() = viewer_id);
create policy "Members remove their own story views" on public.story_views for delete to authenticated using (auth.uid() = viewer_id);

create table public.follows (
  follower_id uuid not null,
  following_id uuid not null,
  created_at timestamptz not null default now(),
  primary key (follower_id, following_id)
);
grant select on public.follows to anon;
grant select, insert, delete on public.follows to authenticated;
grant all on public.follows to service_role;
alter table public.follows enable row level security;
create policy "Follows are publicly readable" on public.follows for select to anon, authenticated using (true);
create policy "Members follow as themselves" on public.follows for insert to authenticated with check (auth.uid() = follower_id and follower_id <> following_id);
create policy "Members remove their own follows" on public.follows for delete to authenticated using (auth.uid() = follower_id);

create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  created_by uuid not null,
  created_at timestamptz not null default now()
);
grant select, insert, update, delete on public.conversations to authenticated;
grant all on public.conversations to service_role;
alter table public.conversations enable row level security;

create table public.conversation_members (
  conversation_id uuid not null,
  user_id uuid not null,
  joined_at timestamptz not null default now(),
  primary key (conversation_id, user_id)
);
grant select, insert, update, delete on public.conversation_members to authenticated;
grant all on public.conversation_members to service_role;
alter table public.conversation_members enable row level security;

create policy "Members can view their conversations" on public.conversations for select to authenticated using (exists (select 1 from public.conversation_members cm where cm.conversation_id = id and cm.user_id = auth.uid()));
create policy "Members create conversations" on public.conversations for insert to authenticated with check (auth.uid() = created_by);
create policy "Conversation creators update conversations" on public.conversations for update to authenticated using (auth.uid() = created_by) with check (auth.uid() = created_by);
create policy "Conversation creators delete conversations" on public.conversations for delete to authenticated using (auth.uid() = created_by);
create policy "Members can view conversation membership" on public.conversation_members for select to authenticated using (exists (select 1 from public.conversation_members own where own.conversation_id = conversation_id and own.user_id = auth.uid()));
create policy "Members can add themselves to conversations" on public.conversation_members for insert to authenticated with check (auth.uid() = user_id and exists (select 1 from public.conversations c where c.id = conversation_id and c.created_by = auth.uid()));
create policy "Members can leave conversations" on public.conversation_members for delete to authenticated using (auth.uid() = user_id);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null,
  sender_id uuid not null,
  content text not null default '',
  media_url text,
  created_at timestamptz not null default now()
);
grant select, insert, update, delete on public.messages to authenticated;
grant all on public.messages to service_role;
alter table public.messages enable row level security;
create policy "Conversation members can view messages" on public.messages for select to authenticated using (exists (select 1 from public.conversation_members cm where cm.conversation_id = conversation_id and cm.user_id = auth.uid()));
create policy "Members send their own messages" on public.messages for insert to authenticated with check (auth.uid() = sender_id and exists (select 1 from public.conversation_members cm where cm.conversation_id = conversation_id and cm.user_id = auth.uid()));
create policy "Members update their own messages" on public.messages for update to authenticated using (auth.uid() = sender_id) with check (auth.uid() = sender_id);
create policy "Members delete their own messages" on public.messages for delete to authenticated using (auth.uid() = sender_id);

create or replace function public.update_updated_at_column()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
create trigger profiles_updated_at before update on public.profiles for each row execute function public.update_updated_at_column();
create trigger posts_updated_at before update on public.posts for each row execute function public.update_updated_at_column();
create trigger comments_updated_at before update on public.post_comments for each row execute function public.update_updated_at_column();

create index posts_created_at_idx on public.posts (created_at desc);
create index posts_author_id_idx on public.posts (author_id);
create index comments_post_id_idx on public.post_comments (post_id, created_at);
create index stories_expires_at_idx on public.stories (expires_at desc);
create index messages_conversation_idx on public.messages (conversation_id, created_at);

alter publication supabase_realtime add table public.posts;
alter publication supabase_realtime add table public.post_likes;
alter publication supabase_realtime add table public.post_comments;
alter publication supabase_realtime add table public.stories;
alter publication supabase_realtime add table public.messages;
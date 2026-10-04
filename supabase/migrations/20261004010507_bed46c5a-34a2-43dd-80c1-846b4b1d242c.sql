drop policy if exists "Members can view their conversations" on public.conversations;
drop policy if exists "Members can view conversation membership" on public.conversation_members;
drop policy if exists "Conversation members can view messages" on public.messages;
drop policy if exists "Members send their own messages" on public.messages;
drop policy if exists "Members update their own messages" on public.messages;
drop policy if exists "Members delete their own messages" on public.messages;
create schema if not exists private;
create or replace function private.is_conversation_member(_conversation_id uuid, _user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.conversation_members
    where conversation_id = _conversation_id and user_id = _user_id
  )
$$;
revoke all on function private.is_conversation_member(uuid, uuid) from public;
grant execute on function private.is_conversation_member(uuid, uuid) to authenticated;
drop function if exists public.is_conversation_member(uuid, uuid);
create policy "Members can view their conversations" on public.conversations for select to authenticated using (private.is_conversation_member(id, auth.uid()));
create policy "Members can view conversation membership" on public.conversation_members for select to authenticated using (private.is_conversation_member(conversation_id, auth.uid()));
create policy "Conversation members can view messages" on public.messages for select to authenticated using (private.is_conversation_member(conversation_id, auth.uid()));
create policy "Members send their own messages" on public.messages for insert to authenticated with check (auth.uid() = sender_id and private.is_conversation_member(conversation_id, auth.uid()));
create policy "Members update their own messages" on public.messages for update to authenticated using (auth.uid() = sender_id and private.is_conversation_member(conversation_id, auth.uid())) with check (auth.uid() = sender_id);
create policy "Members delete their own messages" on public.messages for delete to authenticated using (auth.uid() = sender_id and private.is_conversation_member(conversation_id, auth.uid()));
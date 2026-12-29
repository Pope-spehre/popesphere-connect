CREATE OR REPLACE FUNCTION public.broadcast_conversation_message()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  PERFORM realtime.send('{}'::jsonb, 'messages_changed', 'conversation:' || NEW.conversation_id::text, true);
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.broadcast_conversation_message() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER messages_private_doorbell
AFTER INSERT ON public.messages
FOR EACH ROW
EXECUTE FUNCTION public.broadcast_conversation_message();
CREATE POLICY "Conversation members hear message doorbells"
ON realtime.messages
FOR SELECT
TO authenticated
USING (
  realtime.topic() LIKE 'conversation:%'
  AND EXISTS (
    SELECT 1
    FROM public.conversation_members AS cm
    WHERE cm.conversation_id::text = split_part(realtime.topic(), ':', 2)
      AND cm.user_id = (SELECT auth.uid())
  )
);
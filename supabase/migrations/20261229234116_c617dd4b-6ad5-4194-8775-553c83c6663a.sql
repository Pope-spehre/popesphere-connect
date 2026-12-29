CREATE TABLE public.post_saves (
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  post_id uuid NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, post_id)
);
GRANT SELECT, INSERT, DELETE ON public.post_saves TO authenticated;
GRANT ALL ON public.post_saves TO service_role;
ALTER TABLE public.post_saves ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Members view their own saved posts" ON public.post_saves FOR SELECT TO authenticated USING ((SELECT auth.uid()) = user_id);
CREATE POLICY "Members save posts as themselves" ON public.post_saves FOR INSERT TO authenticated WITH CHECK ((SELECT auth.uid()) = user_id);
CREATE POLICY "Members remove their own saved posts" ON public.post_saves FOR DELETE TO authenticated USING ((SELECT auth.uid()) = user_id);
CREATE INDEX post_saves_post_id_idx ON public.post_saves (post_id);
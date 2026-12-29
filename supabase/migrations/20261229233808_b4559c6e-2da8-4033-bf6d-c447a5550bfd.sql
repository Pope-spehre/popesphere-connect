DROP POLICY "Members view their own blocks" ON public.user_blocks;
CREATE POLICY "Members view their own blocks" ON public.user_blocks FOR SELECT TO authenticated USING ((SELECT auth.uid()) = blocker_id);
DROP POLICY "Members block others as themselves" ON public.user_blocks;
CREATE POLICY "Members block others as themselves" ON public.user_blocks FOR INSERT TO authenticated WITH CHECK ((SELECT auth.uid()) = blocker_id AND blocker_id <> blocked_id);
DROP POLICY "Members unblock others as themselves" ON public.user_blocks;
CREATE POLICY "Members unblock others as themselves" ON public.user_blocks FOR DELETE TO authenticated USING ((SELECT auth.uid()) = blocker_id);
DROP POLICY "Members can submit reports about others" ON public.content_reports;
CREATE POLICY "Members can submit reports about others" ON public.content_reports FOR INSERT TO authenticated WITH CHECK ((SELECT auth.uid()) = reporter_id AND reporter_id <> reported_user_id);
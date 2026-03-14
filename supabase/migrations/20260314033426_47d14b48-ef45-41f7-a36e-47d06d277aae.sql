-- Allow users to delete their own data for plan reset
CREATE POLICY "Users can delete their own goals" ON public.income_goals FOR DELETE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own comp plans" ON public.comp_plans FOR DELETE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own assumptions" ON public.sales_assumptions FOR DELETE USING (auth.uid() = user_id);
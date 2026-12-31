DROP POLICY IF EXISTS "Users can view all recipes" ON public.recipes;
DROP POLICY IF EXISTS "Users can view their own recipes" ON public.recipes;

CREATE POLICY "Users can view their own recipes" ON public.recipes
  FOR SELECT USING (auth.uid() = user_id);

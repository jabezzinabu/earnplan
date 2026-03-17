CREATE TABLE public.waitlist (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL,
  plan_interest TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.waitlist ENABLE ROW LEVEL SECURITY;

-- Anyone can join the waitlist
CREATE POLICY "Anyone can insert into waitlist" ON public.waitlist
  FOR INSERT TO anon, authenticated
  WITH CHECK (true);

-- Only authenticated admins could read (placeholder - no admin role needed yet)
CREATE POLICY "Authenticated users can view waitlist" ON public.waitlist
  FOR SELECT TO authenticated
  USING (true);
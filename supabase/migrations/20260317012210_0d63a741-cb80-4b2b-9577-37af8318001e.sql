
CREATE TABLE public.offer_analyses (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  company_name TEXT NOT NULL DEFAULT '',
  role_title TEXT NOT NULL DEFAULT '',
  base_salary NUMERIC NOT NULL,
  ote NUMERIC NOT NULL,
  annual_quota NUMERIC NOT NULL,
  commission_model TEXT NOT NULL DEFAULT 'tiered',
  segment TEXT NOT NULL DEFAULT 'Mid-Market',
  industry TEXT NOT NULL DEFAULT 'HR/HCM',
  sales_motion TEXT NOT NULL DEFAULT 'Mixed inbound/outbound',
  acv NUMERIC NOT NULL DEFAULT 50000,
  win_rate NUMERIC NOT NULL DEFAULT 0.25,
  meeting_to_opp_rate NUMERIC NOT NULL DEFAULT 0.50,
  score_snapshot JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.offer_analyses ENABLE ROW LEVEL SECURITY;

-- Anyone can view offers (public candidate view)
CREATE POLICY "Anyone can view offer analyses"
  ON public.offer_analyses FOR SELECT
  USING (true);

-- Authenticated users can create
CREATE POLICY "Authenticated users can create offer analyses"
  ON public.offer_analyses FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Owners can update
CREATE POLICY "Users can update their own offer analyses"
  ON public.offer_analyses FOR UPDATE
  USING (auth.uid() = user_id);

-- Owners can delete
CREATE POLICY "Users can delete their own offer analyses"
  ON public.offer_analyses FOR DELETE
  USING (auth.uid() = user_id);

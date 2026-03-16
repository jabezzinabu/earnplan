CREATE TABLE public.shared_scores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  score integer NOT NULL,
  label text NOT NULL,
  sub_scores jsonb NOT NULL DEFAULT '{}'::jsonb,
  summary_bullets jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.shared_scores ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view shared scores"
  ON public.shared_scores FOR SELECT
  USING (true);

CREATE POLICY "Anyone can insert shared scores"
  ON public.shared_scores FOR INSERT
  WITH CHECK (true);
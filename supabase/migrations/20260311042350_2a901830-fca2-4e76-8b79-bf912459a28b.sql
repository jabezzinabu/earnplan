
-- ══════════════════════════════════════════════
-- EarnPlan Phase 2: Full Database Schema
-- ══════════════════════════════════════════════

-- 1. Role enum
CREATE TYPE public.app_role AS ENUM ('rep', 'manager');

-- 2. Updated_at trigger function
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- 3. Profiles table
CREATE TABLE public.profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT,
  email TEXT,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own profile" ON public.profiles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own profile" ON public.profiles FOR UPDATE USING (auth.uid() = user_id);

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (user_id, display_name, email, avatar_url)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', ''),
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'avatar_url', '')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 4. User roles table (separate from profiles per security rules)
CREATE TABLE public.user_roles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role app_role NOT NULL,
  UNIQUE (user_id, role)
);

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own roles" ON public.user_roles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own role" ON public.user_roles FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Security definer function to check roles
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role
  )
$$;

-- 5. Teams table
CREATE TABLE public.teams (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  manager_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.teams ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Managers can view their teams" ON public.teams FOR SELECT USING (auth.uid() = manager_id);
CREATE POLICY "Managers can create teams" ON public.teams FOR INSERT WITH CHECK (auth.uid() = manager_id);
CREATE POLICY "Managers can update their teams" ON public.teams FOR UPDATE USING (auth.uid() = manager_id);

-- 6. Team members
CREATE TABLE public.team_members (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  team_id UUID NOT NULL REFERENCES public.teams(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE (team_id, user_id)
);

ALTER TABLE public.team_members ENABLE ROW LEVEL SECURITY;

-- Members can see their own membership; managers can see their team members
CREATE POLICY "Users can view their own memberships" ON public.team_members FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Managers can view team members" ON public.team_members FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.teams WHERE teams.id = team_members.team_id AND teams.manager_id = auth.uid())
);
CREATE POLICY "Managers can add team members" ON public.team_members FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.teams WHERE teams.id = team_members.team_id AND teams.manager_id = auth.uid())
);
CREATE POLICY "Managers can remove team members" ON public.team_members FOR DELETE USING (
  EXISTS (SELECT 1 FROM public.teams WHERE teams.id = team_members.team_id AND teams.manager_id = auth.uid())
);

-- 7. Income goals
CREATE TABLE public.income_goals (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  target_amount NUMERIC NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.income_goals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own goals" ON public.income_goals FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create their own goals" ON public.income_goals FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own goals" ON public.income_goals FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Managers can view team member goals" ON public.income_goals FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.team_members tm
    JOIN public.teams t ON t.id = tm.team_id
    WHERE tm.user_id = income_goals.user_id AND t.manager_id = auth.uid()
  )
);

CREATE TRIGGER update_income_goals_updated_at BEFORE UPDATE ON public.income_goals
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 8. Comp plans
CREATE TABLE public.comp_plans (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  base_salary NUMERIC NOT NULL,
  ote NUMERIC NOT NULL,
  annual_quota NUMERIC NOT NULL,
  commission_model TEXT NOT NULL DEFAULT 'simple' CHECK (commission_model IN ('simple', 'tiered')),
  simple_rate NUMERIC NOT NULL DEFAULT 0.10,
  tiers JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.comp_plans ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own comp plans" ON public.comp_plans FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create their own comp plans" ON public.comp_plans FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own comp plans" ON public.comp_plans FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Managers can view team member comp plans" ON public.comp_plans FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.team_members tm
    JOIN public.teams t ON t.id = tm.team_id
    WHERE tm.user_id = comp_plans.user_id AND t.manager_id = auth.uid()
  )
);

CREATE TRIGGER update_comp_plans_updated_at BEFORE UPDATE ON public.comp_plans
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 9. Sales assumptions
CREATE TABLE public.sales_assumptions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  acv NUMERIC NOT NULL,
  win_rate NUMERIC NOT NULL,
  meeting_to_opp_rate NUMERIC NOT NULL,
  coverage_multiple NUMERIC NOT NULL DEFAULT 3,
  sales_cycle_days INTEGER NOT NULL DEFAULT 90,
  segment TEXT NOT NULL DEFAULT 'Mid-Market',
  industry TEXT NOT NULL DEFAULT 'HR/HCM',
  sales_motion TEXT NOT NULL DEFAULT 'Mostly outbound',
  working_weeks_per_year INTEGER NOT NULL DEFAULT 48,
  working_days_per_week INTEGER NOT NULL DEFAULT 5,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.sales_assumptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own assumptions" ON public.sales_assumptions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create their own assumptions" ON public.sales_assumptions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own assumptions" ON public.sales_assumptions FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Managers can view team member assumptions" ON public.sales_assumptions FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.team_members tm
    JOIN public.teams t ON t.id = tm.team_id
    WHERE tm.user_id = sales_assumptions.user_id AND t.manager_id = auth.uid()
  )
);

CREATE TRIGGER update_sales_assumptions_updated_at BEFORE UPDATE ON public.sales_assumptions
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 10. Performance data (weekly tracking)
CREATE TABLE public.performance_data (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  week_start DATE NOT NULL,
  meetings_held INTEGER NOT NULL DEFAULT 0,
  opps_created INTEGER NOT NULL DEFAULT 0,
  opps_closed_won INTEGER NOT NULL DEFAULT 0,
  revenue_closed NUMERIC NOT NULL DEFAULT 0,
  source TEXT NOT NULL DEFAULT 'manual' CHECK (source IN ('manual', 'sync')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE (user_id, week_start)
);

ALTER TABLE public.performance_data ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own performance" ON public.performance_data FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own performance" ON public.performance_data FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own performance" ON public.performance_data FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Managers can view team member performance" ON public.performance_data FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM public.team_members tm
    JOIN public.teams t ON t.id = tm.team_id
    WHERE tm.user_id = performance_data.user_id AND t.manager_id = auth.uid()
  )
);

-- 11. Scenarios
CREATE TABLE public.scenarios (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  assumptions_snapshot JSONB NOT NULL DEFAULT '{}'::jsonb,
  projected_income NUMERIC,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.scenarios ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own scenarios" ON public.scenarios FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create their own scenarios" ON public.scenarios FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own scenarios" ON public.scenarios FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own scenarios" ON public.scenarios FOR DELETE USING (auth.uid() = user_id);

-- 12. Shared plans (shareable read-only links)
CREATE TABLE public.shared_plans (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  share_token TEXT NOT NULL UNIQUE DEFAULT encode(gen_random_bytes(16), 'hex'),
  plan_snapshot JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.shared_plans ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own shared plans" ON public.shared_plans FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create shared plans" ON public.shared_plans FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Anyone can view shared plans by token" ON public.shared_plans FOR SELECT USING (true);
CREATE POLICY "Users can delete their own shared plans" ON public.shared_plans FOR DELETE USING (auth.uid() = user_id);

-- Indexes
CREATE INDEX idx_team_members_team ON public.team_members(team_id);
CREATE INDEX idx_team_members_user ON public.team_members(user_id);
CREATE INDEX idx_performance_data_user_week ON public.performance_data(user_id, week_start);
CREATE INDEX idx_shared_plans_token ON public.shared_plans(share_token);

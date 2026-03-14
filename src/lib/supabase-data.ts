import { supabase } from "@/integrations/supabase/client";
import type {
  CommissionPlan,
  SalesAssumptions,
  EarnPlanProfile,
  WeeklyPerformance,
  ExecutionPlan,
} from "@/types/calculator";
import { isProfileCorrupted } from "./income-plan";

// ── Save profile data to Supabase ──

 export async function saveProfileToSupabase(
  userId: string,
  profile: EarnPlanProfile
) {
  // Upsert income goal
  const { error: goalErr } = await supabase
    .from("income_goals")
    .upsert(
      { user_id: userId, target_amount: profile.incomeGoal },
      { onConflict: "user_id" }
    );

  // Need to handle the case where there's no unique constraint on user_id for income_goals
  // Let's do delete + insert pattern instead
  if (goalErr) {
    await supabase.from("income_goals").delete().eq("user_id", userId);
    await supabase.from("income_goals").insert({
      user_id: userId,
      target_amount: profile.incomeGoal,
    });
  }

  // Upsert comp plan
  const compData = {
    user_id: userId,
    base_salary: profile.compPlan.baseSalary,
    ote: profile.compPlan.ote,
    annual_quota: profile.compPlan.annualQuota,
    commission_model: profile.compPlan.model,
    simple_rate: profile.compPlan.simpleRate,
    tiers: JSON.parse(JSON.stringify(profile.compPlan.tiers)),
  };

  const { error: compErr } = await supabase
    .from("comp_plans")
    .upsert(compData, { onConflict: "user_id" });
  if (compErr) {
    await supabase.from("comp_plans").delete().eq("user_id", userId);
    await supabase.from("comp_plans").insert(compData);
  }

  // Upsert sales assumptions
  const assumData = {
    user_id: userId,
    acv: profile.assumptions.acv,
    win_rate: profile.assumptions.winRate,
    meeting_to_opp_rate: profile.assumptions.meetingToOppRate,
    coverage_multiple: profile.assumptions.coverageMultiple,
    sales_cycle_days: profile.assumptions.salesCycleDays,
    segment: profile.assumptions.segment,
    industry: profile.assumptions.industry,
    sales_motion: profile.assumptions.salesMotion,
    working_weeks_per_year: profile.assumptions.workingWeeksPerYear,
    working_days_per_week: profile.assumptions.workingDaysPerWeek,
  };

  const { error: assumErr } = await supabase
    .from("sales_assumptions")
    .upsert(assumData, { onConflict: "user_id" });
  if (assumErr) {
    await supabase.from("sales_assumptions").delete().eq("user_id", userId);
    await supabase.from("sales_assumptions").insert(assumData);
  }
}

// ── Load profile from Supabase ──

export async function loadProfileFromSupabase(
  userId: string
): Promise<EarnPlanProfile | null> {
  const [goalRes, compRes, assumRes] = await Promise.all([
    supabase.from("income_goals").select("*").eq("user_id", userId).order("created_at", { ascending: false }).limit(1).single(),
    supabase.from("comp_plans").select("*").eq("user_id", userId).order("created_at", { ascending: false }).limit(1).single(),
    supabase.from("sales_assumptions").select("*").eq("user_id", userId).order("created_at", { ascending: false }).limit(1).single(),
  ]);

  if (!goalRes.data || !compRes.data || !assumRes.data) return null;

  const cp = compRes.data;
  const sa = assumRes.data;

  // Restore Infinity in tier maxAttainment (lost during JSON serialization)
  const rawTiers = (cp.tiers as any[]) || [];
  const sanitizedTiers = rawTiers.map((t: any) => ({
    ...t,
    maxAttainment: (t.maxAttainment == null || t.maxAttainment >= 999) ? Infinity : Number(t.maxAttainment),
    minAttainment: Number(t.minAttainment),
    rate: Number(t.rate),
  }));

  const rawWinRate = Number(sa.win_rate);
  const rawMeetingToOppRate = Number(sa.meeting_to_opp_rate);

  const profile: EarnPlanProfile = {
    incomeGoal: Number(goalRes.data.target_amount),
    compPlan: {
      baseSalary: Number(cp.base_salary),
      ote: Number(cp.ote),
      model: cp.commission_model as "simple" | "tiered",
      simpleRate: Number(cp.simple_rate),
      tiers: sanitizedTiers,
      annualQuota: Number(cp.annual_quota),
    },
    assumptions: {
      acv: Number(sa.acv),
      winRate: rawWinRate > 1 ? rawWinRate / 100 : rawWinRate,
      meetingToOppRate: rawMeetingToOppRate > 1 ? rawMeetingToOppRate / 100 : rawMeetingToOppRate,
      coverageMultiple: Number(sa.coverage_multiple),
      salesCycleDays: Number(sa.sales_cycle_days),
      segment: sa.segment as any,
      industry: sa.industry as any,
      salesMotion: sa.sales_motion as any,
      workingWeeksPerYear: Number(sa.working_weeks_per_year),
      workingDaysPerWeek: Number(sa.working_days_per_week),
    },
  };

  // Check for corrupted data
  if (isProfileCorrupted(profile)) {
    await resetProfileInSupabase(userId);
    return null;
  }

  return profile;
}

// ── Reset profile in Supabase ──

export async function resetProfileInSupabase(userId: string): Promise<void> {
  await Promise.all([
    supabase.from("income_goals").delete().eq("user_id", userId),
    supabase.from("comp_plans").delete().eq("user_id", userId),
    supabase.from("sales_assumptions").delete().eq("user_id", userId),
  ]);
}

// ── Weekly performance ──

export async function saveWeeklyToSupabase(
  userId: string,
  data: WeeklyPerformance
) {
  await supabase.from("performance_data").upsert(
    {
      user_id: userId,
      week_start: data.weekStart,
      meetings_held: data.meetingsHeld,
      opps_created: data.oppsCreated,
      revenue_closed: data.revenueClosed,
      source: "manual",
    },
    { onConflict: "user_id,week_start" }
  );
}

export async function loadWeeklyFromSupabase(
  userId: string
): Promise<WeeklyPerformance[]> {
  const { data } = await supabase
    .from("performance_data")
    .select("*")
    .eq("user_id", userId)
    .order("week_start", { ascending: true });

  if (!data) return [];
  return data.map((d) => ({
    weekStart: d.week_start,
    meetingsHeld: d.meetings_held,
    oppsCreated: d.opps_created,
    revenueClosed: Number(d.revenue_closed),
  }));
}

// ── Shared plans ──

export async function createSharedPlan(
  userId: string,
  snapshot: {
    profile: EarnPlanProfile;
    executionPlan: ExecutionPlan;
  }
): Promise<string | null> {
  const { data, error } = await supabase
    .from("shared_plans")
    .insert({
      user_id: userId,
      plan_snapshot: snapshot as any,
    })
    .select("share_token")
    .single();

  if (error || !data) return null;
  return data.share_token;
}

// ── Scenarios ──

export interface SavedScenario {
  id: string;
  name: string;
  created_at: string;
  projected_income: number | null;
  assumptions_snapshot: {
    profile: EarnPlanProfile;
    executionPlan: ExecutionPlan;
  };
}

export async function saveScenarioToSupabase(
  userId: string,
  name: string,
  profile: EarnPlanProfile,
  executionPlan: ExecutionPlan
): Promise<string | null> {
  const { data, error } = await supabase
    .from("scenarios")
    .insert({
      user_id: userId,
      name,
      projected_income: executionPlan.incomeGoal,
      assumptions_snapshot: { profile, executionPlan } as any,
    })
    .select("id")
    .single();

  if (error || !data) return null;
  return data.id;
}

export async function loadScenariosFromSupabase(
  userId: string
): Promise<SavedScenario[]> {
  const { data } = await supabase
    .from("scenarios")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (!data) return [];
  return data.map((d) => ({
    id: d.id,
    name: d.name,
    created_at: d.created_at,
    projected_income: d.projected_income ? Number(d.projected_income) : null,
    assumptions_snapshot: d.assumptions_snapshot as any,
  }));
}

export async function deleteScenarioFromSupabase(id: string): Promise<void> {
  await supabase.from("scenarios").delete().eq("id", id);
}

export async function duplicateScenarioInSupabase(
  userId: string,
  scenario: SavedScenario
): Promise<string | null> {
  const { data, error } = await supabase
    .from("scenarios")
    .insert({
      user_id: userId,
      name: `${scenario.name} (copy)`,
      projected_income: scenario.projected_income,
      assumptions_snapshot: scenario.assumptions_snapshot as any,
    })
    .select("id")
    .single();

  if (error || !data) return null;
  return data.id;
}

export async function loadSharedPlan(
  token: string
): Promise<{
  profile: EarnPlanProfile;
  executionPlan: ExecutionPlan;
} | null> {
  const { data } = await supabase
    .from("shared_plans")
    .select("plan_snapshot")
    .eq("share_token", token)
    .single();

  if (!data) return null;
  return data.plan_snapshot as any;
}

// ── Manager: load team data ──

export async function loadTeamMembers(managerId: string) {
  // Get manager's team
  const { data: teams } = await supabase
    .from("teams")
    .select("id, name")
    .eq("manager_id", managerId)
    .limit(1)
    .single();

  if (!teams) return { team: null, members: [] };

  const { data: members } = await supabase
    .from("team_members")
    .select(`
      user_id,
      profiles!inner(display_name, email, avatar_url)
    `)
    .eq("team_id", teams.id);

  return { team: teams, members: members || [] };
}

export async function loadTeamMemberProfiles(memberUserIds: string[]) {
  if (memberUserIds.length === 0) return [];

  const results = await Promise.all(
    memberUserIds.map(async (uid) => {
      const profile = await loadProfileFromSupabase(uid);
      const weekly = await loadWeeklyFromSupabase(uid);
      return { userId: uid, profile, weeklyData: weekly };
    })
  );

  return results.filter((r) => r.profile !== null);
}

export async function createTeam(managerId: string, name: string) {
  const { data, error } = await supabase
    .from("teams")
    .insert({ manager_id: managerId, name })
    .select()
    .single();
  return { data, error };
}

export async function addTeamMember(teamId: string, memberEmail: string) {
  // Find user by email in profiles
  const { data: profile } = await supabase
    .from("profiles")
    .select("user_id")
    .eq("email", memberEmail)
    .single();

  if (!profile) return { error: "User not found" };

  const { error } = await supabase
    .from("team_members")
    .insert({ team_id: teamId, user_id: profile.user_id });

  return { error: error?.message || null };
}

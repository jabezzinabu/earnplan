import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import AppLayout from "@/components/layout/AppLayout";
import { useAuth } from "@/contexts/AuthContext";
import {
  loadTeamMembers,
  loadTeamMemberProfiles,
  createTeam,
  addTeamMember,
} from "@/lib/supabase-data";
import {
  reverseEngineerPlan,
  getProjectedEarnings,
  calculatePaceStatus,
  formatDollar,
  scenarioDelta,
} from "@/lib/income-plan";
import { EarnPlanProfile, WeeklyPerformance, PaceStatus } from "@/types/calculator";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Users, Lightbulb, Plus, UserPlus, TrendingUp } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { DashboardHeaderSkeleton, TeamTableSkeleton } from "@/components/ui/skeleton-cards";

interface TeamMemberData {
  userId: string;
  profile: EarnPlanProfile;
  weeklyData: WeeklyPerformance[];
  displayName: string;
}

const STATUS_EMOJI: Record<PaceStatus, string> = {
  "on-pace": "🟢",
  "slightly-behind": "🟡",
  "off-pace": "🔴",
};

export default function ManagerDashboard() {
  const { user, userRole } = useAuth();
  const navigate = useNavigate();
  const [team, setTeam] = useState<{ id: string; name: string } | null>(null);
  const [members, setMembers] = useState<TeamMemberData[]>([]);
  const [loading, setLoading] = useState(true);
  const [teamImpact, setTeamImpact] = useState(false);
  const [teamSize, setTeamSize] = useState(6);
  const [newTeamName, setNewTeamName] = useState("My Team");
  const [newMemberEmail, setNewMemberEmail] = useState("");

  useEffect(() => {
    if (!user) return;
    if (userRole !== "manager") {
      navigate("/dashboard");
      return;
    }
    loadData();
  }, [user, userRole]);

  const loadData = async () => {
    if (!user) return;
    setLoading(true);
    const { team: t, members: m } = await loadTeamMembers(user.id);
    setTeam(t);

    if (m && m.length > 0) {
      const uids = m.map((mem: any) => mem.user_id);
      const profiles = await loadTeamMemberProfiles(uids);
      const enriched: TeamMemberData[] = profiles.map((p) => {
        const memberInfo = m.find((mem: any) => mem.user_id === p.userId) as any;
        return {
          userId: p.userId,
          profile: p.profile!,
          weeklyData: p.weeklyData,
          displayName: memberInfo?.profiles?.display_name || memberInfo?.profiles?.email || "Rep",
        };
      });
      setMembers(enriched);
    }
    setLoading(false);
  };

  const handleCreateTeam = async () => {
    if (!user) return;
    const { data, error } = await createTeam(user.id, newTeamName);
    if (error) {
      toast({ title: "Error", description: "Could not create team", variant: "destructive" });
    } else {
      setTeam(data);
      toast({ title: "Team created!" });
    }
  };

  const handleAddMember = async () => {
    if (!team) return;
    const { error } = await addTeamMember(team.id, newMemberEmail);
    if (error) {
      toast({ title: "Error", description: error, variant: "destructive" });
    } else {
      toast({ title: "Member added!" });
      setNewMemberEmail("");
      loadData();
    }
  };

  // Aggregates
  const teamQuota = useMemo(
    () => members.reduce((s, m) => s + m.profile.compPlan.annualQuota, 0),
    [members]
  );
  const teamGoal = useMemo(
    () => members.reduce((s, m) => s + m.profile.incomeGoal, 0),
    [members]
  );

  const memberStats = useMemo(
    () =>
      members.map((m) => {
        const plan = reverseEngineerPlan(
          m.profile.incomeGoal,
          m.profile.compPlan,
          m.profile.assumptions
        );
        const projected = getProjectedEarnings(m.profile, m.weeklyData, plan);
        const status = calculatePaceStatus(projected, m.profile.incomeGoal);
        const meetingPace =
          m.weeklyData.length > 0
            ? Math.round(
                (m.weeklyData.reduce((s, w) => s + w.meetingsHeld, 0) /
                  m.weeklyData.length /
                  Math.ceil(plan.weeklyMeetings)) *
                  100
              )
            : 0;
        return { ...m, plan, projected, status, meetingPace };
      }),
    [members]
  );

  const statusCounts = useMemo(() => {
    const counts = { "on-pace": 0, "slightly-behind": 0, "off-pace": 0 };
    memberStats.forEach((m) => counts[m.status]++);
    return counts;
  }, [memberStats]);

  // Coaching insight: +1 meeting/rep/week revenue delta
  const coachingDelta = useMemo(() => {
    let totalDelta = 0;
    members.forEach((m) => {
      const plan = reverseEngineerPlan(
        m.profile.incomeGoal,
        m.profile.compPlan,
        m.profile.assumptions
      );
      const current = getProjectedEarnings(m.profile, m.weeklyData, plan);
      const withExtra = scenarioDelta(
        m.profile.compPlan,
        m.profile.assumptions,
        Math.ceil(plan.weeklyMeetings),
        { meetingsDelta: 1 }
      );
      totalDelta += withExtra - current;
    });
    return totalDelta;
  }, [members]);

  if (loading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <p className="text-muted-foreground">Loading team data...</p>
        </div>
      </AppLayout>
    );
  }

  if (!team) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card p-8 max-w-md w-full text-center space-y-6"
          >
            <Users className="w-12 h-12 text-primary mx-auto" />
            <h2 className="text-xl font-bold text-foreground">Create Your Team</h2>
            <p className="text-sm text-muted-foreground">
              Set up your team to view rep income plans and coaching insights.
            </p>
            <div className="input-group text-left">
              <Label>Team Name</Label>
              <Input
                value={newTeamName}
                onChange={(e) => setNewTeamName(e.target.value)}
              />
            </div>
            <Button onClick={handleCreateTeam} className="w-full">
              <Plus className="w-4 h-4 mr-2" />
              Create Team
            </Button>
          </motion.div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-5 md:p-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-wider text-muted-foreground mb-1">
                {team.name}
              </p>
              <p className="text-lg font-bold text-foreground">Team Dashboard</p>
            </div>
            <div className="flex items-center gap-4 text-sm">
              <span className="text-muted-foreground">
                Quota: <span className="text-foreground font-mono">{formatDollar(teamQuota)}</span>
              </span>
              <span className="text-muted-foreground">
                Goal: <span className="text-primary font-mono">{formatDollar(teamGoal)}</span>
              </span>
            </div>
          </div>

          {/* Status summary */}
          <div className="flex items-center gap-4 mt-4 pt-4 border-t border-border/30">
            <span className="text-sm">
              🟢 {statusCounts["on-pace"]}
            </span>
            <span className="text-sm">
              🟡 {statusCounts["slightly-behind"]}
            </span>
            <span className="text-sm">
              🔴 {statusCounts["off-pace"]}
            </span>
            <div className="ml-auto">
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm" className="gap-1.5">
                    <UserPlus className="w-4 h-4" />
                    Add Rep
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle>Add Team Member</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 py-2">
                    <div className="input-group">
                      <Label>Rep Email</Label>
                      <Input
                        value={newMemberEmail}
                        onChange={(e) => setNewMemberEmail(e.target.value)}
                        placeholder="rep@company.com"
                      />
                    </div>
                    <Button onClick={handleAddMember} className="w-full">
                      Add Member
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </motion.div>

        {/* Rep Overview Table */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card overflow-hidden"
        >
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border/30">
                  <th className="text-left p-4 text-xs uppercase tracking-wider text-muted-foreground font-medium">Rep</th>
                  <th className="text-right p-4 text-xs uppercase tracking-wider text-muted-foreground font-medium">Income Goal</th>
                  <th className="text-right p-4 text-xs uppercase tracking-wider text-muted-foreground font-medium">Projected</th>
                  <th className="text-center p-4 text-xs uppercase tracking-wider text-muted-foreground font-medium">Status</th>
                  <th className="text-right p-4 text-xs uppercase tracking-wider text-muted-foreground font-medium">Meeting Pace</th>
                </tr>
              </thead>
              <tbody>
                {memberStats.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-muted-foreground">
                      No team members yet. Add reps to see their progress.
                    </td>
                  </tr>
                ) : (
                  memberStats.map((m) => (
                    <tr key={m.userId} className="border-b border-border/20 last:border-0">
                      <td className="p-4 font-medium text-foreground">{m.displayName}</td>
                      <td className="p-4 text-right font-mono text-foreground">{formatDollar(m.profile.incomeGoal)}</td>
                      <td className="p-4 text-right font-mono text-foreground">{formatDollar(m.projected)}</td>
                      <td className="p-4 text-center">{STATUS_EMOJI[m.status]}</td>
                      <td className="p-4 text-right font-mono text-foreground">{m.meetingPace}%</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </motion.div>

        {/* Team Impact Toggle + Coaching Insight */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Team Impact */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="glass-card p-5"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="section-title flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-primary" />
                Team Impact View
              </h3>
              <div className="flex items-center gap-2">
                <Switch checked={teamImpact} onCheckedChange={setTeamImpact} />
                <span className="text-xs text-muted-foreground">
                  {teamImpact ? "ON" : "OFF"}
                </span>
              </div>
            </div>

            {teamImpact && (
              <div className="space-y-4">
                <div className="input-group">
                  <Label>Team Size</Label>
                  <Input
                    type="number"
                    value={teamSize}
                    onChange={(e) => setTeamSize(Number(e.target.value))}
                    min={1}
                    max={100}
                  />
                </div>

                <div className="space-y-2">
                  {[
                    { label: "Revenue Target", value: formatDollar(teamQuota * (teamSize / Math.max(members.length, 1))) },
                    {
                      label: "Total Meetings/Year",
                      value: Math.round(
                        memberStats.reduce((s, m) => s + m.plan.meetingsRequired, 0) *
                          (teamSize / Math.max(members.length, 1))
                      ).toLocaleString(),
                    },
                    {
                      label: "Total Pipeline Req",
                      value: formatDollar(
                        memberStats.reduce((s, m) => s + m.plan.monthlyPipeline * 12, 0) *
                          (teamSize / Math.max(members.length, 1))
                      ),
                    },
                  ].map((row) => (
                    <div key={row.label} className="flex items-center justify-between py-2 border-b border-border/20 last:border-0">
                      <span className="text-sm text-muted-foreground">{row.label}</span>
                      <span className="font-mono font-semibold text-foreground">{row.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {!teamImpact && (
              <p className="text-sm text-muted-foreground">
                Toggle on to see team-wide execution metrics multiplied by team size.
              </p>
            )}
          </motion.div>

          {/* Coaching Insight */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="glass-card p-5"
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-accent/20 flex items-center justify-center shrink-0">
                <Lightbulb className="w-5 h-5 text-accent" />
              </div>
              <div>
                <h3 className="section-title mb-2">Coaching Insight</h3>
                <p className="text-foreground leading-relaxed">
                  One additional meeting per rep per week would increase projected team revenue by{" "}
                  <span className="text-primary font-bold font-mono">
                    +{formatDollar(coachingDelta)}
                  </span>
                </p>
                <p className="text-xs text-muted-foreground mt-2">
                  Based on {members.length} rep{members.length !== 1 ? "s" : ""} currently tracked
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </AppLayout>
  );
}

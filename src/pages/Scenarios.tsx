import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  loadScenariosFromSupabase,
  deleteScenarioFromSupabase,
  duplicateScenarioInSupabase,
  SavedScenario,
} from "@/lib/supabase-data";
import { formatCurrency, formatNumber } from "@/lib/calculations";
import { useAuth } from "@/contexts/AuthContext";
import AppLayout from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Trash2, Copy, ArrowRight, ArrowLeft, Layers } from "lucide-react";
import { toast } from "sonner";

export default function ScenariosPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [scenarios, setScenarios] = useState<SavedScenario[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = async () => {
    if (!user) {
      setScenarios([]);
      setLoading(false);
      return;
    }
    const data = await loadScenariosFromSupabase(user.id);
    setScenarios(data);
    setLoading(false);
  };

  useEffect(() => {
    refresh();
  }, [user]);

  const handleDelete = async (id: string) => {
    await deleteScenarioFromSupabase(id);
    await refresh();
    toast.info("Scenario deleted");
  };

  const handleDuplicate = async (s: SavedScenario) => {
    if (!user) return;
    await duplicateScenarioInSupabase(user.id, s);
    await refresh();
    toast.success("Scenario duplicated");
  };

  const handleLoad = (s: SavedScenario) => {
    // Store the profile in sessionStorage so Dashboard can pick it up
    const snapshot = s.assumptions_snapshot;
    if (snapshot?.profile) {
      sessionStorage.setItem("load-earnplan-profile", JSON.stringify(snapshot.profile));
    }
    navigate("/dashboard");
  };

  if (loading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center py-20">
          <p className="text-muted-foreground">Loading scenarios…</p>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-foreground flex items-center gap-2">
              <Layers className="w-5 h-5 text-primary" />
              Saved Scenarios
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Manage and compare your income planning scenarios
            </p>
          </div>
        </div>

        {scenarios.length === 0 ? (
          <div className="glass-card p-12 text-center">
            <Layers className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">No saved scenarios yet.</p>
            <p className="text-sm text-muted-foreground mt-1">
              Complete the income planning flow to save your first scenario.
            </p>
            <Button variant="outline" className="mt-4" onClick={() => navigate("/onboarding")}>
              Create a Plan
            </Button>
          </div>
        ) : (
          <div className="glass-card overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="border-border/50 hover:bg-transparent">
                  <TableHead>Name</TableHead>
                  <TableHead className="text-right">Income Goal</TableHead>
                  <TableHead className="text-right">ACV</TableHead>
                  <TableHead className="text-right">Win Rate</TableHead>
                  <TableHead className="text-right">Mtgs/Wk</TableHead>
                  <TableHead className="text-right">Projected</TableHead>
                  <TableHead className="text-right">Created</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {scenarios.map((s) => {
                  const snap = s.assumptions_snapshot;
                  const profile = snap?.profile;
                  const plan = snap?.executionPlan;
                  return (
                    <TableRow key={s.id} className="border-border/30">
                      <TableCell className="font-medium">{s.name}</TableCell>
                      <TableCell className="text-right font-mono text-sm">
                        {profile ? formatCurrency(profile.incomeGoal) : "—"}
                      </TableCell>
                      <TableCell className="text-right font-mono text-sm">
                        {profile ? formatCurrency(profile.assumptions.acv) : "—"}
                      </TableCell>
                      <TableCell className="text-right font-mono text-sm">
                        {profile
                          ? `${(profile.assumptions.winRate * 100).toFixed(0)}%`
                          : "—"}
                      </TableCell>
                      <TableCell className="text-right font-mono text-sm">
                        {plan ? formatNumber(plan.weeklyMeetings) : "—"}
                      </TableCell>
                      <TableCell className="text-right font-mono text-sm">
                        {s.projected_income
                          ? formatCurrency(s.projected_income)
                          : "—"}
                      </TableCell>
                      <TableCell className="text-right text-xs text-muted-foreground">
                        {new Date(s.created_at).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button variant="ghost" size="sm" onClick={() => handleLoad(s)} title="Load">
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => handleDuplicate(s)} title="Duplicate">
                            <Copy className="w-3.5 h-3.5" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => handleDelete(s.id)} title="Delete">
                            <Trash2 className="w-3.5 h-3.5 text-destructive" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </AppLayout>
  );
}

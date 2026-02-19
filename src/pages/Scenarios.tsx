import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Scenario } from "@/types/calculator";
import { loadScenarios, deleteScenario, saveScenario } from "@/lib/scenarios";
import { calculate, formatCurrency, formatNumber } from "@/lib/calculations";
import AppLayout from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Trash2, Copy, ArrowRight, Layers } from "lucide-react";
import { toast } from "sonner";

export default function ScenariosPage() {
  const [scenarios, setScenarios] = useState<Scenario[]>(loadScenarios);
  const navigate = useNavigate();

  const handleDelete = (id: string) => {
    deleteScenario(id);
    setScenarios(loadScenarios());
    toast.info("Scenario deleted");
  };

  const handleDuplicate = (s: Scenario) => {
    saveScenario(`${s.name} (copy)`, s.inputs);
    setScenarios(loadScenarios());
    toast.success("Scenario duplicated");
  };

  const handleLoad = (s: Scenario) => {
    // Store in sessionStorage so Index can pick it up
    sessionStorage.setItem("load-scenario", JSON.stringify(s.inputs));
    navigate("/");
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-foreground flex items-center gap-2">
              <Layers className="w-5 h-5 text-primary" />
              Saved Scenarios
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Manage and compare your sales planning scenarios
            </p>
          </div>
        </div>

        {scenarios.length === 0 ? (
          <div className="glass-card p-12 text-center">
            <Layers className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">No saved scenarios yet.</p>
            <p className="text-sm text-muted-foreground mt-1">
              Go to the Calculator and save your first scenario.
            </p>
            <Button variant="outline" className="mt-4" onClick={() => navigate("/")}>
              Go to Calculator
            </Button>
          </div>
        ) : (
          <div className="glass-card overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="border-border/50 hover:bg-transparent">
                  <TableHead>Name</TableHead>
                  <TableHead className="text-right">Quota</TableHead>
                  <TableHead className="text-right">ACV</TableHead>
                  <TableHead className="text-right">Attainment</TableHead>
                  <TableHead className="text-right">Deals/Mo</TableHead>
                  <TableHead className="text-right">Opps/Mo</TableHead>
                  <TableHead className="text-right">Mtgs/Wk</TableHead>
                  <TableHead className="text-right">Created</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {scenarios.map((s) => {
                  const o = calculate(s.inputs);
                  return (
                    <TableRow key={s.id} className="border-border/30">
                      <TableCell className="font-medium">{s.name}</TableCell>
                      <TableCell className="text-right font-mono text-sm">
                        {formatCurrency(s.inputs.annualQuota)}
                      </TableCell>
                      <TableCell className="text-right font-mono text-sm">
                        {formatCurrency(s.inputs.acv)}
                      </TableCell>
                      <TableCell className="text-right font-mono text-sm">
                        {((s.inputs.quotaAttainment || 1) * 100).toFixed(0)}%
                      </TableCell>
                      <TableCell className="text-right font-mono text-sm">
                        {formatNumber(o.closedWon.perMonth)}
                      </TableCell>
                      <TableCell className="text-right font-mono text-sm">
                        {formatNumber(o.qualifiedOpps.countPerMonth)}
                      </TableCell>
                      <TableCell className="text-right font-mono text-sm">
                        {formatNumber(o.meetings.perWeek)}
                      </TableCell>
                      <TableCell className="text-right text-xs text-muted-foreground">
                        {new Date(s.createdAt).toLocaleDateString()}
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

import { useState } from "react";
import { CalculatorInputs, CalculatorOutputs, Scenario } from "@/types/calculator";
import { calculate, formatCurrency, formatNumber } from "@/lib/calculations";
import { loadScenarios, saveScenario, deleteScenario } from "@/lib/scenarios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Save, FolderOpen, Trash2, GitCompare, Copy } from "lucide-react";
import { toast } from "sonner";

interface Props {
  inputs: CalculatorInputs;
  outputs: CalculatorOutputs;
  onLoadScenario: (inputs: CalculatorInputs) => void;
}

export default function ScenarioBar({ inputs, outputs, onLoadScenario }: Props) {
  const [scenarios, setScenarios] = useState<Scenario[]>(loadScenarios);
  const [saveName, setSaveName] = useState("");
  const [saveOpen, setSaveOpen] = useState(false);
  const [loadOpen, setLoadOpen] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const handleSave = () => {
    if (!saveName.trim()) return;
    saveScenario(saveName.trim(), inputs);
    setScenarios(loadScenarios());
    setSaveName("");
    setSaveOpen(false);
    toast.success(`Scenario "${saveName}" saved`);
  };

  const handleDelete = (id: string) => {
    deleteScenario(id);
    setScenarios(loadScenarios());
    toast.info("Scenario deleted");
  };

  const handleLoad = (s: Scenario) => {
    onLoadScenario(s.inputs);
    setLoadOpen(false);
    toast.success(`Loaded "${s.name}"`);
  };

  const toggleCompare = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : prev.length < 3 ? [...prev, id] : prev
    );
  };

  const copyTargets = () => {
    const lines = [
      `📊 Weekly Sales Targets`,
      `• Deals/month: ${formatNumber(outputs.closedWon.perMonth)}`,
      `• Opps/month: ${formatNumber(outputs.qualifiedOpps.countPerMonth)}`,
      `• Meetings/week: ${formatNumber(outputs.meetings.perWeek)}`,
      `• Total outbound/day: ${formatNumber(outputs.outbound.totalPerDay, 0)}`,
      ``,
      `Outbound breakdown (per day):`,
      `• Calls: ${formatNumber(outputs.outbound.channels.calls.activityPerDay, 0)}`,
      `• Emails: ${formatNumber(outputs.outbound.channels.emails.activityPerDay, 0)}`,
      `• LinkedIn: ${formatNumber(outputs.outbound.channels.linkedin.activityPerDay, 0)}`,
      `• Drop-ins: ${formatNumber(outputs.outbound.channels.dropins.activityPerDay, 0)}`,
    ];
    navigator.clipboard.writeText(lines.join("\n"));
    toast.success("Targets copied to clipboard!");
  };

  const comparedScenarios = scenarios.filter((s) => selectedIds.includes(s.id));

  return (
    <div className="flex flex-wrap items-center gap-2">
      {/* Save */}
      <Dialog open={saveOpen} onOpenChange={setSaveOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm" className="gap-1.5">
            <Save className="w-3.5 h-3.5" /> Save
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader><DialogTitle>Save Scenario</DialogTitle></DialogHeader>
          <div className="flex gap-2">
            <Input
              placeholder="e.g., Paycor AE Q1"
              value={saveName}
              onChange={(e) => setSaveName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSave()}
            />
            <Button onClick={handleSave}>Save</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Load */}
      <Dialog open={loadOpen} onOpenChange={setLoadOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm" className="gap-1.5">
            <FolderOpen className="w-3.5 h-3.5" /> Load
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader><DialogTitle>Load Scenario</DialogTitle></DialogHeader>
          {scenarios.length === 0 ? (
            <p className="text-sm text-muted-foreground">No saved scenarios yet.</p>
          ) : (
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {scenarios.map((s) => (
                <div key={s.id} className="flex items-center justify-between p-2 rounded-md bg-secondary/50">
                  <button onClick={() => handleLoad(s)} className="text-sm font-medium text-left flex-1 hover:text-primary transition-colors">
                    {s.name}
                  </button>
                  <Button variant="ghost" size="sm" onClick={() => handleDelete(s.id)}>
                    <Trash2 className="w-3.5 h-3.5 text-destructive" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Compare */}
      <Dialog open={compareOpen} onOpenChange={setCompareOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm" className="gap-1.5" disabled={scenarios.length < 2}>
            <GitCompare className="w-3.5 h-3.5" /> Compare
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-2xl">
          <DialogHeader><DialogTitle>Compare Scenarios</DialogTitle></DialogHeader>
          <p className="text-xs text-muted-foreground mb-3">Select up to 3 scenarios to compare.</p>
          <div className="flex flex-wrap gap-2 mb-4">
            {scenarios.map((s) => (
              <Button
                key={s.id}
                size="sm"
                variant={selectedIds.includes(s.id) ? "default" : "outline"}
                onClick={() => toggleCompare(s.id)}
              >
                {s.name}
              </Button>
            ))}
          </div>
          {comparedScenarios.length >= 2 && (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-2 text-muted-foreground">Metric</th>
                    {comparedScenarios.map((s) => (
                      <th key={s.id} className="text-right py-2 font-medium">{s.name}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[
                    { label: "Quota", fn: (i: CalculatorInputs) => formatCurrency(i.annualQuota) },
                    { label: "ACV", fn: (i: CalculatorInputs) => formatCurrency(i.acv) },
                    { label: "Deals/Mo", fn: (i: CalculatorInputs) => formatNumber(calculate(i).closedWon.perMonth) },
                    { label: "Opps/Mo", fn: (i: CalculatorInputs) => formatNumber(calculate(i).qualifiedOpps.countPerMonth) },
                    { label: "Meetings/Wk", fn: (i: CalculatorInputs) => formatNumber(calculate(i).meetings.perWeek) },
                    { label: "Outbound/Day", fn: (i: CalculatorInputs) => formatNumber(calculate(i).outbound.totalPerDay, 0) },
                  ].map((row) => (
                    <tr key={row.label} className="border-b border-border/50">
                      <td className="py-2 text-muted-foreground">{row.label}</td>
                      {comparedScenarios.map((s) => (
                        <td key={s.id} className="py-2 text-right font-mono">{row.fn(s.inputs)}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Copy */}
      <Button variant="outline" size="sm" className="gap-1.5" onClick={copyTargets}>
        <Copy className="w-3.5 h-3.5" /> Copy Targets
      </Button>
    </div>
  );
}

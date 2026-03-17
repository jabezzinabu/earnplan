import { useState, useCallback } from "react";
import { CommissionPlan } from "@/types/calculator";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import TierEditor from "@/components/commission/TierEditor";
import { DollarSign, Target, BarChart3, Settings, Briefcase, TrendingUp } from "lucide-react";
import { deriveCommissionRates } from "@/lib/commission";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

export type OnboardingMode = "planning" | "evaluating";

interface Props {
  plan: CommissionPlan;
  onChange: (plan: CommissionPlan) => void;
  mode: OnboardingMode;
  onModeChange: (mode: OnboardingMode) => void;
}

type Path = "quick" | "rates" | "custom";

const fmt$ = (v: number) =>
  "$" + v.toLocaleString("en-US", { maximumFractionDigits: 0 });
const fmtPct = (v: number) => `${(v * 100).toFixed(1)}%`;

const paths = [
  {
    id: "quick" as Path,
    icon: Target,
    title: "Quick Setup",
    desc: "Just OTE & quota.",
    badge: "RECOMMENDED",
    badgeClass: "bg-primary/20 text-primary",
  },
  {
    id: "rates" as Path,
    icon: BarChart3,
    title: "I Know My Rates",
    desc: "Enter your tiers.",
    badge: null,
    badgeClass: "",
  },
  {
    id: "custom" as Path,
    icon: Settings,
    title: "Custom",
    desc: "",
    badge: "PRO",
    badgeClass: "bg-muted text-muted-foreground",
  },
];

export default function StepCompPlan({ plan, onChange, mode, onModeChange }: Props) {
  const [selectedPath, setSelectedPath] = useState<Path>("quick");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const variableTarget = plan.ote - plan.baseSalary;
  const rates = deriveCommissionRates(plan.baseSalary, plan.ote, plan.annualQuota);

  const validate = useCallback(
    (field: string, value: number) => {
      const next = { ...errors };
      delete next[field];
      if (field === "baseSalary" && value <= 0) next.baseSalary = "Base salary must be greater than 0";
      if (field === "ote" && value <= plan.baseSalary) next.ote = "OTE must be greater than base salary";
      if (field === "annualQuota" && value <= 0) next.annualQuota = "Annual quota must be greater than 0";
      if (field === "simpleRate" && (value <= 0 || value >= 100)) next.simpleRate = "Rate must be between 0 and 100";
      setErrors(next);
    },
    [errors, plan.baseSalary]
  );

  const updateQuick = <K extends keyof CommissionPlan>(key: K, value: CommissionPlan[K]) => {
    const updated = { ...plan, [key]: value };
    if (key === "baseSalary" || key === "ote" || key === "annualQuota") {
      const r = deriveCommissionRates(updated.baseSalary, updated.ote, updated.annualQuota);
      updated.simpleRate = r.simpleRate;
      updated.tiers = r.tiers;
    }
    onChange(updated);
  };

  const updateRates = <K extends keyof CommissionPlan>(key: K, value: CommissionPlan[K]) => {
    const updated = { ...plan, [key]: value };
    if (key === "baseSalary" || key === "ote" || key === "annualQuota") {
      const r = deriveCommissionRates(updated.baseSalary, updated.ote, updated.annualQuota);
      updated.simpleRate = r.simpleRate;
      updated.tiers = r.tiers;
    }
    onChange(updated);
  };

  const renderLivePreview = (useDerived: boolean) => {
    const tiers = useDerived ? rates.tiers : plan.tiers;
    const baseRate = useDerived ? rates.simpleRate : plan.simpleRate;
    const variable = plan.ote - plan.baseSalary;

    return (
      <div className="bg-secondary/30 rounded-lg p-3 space-y-1.5 border border-border/50">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          Estimated Comp Structure
        </p>
        <div className="font-mono text-xs space-y-0.5">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Variable at target:</span>
            <span className="text-foreground font-semibold">{fmt$(Math.max(0, variable))}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Base rate:</span>
            <span className="text-foreground font-semibold">{fmtPct(baseRate)}</span>
          </div>
          {plan.model === "tiered" && (
            <>
              <div className="border-t border-border/50 my-1.5" />
              <p className="text-[10px] text-muted-foreground">
                {useDerived ? "Tiers (auto):" : "Tiers:"}
              </p>
              {tiers.map((t, i) => (
                <div key={i} className="flex justify-between text-[11px]">
                  <span className="text-muted-foreground">
                    {Math.round(t.minAttainment * 100)}–
                    {t.maxAttainment === Infinity ? "∞" : `${Math.round(t.maxAttainment * 100)}%`}
                  </span>
                  <span className="text-foreground">
                    {fmtPct(t.rate)}
                    {i > 0 && rates.simpleRate > 0 && (
                      <span className="text-muted-foreground ml-1">
                        ({(t.rate / rates.simpleRate).toFixed(1)}×)
                      </span>
                    )}
                  </span>
                </div>
              ))}
            </>
          )}
        </div>
        {useDerived && (
          <p className="text-[10px] text-muted-foreground italic">
            ⓘ Estimated from OTE & quota. Refine with "I Know My Rates".
          </p>
        )}
      </div>
    );
  };

  const renderBaseFields = (update: typeof updateQuick) => (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-1">
          <Label className="text-xs">Base Salary</Label>
          <Input
            type="number"
            value={plan.baseSalary}
            onChange={(e) => update("baseSalary", Number(e.target.value))}
            onBlur={(e) => validate("baseSalary", Number(e.target.value))}
            step={5000}
            className="h-9"
          />
          {errors.baseSalary && <p className="text-[10px] text-destructive">{errors.baseSalary}</p>}
        </div>
        <div className="space-y-1">
          <Label className="text-xs">OTE</Label>
          <Input
            type="number"
            value={plan.ote}
            onChange={(e) => update("ote", Number(e.target.value))}
            onBlur={(e) => validate("ote", Number(e.target.value))}
            step={5000}
            className="h-9"
          />
          {errors.ote && <p className="text-[10px] text-destructive">{errors.ote}</p>}
        </div>
      </div>
      <div className="space-y-1">
        <Label className="text-xs">Annual Quota</Label>
        <Input
          type="number"
          value={plan.annualQuota}
          onChange={(e) => update("annualQuota", Number(e.target.value))}
          onBlur={(e) => validate("annualQuota", Number(e.target.value))}
          step={50000}
          className="h-9"
        />
        {errors.annualQuota && <p className="text-[10px] text-destructive">{errors.annualQuota}</p>}
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      {/* Context Selector */}
      <div className="space-y-2">
        <p className="text-xs font-medium text-muted-foreground text-center uppercase tracking-wider">
          What are you doing today?
        </p>
        <div className="grid grid-cols-2 gap-2 max-w-sm mx-auto">
          <button
            onClick={() => onModeChange("planning")}
            className={cn(
              "rounded-xl border-2 p-3 text-left transition-all duration-200",
              mode === "planning"
                ? "border-primary bg-primary/5"
                : "border-border/50 hover:border-border"
            )}
          >
            <TrendingUp className="w-4 h-4 text-primary mb-1" />
            <p className="text-xs font-semibold text-foreground leading-tight">Planning my income</p>
            <p className="text-[9px] text-muted-foreground mt-0.5">At my current job</p>
          </button>
          <button
            onClick={() => onModeChange("evaluating")}
            className={cn(
              "rounded-xl border-2 p-3 text-left transition-all duration-200",
              mode === "evaluating"
                ? "border-primary bg-primary/5"
                : "border-border/50 hover:border-border"
            )}
          >
            <Briefcase className="w-4 h-4 text-primary mb-1" />
            <p className="text-xs font-semibold text-foreground leading-tight">Evaluating a job offer</p>
            <p className="text-[9px] text-muted-foreground mt-0.5">See what it's really worth</p>
          </button>
        </div>
      </div>

      {/* Compact header */}
      <div className="text-center space-y-1">
        <div className="w-10 h-10 md:w-14 md:h-14 rounded-xl bg-primary/20 flex items-center justify-center mx-auto mb-2">
          <DollarSign className="w-5 h-5 md:w-7 md:h-7 text-primary" />
        </div>
        <h2 className="text-xl md:text-3xl font-bold text-foreground">
          {mode === "evaluating" ? "Enter the offer details" : "Map your comp plan"}
        </h2>
        <p className="text-muted-foreground text-xs md:text-sm">
          {mode === "evaluating"
            ? "We'll show you what this offer is really worth."
            : "How well do you know your commission structure?"}
        </p>
      </div>

      {/* Path Selector */}
      <div className="grid grid-cols-3 gap-1.5 md:gap-2 mx-auto max-w-md">
        {paths.map((p) => (
          <button
            key={p.id}
            onClick={() => setSelectedPath(p.id)}
            className={cn(
              "relative rounded-xl border-2 p-2 md:p-3 text-left transition-all duration-200 cursor-pointer",
              selectedPath === p.id
                ? "border-primary bg-primary/5"
                : "border-border/50 hover:border-border"
            )}
          >
            <p.icon className="w-4 h-4 md:w-5 md:h-5 text-primary mb-1" />
            <p className="text-[11px] md:text-xs font-semibold text-foreground leading-tight">{p.title}</p>
            <p className="text-[9px] md:text-[10px] text-muted-foreground leading-snug mt-0.5 hidden md:block">{p.desc}</p>
            {p.badge && (
              <span
                className={cn(
                  "absolute top-1 right-1 text-[7px] md:text-[8px] font-bold uppercase tracking-wider px-1 py-0.5 rounded-full",
                  p.badgeClass
                )}
              >
                {p.badge}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Path Content */}
      <div className="max-w-md mx-auto">
        {selectedPath === "quick" && (
          <div className="space-y-3 md:space-y-5 animate-in fade-in duration-300">
            {renderBaseFields(updateQuick)}

            <div className="space-y-1.5">
              <Label className="text-xs">Commission Model</Label>
              <Tabs
                value={plan.model}
                onValueChange={(v) => updateQuick("model", v as "simple" | "tiered")}
              >
                <TabsList className="w-full h-8">
                  <TabsTrigger value="simple" className="flex-1 text-xs h-7">Simple %</TabsTrigger>
                  <TabsTrigger value="tiered" className="flex-1 text-xs h-7">Tiered</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>

            {renderLivePreview(true)}
          </div>
        )}

        {selectedPath === "rates" && (
          <div className="space-y-3 md:space-y-5 animate-in fade-in duration-300">
            {renderBaseFields(updateRates)}

            <div className="space-y-1.5">
              <Label className="text-xs">Commission Model</Label>
              <Tabs
                value={plan.model}
                onValueChange={(v) => updateRates("model", v as "simple" | "tiered")}
              >
                <TabsList className="w-full h-8">
                  <TabsTrigger value="simple" className="flex-1 text-xs h-7">Simple %</TabsTrigger>
                  <TabsTrigger value="tiered" className="flex-1 text-xs h-7">Tiered</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>

            {plan.model === "simple" ? (
              <div className="space-y-1">
                <Label className="text-xs">Commission Rate (%)</Label>
                <Input
                  type="number"
                  value={Math.round(plan.simpleRate * 100)}
                  onChange={(e) => {
                    const updated = { ...plan, simpleRate: Number(e.target.value) / 100 };
                    onChange(updated);
                  }}
                  onBlur={(e) => validate("simpleRate", Number(e.target.value))}
                  step={1}
                  min={0}
                  className="h-9"
                />
                {errors.simpleRate && <p className="text-[10px] text-destructive">{errors.simpleRate}</p>}
                <p className="text-[10px] text-muted-foreground">
                  ⓘ Applied to all revenue regardless of attainment
                </p>
              </div>
            ) : (
              <TierEditor
                tiers={plan.tiers}
                onChange={(tiers) => {
                  const updated = { ...plan, tiers };
                  onChange(updated);
                }}
              />
            )}

            {renderLivePreview(false)}
          </div>
        )}

        {selectedPath === "custom" && (
          <div className="animate-in fade-in duration-300">
            <div className="rounded-xl border border-border/50 bg-secondary/20 p-4 md:p-6 text-center space-y-3">
              <Settings className="w-8 h-8 text-muted-foreground mx-auto" />
              <h3 className="text-base font-semibold text-foreground">Advanced Comp Structures</h3>
              <p className="text-xs text-muted-foreground">Coming soon in EarnPlan Pro:</p>
              <ul className="text-xs text-muted-foreground space-y-1 text-left max-w-xs mx-auto">
                <li>• Multi-product commission rates</li>
                <li>• Quota relief / ramp schedules</li>
                <li>• Draw against commission</li>
                <li>• SPIFs and bonus layers</li>
                <li>• Territory splits</li>
              </ul>
              <div className="flex flex-col sm:flex-row gap-2 justify-center pt-1">
                <Button
                  variant="outline"
                  size="sm"
                  className="text-xs h-8"
                  onClick={() => {
                    toast({ title: "You're on the list!", description: "We'll notify you when Pro launches." });
                  }}
                >
                  Join the waitlist
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedPath("quick")}
                  className="text-primary text-xs h-8"
                >
                  Use Quick Setup instead →
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

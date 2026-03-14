import { useState, useCallback } from "react";
import { CommissionPlan } from "@/types/calculator";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import TierEditor from "@/components/commission/TierEditor";
import { DollarSign, Target, BarChart3, Settings } from "lucide-react";
import { deriveCommissionRates } from "@/lib/commission";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

interface Props {
  plan: CommissionPlan;
  onChange: (plan: CommissionPlan) => void;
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
    desc: "Just OTE & quota. We'll figure out the rest.",
    badge: "RECOMMENDED",
    badgeClass: "bg-primary/20 text-primary",
  },
  {
    id: "rates" as Path,
    icon: BarChart3,
    title: "I Know My Rates",
    desc: "I know my tier rates and breakpoints.",
    badge: null,
    badgeClass: "",
  },
  {
    id: "custom" as Path,
    icon: Settings,
    title: "My Plan Is Custom",
    desc: "",
    badge: "PRO",
    badgeClass: "bg-muted text-muted-foreground",
  },
];

export default function StepCompPlan({ plan, onChange }: Props) {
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
    // Always auto-derive in quick mode
    if (key === "baseSalary" || key === "ote" || key === "annualQuota") {
      const r = deriveCommissionRates(updated.baseSalary, updated.ote, updated.annualQuota);
      updated.simpleRate = r.simpleRate;
      updated.tiers = r.tiers;
    }
    onChange(updated);
  };

  const updateRates = <K extends keyof CommissionPlan>(key: K, value: CommissionPlan[K]) => {
    const updated = { ...plan, [key]: value };
    // Only auto-derive when base fields change, not when rates are manually edited
    if (key === "baseSalary" || key === "ote" || key === "annualQuota") {
      const r = deriveCommissionRates(updated.baseSalary, updated.ote, updated.annualQuota);
      updated.simpleRate = r.simpleRate;
      updated.tiers = r.tiers;
    }
    onChange(updated);
  };

  const LivePreview = ({ useDerived }: { useDerived: boolean }) => {
    const tiers = useDerived ? rates.tiers : plan.tiers;
    const baseRate = useDerived ? rates.simpleRate : plan.simpleRate;
    const variable = plan.ote - plan.baseSalary;

    return (
      <div className="bg-secondary/30 rounded-lg p-4 space-y-2 border border-border/50">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Your Estimated Comp Structure
        </p>
        <div className="font-mono text-sm space-y-1">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Variable at target:</span>
            <span className="text-foreground font-semibold">{fmt$(Math.max(0, variable))}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Base commission rate:</span>
            <span className="text-foreground font-semibold">{fmtPct(baseRate)}</span>
          </div>
          {plan.model === "tiered" && (
            <>
              <div className="border-t border-border/50 my-2" />
              <p className="text-xs text-muted-foreground">
                {useDerived ? "Accelerator tiers (auto-generated):" : "Accelerator tiers:"}
              </p>
              {tiers.map((t, i) => (
                <div key={i} className="flex justify-between text-xs">
                  <span className="text-muted-foreground">
                    {Math.round(t.minAttainment * 100)}–
                    {t.maxAttainment === Infinity ? "∞" : `${Math.round(t.maxAttainment * 100)}%`} quota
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
          <p className="text-[11px] text-muted-foreground italic mt-2">
            ⓘ These are estimated from your OTE and quota. You can refine them with "I Know My Rates".
          </p>
        )}
      </div>
    );
  };

  const BaseFields = ({ update }: { update: typeof updateQuick }) => (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label>Base Salary</Label>
          <Input
            type="number"
            value={plan.baseSalary}
            onChange={(e) => update("baseSalary", Number(e.target.value))}
            onBlur={(e) => validate("baseSalary", Number(e.target.value))}
            step={5000}
          />
          {errors.baseSalary && <p className="text-xs text-destructive">{errors.baseSalary}</p>}
        </div>
        <div className="space-y-1.5">
          <Label>OTE</Label>
          <Input
            type="number"
            value={plan.ote}
            onChange={(e) => update("ote", Number(e.target.value))}
            onBlur={(e) => validate("ote", Number(e.target.value))}
            step={5000}
          />
          {errors.ote && <p className="text-xs text-destructive">{errors.ote}</p>}
          <p className="text-[11px] text-muted-foreground">ⓘ Your total expected pay at 100% quota</p>
        </div>
      </div>
      <div className="space-y-1.5">
        <Label>Annual Quota</Label>
        <Input
          type="number"
          value={plan.annualQuota}
          onChange={(e) => update("annualQuota", Number(e.target.value))}
          onBlur={(e) => validate("annualQuota", Number(e.target.value))}
          step={50000}
        />
        {errors.annualQuota && <p className="text-xs text-destructive">{errors.annualQuota}</p>}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="w-14 h-14 rounded-2xl bg-primary/20 flex items-center justify-center mx-auto mb-4">
          <DollarSign className="w-7 h-7 text-primary" />
        </div>
        <h2 className="text-2xl md:text-3xl font-bold text-foreground">
          Let's map your comp plan
        </h2>
        <p className="text-muted-foreground text-sm">
          How well do you know your commission structure?
        </p>
      </div>

      {/* Path Selector */}
      <div className="grid grid-cols-3 gap-2 max-w-md mx-auto">
        {paths.map((p) => (
          <button
            key={p.id}
            onClick={() => setSelectedPath(p.id)}
            className={cn(
              "relative rounded-xl border-2 p-3 text-left transition-all duration-200 cursor-pointer",
              selectedPath === p.id
                ? "border-primary bg-primary/5"
                : "border-border/50 hover:border-border"
            )}
          >
            <p.icon className="w-5 h-5 text-primary mb-1.5" />
            <p className="text-xs font-semibold text-foreground leading-tight">{p.title}</p>
            <p className="text-[10px] text-muted-foreground leading-snug mt-0.5">{p.desc}</p>
            {p.badge && (
              <span
                className={cn(
                  "absolute top-1.5 right-1.5 text-[8px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full",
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
          <div className="space-y-5 animate-in fade-in duration-300">
            <BaseFields update={updateQuick} />

            <div className="space-y-2">
              <Label>Commission Model</Label>
              <Tabs
                value={plan.model}
                onValueChange={(v) => updateQuick("model", v as "simple" | "tiered")}
              >
                <TabsList className="w-full">
                  <TabsTrigger value="simple" className="flex-1">Simple %</TabsTrigger>
                  <TabsTrigger value="tiered" className="flex-1">Tiered Accelerators</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>

            <LivePreview useDerived={true} />
          </div>
        )}

        {selectedPath === "rates" && (
          <div className="space-y-5 animate-in fade-in duration-300">
            <BaseFields update={updateRates} />

            <div className="space-y-2">
              <Label>Commission Model</Label>
              <Tabs
                value={plan.model}
                onValueChange={(v) => updateRates("model", v as "simple" | "tiered")}
              >
                <TabsList className="w-full">
                  <TabsTrigger value="simple" className="flex-1">Simple %</TabsTrigger>
                  <TabsTrigger value="tiered" className="flex-1">Tiered Accelerators</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>

            {plan.model === "simple" ? (
              <div className="space-y-1.5">
                <Label>Commission Rate (%)</Label>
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
                />
                {errors.simpleRate && <p className="text-xs text-destructive">{errors.simpleRate}</p>}
                <p className="text-[11px] text-muted-foreground">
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

            <LivePreview useDerived={false} />
          </div>
        )}

        {selectedPath === "custom" && (
          <div className="space-y-5 animate-in fade-in duration-300">
            <div className="rounded-xl border border-border/50 bg-secondary/20 p-6 text-center space-y-4">
              <Settings className="w-10 h-10 text-muted-foreground mx-auto" />
              <h3 className="text-lg font-semibold text-foreground">Advanced Comp Structures</h3>
              <p className="text-sm text-muted-foreground">Coming soon in EarnPlan Pro:</p>
              <ul className="text-sm text-muted-foreground space-y-1.5 text-left max-w-xs mx-auto">
                <li>• Multi-product commission rates</li>
                <li>• Quota relief / ramp schedules</li>
                <li>• Draw against commission</li>
                <li>• SPIFs and bonus layers</li>
                <li>• Territory splits</li>
              </ul>
              <div className="flex flex-col sm:flex-row gap-2 justify-center pt-2">
                <Button
                  variant="outline"
                  size="sm"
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
                  className="text-primary"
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

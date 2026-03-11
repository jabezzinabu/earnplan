import { CommissionPlan } from "@/types/calculator";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import TierEditor from "@/components/commission/TierEditor";
import { DollarSign } from "lucide-react";
import { deriveCommissionRates } from "@/lib/commission";

interface Props {
  plan: CommissionPlan;
  onChange: (plan: CommissionPlan) => void;
}

const fmt$ = (v: number) => "$" + v.toLocaleString("en-US", { maximumFractionDigits: 0 });

export default function StepCompPlan({ plan, onChange }: Props) {
  const variableTarget = plan.ote - plan.baseSalary;

  const update = <K extends keyof CommissionPlan>(key: K, value: CommissionPlan[K]) => {
    const updated = { ...plan, [key]: value };
    // Auto-derive rates when base/OTE/quota change
    if (key === "baseSalary" || key === "ote" || key === "annualQuota") {
      const rates = deriveCommissionRates(updated.baseSalary, updated.ote, updated.annualQuota);
      updated.simpleRate = rates.simpleRate;
      updated.tiers = rates.tiers;
    }
    onChange(updated);
  };

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <div className="w-14 h-14 rounded-2xl bg-primary/20 flex items-center justify-center mx-auto mb-4">
          <DollarSign className="w-7 h-7 text-primary" />
        </div>
        <h2 className="text-2xl md:text-3xl font-bold text-foreground">
          Let's map your comp plan
        </h2>
        <p className="text-muted-foreground text-sm">
          Enter your compensation details to model your earnings.
        </p>
      </div>

      <div className="max-w-md mx-auto space-y-5">
        <div className="grid grid-cols-2 gap-3">
          <div className="input-group">
            <Label>Base Salary</Label>
            <Input
              type="number"
              value={plan.baseSalary}
              onChange={(e) => update("baseSalary", Number(e.target.value))}
              step={5000}
            />
          </div>
          <div className="input-group">
            <Label>OTE</Label>
            <Input
              type="number"
              value={plan.ote}
              onChange={(e) => update("ote", Number(e.target.value))}
              step={5000}
            />
          </div>
        </div>

        <div className="input-group">
          <Label>Annual Quota</Label>
          <Input
            type="number"
            value={plan.annualQuota}
            onChange={(e) => update("annualQuota", Number(e.target.value))}
            step={50000}
          />
        </div>

        <p className="formula-text text-center">
          Variable at target = {fmt$(variableTarget)}
        </p>

        <div className="space-y-3">
          <Label>Commission Model</Label>
          <Tabs
            value={plan.model}
            onValueChange={(v) => update("model", v as "simple" | "tiered")}
          >
            <TabsList className="w-full">
              <TabsTrigger value="simple" className="flex-1">Simple %</TabsTrigger>
              <TabsTrigger value="tiered" className="flex-1">Tiered Accelerators</TabsTrigger>
            </TabsList>
          </Tabs>

          {plan.model === "simple" ? (
            <div className="input-group">
              <Label>Commission Rate (%)</Label>
              <Input
                type="number"
                value={Math.round(plan.simpleRate * 100)}
                onChange={(e) => update("simpleRate", Number(e.target.value) / 100)}
                step={1}
                min={0}
              />
              <p className="formula-text">
                At 100%: {fmt$(plan.annualQuota * plan.simpleRate)} variable
              </p>
            </div>
          ) : (
            <TierEditor
              tiers={plan.tiers}
              onChange={(tiers) => update("tiers", tiers)}
            />
          )}
        </div>
      </div>
    </div>
  );
}

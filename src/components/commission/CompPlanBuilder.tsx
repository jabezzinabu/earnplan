import { CommissionPlan } from "@/types/calculator";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import TierEditor from "./TierEditor";

interface Props {
  plan: CommissionPlan;
  attainment: number;
  onChange: (plan: CommissionPlan) => void;
  onAttainmentChange: (v: number) => void;
}

const fmt$ = (v: number) =>
  "$" + v.toLocaleString("en-US", { maximumFractionDigits: 0 });

export default function CompPlanBuilder({ plan, attainment, onChange, onAttainmentChange }: Props) {
  const variableTarget = plan.ote - plan.baseSalary;

  const update = <K extends keyof CommissionPlan>(key: K, value: CommissionPlan[K]) =>
    onChange({ ...plan, [key]: value });

  return (
    <div className="space-y-5">
      {/* Salary */}
      <div className="space-y-3">
        <h3 className="section-title">Compensation</h3>
        <div className="grid grid-cols-2 gap-3">
          <div className="input-group">
            <Label>Base Salary</Label>
            <Input
              type="number"
              value={plan.baseSalary}
              onChange={(e) => update("baseSalary", Number(e.target.value))}
              className="h-8 text-xs"
              step={5000}
            />
          </div>
          <div className="input-group">
            <Label>OTE</Label>
            <Input
              type="number"
              value={plan.ote}
              onChange={(e) => update("ote", Number(e.target.value))}
              className="h-8 text-xs"
              step={5000}
            />
          </div>
        </div>
        <p className="formula-text">
          Variable at target = {fmt$(variableTarget)}
        </p>
      </div>

      {/* Quota */}
      <div className="input-group">
        <Label>Annual Quota</Label>
        <Input
          type="number"
          value={plan.annualQuota}
          onChange={(e) => update("annualQuota", Number(e.target.value))}
          className="h-8 text-xs"
          step={50000}
        />
      </div>

      {/* Model */}
      <div className="space-y-3">
        <h3 className="section-title">Commission Model</h3>
        <Tabs
          value={plan.model}
          onValueChange={(v) => update("model", v as "simple" | "tiered")}
        >
          <TabsList className="w-full h-8">
            <TabsTrigger value="simple" className="flex-1 text-xs">Simple %</TabsTrigger>
            <TabsTrigger value="tiered" className="flex-1 text-xs">Tiered Accelerators</TabsTrigger>
          </TabsList>
        </Tabs>

        {plan.model === "simple" ? (
          <div className="input-group">
            <Label>Commission Rate</Label>
            <Input
              type="number"
              value={Math.round(plan.simpleRate * 100)}
              onChange={(e) => update("simpleRate", Number(e.target.value) / 100)}
              className="h-8 text-xs"
              step={1}
              min={0}
              placeholder="%"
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

      {/* Attainment Slider */}
      <div className="space-y-2">
        <h3 className="section-title">Projected Attainment</h3>
        <div className="flex items-center gap-3">
          <Slider
            value={[attainment * 100]}
            onValueChange={([v]) => onAttainmentChange(v / 100)}
            min={50}
            max={200}
            step={5}
            className="flex-1"
          />
          <span className="metric-value text-lg w-16 text-right">
            {Math.round(attainment * 100)}%
          </span>
        </div>
      </div>
    </div>
  );
}

import { CommissionTier } from "@/types/calculator";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Plus, Trash2 } from "lucide-react";

interface Props {
  tiers: CommissionTier[];
  onChange: (tiers: CommissionTier[]) => void;
}

export default function TierEditor({ tiers, onChange }: Props) {
  const updateTier = (idx: number, field: keyof CommissionTier, value: number) => {
    const updated = tiers.map((t, i) =>
      i === idx ? { ...t, [field]: value } : t
    );
    onChange(updated);
  };

  const addTier = () => {
    const last = tiers[tiers.length - 1];
    const newMin = last ? (last.maxAttainment === Infinity ? last.minAttainment + 0.25 : last.maxAttainment) : 0;
    onChange([
      ...tiers.slice(0, -1).map((t) => ({ ...t })),
      ...(last && last.maxAttainment === Infinity
        ? [{ ...last, maxAttainment: newMin }]
        : tiers.slice(-1).map((t) => ({ ...t }))),
      { minAttainment: newMin, maxAttainment: Infinity, rate: (last?.rate ?? 0.08) + 0.04 },
    ]);
  };

  const removeTier = (idx: number) => {
    if (tiers.length <= 1) return;
    const updated = tiers.filter((_, i) => i !== idx);
    // Make last tier uncapped
    updated[updated.length - 1] = { ...updated[updated.length - 1], maxAttainment: Infinity };
    onChange(updated);
  };

  const fmt = (v: number) => (v === Infinity ? "∞" : `${Math.round(v * 100)}%`);

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-[1fr_1fr_1fr_28px] gap-1.5 text-[10px] uppercase tracking-wider text-muted-foreground px-1">
        <span>From</span>
        <span>To</span>
        <span>Rate</span>
        <span />
      </div>
      {tiers.map((tier, idx) => (
        <div key={idx} className="grid grid-cols-[1fr_1fr_1fr_28px] gap-1.5 items-center">
          <Input
            type="number"
            value={Math.round(tier.minAttainment * 100)}
            onChange={(e) => updateTier(idx, "minAttainment", Number(e.target.value) / 100)}
            className="h-8 text-xs"
            min={0}
            step={5}
            placeholder="%"
          />
          <div className="h-8 flex items-center text-xs text-muted-foreground px-2 bg-secondary/30 rounded-md border border-border/50">
            {fmt(tier.maxAttainment)}
          </div>
          <Input
            type="number"
            value={Math.round(tier.rate * 100)}
            onChange={(e) => updateTier(idx, "rate", Number(e.target.value) / 100)}
            className="h-8 text-xs"
            min={0}
            step={1}
            placeholder="%"
          />
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-muted-foreground hover:text-destructive"
            onClick={() => removeTier(idx)}
            disabled={tiers.length <= 1}
          >
            <Trash2 className="w-3 h-3" />
          </Button>
        </div>
      ))}
      <Button
        variant="outline"
        size="sm"
        className="w-full h-7 text-xs"
        onClick={addTier}
      >
        <Plus className="w-3 h-3 mr-1" /> Add Tier
      </Button>
    </div>
  );
}

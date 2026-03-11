import { Input } from "@/components/ui/input";
import { Target } from "lucide-react";

interface Props {
  value: number;
  onChange: (v: number) => void;
}

export default function StepIncomeGoal({ value, onChange }: Props) {
  return (
    <div className="space-y-8 text-center">
      <div className="space-y-2">
        <div className="w-14 h-14 rounded-2xl bg-primary/20 flex items-center justify-center mx-auto mb-4">
          <Target className="w-7 h-7 text-primary" />
        </div>
        <h2 className="text-2xl md:text-3xl font-bold text-foreground">
          What do you want to earn this year?
        </h2>
        <p className="text-muted-foreground text-sm max-w-md mx-auto">
          This is your anchor. Every calculation flows from this number.
        </p>
      </div>

      <div className="max-w-xs mx-auto">
        <div className="relative">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-bold text-primary">
            $
          </span>
          <Input
            type="number"
            value={value || ""}
            onChange={(e) => onChange(Number(e.target.value))}
            className="h-16 text-2xl font-bold text-center pl-10 pr-4 bg-secondary/50 border-border"
            placeholder="200,000"
            step={10000}
            min={0}
          />
        </div>
        <p className="text-xs text-muted-foreground mt-2">Annual total compensation target</p>
      </div>
    </div>
  );
}

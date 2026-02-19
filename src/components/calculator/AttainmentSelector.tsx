import { useState } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Rocket } from "lucide-react";

interface Props {
  value: number;
  onChange: (value: number) => void;
}

const ATTAINMENT_OPTIONS = [
  { label: "100%", value: 1.0 },
  { label: "125%", value: 1.25 },
  { label: "150%", value: 1.5 },
];

export default function AttainmentSelector({ value, onChange }: Props) {
  const isPreset = ATTAINMENT_OPTIONS.some((o) => o.value === value);
  const [mode, setMode] = useState<string>(isPreset ? String(value) : "custom");
  const [customValue, setCustomValue] = useState(isPreset ? 200 : value * 100);

  const handleSelect = (v: string) => {
    setMode(v);
    if (v === "custom") {
      onChange(customValue / 100);
    } else {
      onChange(parseFloat(v));
    }
  };

  const handleCustom = (raw: string) => {
    const n = parseFloat(raw);
    if (!isNaN(n) && n > 0 && n <= 500) {
      setCustomValue(n);
      onChange(n / 100);
    }
  };

  return (
    <div className="input-group">
      <Label className="flex items-center gap-1.5">
        <Rocket className="w-3 h-3" />
        Attainment Goal
        {value > 1 && (
          <Badge variant="outline" className="ml-1 text-[10px] border-primary text-primary">
            {(value * 100).toFixed(0)}%
          </Badge>
        )}
      </Label>
      <div className="flex gap-2">
        <Select value={mode} onValueChange={handleSelect}>
          <SelectTrigger className="flex-1">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {ATTAINMENT_OPTIONS.map((o) => (
              <SelectItem key={o.value} value={String(o.value)}>
                {o.label}
              </SelectItem>
            ))}
            <SelectItem value="custom">Custom</SelectItem>
          </SelectContent>
        </Select>
        {mode === "custom" && (
          <Input
            type="number"
            className="w-20"
            value={customValue}
            onChange={(e) => handleCustom(e.target.value)}
            placeholder="%"
          />
        )}
      </div>
    </div>
  );
}

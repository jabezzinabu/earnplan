import { SalesAssumptions, Segment, Industry, SalesMotion } from "@/types/calculator";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { SEGMENTS, INDUSTRIES, SALES_MOTIONS, COVERAGE_OPTIONS, SEGMENT_DEFAULTS } from "@/lib/presets";
import { BarChart3, HelpCircle } from "lucide-react";

interface Props {
  assumptions: SalesAssumptions;
  onChange: (a: SalesAssumptions) => void;
}

export default function StepAssumptions({ assumptions, onChange }: Props) {
  const update = <K extends keyof SalesAssumptions>(key: K, value: SalesAssumptions[K]) =>
    onChange({ ...assumptions, [key]: value });

  const handleSegmentChange = (segment: Segment) => {
    const defaults = SEGMENT_DEFAULTS[segment];
    onChange({
      ...assumptions,
      segment,
      acv: defaults.acv,
      winRate: defaults.oppToCloseRate,
      meetingToOppRate: defaults.meetingToOppRate,
      salesCycleDays: defaults.salesCycleDays,
      coverageMultiple: defaults.pipelineCoverageMultiple,
    });
  };

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <div className="w-14 h-14 rounded-2xl bg-primary/20 flex items-center justify-center mx-auto mb-4">
          <BarChart3 className="w-7 h-7 text-primary" />
        </div>
        <h2 className="text-2xl md:text-3xl font-bold text-foreground">
          How does your pipeline work?
        </h2>
        <p className="text-muted-foreground text-sm">
          Select a segment to auto-fill, then customize.
        </p>
      </div>

      <div className="max-w-md mx-auto space-y-4">
        {/* Presets */}
        <div className="grid grid-cols-3 gap-2">
          <div className="input-group">
            <Label>Segment</Label>
            <Select value={assumptions.segment} onValueChange={(v) => handleSegmentChange(v as Segment)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {SEGMENTS.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="input-group">
            <Label>Industry</Label>
            <Select value={assumptions.industry} onValueChange={(v) => update("industry", v as Industry)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {INDUSTRIES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="input-group">
            <Label>Motion</Label>
            <Select value={assumptions.salesMotion} onValueChange={(v) => update("salesMotion", v as SalesMotion)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {SALES_MOTIONS.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Core inputs */}
        <div className="grid grid-cols-2 gap-3">
          <div className="input-group">
            <Label className="flex items-center gap-1">
              Avg Deal / ACV ($)
              <Tooltip>
                <TooltipTrigger asChild>
                  <HelpCircle className="w-3 h-3 text-muted-foreground cursor-help" />
                </TooltipTrigger>
                <TooltipContent>Average Contract Value per closed deal</TooltipContent>
              </Tooltip>
            </Label>
            <Input
              type="number"
              value={assumptions.acv}
              onChange={(e) => update("acv", Number(e.target.value))}
              step={5000}
            />
          </div>
          <div className="input-group">
            <Label className="flex items-center gap-1">
              Win Rate (%)
              <Tooltip>
                <TooltipTrigger asChild>
                  <HelpCircle className="w-3 h-3 text-muted-foreground cursor-help" />
                </TooltipTrigger>
                <TooltipContent>Percentage of opportunities that close as won</TooltipContent>
              </Tooltip>
            </Label>
            <Input
              type="number"
              value={Math.round(assumptions.winRate * 100)}
              onChange={(e) => update("winRate", Number(e.target.value) / 100)}
              min={1}
              max={100}
            />
          </div>
          <div className="input-group">
            <Label>Meeting → Opp (%)</Label>
            <Input
              type="number"
              value={Math.round(assumptions.meetingToOppRate * 100)}
              onChange={(e) => update("meetingToOppRate", Number(e.target.value) / 100)}
              min={1}
              max={100}
            />
          </div>
          <div className="input-group">
            <Label className="flex items-center gap-1">
              Coverage
              <Tooltip>
                <TooltipTrigger asChild>
                  <HelpCircle className="w-3 h-3 text-muted-foreground cursor-help" />
                </TooltipTrigger>
                <TooltipContent>Pipeline coverage ratio — how many times quota in pipeline you need</TooltipContent>
              </Tooltip>
            </Label>
            <Select
              value={String(assumptions.coverageMultiple)}
              onValueChange={(v) => update("coverageMultiple", Number(v))}
            >
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {COVERAGE_OPTIONS.map((n) => (
                  <SelectItem key={n} value={String(n)}>{n}x</SelectItem>
                ))}
                <SelectItem value="5">5x</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="input-group">
          <Label>Sales Cycle (days)</Label>
          <Input
            type="number"
            value={assumptions.salesCycleDays}
            onChange={(e) => update("salesCycleDays", Number(e.target.value))}
            min={1}
          />
        </div>
      </div>
    </div>
  );
}

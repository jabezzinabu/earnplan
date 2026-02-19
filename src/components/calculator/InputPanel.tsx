import { useState } from "react";
import { CalculatorInputs, Segment, Industry, SalesMotion } from "@/types/calculator";
import { SEGMENTS, INDUSTRIES, SALES_MOTIONS, COVERAGE_OPTIONS, getBookingRates } from "@/lib/presets";
import { formatPercent } from "@/lib/calculations";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Settings2, DollarSign, Percent, BarChart3, Phone, Mail, Linkedin, MapPin, HelpCircle, ChevronDown } from "lucide-react";
import AttainmentSelector from "./AttainmentSelector";

interface Props {
  inputs: CalculatorInputs;
  onChange: (inputs: CalculatorInputs) => void;
}

const channelIcons = { calls: Phone, emails: Mail, linkedin: Linkedin, dropins: MapPin };
const channelLabels = { calls: "Cold Calls", emails: "Emails", linkedin: "LinkedIn", dropins: "Drop-ins" };

export default function InputPanel({ inputs, onChange }: Props) {
  const set = <K extends keyof CalculatorInputs>(key: K, value: CalculatorInputs[K]) => {
    onChange({ ...inputs, [key]: value });
  };

  const setNum = (key: keyof CalculatorInputs, raw: string) => {
    const n = parseFloat(raw);
    if (!isNaN(n)) set(key, n as any);
  };

  const setMix = (channel: keyof typeof inputs.channelMix, raw: string) => {
    const n = parseFloat(raw);
    if (!isNaN(n) && n >= 0 && n <= 100) {
      set("channelMix", { ...inputs.channelMix, [channel]: n });
    }
  };

  const setOverride = (channel: keyof typeof inputs.overrideBookingRates, raw: string) => {
    const n = parseFloat(raw);
    if (!isNaN(n)) {
      set("overrideBookingRates", { ...inputs.overrideBookingRates, [channel]: n / 100 });
    }
  };

  const mixTotal = Object.values(inputs.channelMix).reduce((a, b) => a + b, 0);
  const mixValid = Math.abs(mixTotal - 100) < 0.01;

  const presetRates = getBookingRates(inputs.segment, inputs.industry, inputs.salesMotion);

  return (
    <div className="space-y-6 overflow-y-auto max-h-[calc(100vh-220px)] pr-2 pb-4">
      {/* Preset Selectors */}
      <section>
        <div className="flex items-center gap-2 mb-3">
          <Settings2 className="w-4 h-4 text-primary" />
          <h3 className="section-title">Segment & Motion</h3>
        </div>
        <div className="grid grid-cols-1 gap-3">
          <div className="input-group">
            <Label>Segment</Label>
            <Select value={inputs.segment} onValueChange={(v) => set("segment", v as Segment)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {SEGMENTS.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="input-group">
            <Label>Industry</Label>
            <Select value={inputs.industry} onValueChange={(v) => set("industry", v as Industry)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {INDUSTRIES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="input-group">
            <Label>Sales Motion</Label>
            <Select value={inputs.salesMotion} onValueChange={(v) => set("salesMotion", v as SalesMotion)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {SALES_MOTIONS.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </div>
      </section>

      <Separator className="opacity-30" />

      {/* Revenue Inputs */}
      <section>
        <div className="flex items-center gap-2 mb-3">
          <DollarSign className="w-4 h-4 text-metric-green" />
          <h3 className="section-title">Revenue</h3>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="input-group">
            <Label className="flex items-center gap-1">
              Annual Quota ($)
              <Tooltip>
                <TooltipTrigger asChild>
                  <HelpCircle className="w-3 h-3 text-muted-foreground cursor-help" />
                </TooltipTrigger>
                <TooltipContent>Your total annual sales target in USD</TooltipContent>
              </Tooltip>
            </Label>
            <Input
              type="number"
              value={inputs.annualQuota}
              onChange={(e) => setNum("annualQuota", e.target.value)}
            />
          </div>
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
              value={inputs.acv}
              onChange={(e) => setNum("acv", e.target.value)}
            />
          </div>
        </div>
        <div className="mt-3">
          <AttainmentSelector
            value={inputs.quotaAttainment}
            onChange={(v) => set("quotaAttainment", v)}
          />
        </div>
      </section>

      <Separator className="opacity-30" />

      {/* Conversion Rates */}
      <section>
        <div className="flex items-center gap-2 mb-3">
          <Percent className="w-4 h-4 text-metric-blue" />
          <h3 className="section-title">Conversion Rates</h3>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="input-group">
            <Label>Meeting → Opp (%)</Label>
            <Input
              type="number"
              value={(inputs.meetingToOppRate * 100).toFixed(0)}
              onChange={(e) => {
                const n = parseFloat(e.target.value);
                if (!isNaN(n)) set("meetingToOppRate", n / 100);
              }}
            />
          </div>
          <div className="input-group">
            <Label>Opp → Close (%)</Label>
            <Input
              type="number"
              value={(inputs.oppToCloseRate * 100).toFixed(0)}
              onChange={(e) => {
                const n = parseFloat(e.target.value);
                if (!isNaN(n)) set("oppToCloseRate", n / 100);
              }}
            />
          </div>
        </div>
      </section>

      <Separator className="opacity-30" />

      {/* Pipeline */}
      <section>
        <div className="flex items-center gap-2 mb-3">
          <BarChart3 className="w-4 h-4 text-metric-amber" />
          <h3 className="section-title">Pipeline & Cycle</h3>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="input-group">
            <Label>Coverage Multiple</Label>
            <Select
              value={String(inputs.pipelineCoverageMultiple)}
              onValueChange={(v) => set("pipelineCoverageMultiple", parseFloat(v))}
            >
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {COVERAGE_OPTIONS.map((n) => (
                  <SelectItem key={n} value={String(n)}>{n}x</SelectItem>
                ))}
                <SelectItem value="custom">Custom</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="input-group">
            <Label className="flex items-center gap-1">
              {inputs.segment === "Enterprise" ? "Sales Cycle (months)" : "Sales Cycle (days)"}
              <Tooltip>
                <TooltipTrigger asChild>
                  <HelpCircle className="w-3 h-3 text-muted-foreground cursor-help" />
                </TooltipTrigger>
                <TooltipContent>
                  {inputs.segment === "Enterprise"
                    ? "Average months from opportunity to close"
                    : "Average days from opportunity to close"}
                </TooltipContent>
              </Tooltip>
            </Label>
            <Input
              type="number"
              value={inputs.segment === "Enterprise" ? Math.round(inputs.salesCycleDays / 30) : inputs.salesCycleDays}
              onChange={(e) => {
                const n = parseFloat(e.target.value);
                if (!isNaN(n)) {
                  set("salesCycleDays", inputs.segment === "Enterprise" ? Math.round(n * 30) : n);
                }
              }}
            />
          </div>
        </div>

        {/* Advanced Settings (collapsed) */}
        <Collapsible className="mt-3">
          <CollapsibleTrigger className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors">
            <ChevronDown className="w-3 h-3" />
            Advanced Settings
          </CollapsibleTrigger>
          <CollapsibleContent className="pt-2">
            <div className="grid grid-cols-2 gap-3">
              <div className="input-group">
                <Label>Days / Week</Label>
                <Input
                  type="number"
                  value={inputs.workingDaysPerWeek}
                  onChange={(e) => setNum("workingDaysPerWeek", e.target.value)}
                />
              </div>
              <div className="input-group">
                <Label>Weeks / Year</Label>
                <Input
                  type="number"
                  value={inputs.workingWeeksPerYear}
                  onChange={(e) => setNum("workingWeeksPerYear", e.target.value)}
                />
              </div>
            </div>
          </CollapsibleContent>
        </Collapsible>
      </section>

      <Separator className="opacity-30" />

      {/* Channel Mix */}
      <section>
        <div className="flex items-center gap-2 mb-3">
          <Phone className="w-4 h-4 text-metric-purple" />
          <h3 className="section-title">Outbound Channel Mix</h3>
          {!mixValid && (
            <span className="text-xs text-destructive ml-auto">
              Total: {mixTotal.toFixed(0)}% (must = 100%)
            </span>
          )}
        </div>
        <div className="grid grid-cols-2 gap-3">
          {(Object.keys(channelLabels) as Array<keyof typeof channelLabels>).map((ch) => {
            const Icon = channelIcons[ch];
            return (
              <div key={ch} className="input-group">
                <Label className="flex items-center gap-1.5">
                  <Icon className="w-3 h-3" />
                  {channelLabels[ch]} (%)
                </Label>
                <Input
                  type="number"
                  value={inputs.channelMix[ch]}
                  onChange={(e) => setMix(ch, e.target.value)}
                />
              </div>
            );
          })}
        </div>
      </section>

      <Separator className="opacity-30" />

      {/* Booking Rates */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h3 className="section-title">Booking Rates</h3>
          <div className="flex items-center gap-2">
            <Label className="text-xs text-muted-foreground">Override</Label>
            <Switch
              checked={inputs.useOverrides}
              onCheckedChange={(v) => set("useOverrides", v)}
            />
          </div>
        </div>
        {!inputs.useOverrides && (
          <p className="text-xs text-muted-foreground mb-2">
            Using preset: {inputs.segment} / {inputs.industry} / {inputs.salesMotion}
          </p>
        )}
        <div className="grid grid-cols-2 gap-3">
          {(Object.keys(channelLabels) as Array<keyof typeof channelLabels>).map((ch) => {
            const rate = inputs.useOverrides ? inputs.overrideBookingRates[ch] : presetRates[ch];
            return (
              <div key={ch} className="input-group">
                <Label>{channelLabels[ch]} (%)</Label>
                <Input
                  type="number"
                  step="0.1"
                  value={(rate * 100).toFixed(1)}
                  disabled={!inputs.useOverrides}
                  onChange={(e) => setOverride(ch, e.target.value)}
                  className={!inputs.useOverrides ? "opacity-50" : ""}
                />
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

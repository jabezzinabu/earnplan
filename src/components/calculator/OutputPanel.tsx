import { CalculatorOutputs } from "@/types/calculator";
import { formatCurrency, formatNumber, formatPercent } from "@/lib/calculations";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, DollarSign, Trophy, Target, Calendar, BarChart3, Zap, Phone, Mail, Linkedin, MapPin } from "lucide-react";

interface Props {
  outputs: CalculatorOutputs;
  salesCycleDays: number;
}

function MetricRow({ label, value, formula }: { label: string; value: string; formula?: string }) {
  return (
    <div className="flex items-baseline justify-between py-1.5">
      <div>
        <span className="text-sm text-foreground">{label}</span>
        {formula && <p className="formula-text">{formula}</p>}
      </div>
      <span className="metric-value text-lg">{value}</span>
    </div>
  );
}

const channelConfig = {
  calls: { icon: Phone, label: "Cold Calls", color: "text-metric-green" },
  emails: { icon: Mail, label: "Emails", color: "text-metric-blue" },
  linkedin: { icon: Linkedin, label: "LinkedIn", color: "text-metric-amber" },
  dropins: { icon: MapPin, label: "Drop-ins", color: "text-metric-purple" },
};

export default function OutputPanel({ outputs, salesCycleDays }: Props) {
  const { revenue, closedWon, qualifiedOpps, meetings, pipeline, outbound } = outputs;

  return (
    <div className="overflow-y-auto max-h-[calc(100vh-220px)] pr-2 pb-4">
      <Accordion type="multiple" defaultValue={["revenue", "deals", "opps", "meetings", "pipeline", "outbound"]}>
        {/* Revenue */}
        <AccordionItem value="revenue" className="glass-card mb-3 px-4 border-0">
          <AccordionTrigger className="py-3 hover:no-underline">
            <div className="flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-metric-green" />
              <span className="section-title">Revenue Targets</span>
            </div>
          </AccordionTrigger>
          <AccordionContent className="pb-3">
            <MetricRow label="Monthly Quota" value={formatCurrency(revenue.monthly)} formula="annual_quota / 12" />
            <MetricRow label="Weekly Quota" value={formatCurrency(revenue.weekly)} formula="annual_quota / working_weeks" />
          </AccordionContent>
        </AccordionItem>

        {/* Closed Won */}
        <AccordionItem value="deals" className="glass-card mb-3 px-4 border-0">
          <AccordionTrigger className="py-3 hover:no-underline">
            <div className="flex items-center gap-2">
              <Trophy className="w-4 h-4 text-metric-amber" />
              <span className="section-title">Closed Won Targets</span>
            </div>
          </AccordionTrigger>
          <AccordionContent className="pb-3">
            <MetricRow label="Deals / Year" value={formatNumber(closedWon.perYear)} formula="annual_quota / acv" />
            <MetricRow label="Deals / Month" value={formatNumber(closedWon.perMonth)} formula="deals_year / 12" />
            <MetricRow label="Deals / Week" value={formatNumber(closedWon.perWeek)} formula="deals_year / working_weeks" />
          </AccordionContent>
        </AccordionItem>

        {/* Qualified Opps */}
        <AccordionItem value="opps" className="glass-card mb-3 px-4 border-0">
          <AccordionTrigger className="py-3 hover:no-underline">
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4 text-metric-blue" />
              <span className="section-title">Qualified Opportunities</span>
            </div>
          </AccordionTrigger>
          <AccordionContent className="pb-3">
            <MetricRow label="Opp $ / Year" value={formatCurrency(qualifiedOpps.dollarsPerYear)} formula="annual_quota / opp_to_close_rate" />
            <MetricRow label="Opps / Year" value={formatNumber(qualifiedOpps.countPerYear)} formula="opp_dollars / acv" />
            <MetricRow label="Opps / Month" value={formatNumber(qualifiedOpps.countPerMonth)} formula="opps_year / 12" />
            <MetricRow label="Opps / Week" value={formatNumber(qualifiedOpps.countPerWeek)} formula="opps_year / working_weeks" />
          </AccordionContent>
        </AccordionItem>

        {/* Meetings */}
        <AccordionItem value="meetings" className="glass-card mb-3 px-4 border-0">
          <AccordionTrigger className="py-3 hover:no-underline">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-metric-green" />
              <span className="section-title">Discovery / Meeting Targets</span>
            </div>
          </AccordionTrigger>
          <AccordionContent className="pb-3">
            <MetricRow label="Meetings / Year" value={formatNumber(meetings.perYear)} formula="opps_year / meeting_to_opp_rate" />
            <MetricRow label="Meetings / Month" value={formatNumber(meetings.perMonth)} formula="meetings_year / 12" />
            <MetricRow label="Meetings / Week" value={formatNumber(meetings.perWeek)} formula="meetings_year / working_weeks" />
            <MetricRow label="Meetings / Day" value={formatNumber(meetings.perDay)} formula="meetings_week / working_days" />
          </AccordionContent>
        </AccordionItem>

        {/* Pipeline */}
        <AccordionItem value="pipeline" className="glass-card mb-3 px-4 border-0">
          <AccordionTrigger className="py-3 hover:no-underline">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-metric-amber" />
              <span className="section-title">Pipeline Coverage</span>
              {pipeline.salesCycleWarning && (
                <Badge variant="outline" className="ml-2 text-accent border-accent text-[10px]">
                  <AlertTriangle className="w-3 h-3 mr-1" /> Long cycle
                </Badge>
              )}
            </div>
          </AccordionTrigger>
          <AccordionContent className="pb-3">
            <MetricRow label="Monthly Pipeline $" value={formatCurrency(pipeline.monthlyDollars)} formula="monthly_quota × coverage_multiple" />
            <MetricRow label="Active Opps Needed" value={formatNumber(pipeline.oppCount, 0)} formula="monthly_pipeline / acv" />
            {pipeline.salesCycleWarning && (
              <div className="mt-2 p-2 rounded-md bg-accent/10 border border-accent/20">
                <p className="text-xs text-accent">
                  ⚠ Sales cycle is {salesCycleDays} days (&gt;60). Consider increasing coverage to {pipeline.recommendedCoverage}x for safety.
                </p>
              </div>
            )}
          </AccordionContent>
        </AccordionItem>

        {/* Outbound Activity */}
        <AccordionItem value="outbound" className="glass-card mb-3 px-4 border-0">
          <AccordionTrigger className="py-3 hover:no-underline">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-metric-purple" />
              <span className="section-title">Outbound Activity</span>
            </div>
          </AccordionTrigger>
          <AccordionContent className="pb-3">
            <MetricRow label="Total Activity / Week" value={formatNumber(outbound.totalPerWeek, 0)} />
            <MetricRow label="Total Activity / Day" value={formatNumber(outbound.totalPerDay, 0)} />
            <div className="mt-3 space-y-3">
              {(Object.keys(channelConfig) as Array<keyof typeof channelConfig>).map((ch) => {
                const cfg = channelConfig[ch];
                const data = outbound.channels[ch];
                const Icon = cfg.icon;
                return (
                  <div key={ch} className="p-3 rounded-lg bg-secondary/50">
                    <div className="flex items-center gap-2 mb-2">
                      <Icon className={`w-3.5 h-3.5 ${cfg.color}`} />
                      <span className="text-xs font-medium">{cfg.label}</span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div>
                        <p className="metric-label">Mtgs/Wk</p>
                        <p className="font-mono text-sm font-semibold">{formatNumber(data.meetingsPerWeek)}</p>
                      </div>
                      <div>
                        <p className="metric-label">Acts/Wk</p>
                        <p className="font-mono text-sm font-semibold">{formatNumber(data.activityPerWeek, 0)}</p>
                      </div>
                      <div>
                        <p className="metric-label">Acts/Day</p>
                        <p className="font-mono text-sm font-semibold">{formatNumber(data.activityPerDay, 0)}</p>
                      </div>
                    </div>
                    <p className="formula-text mt-1">acts/wk = (mtgs/wk × mix%) / booking_rate</p>
                  </div>
                );
              })}
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}

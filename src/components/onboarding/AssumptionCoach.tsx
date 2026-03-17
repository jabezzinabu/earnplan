import { useState, useEffect } from "react";
import { SalesAssumptions } from "@/types/calculator";
import { checkAssumptions, AssumptionAssessment, RealisticScenario } from "@/lib/assumption-coach";
import { formatDollar } from "@/lib/income-plan";
import { Button } from "@/components/ui/button";
import { CheckCircle2, AlertTriangle, ArrowRight } from "lucide-react";

interface Props {
  assumptions: SalesAssumptions;
  onContinue: () => void;
  onApplyBenchmarks: (scenario: RealisticScenario) => void;
}

/** Get a human-readable display value for a flag field from actual stored assumptions */
function getDisplayValue(field: string, assumptions: SalesAssumptions): string {
  switch (field) {
    case "winRate":
      return `${Math.round(assumptions.winRate * 100)}%`;
    case "meetingToOppRate":
      return `${Math.round(assumptions.meetingToOppRate * 100)}%`;
    case "acv":
      return formatDollar(assumptions.acv);
    case "coverageMultiple":
      return `${assumptions.coverageMultiple}x`;
    default:
      return "";
  }
}

export default function AssumptionCoach({ assumptions, onContinue, onApplyBenchmarks }: Props) {
  const [assessment, setAssessment] = useState<AssumptionAssessment | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    checkAssumptions(assumptions).then((result) => {
      if (cancelled) return;
      if (!result) {
        // AI failed — silently pass through
        onContinue();
        return;
      }
      setAssessment(result);
      setLoading(false);
    });
    return () => { cancelled = true; };
  }, []);

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="inline-flex items-center gap-3 mb-4">
          <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
          <div className="w-2 h-2 rounded-full bg-primary animate-pulse" style={{ animationDelay: "0.2s" }} />
          <div className="w-2 h-2 rounded-full bg-primary animate-pulse" style={{ animationDelay: "0.4s" }} />
        </div>
        <p className="text-sm text-muted-foreground">
          Checking your assumptions against industry benchmarks…
        </p>
      </div>
    );
  }

  if (!assessment) return null;

  const flagged = assessment.flags.filter((f) => f.status !== "ok");
  const isRealistic = assessment.overallVerdict === "realistic";

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-foreground mb-1">Assumption Check</h2>
        <p className="text-sm text-muted-foreground">
          We compared your inputs against benchmarks for{" "}
          <span className="text-foreground">{assumptions.segment} {assumptions.industry} {assumptions.salesMotion?.toLowerCase()}</span>.
        </p>
      </div>

      <div className="glass-card p-5">
        {isRealistic ? (
          <div className="text-center py-4">
            <CheckCircle2 className="w-10 h-10 text-primary mx-auto mb-3" />
            <h3 className="text-lg font-semibold text-foreground mb-1">
              Your assumptions look solid
            </h3>
            <p className="text-sm text-muted-foreground mb-6">
              {assessment.summary}
            </p>
            <Button onClick={onContinue} className="gap-1">
              Continue to Your Plan
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        ) : (
          <div>
            <div className="flex items-start gap-3 mb-4">
              <AlertTriangle className="w-5 h-5 text-accent shrink-0 mt-0.5" />
              <div>
                <h3 className="text-base font-semibold text-foreground mb-0.5">
                  A few assumptions to review
                </h3>
                <p className="text-sm text-muted-foreground">{assessment.summary}</p>
              </div>
            </div>

            {flagged.length > 0 && (
              <div className="space-y-0 mb-5">
                {flagged.map((flag) => (
                  <div
                    key={flag.field}
                    className="flex items-center justify-between py-2.5 border-b border-border/20 last:border-0"
                  >
                    <span className="text-sm text-muted-foreground">{flag.label}</span>
                    <div className="flex items-center gap-3 text-xs font-mono">
                      <span className="text-foreground">You: {getDisplayValue(flag.field, assumptions)}</span>
                      <span className="text-muted-foreground">Benchmark: {flag.benchmarkRange}</span>
                      <span className={flag.status === "high" ? "text-accent" : "text-primary"}>
                        ↑ {flag.status === "high" ? "High" : "Low"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="flex gap-3">
              <Button variant="outline" onClick={onContinue} className="flex-1">
                Use My Numbers
              </Button>
              <Button
                onClick={() => onApplyBenchmarks(assessment.realisticScenario)}
                className="flex-1"
              >
                Use Benchmarked Assumptions
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

import { SalesAssumptions } from "@/types/calculator";
import { supabase } from "@/integrations/supabase/client";

export interface AssumptionFlag {
  field: "winRate" | "meetingToOppRate" | "acv" | "coverageMultiple";
  label: string;
  status: "high" | "low" | "ok";
  repValue: string;
  benchmarkRange: string;
  message: string;
}

export interface RealisticScenario {
  winRate: number;
  meetingToOppRate: number;
  acv: number;
  coverageMultiple: number;
}

export interface AssumptionAssessment {
  overallVerdict: "realistic" | "optimistic" | "conservative";
  flags: AssumptionFlag[];
  summary: string;
  realisticScenario: RealisticScenario;
}

/** Normalize rates that the AI may have returned as whole numbers (e.g. 20 instead of 0.20) */
export function sanitizeRealisticScenario(scenario: RealisticScenario): RealisticScenario {
  return {
    winRate: scenario.winRate > 1 ? scenario.winRate / 100 : scenario.winRate,
    meetingToOppRate: scenario.meetingToOppRate > 1 ? scenario.meetingToOppRate / 100 : scenario.meetingToOppRate,
    acv: scenario.acv,
    coverageMultiple: scenario.coverageMultiple,
  };
}

/** Validate that assumptions are within plausible ranges */
export function isValidAssumptions(scenario: Partial<RealisticScenario>): boolean {
  if (scenario.winRate !== undefined && (scenario.winRate > 1 || scenario.winRate <= 0)) return false;
  if (scenario.meetingToOppRate !== undefined && (scenario.meetingToOppRate > 1 || scenario.meetingToOppRate <= 0)) return false;
  if (scenario.acv !== undefined && scenario.acv <= 0) return false;
  if (scenario.coverageMultiple !== undefined && scenario.coverageMultiple <= 0) return false;
  return true;
}

export async function checkAssumptions(
  assumptions: SalesAssumptions
): Promise<AssumptionAssessment | null> {
  try {
    const { data, error } = await supabase.functions.invoke("assumption-coach", {
      body: {
        segment: assumptions.segment,
        industry: assumptions.industry,
        salesMotion: assumptions.salesMotion,
        winRate: assumptions.winRate,
        meetingToOppRate: assumptions.meetingToOppRate,
        acv: assumptions.acv,
        coverageMultiple: assumptions.coverageMultiple,
      },
    });

    if (error) {
      console.error("Assumption coach error:", error);
      return null;
    }

    const assessment = data as AssumptionAssessment;

    // Sanitize the realistic scenario rates
    if (assessment.realisticScenario) {
      assessment.realisticScenario = sanitizeRealisticScenario(assessment.realisticScenario);

      // If still invalid after sanitization, don't return the assessment
      if (!isValidAssumptions(assessment.realisticScenario)) {
        console.error("AI returned invalid assumptions even after sanitization:", assessment.realisticScenario);
        return null;
      }
    }

    return assessment;
  } catch (e) {
    console.error("Assumption coach failed:", e);
    return null;
  }
}

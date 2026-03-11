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

    return data as AssumptionAssessment;
  } catch (e) {
    console.error("Assumption coach failed:", e);
    return null;
  }
}

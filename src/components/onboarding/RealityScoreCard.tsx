import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Share2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CommissionPlan, SalesAssumptions } from "@/types/calculator";
import { calculateRealityScore, RealityScoreResult } from "@/lib/reality-score";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

interface Props {
  compPlan: CommissionPlan;
  assumptions: SalesAssumptions;
}

function scoreLabelColor(label: string): string {
  switch (label) {
    case "Strong Plan": return "text-green-400";
    case "Solid Plan": return "text-primary";
    case "Challenging": return "text-accent";
    case "Very Challenging": return "text-orange-400";
    case "Unrealistic": return "text-destructive";
    default: return "text-foreground";
  }
}

function SubScoreBar({ label, score, max, delay }: { label: string; score: number; max: number; delay: number }) {
  const pct = max > 0 ? (score / max) * 100 : 0;
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-mono text-foreground">{score}/{max}</span>
      </div>
      <div className="h-2 rounded-full bg-secondary overflow-hidden">
        <motion.div
          className="h-full rounded-full bg-primary"
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.6, delay, ease: "easeOut" }}
        />
      </div>
    </div>
  );
}

export default function RealityScoreCard({ compPlan, assumptions }: Props) {
  const [sharing, setSharing] = useState(false);

  const result: RealityScoreResult = useMemo(
    () => calculateRealityScore(compPlan, assumptions),
    [compPlan, assumptions]
  );

  const handleShare = async () => {
    setSharing(true);
    try {
      const { data, error } = await supabase.from("shared_scores").insert({
        score: result.total,
        label: result.label,
        sub_scores: result.subScores as any,
        summary_bullets: result.summaryBullets as any,
      }).select("id").single();

      if (error) throw error;
      const url = `${window.location.origin}/score/${data.id}`;
      await navigator.clipboard.writeText(url);
      toast({ title: "Link copied!", description: "Share your Reality Score with anyone." });
    } catch {
      toast({ title: "Couldn't create share link", variant: "destructive" });
    } finally {
      setSharing(false);
    }
  };

  const subs = result.subScores;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="max-w-sm mx-auto glass-card p-6 space-y-5"
    >
      <div className="text-center space-y-1">
        <p className="text-xs uppercase tracking-wider text-muted-foreground">
          Your Comp Plan Reality Score
        </p>
        <motion.p
          className="metric-value-lg text-primary"
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          {result.total} <span className="text-lg text-muted-foreground">/ 100</span>
        </motion.p>
        <p className={`text-sm font-semibold ${scoreLabelColor(result.label)}`}>
          {result.label}
        </p>
      </div>

      <div className="space-y-3">
        <SubScoreBar label={subs.quotaDifficulty.label} score={subs.quotaDifficulty.score} max={subs.quotaDifficulty.max} delay={0.3} />
        <SubScoreBar label={subs.activityFeasibility.label} score={subs.activityFeasibility.score} max={subs.activityFeasibility.max} delay={0.5} />
        <SubScoreBar label={subs.winRateRealism.label} score={subs.winRateRealism.score} max={subs.winRateRealism.max} delay={0.7} />
      </div>

      {result.summaryBullets.length > 0 && (
        <div className="border-t border-border/40 pt-3">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
            What this means
          </p>
          {result.summaryBullets.map((bullet, i) => (
            <p key={i} className="text-sm text-muted-foreground leading-relaxed">
              {bullet}
            </p>
          ))}
        </div>
      )}

      <Button
        variant="outline"
        size="sm"
        className="w-full gap-1.5"
        onClick={handleShare}
        disabled={sharing}
      >
        {sharing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Share2 className="w-4 h-4" />}
        Share My Score
      </Button>
    </motion.div>
  );
}

import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface SharedScore {
  score: number;
  label: string;
  sub_scores: {
    quotaDifficulty: { label: string; score: number; max: number };
    activityFeasibility: { label: string; score: number; max: number };
    winRateRealism: { label: string; score: number; max: number };
  };
  summary_bullets: string[];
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

export default function ScorePage() {
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<SharedScore | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    supabase
      .from("shared_scores")
      .select("score, label, sub_scores, summary_bullets")
      .eq("id", id)
      .single()
      .then(({ data: row }) => {
        if (row) setData(row as unknown as SharedScore);
        setLoading(false);
      });
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Loading…</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4">
        <p className="text-muted-foreground">Score not found</p>
        <Link to="/calculator">
          <Button variant="outline">Try the Calculator</Button>
        </Link>
      </div>
    );
  }

  const subs = data.sub_scores;

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md glass-card p-8 space-y-6"
      >
        <div className="text-center space-y-1">
          <p className="text-xs uppercase tracking-wider text-muted-foreground">
            Comp Plan Reality Score
          </p>
          <motion.p
            className="metric-value-lg text-primary"
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            {data.score} <span className="text-lg text-muted-foreground">/ 100</span>
          </motion.p>
          <p className={`text-sm font-semibold ${scoreLabelColor(data.label)}`}>
            {data.label}
          </p>
        </div>

        <div className="space-y-3">
          <SubScoreBar label={subs.quotaDifficulty.label} score={subs.quotaDifficulty.score} max={subs.quotaDifficulty.max} delay={0.3} />
          <SubScoreBar label={subs.activityFeasibility.label} score={subs.activityFeasibility.score} max={subs.activityFeasibility.max} delay={0.5} />
          <SubScoreBar label={subs.winRateRealism.label} score={subs.winRateRealism.score} max={subs.winRateRealism.max} delay={0.7} />
        </div>

        {data.summary_bullets.length > 0 && (
          <div className="border-t border-border/40 pt-3 space-y-1">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
              What this means
            </p>
            {data.summary_bullets.map((bullet, i) => (
              <p key={i} className="text-sm text-muted-foreground leading-relaxed">{bullet}</p>
            ))}
          </div>
        )}

        <div className="border-t border-border/40 pt-4 text-center space-y-3">
          <p className="text-sm text-muted-foreground">
            Want to calculate your own Reality Score?
          </p>
          <Link to="/calculator">
            <Button className="gap-1.5">
              Try the Free Calculator <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </motion.div>
    </div>
  );
}

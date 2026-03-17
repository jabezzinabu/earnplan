import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, TrendingUp, Target, Sparkles, BarChart3, Users, Calendar, Briefcase, Shield, Link2, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { lovable } from "@/integrations/lovable/index";
import { useEffect } from "react";
import { toast } from "@/hooks/use-toast";

const DEMO_DATA = {
  incomeGoal: 200_000,
  dealsNeeded: 30,
  opportunities: 120,
  meetingsNeeded: 240,
  weeklyMeetings: 5,
  scenarioIncome: 224_000,
};

const FEATURES = [
  {
    icon: Target,
    title: "Income-First Planning",
    description: "Start with your income goal and reverse-engineer the exact daily activity needed to hit it.",
  },
  {
    icon: BarChart3,
    title: "Scenario Simulator",
    description: "See how small changes — one extra meeting, a higher win rate — compound into massive earnings shifts.",
  },
  {
    icon: Users,
    title: "Team Coaching",
    description: "Managers get aggregate insights and coaching nudges to lift the whole team's performance.",
  },
];

export default function Landing() {
  const navigate = useNavigate();
  const { user, userRole, loading } = useAuth();

  useEffect(() => {
    if (!loading && user) {
      if (!userRole) {
        navigate("/select-role");
      } else if (userRole === "manager") {
        navigate("/manager");
      } else {
        navigate("/dashboard");
      }
    }
  }, [user, userRole, loading, navigate]);

  const handleGoogleSignIn = async () => {
    const { error } = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: window.location.origin,
    });
    if (error) {
      console.error("Sign in error:", error);
      toast({ title: "Sign in failed", description: "Could not connect to Google. Please try again.", variant: "destructive" });
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="border-b border-border/30 bg-background/80 backdrop-blur-lg">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-primary" />
            </div>
            <span className="font-bold text-foreground tracking-tight">EarnPlan</span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="text-muted-foreground hover:text-foreground"
            onClick={handleGoogleSignIn}
          >
            Sign In with Google
          </Button>
        </div>
      </header>

      {/* Hero */}
      <main className="flex-1">
        <section className="flex items-center justify-center px-4 py-12 md:py-20">
          <div className="max-w-3xl w-full space-y-10">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="text-center space-y-4"
            >
              <h1 className="text-3xl md:text-5xl font-bold text-foreground leading-tight">
                What does{" "}
                <span className="text-primary">$200K</span>{" "}
                look like in your calendar?
              </h1>
              <p className="text-muted-foreground text-base md:text-lg max-w-xl mx-auto">
                Turn your income goal into a daily sales execution plan.
                See exactly how many meetings, opportunities, and deals you need.
              </p>
            </motion.div>

            {/* Demo Card */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="glass-card p-6 md:p-8 max-w-lg mx-auto"
            >
              <div className="flex items-center gap-2 mb-5">
                <Target className="w-4 h-4 text-primary" />
                <span className="text-xs uppercase tracking-wider text-muted-foreground font-medium">
                  Income Goal
                </span>
                <span className="metric-value text-primary ml-auto">
                  $200,000
                </span>
              </div>

              <div className="space-y-1 mb-6">
                <h3 className="text-sm font-semibold text-foreground uppercase tracking-wider mb-3">
                  Execution Plan
                </h3>
                <div className="border-t border-border/40" />
                {[
                  { label: "Deals Needed", value: DEMO_DATA.dealsNeeded },
                  { label: "Opportunities", value: DEMO_DATA.opportunities },
                  { label: "Meetings Needed", value: DEMO_DATA.meetingsNeeded },
                  { label: "Weekly Meetings", value: DEMO_DATA.weeklyMeetings },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center justify-between py-2"
                  >
                    <span className="text-sm text-muted-foreground">{row.label}</span>
                    <span className="font-mono font-semibold text-foreground">{row.value}</span>
                  </div>
                ))}
                <div className="border-t border-border/40" />
              </div>

              <div className="rounded-lg bg-primary/5 border border-primary/20 p-3 flex items-start gap-3">
                <Sparkles className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm text-foreground font-medium">
                    +1 meeting/week →{" "}
                    <span className="text-primary font-bold">
                      ${DEMO_DATA.scenarioIncome.toLocaleString()} projected income
                    </span>
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Small changes compound into big earnings.
                  </p>
                </div>
              </div>
            </motion.div>

            {/* CTAs */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.4 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-3"
            >
              <Button
                size="lg"
                className="w-full sm:w-auto gap-2 text-base"
                onClick={() => navigate("/get-started")}
              >
                Try Your Own Numbers
                <ArrowRight className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="w-full sm:w-auto text-base"
                onClick={handleGoogleSignIn}
              >
                Sign In with Google
              </Button>
            </motion.div>

            <p className="text-center text-xs text-muted-foreground">
              No credit card required. See your plan in 2 minutes.
            </p>

            <div className="text-center pt-2">
              <button
                onClick={() => navigate("/offer-analysis")}
                className="text-sm text-primary hover:text-primary/80 underline underline-offset-4 transition-colors"
              >
                Recruiter? Analyze an offer for your candidate →
              </button>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="px-4 py-16 border-t border-border/20">
          <div className="max-w-4xl mx-auto">
            <motion.h2
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              className="text-center text-xl md:text-2xl font-bold text-foreground mb-10"
            >
              Everything you need to plan, track, and earn more
            </motion.h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {FEATURES.map((f, i) => (
                <motion.div
                  key={f.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="glass-card p-6 space-y-3"
                >
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                    <f.icon className="w-5 h-5 text-primary" />
                  </div>
                  <h3 className="font-semibold text-foreground">{f.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {f.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Recruiter Section */}
        <section className="px-4 py-16 border-t border-border/20 bg-primary/[0.02]">
          <div className="max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center space-y-3 mb-10"
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-medium mb-2">
                <Briefcase className="w-3 h-3" />
                For Recruiters
              </div>
              <h2 className="text-xl md:text-2xl font-bold text-foreground">
                Close candidates with <span className="text-primary">offer transparency</span>
              </h2>
              <p className="text-muted-foreground text-sm md:text-base max-w-xl mx-auto">
                Show candidates exactly what their comp plan means in practice — the meetings, deals, and pipeline needed to earn at every attainment level.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
              {[
                {
                  icon: Shield,
                  title: "Reality Score",
                  description: "Every offer gets a feasibility score based on quota-to-OTE ratio, win rates, and market benchmarks.",
                },
                {
                  icon: Link2,
                  title: "Shareable Link",
                  description: "Save the analysis and send a branded link to your candidate — no login required for them.",
                },
                {
                  icon: CheckCircle2,
                  title: "Attainment Scenarios",
                  description: "Show compensation at 80%, 100%, 125%, and 150% attainment so candidates see the full picture.",
                },
              ].map((f, i) => (
                <motion.div
                  key={f.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="glass-card p-6 space-y-3"
                >
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                    <f.icon className="w-5 h-5 text-primary" />
                  </div>
                  <h3 className="font-semibold text-foreground">{f.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{f.description}</p>
                </motion.div>
              ))}
            </div>

            {/* Recruiter testimonial */}
            <motion.blockquote
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              className="glass-card p-6 md:p-8 max-w-2xl mx-auto text-center mb-8"
            >
              <p className="text-foreground text-base leading-relaxed italic">
                "Candidates used to ask 'is this a good offer?' Now I send them the EarnPlan link and they can see for themselves. Close rate on offers went up 30%."
              </p>
              <footer className="mt-4 text-sm text-muted-foreground">
                — Senior Technical Recruiter, Series C Startup
              </footer>
            </motion.blockquote>

            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              className="text-center"
            >
              <Button
                size="lg"
                variant="outline"
                className="gap-2 border-primary/30 text-primary hover:bg-primary/10"
                onClick={() => navigate("/offer-analysis")}
              >
                <Briefcase className="w-4 h-4" />
                Analyze an Offer
                <ArrowRight className="w-4 h-4" />
              </Button>
            </motion.div>
          </div>
        </section>

        {/* Rep Testimonial */}
        <section className="px-4 py-16 border-t border-border/20">
          <div className="max-w-2xl mx-auto text-center">
            <motion.blockquote
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              className="glass-card p-8"
            >
              <p className="text-foreground text-lg leading-relaxed italic">
                "I finally stopped guessing and started planning. Within a month I was booking
                the right number of meetings — and my pipeline showed it."
              </p>
              <footer className="mt-4 text-sm text-muted-foreground">
                — Enterprise AE, SaaS Company
              </footer>
            </motion.blockquote>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/20 py-8 px-4">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-primary/20 flex items-center justify-center">
              <TrendingUp className="w-3 h-3 text-primary" />
            </div>
            <span className="text-sm font-semibold text-foreground">EarnPlan</span>
          </div>
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} EarnPlan. Built for sales professionals.
          </p>
        </div>
      </footer>
    </div>
  );
}

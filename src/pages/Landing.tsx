import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, TrendingUp, Target, Sparkles, BarChart3, Users, Calendar, Link2, Zap, BarChart, CheckCircle2, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { lovable } from "@/integrations/lovable/index";
import { useEffect, useState } from "react";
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

const RECRUITER_STEPS = [
  {
    number: "1",
    title: "Enter the offer details",
    description: "Base, OTE, quota, ACV, win rate. Takes about 60 seconds.",
  },
  {
    number: "2",
    title: "Get a shareable link",
    description: "EarnPlan generates a clean candidate-facing page at earnplan.com/offer/[id]",
  },
  {
    number: "3",
    title: "Candidate sees their earning potential",
    description: "At every attainment level. With a Reality Score showing if the plan is achievable.",
  },
];

const RECRUITER_VALUE_PROPS = [
  {
    icon: Link2,
    title: "No candidate signup required",
    description: "Candidates view their offer analysis instantly. No account, no friction. They just see the numbers.",
  },
  {
    icon: BarChart,
    title: "Builds credibility",
    description: "Showing the math behind an offer signals transparency. Candidates trust offers they can verify.",
  },
  {
    icon: Zap,
    title: "Takes 60 seconds",
    description: "Enter the offer details once. Share the link forever. Works for every role you're filling.",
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

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="border-b border-border/30 bg-background/80 backdrop-blur-lg sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-primary" />
            </div>
            <span className="font-bold text-foreground tracking-tight">EarnPlan</span>
          </div>

          <nav className="hidden md:flex items-center gap-6">
            <button
              onClick={() => navigate("/calculator")}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Free Calculator
            </button>
            <a
              href="#for-teams"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              For Teams
            </a>
            <button
              onClick={() => navigate("/pricing")}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Pricing
            </button>
          </nav>

          <div className="hidden md:flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              className="text-muted-foreground hover:text-foreground"
              onClick={handleGoogleSignIn}
            >
              Sign In
            </Button>
            <Button
              size="sm"
              className="gap-1"
              onClick={() => navigate("/get-started")}
            >
              Get Started
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </div>

          {/* Mobile menu button */}
          <button
            className="md:hidden p-2 text-muted-foreground hover:text-foreground"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-border/30 bg-background px-4 py-4 space-y-3">
            <button
              onClick={() => { navigate("/calculator"); setMobileMenuOpen(false); }}
              className="block w-full text-left text-sm text-muted-foreground hover:text-foreground"
            >
              Free Calculator
            </button>
            <a
              href="#for-teams"
              onClick={() => setMobileMenuOpen(false)}
              className="block w-full text-left text-sm text-muted-foreground hover:text-foreground"
            >
              For Teams
            </a>
            <button
              onClick={() => { navigate("/pricing"); setMobileMenuOpen(false); }}
              className="block w-full text-left text-sm text-muted-foreground hover:text-foreground"
            >
              Pricing
            </button>
            <div className="pt-2 border-t border-border/30 flex flex-col gap-2">
              <Button
                variant="ghost"
                size="sm"
                className="justify-start text-muted-foreground hover:text-foreground"
                onClick={() => { handleGoogleSignIn(); setMobileMenuOpen(false); }}
              >
                Sign In
              </Button>
              <Button
                size="sm"
                className="gap-1"
                onClick={() => { navigate("/get-started"); setMobileMenuOpen(false); }}
              >
                Get Started
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
        )}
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

        {/* For Teams anchor */}
        <section id="for-teams" className="px-4 py-16 border-t border-border/20">
          <div className="max-w-4xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="space-y-4"
            >
              <span className="text-xs font-semibold uppercase tracking-widest text-primary">For Teams</span>
              <h2 className="text-xl md:text-2xl font-bold text-foreground">
                Give every rep a plan. Give every manager visibility.
              </h2>
              <p className="text-muted-foreground text-sm md:text-base max-w-xl mx-auto">
                Roll out income-based planning across your org. Managers see aggregate pipeline health and coaching opportunities at a glance.
              </p>
            </motion.div>
          </div>
        </section>

        {/* ========== RECRUITER SECTION ========== */}
        <section className="px-4 py-20 border-t border-border/20 bg-surface-elevated">
          <div className="max-w-5xl mx-auto">
            {/* Section header */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center space-y-4 mb-14"
            >
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
                For Recruiters & Staffing Agencies
              </span>
              <h2 className="text-2xl md:text-4xl font-bold text-foreground leading-tight max-w-2xl mx-auto">
                Send candidates a shareable offer breakdown — not just a number.
              </h2>
              <p className="text-muted-foreground text-sm md:text-base max-w-xl mx-auto leading-relaxed">
                Generate a professional offer analysis in 60 seconds.
                Show candidates exactly what they'd earn at 80%, 100%,
                125%, and 150% of quota — before they sign.
              </p>
            </motion.div>

            {/* Two-column: Steps + Mockup */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 mb-16 items-start">
              {/* Left — How it works */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="space-y-2"
              >
                <h3 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground mb-6">
                  How it works
                </h3>
                <div className="relative">
                  {/* Connecting line */}
                  <div className="hidden lg:block absolute left-[18px] top-[40px] bottom-[40px] w-px bg-primary/20" />

                  <div className="space-y-8">
                    {RECRUITER_STEPS.map((step, i) => (
                      <motion.div
                        key={step.number}
                        initial={{ opacity: 0, y: 15 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: i * 0.15 }}
                        className="flex gap-4"
                      >
                        <div className="w-9 h-9 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold shrink-0 relative z-10">
                          {step.number}
                        </div>
                        <div className="pt-1">
                          <p className="font-semibold text-foreground text-sm">{step.title}</p>
                          <p className="text-sm text-muted-foreground mt-1 leading-relaxed">{step.description}</p>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </motion.div>

              {/* Right — Candidate view mockup */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="flex justify-center lg:justify-end"
              >
                <div
                  className="w-full max-w-sm rounded-xl border border-border bg-card text-card-foreground shadow-lg p-6 space-y-5"
                  style={{ transform: "rotate(-1.5deg)" }}
                >
                  <div>
                    <p className="text-xs uppercase tracking-wider text-muted-foreground font-medium">Offer Analysis</p>
                    <p className="text-sm text-foreground font-semibold mt-1">Senior AE · Acme Corp</p>
                  </div>

                  <div>
                    <p className="text-xs uppercase tracking-wider text-muted-foreground font-semibold mb-3">
                      What This Offer Is Worth
                    </p>
                    <div className="border-t border-border/40" />
                    {[
                      { level: "At 80% quota", amount: "$142,000", highlight: false },
                      { level: "At 100% quota", amount: "$160,000", highlight: true },
                      { level: "At 125% quota", amount: "$184,000", highlight: false },
                      { level: "At 150% quota", amount: "$208,000", highlight: false },
                    ].map((row) => (
                      <div key={row.level} className="flex items-center justify-between py-2">
                        <span className="text-sm text-muted-foreground">{row.level}</span>
                        <div className="flex items-center gap-2">
                          <span className={`font-mono font-semibold ${row.highlight ? "text-primary" : "text-foreground"}`}>
                            {row.amount}
                          </span>
                          {row.highlight && (
                            <span className="text-[10px] uppercase tracking-wider text-primary font-semibold">← OTE</span>
                          )}
                        </div>
                      </div>
                    ))}
                    <div className="border-t border-border/40" />
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Reality Score</span>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-foreground">74/100</span>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-metric-green/10 text-metric-green font-medium">
                        Solid Plan 🟢
                      </span>
                    </div>
                  </div>

                  <div className="border-t border-border/40 pt-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">Meetings/week to hit OTE</span>
                      <span className="text-xs font-mono font-semibold text-foreground">5.2</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">Win rate required</span>
                      <span className="text-xs font-mono font-semibold text-foreground">25%</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Value prop cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
              {RECRUITER_VALUE_PROPS.map((prop, i) => (
                <motion.div
                  key={prop.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="rounded-xl border border-border bg-card text-card-foreground p-6 space-y-3"
                >
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                    <prop.icon className="w-5 h-5 text-primary" />
                  </div>
                  <h3 className="font-semibold text-foreground">{prop.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{prop.description}</p>
                </motion.div>
              ))}
            </div>

            {/* CTA */}
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              className="text-center space-y-3"
            >
              <Button
                size="lg"
                variant="outline"
                className="gap-2 border-primary text-primary hover:bg-primary/10"
                onClick={() => navigate("/offer-analysis")}
              >
                Create a Candidate Offer Analysis
                <ArrowRight className="w-4 h-4" />
              </Button>
              <p className="text-xs text-muted-foreground">
                Free to use · Sign in required to save and share
              </p>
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
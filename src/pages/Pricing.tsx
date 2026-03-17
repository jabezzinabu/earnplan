import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import PricingCard from "@/components/ui/PricingCard";
import WaitlistModal from "@/components/ui/WaitlistModal";

const FREE_FEATURES = [
  "Comp Plan Reality Score",
  "Income execution plan",
  "Public calculators",
  "Earnings scenarios (view only)",
  "1 saved plan",
];

const PRO_FEATURES = [
  "Everything in Free, plus:",
  "Income Pace Dashboard",
  "Scenario Simulator (interactive)",
  "Weekly habit email",
  "Unlimited saved plans",
  "Edit plan anytime",
  "Shareable plan links",
  "AI Assumption Coach",
];

const TEAM_FEATURES = [
  "Everything in Pro, plus:",
  "Manager team dashboard",
  "Team income projections",
  "Coaching insight card",
  "Team impact planning",
  "Rep invitation management",
];

const headingFont: React.CSSProperties = { fontFamily: "'Sora', 'DM Sans', sans-serif" };

export default function Pricing() {
  const navigate = useNavigate();
  const [waitlistOpen, setWaitlistOpen] = useState(false);
  const [waitlistPlan, setWaitlistPlan] = useState<"pro" | "team">("pro");

  const openWaitlist = (plan: "pro" | "team") => {
    setWaitlistPlan(plan);
    setWaitlistOpen(true);
  };

  return (
    <div style={{ backgroundColor: "#FAFAFA", color: "#0D1117", fontFamily: "'DM Sans', system-ui, sans-serif" }} className="min-h-screen">
      {/* Nav */}
      <nav className="border-b px-6 py-4 flex items-center justify-between" style={{ borderColor: "#EDF2F7", backgroundColor: "#fff" }}>
        <Link to="/" className="flex items-center gap-2">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className="text-[hsl(175,70%,42%)]">
            <path d="M4 18L10 8L16 14L20 6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="text-lg font-bold" style={{ ...headingFont, color: "#0D1117" }}>EarnPlan</span>
        </Link>
        <button onClick={() => navigate(-1)} className="text-sm hover:underline" style={{ color: "#718096" }}>
          ← Back
        </button>
      </nav>

      <div className="max-w-5xl mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-4xl font-bold mb-3" style={{ ...headingFont, color: "#0D1117" }}>
            Simple pricing. Free to start.
          </h1>
          <p className="text-lg" style={{ color: "#718096" }}>
            From free tools to full team analytics.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <PricingCard
            name="Free"
            price="$0"
            priceDetail="Free forever"
            features={FREE_FEATURES}
            cta="Get Started Free →"
            onCta={() => navigate("/get-started")}
            light
          />
          <PricingCard
            name="Pro"
            price="$15"
            priceDetail="Per rep / month · Billed monthly"
            features={PRO_FEATURES}
            cta="Join Waitlist — Pro"
            onCta={() => openWaitlist("pro")}
            highlighted
            badge="Most Popular"
            light
          />
          <PricingCard
            name="Team"
            price="$79"
            priceDetail="Up to 5 reps · $149 for up to 15"
            features={TEAM_FEATURES}
            cta="Join Waitlist — Team"
            onCta={() => openWaitlist("team")}
            light
          />
        </div>
      </div>

      <WaitlistModal
        open={waitlistOpen}
        onOpenChange={setWaitlistOpen}
        defaultPlan={waitlistPlan}
      />
    </div>
  );
}

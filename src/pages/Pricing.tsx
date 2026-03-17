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

export default function Pricing() {
  const navigate = useNavigate();
  const [waitlistOpen, setWaitlistOpen] = useState(false);
  const [waitlistPlan, setWaitlistPlan] = useState<"pro" | "team">("pro");

  const openWaitlist = (plan: "pro" | "team") => {
    setWaitlistPlan(plan);
    setWaitlistOpen(true);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Minimal nav */}
      <nav className="border-b border-border px-6 py-4 flex items-center justify-between">
        <Link to="/" className="text-lg font-bold text-foreground">
          EarnPlan
        </Link>
        <Link to="/" className="text-sm text-muted-foreground hover:text-foreground">
          ← Back
        </Link>
      </nav>

      <div className="max-w-5xl mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-3">
            Simple pricing. Free to start.
          </h1>
          <p className="text-muted-foreground text-lg">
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
          />
          <PricingCard
            name="Team"
            price="$79"
            priceDetail="Up to 5 reps · $149 for up to 15"
            features={TEAM_FEATURES}
            cta="Join Waitlist — Team"
            onCta={() => openWaitlist("team")}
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

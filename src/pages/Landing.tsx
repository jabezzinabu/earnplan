import { useState, useEffect, useRef, ReactNode } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import PricingCard from "@/components/ui/PricingCard";
import WaitlistModal from "@/components/ui/WaitlistModal";
import heroPerson from "@/assets/hero-person.jpg";
import testimonialAvatar from "@/assets/testimonial-avatar.jpg";
import simulatorPerson from "@/assets/simulator-person.jpg";

/* ─── scroll-reveal hook ─── */
function useScrollReveal() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) e.target.classList.add("visible"); }),
      { threshold: 0.15 }
    );
    el.querySelectorAll(".fade-up").forEach((c) => io.observe(c));
    return () => io.disconnect();
  }, []);
  return ref;
}

/* ─── count-up hook ─── */
function useCountUp(target: number, duration = 800, trigger = false) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!trigger) return;
    const start = performance.now();
    const tick = (time: number) => {
      const p = Math.min((time - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(Math.floor(eased * target));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [trigger, target, duration]);
  return val;
}

function CountUpValue({ target, prefix = "", suffix = "", decimals = 0 }: { target: number; prefix?: string; suffix?: string; decimals?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVisible(true); io.disconnect(); } }, { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const val = useCountUp(target, 800, visible);
  const formatted = decimals > 0 ? (val / Math.pow(10, decimals)).toFixed(decimals) : val.toLocaleString();
  return <span ref={ref} className="font-mono">{prefix}{formatted}{suffix}</span>;
}

/* ─── section wrapper ─── */
function Section({ children, className = "", id, style }: { children: ReactNode; className?: string; id?: string; style?: React.CSSProperties }) {
  const ref = useScrollReveal();
  return <section ref={ref} id={id} className={className} style={style}>{children}</section>;
}

/* ─── light theme override ─── */
const lightTheme: React.CSSProperties = {
  color: "#0D1117",
  backgroundColor: "#FAFAFA",
  fontFamily: "'DM Sans', system-ui, sans-serif",
};

const FREE_FEATURES = ["Comp Plan Reality Score", "Income execution plan", "Public calculators", "Earnings scenarios (view only)", "1 saved plan"];
const PRO_FEATURES = ["Everything in Free, plus:", "Income Pace Dashboard", "Scenario Simulator (interactive)", "Weekly habit email", "Unlimited saved plans", "Edit plan anytime", "Shareable plan links", "AI Assumption Coach"];
const TEAM_FEATURES = ["Everything in Pro, plus:", "Manager team dashboard", "Team income projections", "Coaching insight card", "Team impact planning", "Rep invitation management"];

export default function Landing() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [waitlistOpen, setWaitlistOpen] = useState(false);
  const [waitlistPlan, setWaitlistPlan] = useState<"pro" | "team">("pro");
  const [activeTab, setActiveTab] = useState<"reps" | "managers" | "recruiters">("reps");

  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", h, { passive: true });
    return () => window.removeEventListener("scroll", h);
  }, []);

  const openWaitlist = (plan: "pro" | "team") => { setWaitlistPlan(plan); setWaitlistOpen(true); };

  const headingFont: React.CSSProperties = { fontFamily: "'Sora', 'DM Sans', sans-serif" };

  return (
    <div style={lightTheme} className="min-h-screen">
      {/* ───── NAV ───── */}
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled ? "bg-white/95 backdrop-blur shadow-sm" : "bg-transparent"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="text-[hsl(175,70%,42%)]">
              <path d="M4 18L10 8L16 14L20 6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="text-xl font-bold" style={{ ...headingFont, color: "#0D1117" }}>EarnPlan</span>
          </Link>
          <div className="hidden md:flex items-center gap-6 text-sm" style={{ color: "#4A5568" }}>
            <Link to="/calculator" className="hover:text-[#0D1117] transition-colors">Free Calculator</Link>
            <Link to="/offer-analysis" className="hover:text-[#0D1117] transition-colors">For Recruiters</Link>
            <Link to="/pricing" className="hover:text-[#0D1117] transition-colors">Pricing</Link>
            {user ? (
              <Link to="/dashboard" className="hover:text-[#0D1117] transition-colors">Dashboard</Link>
            ) : (
              <Link to="/get-started" className="hover:text-[#0D1117] transition-colors">Sign In</Link>
            )}
          </div>
          <button
            onClick={() => navigate(user ? "/dashboard" : "/get-started")}
            className="bg-[hsl(175,70%,42%)] text-white px-4 py-2 rounded-lg text-sm font-semibold hover:brightness-110 transition"
          >
            {user ? "Dashboard" : "Get Started Free →"}
          </button>
        </div>
      </nav>

      {/* ───── HERO ───── */}
      <Section className="pt-32 pb-20 px-4 sm:px-6 relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: "radial-gradient(circle, #0D1117 1px, transparent 1px)", backgroundSize: "24px 24px" }} />
        <div className="max-w-7xl mx-auto relative grid lg:grid-cols-5 gap-12 items-center">
          <div className="lg:col-span-3 fade-up">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] mb-4" style={{ color: "hsl(175,70%,42%)" }}>
              Sales Income Planning
            </p>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight mb-6" style={{ ...headingFont, color: "#0D1117" }}>
              Stop working toward quota.{" "}
              <span style={{ color: "hsl(175,70%,42%)" }}>Start working toward your income goal.</span>
            </h1>
            <p className="text-lg mb-8 max-w-xl" style={{ color: "#4A5568" }}>
              EarnPlan reverse-engineers your income target into a daily execution plan — so you always know exactly what today needs to look like to hit $200k, $250k, or more.
            </p>
            <div className="flex flex-wrap gap-3 mb-4">
              <button
                onClick={() => navigate("/calculator")}
                className="bg-[hsl(175,70%,42%)] text-white px-6 py-3 rounded-lg font-semibold hover:brightness-110 transition"
              >
                Check My Comp Plan Free →
              </button>
              <button
                onClick={() => document.getElementById("how-it-works")?.scrollIntoView({ behavior: "smooth" })}
                className="px-6 py-3 rounded-lg font-semibold border transition hover:bg-gray-50"
                style={{ borderColor: "#E2E8F0", color: "#0D1117" }}
              >
                See How It Works ↓
              </button>
            </div>
            <p className="text-sm" style={{ color: "#718096" }}>
              ● Free forever · No credit card · Results in 60 seconds
            </p>
          </div>

          {/* Hero image + mockup card */}
          <div className="lg:col-span-2 fade-up relative" style={{ transitionDelay: "200ms" }}>
            {/* Person image - behind card on desktop */}
            <div className="hidden lg:block absolute -left-8 -top-4 bottom-0 w-[85%] z-0">
              <div className="relative w-full h-full rounded-2xl overflow-hidden">
                <img src={heroPerson} alt="Sales professional planning income" className="w-full h-full object-cover" />
                <div className="absolute inset-0" style={{ background: "hsla(175,70%,42%,0.08)" }} />
              </div>
            </div>
            {/* Mobile: full-width person image */}
            <div className="lg:hidden mb-6">
              <div className="relative rounded-2xl overflow-hidden aspect-[3/4] max-w-xs mx-auto">
                <img src={heroPerson} alt="Sales professional planning income" className="w-full h-full object-cover" />
                <div className="absolute inset-0" style={{ background: "hsla(175,70%,42%,0.08)" }} />
              </div>
            </div>
            <div
              className="rounded-2xl p-6 shadow-2xl border relative z-10"
              style={{
                background: "#fff",
                borderColor: "hsl(175,70%,42%,0.3)",
                boxShadow: "0 0 40px hsl(175,70%,42%,0.1), 0 25px 50px -12px rgba(0,0,0,0.15)",
                transform: "rotate(-2deg)",
              }}
            >
              <p className="text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: "#718096" }}>Your Plan to Earn</p>
              <p className="text-3xl font-bold font-mono mb-4" style={{ color: "#0D1117" }}>
                $<CountUpValue target={200000} />
              </p>
              <div className="space-y-3 text-sm">
                {[
                  { label: "Required Attainment", val: <CountUpValue target={131} suffix="%" /> },
                  { label: "Meetings / Week", val: <CountUpValue target={91} decimals={1} /> },
                  { label: "Deals / Month", val: <CountUpValue target={108} decimals={1} /> },
                  { label: "Monthly Pipeline", val: <span>$<CountUpValue target={327500} /></span> },
                ].map((r) => (
                  <div key={r.label} className="flex justify-between py-1.5" style={{ borderBottom: "1px solid #EDF2F7" }}>
                    <span style={{ color: "#718096" }}>{r.label}</span>
                    <span className="font-semibold font-mono" style={{ color: "#0D1117" }}>{r.val}</span>
                  </div>
                ))}
                <div className="flex items-center justify-between pt-2">
                  <span style={{ color: "#718096" }}>Reality Score</span>
                  <div className="flex items-center gap-2">
                    <span className="font-bold font-mono" style={{ color: "#0D1117" }}><CountUpValue target={72} />/100</span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-700 font-semibold">Solid Plan 🟢</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Section>

      {/* ───── SOCIAL PROOF ───── */}
      <Section className="py-10 border-y" style={{ background: "#F5F7FA", borderColor: "#EDF2F7" }}>
        <div className="max-w-5xl mx-auto text-center fade-up">
          <p className="text-sm mb-4" style={{ color: "#A0AEC0" }}>Trusted by SaaS sales reps at companies like</p>
          <div className="flex flex-wrap justify-center gap-8 text-lg font-bold" style={{ color: "#CBD5E0" }}>
            {["Salesforce", "HubSpot", "Outreach", "Gong", "Salesloft"].map((c) => (
              <span key={c}>{c}</span>
            ))}
          </div>
        </div>
      </Section>

      {/* ───── THE PROBLEM ───── */}
      <Section className="py-20 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] mb-3 fade-up" style={{ color: "hsl(175,70%,42%)" }}>The Problem</p>
          <h2 className="text-3xl sm:text-4xl font-bold mb-12 max-w-3xl fade-up" style={{ ...headingFont, color: "#0D1117" }}>
            Most sales tools track what you did. None of them tell you what you need to do to earn the income you actually want.
          </h2>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { icon: "🎯", title: "Working toward quota, not income", desc: "Your quota was set by your company. Your mortgage was set by your life. Most reps hit 100% and still feel broke." },
              { icon: "📊", title: "Activity trackers miss the point", desc: "Logging 87 calls doesn't tell you if you're on pace for $200k. It just tells you that you made 87 calls." },
              { icon: "💸", title: "Commission surprises", desc: "Reps don't know what they'll actually make until they get their paycheck. By then it's too late to adjust." },
            ].map((c, i) => (
              <div
                key={c.title}
                className="fade-up rounded-xl p-6 border hover:shadow-lg hover:border-[hsl(175,70%,42%,0.3)] transition-all duration-300"
                style={{ background: "#fff", borderColor: "#EDF2F7", transitionDelay: `${i * 80}ms` }}
              >
                <span className="text-2xl mb-3 block">{c.icon}</span>
                <h3 className="font-bold mb-2" style={{ ...headingFont, color: "#0D1117" }}>{c.title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: "#4A5568" }}>{c.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </Section>

      {/* ───── THE SOLUTION ───── */}
      <Section className="py-20 px-4 sm:px-6" style={{ background: "#F5F7FA" }}>
        <div className="max-w-6xl mx-auto">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] mb-3 fade-up" style={{ color: "hsl(175,70%,42%)" }}>The Solution</p>
          <h2 className="text-3xl sm:text-4xl font-bold mb-4 fade-up" style={{ ...headingFont, color: "#0D1117" }}>
            EarnPlan is your personal earnings GPS for sales.
          </h2>
          <p className="text-lg mb-16 fade-up" style={{ color: "#4A5568" }}>
            Tell EarnPlan what you want to earn. It tells you exactly what to do every day to get there.
          </p>

          {/* Feature 1 */}
          <div className="grid lg:grid-cols-2 gap-12 items-center mb-20">
            <div className="fade-up">
              <h3 className="text-2xl font-bold mb-4" style={{ ...headingFont, color: "#0D1117" }}>Income-First Planning</h3>
              <p className="leading-relaxed mb-4" style={{ color: "#4A5568" }}>
                Stop guessing what "hitting quota" actually puts in your bank account. Enter your income goal and EarnPlan builds you a daily playbook — meetings, pipeline, deals — so you wake up knowing exactly what today is worth.
              </p>
              <p className="font-semibold" style={{ color: "#0D1117" }}>Your income. Your number. Your plan.</p>
            </div>
            <div className="fade-up rounded-xl p-6 border shadow-lg" style={{ background: "#fff", borderColor: "#EDF2F7", transitionDelay: "100ms" }}>
              <p className="text-xs uppercase tracking-wider mb-3" style={{ color: "#A0AEC0" }}>Your Execution Plan</p>
              {[
                { l: "Weekly Meetings", v: "6.2" }, { l: "Monthly Deals", v: "2.1" },
                { l: "Monthly Pipeline", v: "$327,500" }, { l: "Required Attainment", v: "131%" },
              ].map((r) => (
                <div key={r.l} className="flex justify-between py-2 text-sm" style={{ borderBottom: "1px solid #EDF2F7" }}>
                  <span style={{ color: "#718096" }}>{r.l}</span>
                  <span className="font-mono font-semibold" style={{ color: "#0D1117" }}>{r.v}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Feature 2 */}
          <div className="grid lg:grid-cols-2 gap-12 items-center mb-20">
            <div className="fade-up rounded-xl p-6 border shadow-lg order-2 lg:order-1" style={{ background: "#fff", borderColor: "#EDF2F7" }}>
              <div className="text-center mb-4">
                <p className="text-5xl font-bold font-mono" style={{ color: "#0D1117" }}>72<span className="text-2xl" style={{ color: "#A0AEC0" }}>/100</span></p>
                <p className="text-sm font-semibold mt-1" style={{ color: "hsl(175,70%,42%)" }}>Solid Plan 🟢</p>
              </div>
              {[
                { l: "Quota Difficulty", v: 73 }, { l: "Activity Feasibility", v: 85 }, { l: "Win Rate Realism", v: 59 },
              ].map((s) => (
                <div key={s.l} className="mb-2">
                  <div className="flex justify-between text-xs mb-1">
                    <span style={{ color: "#718096" }}>{s.l}</span>
                    <span className="font-mono" style={{ color: "#0D1117" }}>{s.v}%</span>
                  </div>
                  <div className="h-2 rounded-full" style={{ background: "#EDF2F7" }}>
                    <div className="h-2 rounded-full" style={{ width: `${s.v}%`, background: "hsl(175,70%,42%)" }} />
                  </div>
                </div>
              ))}
            </div>
            <div className="fade-up order-1 lg:order-2" style={{ transitionDelay: "100ms" }}>
              <h3 className="text-2xl font-bold mb-4" style={{ ...headingFont, color: "#0D1117" }}>Reality Score</h3>
              <p className="leading-relaxed mb-4" style={{ color: "#4A5568" }}>
                Find out if your comp plan is setting you up to win — or fail — before you sign the offer letter. EarnPlan benchmarks your quota, win rate, and ACV against thousands of real SaaS plans so you negotiate from data, not hope.
              </p>
              <p className="font-semibold" style={{ color: "#0D1117" }}>Know your odds before you commit. Share your score on LinkedIn.</p>
            </div>
          </div>

          {/* Feature 3 */}
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="fade-up">
              <h3 className="text-2xl font-bold mb-4" style={{ ...headingFont, color: "#0D1117" }}>Income Upside Simulator</h3>
              <p className="leading-relaxed mb-4" style={{ color: "#4A5568" }}>
                What's one extra meeting a week actually worth? What if you close 5% more? EarnPlan shows you the exact dollar impact of small behavior changes — so you always know where your next raise is hiding.
              </p>
              <p className="font-semibold" style={{ color: "#0D1117" }}>Walk into every 1:1 with a dollar amount, not a feeling.</p>
            </div>
            <div className="fade-up rounded-xl p-6 border shadow-lg relative" style={{ background: "#fff", borderColor: "#EDF2F7", transitionDelay: "100ms" }}>
              {/* Simulator person avatar */}
              <div className="absolute -top-4 -right-4 w-24 h-24 rounded-full overflow-hidden shadow-lg border-4 z-10" style={{ borderColor: "#fff" }}>
                <img src={simulatorPerson} alt="Sales professional" className="w-full h-full object-cover" />
                <div className="absolute inset-0 rounded-full" style={{ background: "hsla(175,70%,42%,0.08)" }} />
              </div>
              <p className="text-xs uppercase tracking-wider mb-3" style={{ color: "#A0AEC0" }}>Income Impact</p>
              {[
                { l: "+1 meeting/week", v: "+$19,000", total: "$219,000", color: "#38A169" },
                { l: "+5% win rate", v: "+$29,000", total: "$229,000", color: "#38A169" },
                { l: "+$5K ACV", v: "+$87,000", total: "$287,000", color: "#38A169" },
              ].map((r) => (
                <div key={r.l} className="flex items-center justify-between py-3 text-sm" style={{ borderBottom: "1px solid #EDF2F7" }}>
                  <span style={{ color: "#718096" }}>{r.l}</span>
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-semibold" style={{ color: r.color }}>{r.v}</span>
                    <span className="font-mono text-xs" style={{ color: "#A0AEC0" }}>→ {r.total}</span>
                    <span style={{ color: r.color }}>↗</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Section>

      {/* ───── TESTIMONIAL ───── */}
      <Section className="py-16 px-4 sm:px-6" style={{ background: "#F5F7FA" }}>
        <div className="max-w-3xl mx-auto fade-up">
          <div className="rounded-2xl p-8 sm:p-10 border shadow-sm" style={{ background: "#fff", borderColor: "#EDF2F7" }}>
            {/* Stars */}
            <div className="flex gap-1 mb-4">
              {[1, 2, 3, 4, 5].map((s) => (
                <span key={s} className="text-lg" style={{ color: "hsl(175,70%,42%)" }}>★</span>
              ))}
            </div>
            {/* Decorative quote mark */}
            <span className="block text-6xl leading-none font-serif -mb-4" style={{ color: "hsl(175,70%,42%,0.3)" }}>"</span>
            <p className="text-lg sm:text-xl italic leading-relaxed mb-6" style={{ color: "#374151" }}>
              I used to go into every quarter hoping I'd hit my number. EarnPlan is the first tool that told me exactly what I needed to do to hit $200k — before the quarter even started.
            </p>
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 rounded-full overflow-hidden flex-shrink-0">
                <img src={testimonialAvatar} alt="Marcus J." className="w-full h-full object-cover" />
              </div>
              <div>
                <p className="text-sm font-semibold" style={{ color: "#0D1117" }}>Marcus J.</p>
                <p className="text-sm" style={{ color: "#6B7280" }}>Senior Account Executive · SaaS</p>
              </div>
            </div>
          </div>
        </div>
      </Section>

      {/* ───── BUILT FOR ───── */}
      <Section className="py-20 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] mb-3 fade-up" style={{ color: "hsl(175,70%,42%)" }}>Built For</p>
          <h2 className="text-3xl sm:text-4xl font-bold mb-10 fade-up" style={{ ...headingFont, color: "#0D1117" }}>
            One platform. Three ways to use it.
          </h2>
          <div className="flex gap-2 mb-8 fade-up">
            {(["reps", "managers", "recruiters"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setActiveTab(t)}
                className="px-4 py-2 rounded-lg text-sm font-semibold transition-all"
                style={{
                  background: activeTab === t ? "hsl(175,70%,42%)" : "#EDF2F7",
                  color: activeTab === t ? "#fff" : "#4A5568",
                }}
              >
                {t === "reps" ? "Sales Reps" : t === "managers" ? "Sales Managers" : "Recruiters"}
              </button>
            ))}
          </div>
          <div className="fade-up rounded-xl p-8 border" style={{ background: "#fff", borderColor: "#EDF2F7" }}>
            {activeTab === "reps" && (
              <div>
                <h3 className="text-xl font-bold mb-4" style={{ ...headingFont, color: "#0D1117" }}>Know your number. Hit your number.</h3>
                <ul className="space-y-2 mb-6 text-sm" style={{ color: "#4A5568" }}>
                  <li>→ Set your income goal and get your daily plan</li>
                  <li>→ Score your comp plan before committing to it</li>
                  <li>→ Simulate income scenarios in real time</li>
                  <li>→ Track your weekly pace toward earnings goal</li>
                </ul>
                <button onClick={() => navigate("/calculator")} className="bg-[hsl(175,70%,42%)] text-white px-5 py-2.5 rounded-lg text-sm font-semibold hover:brightness-110 transition">
                  Check My Comp Plan Free →
                </button>
              </div>
            )}
            {activeTab === "managers" && (
              <div>
                <h3 className="text-xl font-bold mb-4" style={{ ...headingFont, color: "#0D1117" }}>Coach with data. Not gut feel.</h3>
                <ul className="space-y-2 mb-6 text-sm" style={{ color: "#4A5568" }}>
                  <li>→ See which reps are on pace for their income goals</li>
                  <li>→ Run scenario simulations in 1:1 coaching sessions</li>
                  <li>→ View team-level income projections and pipeline needs</li>
                  <li>→ No activity surveillance — just earnings signals</li>
                </ul>
                <button onClick={() => navigate("/pricing")} className="bg-[hsl(175,70%,42%)] text-white px-5 py-2.5 rounded-lg text-sm font-semibold hover:brightness-110 transition">
                  Explore Team Features →
                </button>
              </div>
            )}
            {activeTab === "recruiters" && (
              <div>
                <h3 className="text-xl font-bold mb-4" style={{ ...headingFont, color: "#0D1117" }}>Show candidates what an offer is really worth.</h3>
                <ul className="space-y-2 mb-6 text-sm" style={{ color: "#4A5568" }}>
                  <li>→ Build a shareable offer analysis in 60 seconds</li>
                  <li>→ Show earnings at 80%, 100%, 125%, and 150% attainment</li>
                  <li>→ Candidate views without signing up</li>
                  <li>→ Score the offer's realism before sending</li>
                </ul>
                <button onClick={() => navigate("/offer-analysis")} className="bg-[hsl(175,70%,42%)] text-white px-5 py-2.5 rounded-lg text-sm font-semibold hover:brightness-110 transition">
                  Create a Candidate Offer Analysis →
                </button>
              </div>
            )}
          </div>
        </div>
      </Section>

      {/* ───── FREE TOOLS ───── */}
      <Section className="py-20 px-4 sm:px-6" style={{ background: "#0A1628" }}>
        <div className="max-w-5xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-bold mb-12 fade-up" style={{ ...headingFont, color: "#fff" }}>
            Three free tools. No signup required.
          </h2>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { icon: "📊", title: "Comp Plan Reality Score", desc: "Score your comp plan 0–100. See if your quota is achievable. Share your score on LinkedIn.", cta: "Score My Plan →", to: "/calculator" },
              { icon: "💰", title: "Income Goal Plan Builder", desc: "Enter your income goal. Get the exact execution plan. Free, instant, shareable.", cta: "Build My Plan →", to: "/plan-builder" },
              { icon: "📋", title: "Offer Analysis for Recruiters", desc: "Generate a shareable offer breakdown. Show candidates their realistic earnings.", cta: "Analyze an Offer →", to: "/offer-analysis" },
            ].map((t, i) => (
              <div
                key={t.title}
                className="fade-up rounded-xl p-6 text-left"
                style={{ background: "#131E30", border: "1px solid #1E2D3D", transitionDelay: `${i * 80}ms` }}
              >
                <span className="text-2xl mb-3 block">{t.icon}</span>
                <h3 className="font-bold mb-2" style={{ ...headingFont, color: "#fff" }}>{t.title}</h3>
                <p className="text-sm mb-4" style={{ color: "#8899A6" }}>{t.desc}</p>
                <button
                  onClick={() => navigate(t.to)}
                  className="text-sm font-semibold transition hover:brightness-110"
                  style={{ color: "hsl(175,70%,42%)" }}
                >
                  {t.cta}
                </button>
              </div>
            ))}
          </div>
        </div>
      </Section>

      {/* ───── HOW IT WORKS ───── */}
      <Section id="how-it-works" className="py-20 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] mb-3 fade-up" style={{ color: "hsl(175,70%,42%)" }}>How It Works</p>
          <h2 className="text-3xl sm:text-4xl font-bold mb-14 fade-up" style={{ ...headingFont, color: "#0D1117" }}>
            From income goal to execution plan in under 5 minutes.
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 relative">
            <div className="hidden lg:block absolute top-8 left-[12.5%] right-[12.5%] h-0.5" style={{ background: "#EDF2F7" }} />
            {[
              { n: "1", title: "Set Your Goal", desc: "Enter your income target for the year." },
              { n: "2", title: "Build Your Plan", desc: "EarnPlan generates your full execution plan instantly." },
              { n: "3", title: "Score Your Plan", desc: "See your Reality Score — know if your plan is achievable." },
              { n: "4", title: "Track Your Pace", desc: "Log weekly results and watch your projected earnings update." },
            ].map((s, i) => (
              <div key={s.n} className="fade-up text-center relative" style={{ transitionDelay: `${i * 100}ms` }}>
                <div
                  className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4 text-lg font-bold relative z-10"
                  style={{ background: "hsl(175,70%,42%,0.1)", color: "hsl(175,70%,42%)" }}
                >
                  {s.n}
                </div>
                <h3 className="font-bold mb-2" style={{ ...headingFont, color: "#0D1117" }}>{s.title}</h3>
                <p className="text-sm" style={{ color: "#718096" }}>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </Section>

      {/* ───── PRICING PREVIEW ───── */}
      <Section className="py-20 px-4 sm:px-6" style={{ background: "#F5F7FA" }}>
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold mb-3 fade-up" style={{ ...headingFont, color: "#0D1117" }}>
              Simple pricing. Free to start.
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 fade-up">
            <PricingCard name="Free" price="$0" priceDetail="Free forever" features={FREE_FEATURES} cta="Get Started Free →" onCta={() => navigate("/get-started")} light />
            <PricingCard name="Pro" price="$15" priceDetail="Per rep / month" features={PRO_FEATURES} cta="Join Waitlist — Pro" onCta={() => openWaitlist("pro")} highlighted badge="Most Popular" light />
            <PricingCard name="Team" price="$79" priceDetail="Up to 5 reps · $149 for 15" features={TEAM_FEATURES} cta="Join Waitlist — Team" onCta={() => openWaitlist("team")} light />
          </div>
        </div>
      </Section>

      {/* ───── FINAL CTA ───── */}
      <Section className="py-20 px-4 sm:px-6" style={{ background: "hsl(175,70%,42%)" }}>
        <div className="max-w-3xl mx-auto text-center fade-up">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4" style={{ ...headingFont, color: "#fff" }}>
            Ready to know exactly what it takes to hit your income goal?
          </h2>
          <p className="text-lg mb-8" style={{ color: "rgba(255,255,255,0.85)" }}>
            Free forever. No credit card. Results in 60 seconds.
          </p>
          <button
            onClick={() => navigate("/calculator")}
            className="bg-white px-8 py-4 rounded-lg font-bold text-lg hover:bg-gray-50 transition"
            style={{ color: "hsl(175,70%,42%)" }}
          >
            Check My Comp Plan Free →
          </button>
          <p className="mt-4 text-sm" style={{ color: "rgba(255,255,255,0.7)" }}>
            Or{" "}
            <Link to="/offer-analysis" className="underline hover:text-white">
              create a candidate offer analysis
            </Link>{" "}
            for your next placement →
          </p>
        </div>
      </Section>

      {/* ───── FOOTER ───── */}
      <footer className="py-16 px-4 sm:px-6 border-t" style={{ background: "#fff", borderColor: "#EDF2F7" }}>
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className="text-[hsl(175,70%,42%)]">
                  <path d="M4 18L10 8L16 14L20 6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span className="font-bold" style={{ ...headingFont, color: "#0D1117" }}>EarnPlan</span>
              </div>
              <p className="text-xs" style={{ color: "#A0AEC0" }}>Sales income planning for the modern rep.</p>
            </div>
            <div>
              <h4 className="font-semibold text-sm mb-3" style={{ color: "#0D1117" }}>Product</h4>
              <div className="space-y-2 text-sm" style={{ color: "#718096" }}>
                <Link to="/calculator" className="block hover:text-[#0D1117]">Free Calculator</Link>
                <Link to="/plan-builder" className="block hover:text-[#0D1117]">Plan Builder</Link>
                <Link to="/offer-analysis" className="block hover:text-[#0D1117]">Offer Analysis</Link>
                <Link to="/pricing" className="block hover:text-[#0D1117]">For Teams</Link>
              </div>
            </div>
            <div>
              <h4 className="font-semibold text-sm mb-3" style={{ color: "#0D1117" }}>Resources</h4>
              <div className="space-y-2 text-sm" style={{ color: "#718096" }}>
                <span className="block">Blog (coming soon)</span>
                <Link to="/pricing" className="block hover:text-[#0D1117]">Pricing</Link>
                <Link to="/offer-analysis" className="block hover:text-[#0D1117]">For Recruiters</Link>
              </div>
            </div>
            <div>
              <h4 className="font-semibold text-sm mb-3" style={{ color: "#0D1117" }}>Company</h4>
              <div className="space-y-2 text-sm" style={{ color: "#718096" }}>
                <span className="block">About</span>
                <span className="block">Contact</span>
              </div>
            </div>
          </div>
          <div className="pt-8 border-t flex flex-col sm:flex-row items-center justify-between gap-4" style={{ borderColor: "#EDF2F7" }}>
            <p className="text-xs" style={{ color: "#A0AEC0" }}>© 2025 EarnPlan. All rights reserved.</p>
            <div className="flex gap-4 text-xs" style={{ color: "#A0AEC0" }}>
              <span>Privacy Policy</span>
              <span>Terms of Service</span>
            </div>
          </div>
        </div>
      </footer>

      <WaitlistModal open={waitlistOpen} onOpenChange={setWaitlistOpen} defaultPlan={waitlistPlan} />

      <style>{`
        .fade-up {
          opacity: 0;
          transform: translateY(24px);
          transition: opacity 0.6s ease, transform 0.6s ease;
        }
        .fade-up.visible {
          opacity: 1;
          transform: translateY(0);
        }
      `}</style>
    </div>
  );
}
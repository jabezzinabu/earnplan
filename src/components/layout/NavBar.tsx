import { NavLink } from "@/components/NavLink";
import { Calculator, Layers, SlidersHorizontal, DollarSign, User } from "lucide-react";

const links = [
  { to: "/", label: "Calculator", icon: Calculator },
  { to: "/commission", label: "Commission", icon: DollarSign },
  { to: "/scenarios", label: "Scenarios", icon: Layers },
  { to: "/presets", label: "Presets", icon: SlidersHorizontal },
];

export default function NavBar() {
  return (
    <header className="sticky top-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-lg">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
            <Calculator className="w-4 h-4 text-primary" />
          </div>
          <div className="hidden sm:block">
            <h1 className="text-sm font-bold tracking-tight text-foreground leading-none">
              Quota Reverse Engineer
            </h1>
            <p className="text-[10px] text-muted-foreground leading-none mt-0.5">
              Sales Activity Planner
            </p>
          </div>
        </div>

        {/* Nav Links */}
        <nav className="flex items-center gap-1">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === "/"}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm text-muted-foreground hover:text-foreground hover:bg-secondary/50 transition-colors"
              activeClassName="text-primary bg-primary/10"
            >
              <l.icon className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{l.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Avatar placeholder */}
        <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center">
          <User className="w-4 h-4 text-muted-foreground" />
        </div>
      </div>
    </header>
  );
}

import { NavLink } from "@/components/NavLink";
import { LayoutDashboard, Layers, Calculator, DollarSign, SlidersHorizontal, TrendingUp, User, MoreHorizontal } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useNavigate, useLocation } from "react-router-dom";

const primaryLinks = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/scenarios", label: "Scenarios", icon: Layers },
];

const secondaryLinks = [
  { to: "/calculator", label: "Calculator", icon: Calculator },
  { to: "/commission", label: "Commission", icon: DollarSign },
  { to: "/presets", label: "Presets", icon: SlidersHorizontal },
];

export default function NavBar() {
  const navigate = useNavigate();
  const location = useLocation();
  const isSecondaryActive = secondaryLinks.some((l) => location.pathname === l.to);

  return (
    <header className="sticky top-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-lg">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
        {/* Logo */}
        <div
          className="flex items-center gap-2.5 cursor-pointer"
          onClick={() => navigate("/dashboard")}
        >
          <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
            <TrendingUp className="w-4 h-4 text-primary" />
          </div>
          <div className="hidden sm:block">
            <h1 className="text-sm font-bold tracking-tight text-foreground leading-none">
              EarnPlan
            </h1>
            <p className="text-[10px] text-muted-foreground leading-none mt-0.5">
              Income Planning Tool
            </p>
          </div>
        </div>

        {/* Nav Links */}
        <nav className="flex items-center gap-1">
          {primaryLinks.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm text-muted-foreground hover:text-foreground hover:bg-secondary/50 transition-colors"
              activeClassName="text-primary bg-primary/10"
            >
              <l.icon className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{l.label}</span>
            </NavLink>
          ))}

          {/* More dropdown for power-user tools */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm transition-colors ${
                  isSecondaryActive
                    ? "text-primary bg-primary/10"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                }`}
              >
                <MoreHorizontal className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Tools</span>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {secondaryLinks.map((l) => (
                <DropdownMenuItem
                  key={l.to}
                  onClick={() => navigate(l.to)}
                  className="gap-2"
                >
                  <l.icon className="w-4 h-4" />
                  {l.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </nav>

        {/* Avatar placeholder */}
        <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center">
          <User className="w-4 h-4 text-muted-foreground" />
        </div>
      </div>
    </header>
  );
}

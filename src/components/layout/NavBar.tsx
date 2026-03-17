import { NavLink } from "@/components/NavLink";
import {
  LayoutDashboard,
  Layers,
  Calculator,
  DollarSign,
  SlidersHorizontal,
  TrendingUp,
  MoreHorizontal,
  Users,
  LogOut,
  LogIn,
  Settings,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { lovable } from "@/integrations/lovable/index";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const repLinks = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/scenarios", label: "Scenarios", icon: Layers },
];

const managerLinks = [
  { to: "/manager", label: "Team", icon: Users },
  { to: "/scenarios", label: "Scenarios", icon: Layers },
];

import { Briefcase } from "lucide-react";

const secondaryLinks = [
  { to: "/calculator", label: "Calculator", icon: Calculator },
  { to: "/commission", label: "Commission", icon: DollarSign },
  { to: "/offer-analysis", label: "Offer Analysis", icon: Briefcase },
  { to: "/presets", label: "Presets", icon: SlidersHorizontal },
];

export default function NavBar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, profile, userRole, signOut } = useAuth();
  const isSecondaryActive = secondaryLinks.some((l) => location.pathname === l.to);
  const primaryLinks = userRole === "manager" ? managerLinks : repLinks;

  const handleSignIn = async () => {
    await lovable.auth.signInWithOAuth("google", {
      redirect_uri: window.location.origin,
    });
  };

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  const initials = profile?.display_name
    ? profile.display_name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()
    : user?.email?.charAt(0).toUpperCase() || "?";

  return (
    <header className="sticky top-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-lg">
      <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
        {/* Logo */}
        <div
          className="flex items-center gap-2.5 cursor-pointer"
          onClick={() => navigate(userRole === "manager" ? "/manager" : "/dashboard")}
        >
          <img src="/logo.svg" alt="EarnPlan logo" className="w-8 h-8 rounded-lg" />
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

        {/* User Avatar / Sign In */}
        {user ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="focus:outline-none">
                <Avatar className="w-8 h-8">
                  <AvatarImage src={profile?.avatar_url || ""} />
                  <AvatarFallback className="bg-secondary text-foreground text-xs">
                    {initials}
                  </AvatarFallback>
                </Avatar>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <div className="px-2 py-1.5">
                <p className="text-sm font-medium text-foreground truncate">
                  {profile?.display_name || user.email}
                </p>
                <p className="text-xs text-muted-foreground capitalize">{userRole || "user"}</p>
              </div>
              <DropdownMenuSeparator />
              {userRole === "manager" && (
                <DropdownMenuItem onClick={() => navigate("/dashboard")} className="gap-2">
                  <LayoutDashboard className="w-4 h-4" />
                  Rep Dashboard
                </DropdownMenuItem>
              )}
              {userRole === "rep" && (
                <DropdownMenuItem onClick={() => navigate("/get-started")} className="gap-2">
                  <SlidersHorizontal className="w-4 h-4" />
                  Update Plan
                </DropdownMenuItem>
              )}
              <DropdownMenuItem onClick={() => navigate("/settings")} className="gap-2">
                <Settings className="w-4 h-4" />
                Settings
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleSignOut} className="gap-2 text-destructive">
                <LogOut className="w-4 h-4" />
                Sign Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <button
            onClick={handleSignIn}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm text-muted-foreground hover:text-foreground hover:bg-secondary/50 transition-colors"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Sign In</span>
          </button>
        )}
      </div>
    </header>
  );
}

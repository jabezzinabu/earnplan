import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Users, UserCheck } from "lucide-react";
import { loadProfileFromSupabase } from "@/lib/supabase-data";

export default function RoleSelect() {
  const { user, setRole } = useAuth();
  const navigate = useNavigate();

  const handleSelect = async (role: "rep" | "manager") => {
    await setRole(role);
    if (role === "manager") {
      navigate("/manager");
    } else if (user) {
      const profile = await loadProfileFromSupabase(user.id);
      navigate(profile ? "/dashboard" : "/get-started");
    } else {
      navigate("/get-started");
    }
  };

  if (!user) {
    navigate("/");
    return null;
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full space-y-8 text-center"
      >
        <div className="space-y-2">
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">
            Welcome to EarnPlan
          </h1>
          <p className="text-muted-foreground">
            How will you use EarnPlan?
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4">
          <button
            onClick={() => handleSelect("rep")}
            className="glass-card p-6 text-left hover:border-primary/50 transition-colors group cursor-pointer"
          >
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center shrink-0 group-hover:bg-primary/30 transition-colors">
                <UserCheck className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground mb-1">Sales Rep</h3>
                <p className="text-sm text-muted-foreground">
                  Set your income goal, build your execution plan, and track your pace.
                </p>
              </div>
            </div>
          </button>

          <button
            onClick={() => handleSelect("manager")}
            className="glass-card p-6 text-left hover:border-primary/50 transition-colors group cursor-pointer"
          >
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-accent/20 flex items-center justify-center shrink-0 group-hover:bg-accent/30 transition-colors">
                <Users className="w-6 h-6 text-accent" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground mb-1">Sales Manager</h3>
                <p className="text-sm text-muted-foreground">
                  View team income plans, track rep pace, and use coaching insights.
                </p>
              </div>
            </div>
          </button>
        </div>
      </motion.div>
    </div>
  );
}

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { CommissionPlan } from "@/types/calculator";
import { DEFAULT_PLAN } from "@/lib/commission";
import CompPlanBuilder from "@/components/commission/CompPlanBuilder";
import EarningsProjection from "@/components/commission/EarningsProjection";
import AppLayout from "@/components/layout/AppLayout";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";

export default function CommissionPage() {
  const navigate = useNavigate();
  const [plan, setPlan] = useState<CommissionPlan>(DEFAULT_PLAN);
  const [attainment, setAttainment] = useState(1.0);
  const [showComparison, setShowComparison] = useState(false);

  return (
    <AppLayout>
      <div className="space-y-5">
        <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors mb-2">
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-5 xl:col-span-4">
              <div className="glass-card p-5">
                <h2 className="section-title mb-4">Comp Plan Builder</h2>
                <CompPlanBuilder
                  plan={plan}
                  attainment={attainment}
                  onChange={setPlan}
                  onAttainmentChange={setAttainment}
                />
              </div>
            </div>
            <div className="lg:col-span-7 xl:col-span-8">
              <h2 className="section-title mb-3">Earnings Projections</h2>
              <EarningsProjection
                plan={plan}
                attainment={attainment}
                showComparison={showComparison}
                onToggleComparison={setShowComparison}
              />
            </div>
          </div>
        </motion.div>
      </div>
    </AppLayout>
  );
}

import { useNavigate } from "react-router-dom";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ReactNode } from "react";

interface UpgradeCTAProps {
  /** The feature name being gated, e.g. "Scenario Simulator" */
  feature: string;
  /** Optional description override */
  description?: string;
  /** Children to render as a blurred teaser behind the CTA */
  children?: ReactNode;
}

export default function UpgradeCTA({ feature, description, children }: UpgradeCTAProps) {
  const navigate = useNavigate();

  return (
    <div className="relative rounded-lg border border-border overflow-hidden">
      {/* Blurred teaser content */}
      {children && (
        <div className="pointer-events-none select-none blur-[6px] opacity-60">
          {children}
        </div>
      )}

      {/* Overlay */}
      <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/70 backdrop-blur-sm p-6 text-center">
        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center mb-3">
          <Sparkles className="w-5 h-5 text-primary" />
        </div>
        <p className="font-semibold text-foreground text-sm mb-1">
          {feature}
        </p>
        <p className="text-xs text-muted-foreground mb-4 max-w-xs">
          {description ?? `Upgrade to Pro to unlock ${feature.toLowerCase()}.`}
        </p>
        <Button
          size="sm"
          className="gap-1.5"
          onClick={() => navigate("/pricing")}
        >
          <Sparkles className="w-3.5 h-3.5" />
          Upgrade to Pro
        </Button>
      </div>
    </div>
  );
}

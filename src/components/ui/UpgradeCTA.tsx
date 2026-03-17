import { useState } from "react";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ReactNode } from "react";
import WaitlistModal from "@/components/ui/WaitlistModal";

interface UpgradeCTAProps {
  feature: string;
  description?: string;
  children?: ReactNode;
  defaultPlan?: "pro" | "team";
}

export default function UpgradeCTA({ feature, description, children, defaultPlan = "pro" }: UpgradeCTAProps) {
  const [waitlistOpen, setWaitlistOpen] = useState(false);

  return (
    <div className="relative rounded-lg border border-border overflow-hidden">
      {children && (
        <div className="pointer-events-none select-none blur-[6px] opacity-60">
          {children}
        </div>
      )}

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
          onClick={() => setWaitlistOpen(true)}
        >
          <Sparkles className="w-3.5 h-3.5" />
          Unlock with Pro →
        </Button>
        <button
          onClick={() => setWaitlistOpen(true)}
          className="mt-2 text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          Launching soon · Join waitlist
        </button>
      </div>

      <WaitlistModal open={waitlistOpen} onOpenChange={setWaitlistOpen} defaultPlan={defaultPlan} />
    </div>
  );
}

import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface PricingCardProps {
  name: string;
  price: string;
  priceDetail?: string;
  features: string[];
  cta: string;
  onCta: () => void;
  highlighted?: boolean;
  badge?: string;
  className?: string;
}

export default function PricingCard({
  name,
  price,
  priceDetail,
  features,
  cta,
  onCta,
  highlighted = false,
  badge,
  className,
}: PricingCardProps) {
  return (
    <div
      className={cn(
        "relative rounded-2xl border p-6 flex flex-col",
        highlighted
          ? "border-primary bg-primary/5 shadow-lg shadow-primary/10"
          : "border-border bg-card",
        className
      )}
    >
      {badge && (
        <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-xs font-semibold px-3 py-1 rounded-full">
          {badge}
        </span>
      )}

      <h3 className="text-lg font-bold text-foreground">{name}</h3>
      <p className="mt-2 text-3xl font-bold font-mono text-foreground">{price}</p>
      {priceDetail && (
        <p className="text-sm text-muted-foreground mt-1">{priceDetail}</p>
      )}

      <ul className="mt-6 space-y-3 flex-1">
        {features.map((f) => (
          <li key={f} className="flex items-start gap-2 text-sm text-foreground">
            <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
            <span>{f}</span>
          </li>
        ))}
      </ul>

      <Button
        className={cn("mt-6 w-full", highlighted && "bg-primary hover:bg-primary/90")}
        variant={highlighted ? "default" : "outline"}
        onClick={onCta}
      >
        {cta}
      </Button>
    </div>
  );
}

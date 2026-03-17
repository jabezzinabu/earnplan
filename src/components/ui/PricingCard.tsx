import { Check } from "lucide-react";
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
  light?: boolean;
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
  light = false,
}: PricingCardProps) {
  // Light mode: explicit light colors. Dark mode: use design tokens.
  const cardBg = light
    ? highlighted ? "#fff" : "#fff"
    : undefined;
  const cardBorder = light
    ? highlighted ? "hsl(175,70%,42%)" : "#E2E8F0"
    : undefined;
  const textColor = light ? "#0D1117" : undefined;
  const mutedColor = light ? "#718096" : undefined;
  const checkColor = light ? "hsl(175,70%,42%)" : undefined;

  return (
    <div
      className={cn(
        "relative rounded-2xl border p-6 flex flex-col transition-all duration-200",
        !light && (highlighted
          ? "border-primary bg-primary/5 shadow-lg shadow-primary/10"
          : "border-border bg-card"),
        highlighted && "shadow-lg",
        className
      )}
      style={light ? {
        backgroundColor: cardBg,
        borderColor: cardBorder,
        ...(highlighted ? { boxShadow: "0 0 30px hsl(175,70%,42%,0.12), 0 10px 40px -10px rgba(0,0,0,0.1)" } : {}),
      } : undefined}
    >
      {badge && (
        <span
          className="absolute -top-3 left-1/2 -translate-x-1/2 text-xs font-semibold px-3 py-1 rounded-full"
          style={light
            ? { backgroundColor: "hsl(175,70%,42%)", color: "#fff" }
            : undefined
          }
          {...(!light ? { className: "absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-xs font-semibold px-3 py-1 rounded-full" } : {})}
        >
          {badge}
        </span>
      )}

      <h3 className={cn("text-lg font-bold", !light && "text-foreground")} style={light ? { color: textColor } : undefined}>
        {name}
      </h3>
      <p className={cn("mt-2 text-3xl font-bold font-mono", !light && "text-foreground")} style={light ? { color: textColor } : undefined}>
        {price}
      </p>
      {priceDetail && (
        <p className={cn("text-sm mt-1", !light && "text-muted-foreground")} style={light ? { color: mutedColor } : undefined}>
          {priceDetail}
        </p>
      )}

      <ul className="mt-6 space-y-3 flex-1">
        {features.map((f) => (
          <li key={f} className={cn("flex items-start gap-2 text-sm", !light && "text-foreground")} style={light ? { color: textColor } : undefined}>
            <Check className="w-4 h-4 shrink-0 mt-0.5" style={light ? { color: checkColor } : undefined} {...(!light ? { className: "w-4 h-4 text-primary shrink-0 mt-0.5" } : {})} />
            <span>{f}</span>
          </li>
        ))}
      </ul>

      <button
        className={cn(
          "mt-6 w-full py-2.5 px-4 rounded-lg text-sm font-semibold transition-all",
          light
            ? highlighted
              ? "text-white hover:brightness-110"
              : "hover:bg-gray-50"
            : highlighted
              ? "bg-primary text-primary-foreground hover:bg-primary/90"
              : "border border-input bg-background text-foreground hover:bg-accent"
        )}
        style={light ? (highlighted
          ? { backgroundColor: "hsl(175,70%,42%)", color: "#fff" }
          : { border: "1px solid #E2E8F0", color: "#0D1117", backgroundColor: "#fff" }
        ) : undefined}
        onClick={onCta}
      >
        {cta}
      </button>
    </div>
  );
}

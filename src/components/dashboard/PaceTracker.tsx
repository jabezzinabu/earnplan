import { Progress } from "@/components/ui/progress";

interface PaceItem {
  label: string;
  current: number;
  target: number;
}

interface Props {
  items: PaceItem[];
}

export default function PaceTracker({ items }: Props) {
  return (
    <div className="glass-card p-5">
      <h3 className="section-title mb-4">Pace This Week</h3>
      <div className="space-y-4">
        {items.map((item) => {
          const pct = item.target > 0 ? Math.min((item.current / item.target) * 100, 100) : 0;
          return (
            <div key={item.label} className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">{item.label}</span>
                <span className="text-sm font-mono text-foreground">
                  {item.current} / {item.target}
                </span>
              </div>
              <Progress value={pct} className="h-2" />
            </div>
          );
        })}
      </div>
    </div>
  );
}

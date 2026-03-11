import { useState } from "react";
import { WeeklyPerformance } from "@/types/calculator";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ClipboardEdit } from "lucide-react";

interface Props {
  onSave: (data: WeeklyPerformance) => void;
}

function getWeekStart(): string {
  const d = new Date();
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  return new Date(d.setDate(diff)).toISOString().split("T")[0];
}

export default function WeeklyInputModal({ onSave }: Props) {
  const [open, setOpen] = useState(false);
  const [meetings, setMeetings] = useState(0);
  const [opps, setOpps] = useState(0);
  const [revenue, setRevenue] = useState(0);

  const handleSave = () => {
    onSave({
      weekStart: getWeekStart(),
      meetingsHeld: meetings,
      oppsCreated: opps,
      revenueClosed: revenue,
    });
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-1.5">
          <ClipboardEdit className="w-4 h-4" />
          Log This Week
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Log Weekly Performance</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="input-group">
            <Label>Meetings Held</Label>
            <Input
              type="number"
              value={meetings}
              onChange={(e) => setMeetings(Number(e.target.value))}
              min={0}
            />
          </div>
          <div className="input-group">
            <Label>Opportunities Created</Label>
            <Input
              type="number"
              value={opps}
              onChange={(e) => setOpps(Number(e.target.value))}
              min={0}
            />
          </div>
          <div className="input-group">
            <Label>Revenue Closed ($) — optional</Label>
            <Input
              type="number"
              value={revenue}
              onChange={(e) => setRevenue(Number(e.target.value))}
              min={0}
              step={1000}
            />
          </div>
          <Button onClick={handleSave} className="w-full">
            Save
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

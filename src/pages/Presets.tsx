import { useState } from "react";
import { DEFAULT_PRESETS } from "@/lib/presets";
import { Preset } from "@/types/calculator";
import AppLayout from "@/components/layout/AppLayout";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SlidersHorizontal, Pencil, Check, X, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

export default function PresetsPage() {
  const navigate = useNavigate();
  const [presets, setPresets] = useState<Preset[]>(DEFAULT_PRESETS);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValues, setEditValues] = useState<Preset | null>(null);

  const startEdit = (p: Preset) => {
    setEditingId(p.id);
    setEditValues({ ...p, bookingRates: { ...p.bookingRates } });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditValues(null);
  };

  const saveEdit = () => {
    if (!editValues) return;
    setPresets((prev) => prev.map((p) => (p.id === editValues.id ? editValues : p)));
    setEditingId(null);
    setEditValues(null);
    toast.success("Preset updated");
  };

  const setRate = (channel: keyof Preset["bookingRates"], raw: string) => {
    if (!editValues) return;
    const n = parseFloat(raw);
    if (!isNaN(n)) {
      setEditValues({
        ...editValues,
        bookingRates: { ...editValues.bookingRates, [channel]: n / 100 },
      });
    }
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>
        <div>
          <h1 className="text-xl font-bold text-foreground flex items-center gap-2">
            <SlidersHorizontal className="w-5 h-5 text-primary" />
            Booking Rate Presets
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Default outbound → meeting booking rates by segment, industry, and sales motion
          </p>
        </div>

        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-border/50 hover:bg-transparent">
                  <TableHead>Segment</TableHead>
                  <TableHead>Industry</TableHead>
                  <TableHead>Motion</TableHead>
                  <TableHead className="text-right">Calls %</TableHead>
                  <TableHead className="text-right">Emails %</TableHead>
                  <TableHead className="text-right">LinkedIn %</TableHead>
                  <TableHead className="text-right">Drop-ins %</TableHead>
                  <TableHead>Notes</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {presets.map((p) => {
                  const isEditing = editingId === p.id;
                  const vals = isEditing && editValues ? editValues : p;
                  return (
                    <TableRow key={p.id} className="border-border/30">
                      <TableCell>
                        <Badge variant="outline" className="text-xs">{p.segment}</Badge>
                      </TableCell>
                      <TableCell className="text-sm">{p.industry}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{p.salesMotion}</TableCell>
                      {(["calls", "emails", "linkedin", "dropins"] as const).map((ch) => (
                        <TableCell key={ch} className="text-right">
                          {isEditing ? (
                            <Input
                              type="number"
                              step="0.1"
                              className="w-16 ml-auto text-right h-8 text-xs"
                              value={(vals.bookingRates[ch] * 100).toFixed(1)}
                              onChange={(e) => setRate(ch, e.target.value)}
                            />
                          ) : (
                            <span className="font-mono text-sm">
                              {(vals.bookingRates[ch] * 100).toFixed(1)}%
                            </span>
                          )}
                        </TableCell>
                      ))}
                      <TableCell className="text-xs text-muted-foreground max-w-[200px] truncate">
                        {p.notes}
                      </TableCell>
                      <TableCell className="text-right">
                        {isEditing ? (
                          <div className="flex items-center justify-end gap-1">
                            <Button variant="ghost" size="sm" onClick={saveEdit}>
                              <Check className="w-3.5 h-3.5 text-primary" />
                            </Button>
                            <Button variant="ghost" size="sm" onClick={cancelEdit}>
                              <X className="w-3.5 h-3.5 text-destructive" />
                            </Button>
                          </div>
                        ) : (
                          <Button variant="ghost" size="sm" onClick={() => startEdit(p)}>
                            <Pencil className="w-3.5 h-3.5" />
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

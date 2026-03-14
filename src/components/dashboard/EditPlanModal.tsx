import { useState, useEffect } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { EarnPlanProfile } from "@/types/calculator";
import { reverseEngineerPlan, saveProfile } from "@/lib/income-plan";
import { saveProfileToSupabase } from "@/lib/supabase-data";
import { toast } from "@/hooks/use-toast";
import { useIsMobile } from "@/hooks/use-mobile";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  profile: EarnPlanProfile;
  userId?: string;
  onSave: (updated: EarnPlanProfile) => void;
}

export default function EditPlanModal({ open, onOpenChange, profile, userId, onSave }: Props) {
  const isMobile = useIsMobile();

  const [incomeGoal, setIncomeGoal] = useState(profile.incomeGoal);
  const [baseSalary, setBaseSalary] = useState(profile.compPlan.baseSalary);
  const [ote, setOte] = useState(profile.compPlan.ote);
  const [annualQuota, setAnnualQuota] = useState(profile.compPlan.annualQuota);
  const [acv, setAcv] = useState(profile.assumptions.acv);
  const [winRate, setWinRate] = useState(Math.round(profile.assumptions.winRate * 100));
  const [meetingToOppRate, setMeetingToOppRate] = useState(Math.round(profile.assumptions.meetingToOppRate * 100));
  const [coverageMultiple, setCoverageMultiple] = useState(profile.assumptions.coverageMultiple);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (open) {
      setIncomeGoal(profile.incomeGoal);
      setBaseSalary(profile.compPlan.baseSalary);
      setOte(profile.compPlan.ote);
      setAnnualQuota(profile.compPlan.annualQuota);
      setAcv(profile.assumptions.acv);
      setWinRate(Math.round(profile.assumptions.winRate * 100));
      setMeetingToOppRate(Math.round(profile.assumptions.meetingToOppRate * 100));
      setCoverageMultiple(profile.assumptions.coverageMultiple);
      setErrors({});
    }
  }, [open, profile]);

  const validateField = (field: string, value: number) => {
    const newErrors = { ...errors };
    switch (field) {
      case "incomeGoal":
        if (value <= 0) newErrors.incomeGoal = "Must be greater than 0";
        else delete newErrors.incomeGoal;
        break;
      case "baseSalary":
        if (value <= 0) newErrors.baseSalary = "Must be greater than 0";
        else delete newErrors.baseSalary;
        break;
      case "ote":
        if (value <= baseSalary) newErrors.ote = "OTE must be greater than base salary";
        else delete newErrors.ote;
        break;
      case "annualQuota":
        if (value <= 0) newErrors.annualQuota = "Must be greater than 0";
        else delete newErrors.annualQuota;
        break;
      case "acv":
        if (value < 1000) newErrors.acv = "Must be at least $1,000";
        else delete newErrors.acv;
        break;
      case "winRate":
        if (value < 1 || value > 95) newErrors.winRate = "Must be between 1% and 95%";
        else delete newErrors.winRate;
        break;
      case "meetingToOppRate":
        if (value < 1 || value > 95) newErrors.meetingToOppRate = "Must be between 1% and 95%";
        else delete newErrors.meetingToOppRate;
        break;
    }
    setErrors(newErrors);
  };

  const validateAll = (): boolean => {
    const e: Record<string, string> = {};
    if (incomeGoal <= 0) e.incomeGoal = "Must be greater than 0";
    if (baseSalary <= 0) e.baseSalary = "Must be greater than 0";
    if (ote <= baseSalary) e.ote = "OTE must be greater than base salary";
    if (annualQuota <= 0) e.annualQuota = "Must be greater than 0";
    if (acv < 1000) e.acv = "Must be at least $1,000";
    if (winRate < 1 || winRate > 95) e.winRate = "Must be between 1% and 95%";
    if (meetingToOppRate < 1 || meetingToOppRate > 95) e.meetingToOppRate = "Must be between 1% and 95%";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = async () => {
    if (!validateAll()) return;

    const updated: EarnPlanProfile = {
      incomeGoal,
      compPlan: {
        ...profile.compPlan,
        baseSalary,
        ote,
        annualQuota,
      },
      assumptions: {
        ...profile.assumptions,
        acv,
        winRate: winRate / 100,
        meetingToOppRate: meetingToOppRate / 100,
        coverageMultiple,
      },
    };

    // Recalculate
    reverseEngineerPlan(updated.incomeGoal, updated.compPlan, updated.assumptions);

    // Persist
    saveProfile(updated);
    if (userId) {
      await saveProfileToSupabase(userId, updated);
    }

    onSave(updated);
    onOpenChange(false);
    toast({ title: "Your plan has been updated." });
  };

  const field = (
    label: string,
    fieldKey: string,
    value: number,
    onChange: (v: number) => void,
    prefix = "$"
  ) => (
    <div className="space-y-1.5">
      <Label className="text-xs text-muted-foreground uppercase tracking-wider">{label}</Label>
      <div className="relative">
        {prefix && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">{prefix}</span>
        )}
        <Input
          type="number"
          value={value || ""}
          onChange={(e) => onChange(Number(e.target.value))}
          onBlur={() => validateField(fieldKey, value)}
          className={`${prefix ? "pl-7" : ""} font-mono ${errors[fieldKey] ? "border-destructive" : ""}`}
        />
      </div>
      {errors[fieldKey] && <p className="text-xs text-destructive">{errors[fieldKey]}</p>}
    </div>
  );

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side={isMobile ? "bottom" : "right"} className={isMobile ? "h-[85vh] overflow-y-auto" : "overflow-y-auto"}>
        <SheetHeader>
          <SheetTitle>Edit Your Plan</SheetTitle>
        </SheetHeader>

        <div className="space-y-4 mt-6">
          {field("Income Goal", "incomeGoal", incomeGoal, setIncomeGoal)}
          {field("Base Salary", "baseSalary", baseSalary, setBaseSalary)}
          {field("OTE", "ote", ote, setOte)}
          {field("Annual Quota", "annualQuota", annualQuota, setAnnualQuota)}
          {field("Avg Deal Size / ACV", "acv", acv, setAcv)}
          {field("Win Rate (%)", "winRate", winRate, setWinRate, "")}
          {field("Meeting → Opp Rate (%)", "meetingToOppRate", meetingToOppRate, setMeetingToOppRate, "")}

          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground uppercase tracking-wider">Pipeline Coverage</Label>
            <Select value={String(coverageMultiple)} onValueChange={(v) => setCoverageMultiple(Number(v))}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="2">2×</SelectItem>
                <SelectItem value="3">3×</SelectItem>
                <SelectItem value="4">4×</SelectItem>
                <SelectItem value="5">5×</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex gap-3 pt-4">
            <Button variant="outline" className="flex-1" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button className="flex-1" onClick={handleSave}>
              Save & Recalculate
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import AppLayout from "@/components/layout/AppLayout";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Download, Settings2, User, Plug, CalendarSync, ArrowLeft } from "lucide-react";
import EmailPreferences from "@/components/settings/EmailPreferences";
import { loadProfile, loadWeeklyData } from "@/lib/income-plan";
import { loadProfileFromSupabase, loadWeeklyFromSupabase } from "@/lib/supabase-data";
import { exportPlanCSV, exportWeeklyCSV } from "@/lib/csv-export";
import { reverseEngineerPlan } from "@/lib/income-plan";
import { toast } from "@/hooks/use-toast";
import { EarnPlanProfile, WeeklyPerformance } from "@/types/calculator";

const SETTINGS_KEY = "earnplan-settings";

interface IntegrationSettings {
  salesforce: boolean;
  hubspot: boolean;
  calendar: boolean;
}

function loadSettings(): IntegrationSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return parsed.integrations || { salesforce: false, hubspot: false, calendar: false };
    }
  } catch {}
  return { salesforce: false, hubspot: false, calendar: false };
}

function saveSettings(integrations: IntegrationSettings) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify({ integrations }));
}

const integrations = [
  {
    key: "salesforce" as const,
    name: "Salesforce",
    description: "Sync meetings, opps, and pipeline data from Salesforce CRM.",
    icon: "🔵",
  },
  {
    key: "hubspot" as const,
    name: "HubSpot",
    description: "Pull deal stages and meeting activity from HubSpot.",
    icon: "🟠",
  },
  {
    key: "calendar" as const,
    name: "Calendar Sync",
    description: "Auto-count meetings from Google Calendar or Outlook.",
    icon: "📅",
  },
];

export default function SettingsPage() {
  const navigate = useNavigate();
  const { user, profile: authProfile, userRole } = useAuth();
  const [settings, setSettings] = useState<IntegrationSettings>(loadSettings);
  const [configDialog, setConfigDialog] = useState<string | null>(null);
  const [planProfile, setPlanProfile] = useState<EarnPlanProfile | null>(null);
  const [weeklyData, setWeeklyData] = useState<WeeklyPerformance[]>([]);

  useEffect(() => {
    (async () => {
      let p: EarnPlanProfile | null = null;
      let w: WeeklyPerformance[] = [];
      if (user) {
        p = await loadProfileFromSupabase(user.id);
        w = await loadWeeklyFromSupabase(user.id);
      }
      if (!p) {
        p = loadProfile();
        w = loadWeeklyData();
      }
      setPlanProfile(p);
      setWeeklyData(w);
    })();
  }, [user]);

  const handleToggle = (key: keyof IntegrationSettings) => {
    // Don't allow enabling — show configure dialog instead
    if (!settings[key]) {
      setConfigDialog(key);
      return;
    }
    const updated = { ...settings, [key]: false };
    setSettings(updated);
    saveSettings(updated);
    toast({ title: `${key} disconnected` });
  };

  const handleExportPlan = () => {
    if (!planProfile) {
      toast({ title: "No plan found", description: "Complete onboarding first.", variant: "destructive" });
      return;
    }
    const plan = reverseEngineerPlan(planProfile.incomeGoal, planProfile.compPlan, planProfile.assumptions);
    exportPlanCSV(planProfile, plan);
    toast({ title: "Execution plan exported!" });
  };

  const handleExportWeekly = () => {
    if (weeklyData.length === 0) {
      toast({ title: "No weekly data", description: "Log at least one week first.", variant: "destructive" });
      return;
    }
    exportWeeklyCSV(weeklyData);
    toast({ title: "Weekly log exported!" });
  };

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-xl font-bold text-foreground flex items-center gap-2">
            <Settings2 className="w-5 h-5 text-primary" />
            Settings
          </h1>
          <p className="text-sm text-muted-foreground mt-1">Manage your profile, integrations, and data.</p>
        </motion.div>

        {/* Profile */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <User className="w-4 h-4 text-primary" />
                Profile
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Name</span>
                <span className="text-sm text-foreground">{authProfile?.display_name || "—"}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Email</span>
                <span className="text-sm text-foreground">{user?.email || "—"}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Role</span>
                <Badge variant="secondary" className="capitalize">{userRole || "user"}</Badge>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Integrations */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Plug className="w-4 h-4 text-primary" />
                Integrations
              </CardTitle>
              <CardDescription>Connect your CRM and calendar to auto-sync activity data.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {integrations.map((int) => (
                <div key={int.key} className="flex items-center justify-between p-3 rounded-lg bg-secondary/30 border border-border/50">
                  <div className="flex items-center gap-3">
                    <span className="text-xl">{int.icon}</span>
                    <div>
                      <p className="text-sm font-medium text-foreground">{int.name}</p>
                      <p className="text-xs text-muted-foreground">{int.description}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={settings[int.key] ? "default" : "outline"} className="text-[10px]">
                      {settings[int.key] ? "Connected" : "Not configured"}
                    </Badge>
                    <Switch
                      checked={settings[int.key]}
                      onCheckedChange={() => handleToggle(int.key)}
                    />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </motion.div>

        {/* Email Preferences */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 }}>
          <EmailPreferences />
        </motion.div>

        {/* Data Export */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Download className="w-4 h-4 text-primary" />
                Data Export
              </CardTitle>
              <CardDescription>Download your data as CSV files.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-3">
              <Button variant="outline" size="sm" className="gap-1.5" onClick={handleExportPlan}>
                <Download className="w-3.5 h-3.5" />
                Execution Plan
              </Button>
              <Button variant="outline" size="sm" className="gap-1.5" onClick={handleExportWeekly}>
                <Download className="w-3.5 h-3.5" />
                Weekly Performance Log
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Configure Dialog */}
      <Dialog open={!!configDialog} onOpenChange={() => setConfigDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Configure Integration</DialogTitle>
            <DialogDescription>
              CRM and calendar integrations are coming soon. This feature will allow you to connect your {configDialog} account and auto-sync meeting and pipeline data into EarnPlan.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end">
            <Button variant="outline" onClick={() => setConfigDialog(null)}>Got it</Button>
          </div>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}

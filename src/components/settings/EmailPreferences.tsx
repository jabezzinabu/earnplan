import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { isProUser } from "@/lib/tier";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Mail, Lock } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import WaitlistModal from "@/components/ui/WaitlistModal";

const TIMEZONES = [
  { value: "America/New_York", label: "Eastern (ET)" },
  { value: "America/Chicago", label: "Central (CT)" },
  { value: "America/Denver", label: "Mountain (MT)" },
  { value: "America/Los_Angeles", label: "Pacific (PT)" },
  { value: "Europe/London", label: "London (GMT)" },
  { value: "Europe/Berlin", label: "Central Europe (CET)" },
];

export default function EmailPreferences() {
  const { user, tier } = useAuth();
  const [digestEnabled, setDigestEnabled] = useState(true);
  const [timezone, setTimezone] = useState("America/New_York");
  const [loading, setLoading] = useState(true);
  const [waitlistOpen, setWaitlistOpen] = useState(false);

  const isPro = isProUser(tier);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data } = await supabase
        .from("profiles")
        .select("weekly_digest_enabled, digest_timezone")
        .eq("user_id", user.id)
        .single();
      if (data) {
        setDigestEnabled(data.weekly_digest_enabled);
        setTimezone(data.digest_timezone);
      }
      setLoading(false);
    })();
  }, [user]);

  const updatePreference = async (field: string, value: boolean | string) => {
    if (!user) return;
    const { error } = await supabase
      .from("profiles")
      .update({ [field]: value })
      .eq("user_id", user.id);
    if (error) {
      toast({ title: "Failed to update", variant: "destructive" });
    } else {
      toast({ title: "Preferences updated" });
    }
  };

  const handleToggle = (checked: boolean) => {
    if (!isPro) return;
    setDigestEnabled(checked);
    updatePreference("weekly_digest_enabled", checked);
  };

  const handleTimezone = (tz: string) => {
    setTimezone(tz);
    updatePreference("digest_timezone", tz);
  };

  if (loading) return null;

  return (
    <>
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Mail className="w-4 h-4 text-primary" />
            Weekly Digest Email
          </CardTitle>
          <CardDescription>
            Get a Monday morning snapshot of your income pace and what to focus on this week.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {isPro ? (
            <>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Send weekly digest</span>
                <Switch checked={digestEnabled} onCheckedChange={handleToggle} />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Timezone</span>
                <Select value={timezone} onValueChange={handleTimezone}>
                  <SelectTrigger className="w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TIMEZONES.map((tz) => (
                      <SelectItem key={tz.value} value={tz.value}>
                        {tz.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </>
          ) : (
            <div className="flex items-center justify-between py-2">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Lock className="w-3.5 h-3.5" />
                Weekly income digest · Available in Pro
              </div>
              <button
                onClick={() => setWaitlistOpen(true)}
                className="text-xs text-primary hover:underline"
              >
                Join waitlist
              </button>
            </div>
          )}
        </CardContent>
      </Card>

      <WaitlistModal open={waitlistOpen} onOpenChange={setWaitlistOpen} />
    </>
  );
}

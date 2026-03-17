import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Rocket, Check } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { z } from "zod";

const emailSchema = z.string().trim().email("Please enter a valid email").max(255);

interface WaitlistModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultPlan?: "pro" | "team";
}

export default function WaitlistModal({ open, onOpenChange, defaultPlan = "pro" }: WaitlistModalProps) {
  const [email, setEmail] = useState("");
  const [plan, setPlan] = useState<"pro" | "team">(defaultPlan);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const result = emailSchema.safeParse(email);
    if (!result.success) {
      setError(result.error.errors[0].message);
      return;
    }

    setSubmitting(true);
    const { error: dbError } = await supabase
      .from("waitlist" as any)
      .insert({ email: result.data, plan_interest: plan } as any);

    setSubmitting(false);
    if (dbError) {
      setError("Something went wrong. Please try again.");
      return;
    }
    setSubmitted(true);
  };

  const handleClose = (val: boolean) => {
    if (!val) {
      setTimeout(() => {
        setSubmitted(false);
        setEmail("");
        setError("");
      }, 300);
    }
    onOpenChange(val);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Rocket className="w-5 h-5 text-primary" />
            {submitted ? "You're on the list!" : "EarnPlan Pro is coming soon"}
          </DialogTitle>
          <DialogDescription>
            {submitted
              ? "We'll be in touch when we launch. Thanks for your interest!"
              : "Be first to know when Pro launches. We'll notify you and lock in your early access pricing."}
          </DialogDescription>
        </DialogHeader>

        {submitted ? (
          <div className="flex flex-col items-center py-6 gap-3">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
              <Check className="w-6 h-6 text-primary" />
            </div>
            <p className="text-sm text-muted-foreground">We'll be in touch.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="waitlist-email">Your email</Label>
              <Input
                id="waitlist-email"
                type="email"
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                maxLength={255}
              />
              {error && <p className="text-xs text-destructive">{error}</p>}
            </div>

            <div className="space-y-2">
              <Label>Which plan interests you?</Label>
              <RadioGroup value={plan} onValueChange={(v) => setPlan(v as "pro" | "team")}>
                <div className="flex items-center gap-2">
                  <RadioGroupItem value="pro" id="plan-pro" />
                  <Label htmlFor="plan-pro" className="font-normal cursor-pointer">
                    Pro — $15/rep/month
                  </Label>
                </div>
                <div className="flex items-center gap-2">
                  <RadioGroupItem value="team" id="plan-team" />
                  <Label htmlFor="plan-team" className="font-normal cursor-pointer">
                    Team — starts at $79/month
                  </Label>
                </div>
              </RadioGroup>
            </div>

            <Button type="submit" className="w-full gap-1.5" disabled={submitting}>
              {submitting ? "Joining..." : "Join the Waitlist →"}
            </Button>

            <p className="text-xs text-center text-muted-foreground">
              No spam. Just a launch notification.
            </p>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

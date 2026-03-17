import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const resendApiKey = Deno.env.get("RESEND_API_KEY");

  const supabase = createClient(supabaseUrl, serviceRoleKey);

  // 1. Fetch all users with digest enabled
  const { data: users, error: usersErr } = await supabase
    .from("profiles")
    .select("user_id, display_name, email, tier, weekly_digest_enabled")
    .eq("weekly_digest_enabled", true);

  if (usersErr) {
    console.error("Failed to fetch users:", usersErr);
    return new Response(JSON.stringify({ error: "Failed to fetch users" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const results: { user_id: string; status: string; reason?: string }[] = [];

  for (const user of users ?? []) {
    if (!user.email) {
      results.push({ user_id: user.user_id, status: "skipped", reason: "no_email" });
      continue;
    }

    // 2. Load comp plan + assumptions + income goal for this user
    const [compRes, assumRes, goalRes, perfRes] = await Promise.all([
      supabase.from("comp_plans").select("*").eq("user_id", user.user_id).order("created_at", { ascending: false }).limit(1).single(),
      supabase.from("sales_assumptions").select("*").eq("user_id", user.user_id).order("created_at", { ascending: false }).limit(1).single(),
      supabase.from("income_goals").select("*").eq("user_id", user.user_id).order("created_at", { ascending: false }).limit(1).single(),
      supabase.from("performance_data").select("*").eq("user_id", user.user_id).order("week_start", { ascending: false }).limit(4),
    ]);

    if (!compRes.data || !assumRes.data || !goalRes.data) {
      results.push({ user_id: user.user_id, status: "skipped", reason: "incomplete_profile" });
      continue;
    }

    const goal = goalRes.data.target_amount;
    const firstName = user.display_name?.split(" ")[0] || "there";
    const isPro = user.tier === "pro" || user.tier === "team";

    // 3. Compute projected income from recent performance
    const recentWeeks = perfRes.data ?? [];
    const avgWeeklyRevenue = recentWeeks.length > 0
      ? recentWeeks.reduce((sum: number, w: any) => sum + (w.revenue_closed || 0), 0) / recentWeeks.length
      : 0;
    const projectedAnnual = avgWeeklyRevenue * 52 + compRes.data.base_salary;

    // 4. Build subject line
    let subject: string;
    if (projectedAnnual >= goal) {
      subject = `You're on pace for $${Math.round(projectedAnnual).toLocaleString()} this year`;
    } else if (projectedAnnual >= goal * 0.9) {
      const gap = Math.round(goal - projectedAnnual);
      subject = `You're close — $${gap.toLocaleString()} away from your $${Math.round(goal).toLocaleString()} goal`;
    } else {
      subject = `Your $${Math.round(goal).toLocaleString()} goal needs attention this week`;
    }

    // 5. Build email body
    const paceLabel = projectedAnnual >= goal ? "On Pace" :
      projectedAnnual >= goal * 0.9 ? "Slightly Behind" : "Needs Attention";

    const avgMeetings = recentWeeks.length > 0
      ? recentWeeks.reduce((sum: number, w: any) => sum + (w.meetings_held || 0), 0) / recentWeeks.length
      : 0;

    let htmlBody: string;

    if (isPro) {
      // Full digest for Pro users
      htmlBody = `
        <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; color: #1a1a1a;">
          <p>Hi ${firstName},</p>
          
          <h3 style="color: #0d9488; margin-top: 24px;">YOUR INCOME SNAPSHOT</h3>
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 8px 0; color: #666;">Goal</td>
              <td style="padding: 8px 0; text-align: right; font-weight: bold;">$${Math.round(goal).toLocaleString()}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #666;">Projected</td>
              <td style="padding: 8px 0; text-align: right; font-weight: bold;">$${Math.round(projectedAnnual).toLocaleString()} — ${paceLabel}</td>
            </tr>
          </table>

          <h3 style="color: #0d9488; margin-top: 24px;">THIS WEEK</h3>
          <p style="color: #666; margin: 4px 0;">Your current meeting pace: ${avgMeetings.toFixed(1)}/week</p>

          <div style="margin: 24px 0;">
            <a href="${supabaseUrl.replace('.supabase.co', '.lovable.app')}/dashboard"
               style="display: inline-block; padding: 10px 20px; background: #0d9488; color: white; text-decoration: none; border-radius: 6px;">
              Open My Dashboard →
            </a>
          </div>

          <hr style="border: none; border-top: 1px solid #eee; margin: 24px 0;" />
          <p style="font-size: 12px; color: #999;">
            EarnPlan · <a href="${supabaseUrl.replace('.supabase.co', '.lovable.app')}/settings" style="color: #999;">Unsubscribe</a>
          </p>
        </div>
      `;
    } else {
      // Teaser for Free users
      htmlBody = `
        <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; color: #1a1a1a;">
          <p>Hi ${firstName},</p>
          <p>Your EarnPlan income plan is waiting.</p>
          <p style="color: #666;">Upgrade to Pro to see your income pace and weekly insights.</p>
          
          <div style="margin: 24px 0;">
            <a href="${supabaseUrl.replace('.supabase.co', '.lovable.app')}/pricing"
               style="display: inline-block; padding: 10px 20px; background: #0d9488; color: white; text-decoration: none; border-radius: 6px;">
              Upgrade to Pro →
            </a>
          </div>

          <hr style="border: none; border-top: 1px solid #eee; margin: 24px 0;" />
          <p style="font-size: 12px; color: #999;">
            EarnPlan · <a href="${supabaseUrl.replace('.supabase.co', '.lovable.app')}/settings" style="color: #999;">Unsubscribe</a>
          </p>
        </div>
      `;
    }

    // 6. Send email (stubbed if no RESEND_API_KEY)
    if (!resendApiKey) {
      console.log(`[STUB] Would send digest to ${user.email}: "${subject}"`);
      results.push({ user_id: user.user_id, status: "stubbed", reason: "no_resend_key" });
      continue;
    }

    try {
      const sendRes = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${resendApiKey}`,
        },
        body: JSON.stringify({
          from: "EarnPlan <digest@earnplan.com>",
          to: [user.email],
          subject,
          html: htmlBody,
        }),
      });

      if (!sendRes.ok) {
        const err = await sendRes.text();
        console.error(`Failed to send to ${user.email}:`, err);
        results.push({ user_id: user.user_id, status: "failed", reason: err });
      } else {
        results.push({ user_id: user.user_id, status: "sent" });
      }
    } catch (err) {
      console.error(`Error sending to ${user.email}:`, err);
      results.push({ user_id: user.user_id, status: "error", reason: String(err) });
    }
  }

  return new Response(JSON.stringify({ processed: results.length, results }), {
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
});

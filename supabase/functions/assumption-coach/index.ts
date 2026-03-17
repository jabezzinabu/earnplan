import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { segment, industry, salesMotion, winRate, meetingToOppRate, acv, coverageMultiple } =
      await req.json();

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const systemPrompt = `You are a sales performance coach reviewing a sales rep's assumptions.
Assess each assumption against realistic benchmarks for their segment + industry + sales motion combination.
Never use the word "wrong" or "incorrect".
Frame high assumptions as "optimistic" not "inflated".
Frame low assumptions as "conservative" not "too low".
Always acknowledge the rep could be outperforming benchmarks.

IMPORTANT: All rates in realisticScenario must be decimals between 0 and 1.
winRate: 0.20 means 20%. meetingToOppRate: 0.30 means 30%.
Never return percentages like 20 or 30 — always return 0.20 or 0.30.`;

    const userPrompt = `Rep profile:
- Segment: ${segment}
- Industry: ${industry}
- Sales Motion: ${salesMotion}
- Win Rate (Opp → Close): ${Math.round(winRate * 100)}%
- Meeting → Opp Rate: ${Math.round(meetingToOppRate * 100)}%
- Average Deal Size (ACV): $${acv.toLocaleString()}
- Pipeline Coverage: ${coverageMultiple}x

Assess each assumption against realistic benchmarks for this profile. Flag any that are significantly above or below typical ranges.`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        tools: [
          {
            type: "function",
            function: {
              name: "assess_assumptions",
              description:
                "Return a structured assessment of the rep's sales assumptions against industry benchmarks.",
              parameters: {
                type: "object",
                properties: {
                  overallVerdict: {
                    type: "string",
                    enum: ["realistic", "optimistic", "conservative"],
                  },
                  flags: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        field: {
                          type: "string",
                          enum: ["winRate", "meetingToOppRate", "acv", "coverageMultiple"],
                        },
                        label: { type: "string" },
                        status: { type: "string", enum: ["high", "low", "ok"] },
                        repValue: { type: "string" },
                        benchmarkRange: { type: "string" },
                        message: { type: "string" },
                      },
                      required: ["field", "label", "status", "repValue", "benchmarkRange", "message"],
                      additionalProperties: false,
                    },
                  },
                  summary: { type: "string" },
                  realisticScenario: {
                    type: "object",
                    description: "IMPORTANT: winRate and meetingToOppRate MUST be decimals between 0 and 1. Example: 0.20 for 20%, 0.30 for 30%. Never return whole numbers like 20 or 30.",
                    properties: {
                      winRate: { type: "number", description: "Decimal between 0 and 1. Example: 0.20 for 20%" },
                      meetingToOppRate: { type: "number", description: "Decimal between 0 and 1. Example: 0.30 for 30%" },
                      acv: { type: "number" },
                      coverageMultiple: { type: "number" },
                    },
                    required: ["winRate", "meetingToOppRate", "acv", "coverageMultiple"],
                    additionalProperties: false,
                  },
                },
                required: ["overallVerdict", "flags", "summary", "realisticScenario"],
                additionalProperties: false,
              },
            },
          },
        ],
        tool_choice: { type: "function", function: { name: "assess_assumptions" } },
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limited" }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "Payment required" }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const text = await response.text();
      console.error("AI gateway error:", response.status, text);
      throw new Error("AI gateway error");
    }

    const data = await response.json();
    const toolCall = data.choices?.[0]?.message?.tool_calls?.[0];
    if (!toolCall?.function?.arguments) {
      throw new Error("No tool call in response");
    }

    const assessment = JSON.parse(toolCall.function.arguments);

    return new Response(JSON.stringify(assessment), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("assumption-coach error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

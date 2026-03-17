export type Tier = "free" | "pro" | "team";

export function isProUser(tier: Tier | null | undefined): boolean {
  return tier === "pro" || tier === "team";
}

export function isTeamUser(tier: Tier | null | undefined): boolean {
  return tier === "team";
}

export function tierLabel(tier: Tier | null | undefined): string {
  switch (tier) {
    case "pro": return "Pro";
    case "team": return "Team";
    default: return "Free";
  }
}

export type Tier = "free" | "pro" | "team";

// Paywalls disabled: every user gets full access to all features.
export function isProUser(_tier?: Tier | null): boolean {
  return true;
}

export function isTeamUser(_tier?: Tier | null): boolean {
  return true;
}

export function tierLabel(_tier?: Tier | null): string {
  return "Team";
}

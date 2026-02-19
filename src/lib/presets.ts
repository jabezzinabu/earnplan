import { Preset, Segment, Industry, SalesMotion, ChannelRates } from "@/types/calculator";

export const DEFAULT_PRESETS: Preset[] = [
  {
    id: "smb-hr-outbound",
    segment: "SMB",
    industry: "HR/HCM",
    salesMotion: "Mostly outbound",
    bookingRates: { calls: 0.03, emails: 0.01, linkedin: 0.015, dropins: 0.05 },
    notes: "High-volume SMB motion, drop-ins effective for local HR buyers",
  },
  {
    id: "smb-hr-mixed",
    segment: "SMB",
    industry: "HR/HCM",
    salesMotion: "Mixed inbound/outbound",
    bookingRates: { calls: 0.025, emails: 0.012, linkedin: 0.015, dropins: 0.04 },
    notes: "Balanced SMB approach with inbound assist",
  },
  {
    id: "mm-hr-mixed",
    segment: "Mid-Market",
    industry: "HR/HCM",
    salesMotion: "Mixed inbound/outbound",
    bookingRates: { calls: 0.02, emails: 0.008, linkedin: 0.012, dropins: 0.03 },
    notes: "Mid-Market HR typically needs multi-threaded outreach",
  },
  {
    id: "mm-hr-outbound",
    segment: "Mid-Market",
    industry: "HR/HCM",
    salesMotion: "Mostly outbound",
    bookingRates: { calls: 0.02, emails: 0.008, linkedin: 0.012, dropins: 0.03 },
    notes: "Mid-Market HR outbound-focused",
  },
  {
    id: "ent-ai-outbound",
    segment: "Enterprise",
    industry: "AI/DevTools",
    salesMotion: "Mostly outbound",
    bookingRates: { calls: 0.01, emails: 0.005, linkedin: 0.008, dropins: 0.0 },
    notes: "Enterprise dev-tools: LinkedIn and email dominate; drop-ins rare",
  },
  {
    id: "ent-ai-mixed",
    segment: "Enterprise",
    industry: "AI/DevTools",
    salesMotion: "Mixed inbound/outbound",
    bookingRates: { calls: 0.012, emails: 0.006, linkedin: 0.01, dropins: 0.0 },
    notes: "Enterprise AI with inbound content-led pipeline",
  },
  {
    id: "smb-fintech-outbound",
    segment: "SMB",
    industry: "FinTech",
    salesMotion: "Mostly outbound",
    bookingRates: { calls: 0.025, emails: 0.01, linkedin: 0.012, dropins: 0.02 },
    notes: "FinTech SMB — compliance conversations lengthen cycles",
  },
  {
    id: "mm-martech-mixed",
    segment: "Mid-Market",
    industry: "MarTech",
    salesMotion: "Mixed inbound/outbound",
    bookingRates: { calls: 0.018, emails: 0.009, linkedin: 0.014, dropins: 0.01 },
    notes: "MarTech buyers are digitally savvy — LinkedIn performs well",
  },
  {
    id: "ent-fintech-outbound",
    segment: "Enterprise",
    industry: "FinTech",
    salesMotion: "Mostly outbound",
    bookingRates: { calls: 0.008, emails: 0.004, linkedin: 0.007, dropins: 0.0 },
    notes: "Enterprise FinTech: highly regulated, long sales cycles",
  },
];

export const SEGMENTS: Segment[] = ["SMB", "Mid-Market", "Enterprise"];
export const INDUSTRIES: Industry[] = ["HR/HCM", "AI/DevTools", "MarTech", "FinTech", "Other"];
export const SALES_MOTIONS: SalesMotion[] = ["Mostly outbound", "Mixed inbound/outbound", "Mostly inbound"];
export const COVERAGE_OPTIONS = [2, 3, 4];

export const SEGMENT_DEFAULTS: Record<Segment, {
  annualQuota: number;
  acv: number;
  oppToCloseRate: number;
  meetingToOppRate: number;
  salesCycleDays: number;
  pipelineCoverageMultiple: number;
  channelMix: { calls: number; emails: number; linkedin: number; dropins: number };
}> = {
  SMB: {
    annualQuota: 500_000,
    acv: 15_000,
    oppToCloseRate: 0.30,
    meetingToOppRate: 0.60,
    salesCycleDays: 30,
    pipelineCoverageMultiple: 3,
    channelMix: { calls: 45, emails: 25, linkedin: 15, dropins: 15 },
  },
  "Mid-Market": {
    annualQuota: 1_000_000,
    acv: 50_000,
    oppToCloseRate: 0.25,
    meetingToOppRate: 0.50,
    salesCycleDays: 60,
    pipelineCoverageMultiple: 3,
    channelMix: { calls: 40, emails: 30, linkedin: 20, dropins: 10 },
  },
  Enterprise: {
    annualQuota: 2_500_000,
    acv: 150_000,
    oppToCloseRate: 0.15,
    meetingToOppRate: 0.35,
    salesCycleDays: 180,
    pipelineCoverageMultiple: 4,
    channelMix: { calls: 20, emails: 30, linkedin: 40, dropins: 10 },
  },
};

export const DEFAULT_BOOKING_RATES: ChannelRates = {
  calls: 0.02,
  emails: 0.008,
  linkedin: 0.01,
  dropins: 0.02,
};

export function findPreset(segment: Segment, industry: Industry, salesMotion: SalesMotion): Preset | undefined {
  return DEFAULT_PRESETS.find(
    (p) => p.segment === segment && p.industry === industry && p.salesMotion === salesMotion
  );
}

export function getBookingRates(segment: Segment, industry: Industry, salesMotion: SalesMotion): ChannelRates {
  const preset = findPreset(segment, industry, salesMotion);
  return preset ? preset.bookingRates : DEFAULT_BOOKING_RATES;
}

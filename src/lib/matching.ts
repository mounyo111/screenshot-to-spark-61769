/**
 * Smart Match — a transparent, rule-based frontend prototype.
 * No AI or remote service is involved: every score below is computed from local sample data.
 */
import { distanceKm, toKg } from "@/data/catalog";
import { daysUntil } from "@/lib/dates";
import type { CropId, DemoUser, Grade, Listing, LocationId, QualityRequirement } from "@/types";

export interface SourcingNeed {
  cropId: CropId;
  quantityKg: number;
  locationId: LocationId;
  radiusKm: number;
  maxPricePerKg?: number;
  minPricePerKg?: number;
  /** ISO date the produce is needed by. */
  neededBy: string;
  quality: QualityRequirement;
}

export interface MatchReason {
  key: string;
  vars?: Record<string, string | number>;
  positive: boolean;
}

export type ExclusionReason = "distance" | "price" | "availability" | "quality";

export interface MatchCandidate {
  listing: Listing;
  availableKg: number;
  distanceKm: number;
  score: number; // 0-100
  reasons: MatchReason[];
  /** Why this listing is not part of the primary match (shown as an alternative). */
  excludedBy: ExclusionReason[];
}

export interface Allocation {
  candidate: MatchCandidate;
  allocatedKg: number;
}

export interface MatchResult {
  requestedKg: number;
  matchedKg: number;
  gapKg: number;
  coveragePct: number;
  allocations: Allocation[];
  alternatives: MatchCandidate[];
  averagePricePerKg: number | null;
  averageScore: number | null;
}

const GRADE_RANK: Record<Grade, number> = { A: 3, B: 2, C: 1 };

export function meetsQuality(grade: Grade, req: QualityRequirement): boolean {
  return req === "any" || GRADE_RANK[grade] >= GRADE_RANK[req];
}

function reliability(user: DemoUser | undefined): number {
  if (!user || user.trust.totalDeliveries === 0) return 0.6;
  return user.trust.onTimeDeliveries / user.trust.totalDeliveries;
}

export function scoreListing(
  listing: Listing,
  need: SourcingNeed,
  seller: DemoUser | undefined,
): MatchCandidate {
  const km = distanceKm(listing.locationId, need.locationId);
  const availableKg = toKg(listing.quantity, listing.unit);
  const availableIn = daysUntil(listing.availableFrom);
  const neededIn = daysUntil(need.neededBy);
  const reasons: MatchReason[] = [];
  const excludedBy: ExclusionReason[] = [];

  // Location (35 pts)
  const locScore = km === 0 ? 1 : Math.max(0, 1 - km / Math.max(need.radiusKm * 1.6, 1));
  if (km === 0) reasons.push({ key: "match.reasons.sameLocation", positive: true });
  else if (km <= need.radiusKm) reasons.push({ key: "match.reasons.withinKm", vars: { km }, positive: true });
  else {
    reasons.push({ key: "match.reasons.outsideRadius", vars: { km }, positive: false });
    excludedBy.push("distance");
  }

  // Price (25 pts)
  let priceScore = 1;
  if (need.maxPricePerKg !== undefined && listing.pricePerKg > need.maxPricePerKg) {
    priceScore = Math.max(0, 1 - (listing.pricePerKg - need.maxPricePerKg) / need.maxPricePerKg);
    reasons.push({ key: "match.reasons.aboveBudget", vars: { price: listing.pricePerKg }, positive: false });
    excludedBy.push("price");
  } else if (need.maxPricePerKg !== undefined || need.minPricePerKg !== undefined) {
    reasons.push({ key: "match.reasons.withinBudget", vars: { price: listing.pricePerKg }, positive: true });
  }

  // Availability (20 pts)
  let availScore = 1;
  if (availableIn > neededIn) {
    availScore = 0;
    reasons.push({ key: "match.reasons.availableTooLate", vars: { days: availableIn }, positive: false });
    excludedBy.push("availability");
  } else if (availableIn <= 0) {
    reasons.push({ key: "match.reasons.availableNow", positive: true });
  } else {
    reasons.push({ key: "match.reasons.availableInDays", vars: { days: availableIn }, positive: true });
  }

  // Quality (10 pts)
  const qualityOk = meetsQuality(listing.grade, need.quality);
  if (qualityOk) reasons.push({ key: "match.reasons.gradeMeets", vars: { grade: listing.grade }, positive: true });
  else {
    reasons.push({ key: "match.reasons.gradeBelow", vars: { grade: listing.grade }, positive: false });
    excludedBy.push("quality");
  }

  // Reliability (10 pts)
  const rel = reliability(seller);
  if (seller && seller.trust.totalDeliveries > 0) {
    reasons.push({
      key: "match.reasons.onTime",
      vars: { onTime: seller.trust.onTimeDeliveries, total: seller.trust.totalDeliveries },
      positive: rel >= 0.85,
    });
  }

  const score = Math.round(
    locScore * 35 + priceScore * 25 + availScore * 20 + (qualityOk ? 10 : 0) + rel * 10,
  );

  return { listing, availableKg, distanceKm: km, score: Math.max(0, Math.min(100, score)), reasons, excludedBy };
}

/**
 * Rank eligible listings and allocate the requested quantity greedily,
 * best match first. Listings that fail a hard filter become alternatives.
 */
export function matchSupply(
  need: SourcingNeed,
  listings: Listing[],
  getSeller: (id: string) => DemoUser | undefined,
): MatchResult {
  const candidates = listings
    .filter((l) => l.cropId === need.cropId && l.status === "active")
    .map((l) => scoreListing(l, need, getSeller(l.sellerId)))
    .sort((a, b) => b.score - a.score || a.distanceKm - b.distanceKm);

  const eligible = candidates.filter((c) => c.excludedBy.length === 0);
  const alternatives = candidates.filter((c) => c.excludedBy.length > 0);

  const requestedKg = Math.max(0, Math.round(need.quantityKg));
  let remaining = requestedKg;
  const allocations: Allocation[] = [];
  for (const c of eligible) {
    if (remaining <= 0) break;
    const kg = Math.min(c.availableKg, remaining);
    if (kg <= 0) continue;
    allocations.push({ candidate: c, allocatedKg: kg });
    remaining -= kg;
  }

  const matchedKg = requestedKg - remaining;
  const coveragePct = requestedKg > 0 ? Math.floor((matchedKg / requestedKg) * 100) : 0;
  const totalValue = allocations.reduce((s, a) => s + a.allocatedKg * a.candidate.listing.pricePerKg, 0);
  const averagePricePerKg = matchedKg > 0 ? Math.round((totalValue / matchedKg) * 10) / 10 : null;
  const averageScore =
    allocations.length > 0
      ? Math.round(allocations.reduce((s, a) => s + a.candidate.score, 0) / allocations.length)
      : null;

  return {
    requestedKg,
    matchedKg,
    gapKg: remaining,
    coveragePct,
    allocations,
    alternatives,
    averagePricePerKg,
    averageScore,
  };
}

export function needKey(need: SourcingNeed): string {
  return `${need.cropId}|${need.locationId}|${need.quantityKg}`;
}

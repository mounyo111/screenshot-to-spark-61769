import type { PoolStatus, SupplyPool } from "@/types";

export interface PoolTotals {
  committedKg: number;
  remainingKg: number;
  pct: number;
  status: PoolStatus;
  members: number;
}

/** Sum pool contributions. Effective status: filled when committed >= target. */
export function poolTotals(pool: SupplyPool): PoolTotals {
  const committedKg = pool.contributions.reduce((sum, c) => sum + c.quantityKg, 0);
  const remainingKg = Math.max(0, pool.targetKg - committedKg);
  const pct = pool.targetKg > 0 ? Math.min(100, Math.round((committedKg / pool.targetKg) * 100)) : 0;
  const status: PoolStatus =
    pool.status === "closed" ? "closed" : committedKg >= pool.targetKg ? "filled" : "open";
  return { committedKg, remainingKg, pct, status, members: pool.contributions.length };
}

/**
 * Largest contribution a farmer can make: the open gap plus whatever they have
 * already committed (so they can adjust their own share up to the target).
 */
export function maxContribution(pool: SupplyPool, farmerId: string): number {
  const mine = pool.contributions.find((c) => c.farmerId === farmerId)?.quantityKg ?? 0;
  return poolTotals(pool).remainingKg + mine;
}

/** Clamp a requested contribution into the allowed range for this pool. */
export function clampContribution(pool: SupplyPool, farmerId: string, kg: number): number {
  if (!Number.isFinite(kg) || kg <= 0) return 0;
  return Math.min(Math.round(kg), maxContribution(pool, farmerId));
}

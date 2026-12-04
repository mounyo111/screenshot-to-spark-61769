import { describe, it, expect } from "vitest";
import { matchSupply, type SourcingNeed } from "@/lib/matching";
import { poolTotals, clampContribution } from "@/lib/pools";
import { canTransition, rulesFrom } from "@/lib/trades";
import type { TradeStatus } from "@/types";
import { toKg } from "@/data/catalog";
import { demoListings } from "@/data/demoListings";
import { demoPools } from "@/data/demoPools";
import { getUser } from "@/data/demoUsers";
import { daysFromNow } from "@/lib/dates";
const need: SourcingNeed = {
  cropId: "potatoes",
  quantityKg: 500,
  locationId: "nakuru",
  radiusKm: 80,
  maxPricePerKg: 60,
  neededBy: daysFromNow(7),
  quality: "B",
};
describe("PiHarvest sample commerce", () => {
  it("matches four farmers with 450 of 500 kg, 50 kg gap and 90% coverage", () => {
    const result = matchSupply(need, demoListings, getUser);
    expect(result.allocations).toHaveLength(4);
    expect(result.matchedKg).toBe(450);
    expect(result.gapKg).toBe(50);
    expect(result.coveragePct).toBe(90);
    expect(result.allocations.map((a) => a.allocatedKg).sort((a, b) => a - b)).toEqual([
      80, 100, 120, 150,
    ]);
  });
  it("allocates each listing once and never above its available quantity", () => {
    const result = matchSupply(need, demoListings, getUser);
    const ids = result.allocations.map((a) => a.candidate.listing.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const allocation of result.allocations) {
      expect(allocation.allocatedKg).toBeLessThanOrEqual(allocation.candidate.availableKg);
    }
  });
  it("caps matching allocations at the adjusted request quantity", () => {
    const result = matchSupply({ ...need, quantityKg: 200 }, demoListings, getUser);
    expect(result.matchedKg).toBe(200);
    expect(result.gapKg).toBe(0);
    expect(result.coveragePct).toBe(100);
  });
  it("excludes produce available after the required date", () => {
    const result = matchSupply({ ...need, radiusKm: 400 }, demoListings, getUser);
    expect(result.allocations.some((a) => a.candidate.listing.id === "l-pot-6")).toBe(false);
    expect(result.alternatives.find((a) => a.listing.id === "l-pot-6")?.excludedBy).toContain(
      "availability",
    );
  });
  it("adds the five filled-pool contributions to exactly 1000 kg", () => {
    const pool = demoPools.find((p) => p.id === "p-potatoes-1000");
    if (!pool) throw new Error("Missing pool");
    expect(poolTotals(pool)).toMatchObject({
      committedKg: 1000,
      remainingKg: 0,
      pct: 100,
      status: "filled",
      members: 5,
    });
  });
  it("clamps the last contribution to the 50 kg gap", () => {
    const pool = demoPools.find((p) => p.id === "p-potatoes-500");
    if (!pool) throw new Error("Missing pool");
    expect(clampContribution(pool, "u-wanjiku", 70)).toBe(50);
    const filled = {
      ...pool,
      contributions: [
        ...pool.contributions,
        { farmerId: "u-wanjiku", quantityKg: 50, joinedAt: daysFromNow(0) },
      ],
    };
    expect(poolTotals(filled)).toMatchObject({
      committedKg: 500,
      remainingKg: 0,
      pct: 100,
      status: "filled",
    });
  });
  it("converts tonnes, 90 kg bags and 25 kg crates to kg", () => {
    expect(toKg(1, "tonne")).toBe(1000);
    expect(toKg(1, "bag90")).toBe(90);
    expect(toKg(1, "crate25")).toBe(25);
  });
  it("prevents dispatch readiness until the linked pool is filled", () => {
    expect(
      canTransition(
        { status: "gathering_supply", poolId: "p-potatoes-500" },
        "ready_for_dispatch",
        "seller",
        { poolRemainingKg: 50 },
      ).ok,
    ).toBe(false);
    expect(
      canTransition(
        { status: "gathering_supply", poolId: "p-potatoes-500" },
        "ready_for_dispatch",
        "seller",
        { poolRemainingKg: 0 },
      ).ok,
    ).toBe(true);
  });
  it("only allows the buyer to confirm receipt", () => {
    expect(canTransition({ status: "awaiting_confirmation" }, "completed", "seller").ok).toBe(
      false,
    );
    expect(canTransition({ status: "awaiting_confirmation" }, "completed", "buyer").ok).toBe(true);
  });
  it("prevents skipping from proposed to completed", () => {
    expect(canTransition({ status: "proposed" }, "completed", "buyer").ok).toBe(false);
  });
  it("supports the complete proposed-to-completed demo lifecycle", () => {
    const path: TradeStatus[] = [
      "awaiting_agreement",
      "confirmed",
      "gathering_supply",
      "ready_for_dispatch",
      "in_transit",
      "delivered",
      "awaiting_confirmation",
      "completed",
    ];
    let status: TradeStatus = "proposed";
    for (const next of path) {
      const rule = rulesFrom(status).find((r) => r.to === next);
      expect(rule).toBeDefined();
      if (!rule) throw new Error(`Missing transition ${status} -> ${next}`);
      expect(canTransition({ status }, next, rule.by).ok).toBe(true);
      status = next;
    }
    expect(status).toBe("completed");
  });
  it("allows the seller to decline a proposed offer", () => {
    expect(canTransition({ status: "proposed" }, "cancelled", "seller").ok).toBe(true);
  });
});

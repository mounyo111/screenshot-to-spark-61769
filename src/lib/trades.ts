import type { Role, Trade, TradeStage, TradeStatus } from "@/types";

/** Normal forward path of a trade. */
export const TRADE_FLOW: TradeStatus[] = [
  "proposed",
  "awaiting_agreement",
  "confirmed",
  "gathering_supply",
  "ready_for_dispatch",
  "in_transit",
  "delivered",
  "awaiting_confirmation",
  "completed",
];

export const TRADE_STAGES: TradeStage[] = [
  "match",
  "agreement",
  "supply_commitment",
  "aggregation",
  "quality_check",
  "dispatch",
  "delivery",
  "buyer_confirmation",
  "payment",
  "completed",
];

export type TradeSide = "buyer" | "seller";

export interface TransitionRule {
  to: TradeStatus;
  by: TradeSide;
  /** i18n key for the action button */
  actionKey: string;
  tone?: "primary" | "danger" | "neutral";
}

const RULES: Record<TradeStatus, TransitionRule[]> = {
  proposed: [
    { to: "awaiting_agreement", by: "seller", actionKey: "trades.actions.acceptProposal", tone: "primary" },
    { to: "cancelled", by: "seller", actionKey: "trades.actions.decline", tone: "danger" },
    { to: "cancelled", by: "buyer", actionKey: "trades.actions.withdraw", tone: "danger" },
  ],
  awaiting_agreement: [
    { to: "confirmed", by: "buyer", actionKey: "trades.actions.confirmAgreement", tone: "primary" },
    { to: "cancelled", by: "buyer", actionKey: "trades.actions.cancel", tone: "danger" },
  ],
  confirmed: [
    { to: "gathering_supply", by: "seller", actionKey: "trades.actions.startGathering", tone: "primary" },
    { to: "cancelled", by: "buyer", actionKey: "trades.actions.cancel", tone: "danger" },
  ],
  gathering_supply: [
    { to: "ready_for_dispatch", by: "seller", actionKey: "trades.actions.markReady", tone: "primary" },
    { to: "cancelled", by: "buyer", actionKey: "trades.actions.cancel", tone: "danger" },
  ],
  ready_for_dispatch: [
    { to: "in_transit", by: "seller", actionKey: "trades.actions.dispatch", tone: "primary" },
  ],
  in_transit: [{ to: "delivered", by: "seller", actionKey: "trades.actions.markDelivered", tone: "primary" }],
  delivered: [
    { to: "awaiting_confirmation", by: "seller", actionKey: "trades.actions.requestConfirmation", tone: "primary" },
  ],
  awaiting_confirmation: [
    { to: "completed", by: "buyer", actionKey: "trades.actions.confirmReceipt", tone: "primary" },
    { to: "disputed", by: "buyer", actionKey: "trades.actions.raiseDispute", tone: "danger" },
  ],
  disputed: [{ to: "completed", by: "buyer", actionKey: "trades.actions.resolveDispute", tone: "primary" }],
  completed: [],
  cancelled: [],
};

export function rulesFrom(status: TradeStatus): TransitionRule[] {
  return RULES[status];
}

export interface TransitionContext {
  /** Remaining kg in the linked supply pool, when the trade depends on one. */
  poolRemainingKg?: number;
}

export type TransitionCheck = { ok: true } | { ok: false; reasonKey: string };

/** Validate a status change. Invalid transitions are rejected with an i18n reason key. */
export function canTransition(
  trade: Pick<Trade, "status" | "poolId">,
  to: TradeStatus,
  side: TradeSide | null,
  ctx: TransitionContext = {},
): TransitionCheck {
  const rule = RULES[trade.status].find((r) => r.to === to);
  if (!rule) return { ok: false, reasonKey: "trades.invalid.notAllowed" };
  if (!side) return { ok: false, reasonKey: "trades.invalid.notParticipant" };
  if (rule.by !== side) {
    return { ok: false, reasonKey: rule.by === "buyer" ? "trades.invalid.buyerOnly" : "trades.invalid.sellerOnly" };
  }
  if (to === "ready_for_dispatch" && trade.poolId && (ctx.poolRemainingKg ?? 0) > 0) {
    return { ok: false, reasonKey: "trades.invalid.poolNotFilled" };
  }
  return { ok: true };
}

/** Which of the 10 timeline stages is current for a status. */
export function stageIndexFor(status: TradeStatus, lastActive?: TradeStatus): number {
  const s = status === "cancelled" || status === "disputed" ? (lastActive ?? "proposed") : status;
  switch (s) {
    case "proposed":
      return 0;
    case "awaiting_agreement":
      return 1;
    case "confirmed":
      return 2;
    case "gathering_supply":
      return 3;
    case "ready_for_dispatch":
      return 5;
    case "in_transit":
      return 6;
    case "delivered":
    case "awaiting_confirmation":
      return 7;
    case "completed":
      return 9;
    default:
      return 0;
  }
}

export function isClosedStatus(status: TradeStatus): boolean {
  return status === "completed" || status === "cancelled";
}

export function roleSide(role: Role): TradeSide {
  return role === "buyer" ? "buyer" : "seller";
}

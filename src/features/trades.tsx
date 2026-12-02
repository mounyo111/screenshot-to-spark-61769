import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight, CheckCircle2, Clock, FileText } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { PageTitle, Status, Metric, Empty } from "@/components/piharvest/shared";
import { useTrades, useUsers, usePools, usePersona } from "@/lib/selectors";
import { addTradeEvent } from "@/lib/actions";
import {
  rulesFrom,
  canTransition,
  TRADE_STAGES,
  stageIndexFor,
  type TradeSide,
} from "@/lib/trades";
import { poolTotals } from "@/lib/pools";
import { CROPS } from "@/data/catalog";
import { useI18n } from "@/i18n";
const stageLabels = {
  match: "Match",
  agreement: "Agreement",
  supply_commitment: "Supply commitment",
  aggregation: "Aggregation",
  quality_check: "Quality check",
  dispatch: "Dispatch",
  delivery: "Delivery",
  buyer_confirmation: "Buyer confirmation",
  payment: "Payment",
  completed: "Completed",
};
const actionLabels: Record<string, string> = {
  "trades.actions.acceptProposal": "Accept proposal",
  "trades.actions.decline": "Decline",
  "trades.actions.withdraw": "Withdraw",
  "trades.actions.confirmAgreement": "Confirm agreement",
  "trades.actions.cancel": "Cancel",
  "trades.actions.startGathering": "Start gathering",
  "trades.actions.markReady": "Mark ready for dispatch",
  "trades.actions.dispatch": "Dispatch",
  "trades.actions.markDelivered": "Mark delivered",
  "trades.actions.requestConfirmation": "Request confirmation",
  "trades.actions.confirmReceipt": "Confirm receipt (demo)",
  "trades.actions.raiseDispute": "Raise dispute",
  "trades.actions.resolveDispute": "Resolve dispute (demo)",
};
export function Trades() {
  const { t, number, date } = useI18n();
  const all = useTrades();
  const [active, setActive] = useState(false);
  return (
    <>
      <PageTitle title="My Trades">
        <Button variant={active ? "secondary" : "outline"} onClick={() => setActive(!active)}>
          {t("Trades in progress")}
        </Button>
      </PageTitle>
      <p className="mb-5 text-xs text-muted-foreground">
        {t("Sample trade network — all activity is local demo state.")}
      </p>
      {all
        .filter((tr) => !active || !["completed", "cancelled"].includes(tr.status))
        .map((tr) => (
          <Link
            key={tr.id}
            to="/trades/$id"
            params={{ id: tr.id }}
            className="flex flex-wrap items-center gap-5 border-b py-5"
          >
            <img
              src={CROPS[tr.cropId].image}
              alt={t(tr.cropId)}
              className="size-16 rounded-md object-cover"
            />
            <div className="min-w-40 flex-1">
              <p className="text-xs text-muted-foreground">{tr.reference}</p>
              <h2 className="mt-1 font-sans text-lg font-semibold">
                {t(tr.cropId)} · {number(tr.quantityKg)} kg
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">{date(tr.deliveryDate)}</p>
            </div>
            <Status value={tr.status} />
            <span className="text-sm font-semibold">
              KES {number(tr.pricePerKg * tr.quantityKg)}
            </span>
            <ArrowRight className="size-4" />
          </Link>
        ))}
    </>
  );
}
export function TradeDetail({ id }: { id: string }) {
  const { t, number, date } = useI18n();
  const trade = useTrades().find((tr) => tr.id === id);
  const users = useUsers();
  const me = usePersona();
  const pools = usePools();
  const [actor, setActor] = useState<TradeSide>("seller");
  if (!trade) return <Empty />;
  const pool = pools.find((p) => p.id === trade.poolId);
  const remaining = pool ? poolTotals(pool).remainingKg : 0;
  const index = stageIndexFor(trade.status, trade.events.at(-2)?.status);
  const rules = rulesFrom(trade.status);
  return (
    <>
      <Button asChild variant="ghost" className="mb-4 px-0">
        <Link to="/trades">← {t("My Trades")}</Link>
      </Button>
      <PageTitle title="My Trades" subtitle={trade.reference}>
        <Status value={trade.status} />
      </PageTitle>
      <div className="grid gap-8 xl:grid-cols-[1fr_320px]">
        <section>
          <div className="grid grid-cols-3 gap-3 border-b pb-6">
            <Metric label="Crop" value={t(trade.cropId)} />
            <Metric label="Quantity" value={`${number(trade.quantityKg)} kg`} />
            <Metric label="Price per kg" value={`KES ${number(trade.pricePerKg)}`} />
          </div>
          <h2 className="mb-6 mt-7 text-2xl">{t("Trade journey")}</h2>
          <ol className="space-y-0">
            {TRADE_STAGES.map((stage, i) => (
              <li key={stage} className="relative flex gap-4 pb-6">
                <div className="absolute start-[15px] top-8 h-[calc(100%-32px)] w-px bg-border" />
                <span
                  className={`relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full ${i < index ? "bg-primary text-primary-foreground" : i === index ? "border-2 border-primary bg-secondary text-primary" : "border bg-background text-muted-foreground"}`}
                >
                  {i < index ? (
                    <CheckCircle2 className="size-4" />
                  ) : i === index ? (
                    <Clock className="size-4" />
                  ) : (
                    <span className="text-xs">{i + 1}</span>
                  )}
                </span>
                <div className="pt-1">
                  <p className="text-sm font-medium">{t(stageLabels[stage])}</p>
                  {stage === "payment" && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      {t("Pi integration not connected. No payment has occurred.")}
                    </p>
                  )}
                  {stage === "completed" && trade.status === "completed" && (
                    <p className="text-xs text-muted-foreground">
                      {t("Demo fulfillment complete — no real transaction.")}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ol>
          <h2 className="mb-4 mt-6 text-xl">{t("Activity")}</h2>
          {trade.events.map((e) => (
            <div key={e.id} className="flex justify-between gap-3 border-b py-3 text-xs">
              <span>
                {t(e.status)} · {users[e.actorId ?? ""]?.name}
              </span>
              <span className="text-muted-foreground">{date(e.date)}</span>
            </div>
          ))}
        </section>
        <aside className="space-y-6 border-s ps-0 xl:ps-7">
          <div>
            <h2 className="mb-3 text-xl">{t("Next action")}</h2>
            <p className="mb-3 text-xs text-muted-foreground">
              {t("Demo coordinator view — choose the participant side.")}
            </p>
            <div className="mb-4 flex gap-2">
              <Button
                variant={actor === "seller" ? "default" : "outline"}
                onClick={() => setActor("seller")}
              >
                {t("Farmer")}
              </Button>
              <Button
                variant={actor === "buyer" ? "default" : "outline"}
                onClick={() => setActor("buyer")}
              >
                {t("Buyer")}
              </Button>
            </div>
            {rules.map((rule) => {
              const check = canTransition(trade, rule.to, actor, { poolRemainingKg: remaining });
              return (
                <div key={`${rule.to}-${rule.by}`} className="mb-3">
                  <Button
                    className="w-full"
                    variant={rule.tone === "danger" ? "destructive" : "default"}
                    disabled={!check.ok}
                    onClick={() => {
                      const fresh = canTransition(trade, rule.to, actor, {
                        poolRemainingKg: remaining,
                      });
                      if (!fresh.ok) return;
                      addTradeEvent(
                        trade.id,
                        rule.to,
                        actor === "buyer" ? trade.buyerId : (trade.sellerIds[0] ?? me.id),
                      );
                      toast.success(t("Saved on this device"));
                    }}
                  >
                    {t(actionLabels[rule.actionKey] ?? rule.actionKey)}
                  </Button>
                  {!check.ok && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      {t(
                        check.reasonKey === "trades.invalid.poolNotFilled"
                          ? "Supply pool must be filled before dispatch."
                          : rule.by === "buyer"
                            ? "Buyer action"
                            : "Farmer action",
                      )}
                    </p>
                  )}
                </div>
              );
            })}
            {!rules.length && <p className="text-sm text-muted-foreground">{t(trade.status)}</p>}
          </div>
          <div className="border-t pt-5">
            <h3 className="mb-3 text-lg">{t("Participants")}</h3>
            <p className="mb-2 text-sm">
              {t("Buyer")}: {users[trade.buyerId]?.name}
            </p>
            {trade.sellerIds.map((id) => (
              <p key={id} className="mb-1 text-sm text-muted-foreground">
                {users[id]?.name}
              </p>
            ))}
          </div>
          <div className="border-t pt-5">
            <h3 className="mb-3 text-lg">{t("Delivery")}</h3>
            <p className="text-sm">{trade.deliveryPoint}</p>
            <p className="mt-2 text-sm text-muted-foreground">{date(trade.deliveryDate)}</p>
          </div>
          {pool && (
            <Button asChild variant="outline" className="w-full">
              <Link to="/pools/$id" params={{ id: pool.id }}>
                {t("Supply Pools")} · {remaining} kg {t("Remaining gap")}
              </Link>
            </Button>
          )}
          <Button asChild variant="outline" className="w-full">
            <Link to="/messages">{t("Messages")}</Link>
          </Button>
          {trade.passportId && (
            <Button asChild variant="outline" className="w-full">
              <Link to="/passport" search={{ id: trade.passportId }}>
                <FileText />
                {t("Produce Passport")}
              </Link>
            </Button>
          )}
          <p className="text-xs text-muted-foreground">
            {t("Evidence placeholder — no files verified.")}
          </p>
        </aside>
      </div>
    </>
  );
}

import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowUpRight,
  Sprout,
  Package,
  Handshake,
  Users,
  MapPin,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { images, CROPS, LOCATIONS, toKg } from "@/data/catalog";
import { useI18n } from "@/i18n";
import { usePersona, useListings, useRequests, usePools, tradesForRole } from "@/lib/selectors";
import { useDemoState } from "@/lib/demoState";
import { poolTotals } from "@/lib/pools";
import { Metric, ListingCard, Progress, Status } from "@/components/piharvest/shared";
export function Overview() {
  const { t, number, date } = useI18n();
  const state = useDemoState();
  const me = usePersona();
  const listings = useListings();
  const requests = useRequests();
  const pools = usePools();
  const trades = tradesForRole(state, state.role);
  const farmer = state.role === "farmer";
  const own = listings.filter((l) => l.sellerId === me.id && l.status === "active");
  const ownRequests = requests.filter(
    (r) => r.buyerId === me.id && ["open", "matching", "partially_fulfilled"].includes(r.status),
  );
  const p = pools.find((p) => p.id === "p-potatoes-500");
  const totals = p ? poolTotals(p) : undefined;
  const featured = ["l-avo-1", "l-pot-1", "l-tom-1"]
    .map((id) => listings.find((l) => l.id === id))
    .filter((l) => l !== undefined);
  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="mb-1 text-sm text-muted-foreground">
            {t("Good morning")}, {me.name.split(" ")[0]}
            <span className="ms-2 inline-block size-1.5 rounded-full bg-leaf" />
          </p>
          <h1 className="text-3xl md:text-4xl">{t("Your next opportunity is growing.")}</h1>
        </div>
        <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <MapPin className="size-4" />
          {LOCATIONS[me.locationId].name}, Kenya
        </div>
      </div>
      <section className="relative -mx-5 mb-7 min-h-[285px] overflow-hidden bg-forest md:-mx-9 md:min-h-[310px]">
        <img
          src={images.heroFarmer}
          alt={t("A farmer with a fresh harvest in Kenya")}
          className="absolute inset-0 h-full w-full object-cover object-[center_45%]"
        />
        <div className="absolute inset-0 bg-hero-scrim" />
        <div className="relative max-w-[620px] px-5 py-9 text-forest-foreground md:px-9 md:py-10">
          <div className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase">
            <Sprout className="size-4 text-lime" />
            PiHarvest<span className="text-lime">·</span>
            {t(farmer ? "Farmer" : "Buyer")}
          </div>
          <h2 className="max-w-[510px] text-4xl leading-[1.12] md:text-5xl">
            {t("Your harvest. A bigger market.")}
          </h2>
          <p className="mt-4 max-w-[390px] text-sm leading-relaxed text-forest-foreground/80">
            {t("One agricultural economy. Every language. Everyone included.")}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild className="h-11 bg-lime text-lime-foreground hover:bg-lime/90">
              <Link to={farmer ? "/listings" : "/requests"} search={{ create: true }}>
                {t(farmer ? "List Produce" : "Create Request")}
                <ArrowUpRight />
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="h-11 border-forest-foreground/30 bg-transparent text-forest-foreground hover:bg-forest/40"
            >
              <Link to="/marketplace">
                {t("Explore Marketplace")}
                <ArrowRight />
              </Link>
            </Button>
          </div>
        </div>
      </section>
      <section className="grid grid-cols-2 gap-y-6 border-b pb-7 md:grid-cols-4">
        <Metric
          label={farmer ? "Active listings" : "Active requests"}
          value={farmer ? own.length : ownRequests.length}
          icon={<Sprout className="size-4" />}
          detail={t("Sample data")}
        />
        <Metric
          label="Available produce"
          value={`${number(farmer ? own.reduce((s, l) => s + toKg(l.quantity, l.unit), 0) : listings.filter((l) => l.status === "active").reduce((s, l) => s + toKg(l.quantity, l.unit), 0))} kg`}
          icon={<Package className="size-4" />}
          detail={LOCATIONS[me.locationId].name}
        />
        <Metric
          label="Trades in progress"
          value={trades.filter((t) => !["completed", "cancelled"].includes(t.status)).length}
          icon={<Handshake className="size-4" />}
          detail={t("Local demo")}
        />
        <Metric
          label="Completed trades"
          value={me.trust.completedTrades}
          icon={<CheckCircle2 className="size-4" />}
          detail={t("Sample data")}
        />
      </section>
      <div className="mt-7 grid gap-8 xl:grid-cols-[1.5fr_1fr]">
        <section>
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="text-2xl">{t("Buyer demand near you")}</h2>
            <Link
              to="/requests"
              className="flex items-center gap-1 text-xs font-medium text-primary"
            >
              {t("View all")}
              <ArrowRight className="size-3" />
            </Link>
          </div>
          <div>
            {requests
              .filter((r) => ["open", "matching"].includes(r.status))
              .slice(0, 3)
              .map((r) => (
                <Link
                  key={r.id}
                  to="/match"
                  search={{ request: r.id }}
                  className="flex items-center gap-4 border-b py-4"
                >
                  <img
                    src={CROPS[r.cropId].image}
                    alt={t(r.cropId)}
                    className="size-14 rounded-md object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">
                      {t(r.cropId)}{" "}
                      <span className="font-normal text-muted-foreground">
                        · {number(toKg(r.quantity, r.unit))} kg
                      </span>
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {LOCATIONS[r.locationId].name} · {date(r.requiredBy)}
                    </p>
                  </div>
                  <div className="hidden sm:block">
                    <Status value={r.status} />
                  </div>
                  <ArrowUpRight className="size-4 text-primary" />
                </Link>
              ))}
          </div>
        </section>
        {p && totals && (
          <section className="border-s border-border ps-0 xl:ps-8">
            <div className="mb-4 flex items-center gap-2">
              <Users className="size-5 text-primary" />
              <h2 className="text-2xl">{t("Growing together")}</h2>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold">{t("potatoes")} · Nakuru</p>
                <p className="mt-1 text-xs text-muted-foreground">Rift Valley Growers Co-op</p>
              </div>
              <Status value={totals.status} />
            </div>
            <div className="mb-3 mt-6 flex items-baseline justify-between">
              <span className="text-3xl font-semibold">
                {number(totals.committedKg)}{" "}
                <span className="text-sm font-normal text-muted-foreground">
                  / {number(p.targetKg)} kg
                </span>
              </span>
              <span className="text-lg font-semibold text-primary">{totals.pct}%</span>
            </div>
            <Progress value={totals.pct} />
            <div className="mt-4 flex justify-between text-xs text-muted-foreground">
              <span>
                {totals.members} {t("Members")}
              </span>
              <span>
                {number(totals.remainingKg)} kg · {t("Remaining gap")}
              </span>
            </div>
            <Button asChild variant="outline" className="mt-5 w-full">
              <Link to="/pools/$id" params={{ id: p.id }}>
                {t("Join pool")}
                <ArrowRight />
              </Link>
            </Button>
          </section>
        )}
      </div>
      <section className="mt-8">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-2xl">{t("Fresh from the community")}</h2>
          <Link
            to="/marketplace"
            className="flex items-center gap-1 text-xs font-medium text-primary"
          >
            {t("View all")}
            <ArrowRight className="size-3" />
          </Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {featured.map((l) => (
            <ListingCard key={l.id} listing={l} compact />
          ))}
        </div>
      </section>
      <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-y py-5">
        <div className="flex items-center gap-3">
          <Sparkles className="size-5 text-primary" />
          <span className="text-sm">
            {t("Smart Match")} · 500 kg {t("potatoes")} · Nakuru
          </span>
        </div>
        <Button asChild variant="ghost">
          <Link to="/match">
            {t("Details")}
            <ArrowUpRight />
          </Link>
        </Button>
      </div>
    </>
  );
}

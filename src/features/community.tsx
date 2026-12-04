import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ShieldCheck,
  Star,
  MapPin,
  CheckCircle2,
  Sprout,
  Users,
  Globe,
  FileText,
  QrCode,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageTitle, Metric, Progress, Empty } from "@/components/piharvest/shared";
import { usePersona, useUsers, useTrades, usePools } from "@/lib/selectors";
import { demoPassports } from "@/data/demoPassports";
import { CROPS, LOCATIONS, images } from "@/data/catalog";
import { poolTotals } from "@/lib/pools";
import { useI18n } from "@/i18n";
export function Trust({ user }: { user?: string }) {
  const { t, number, localized, date } = useI18n();
  const users = useUsers();
  const me = usePersona();
  const profile = users[user ?? me.id];
  if (!profile) return <Empty title="Sample profile not found" />;
  const trust = profile.trust;
  return (
    <>
      <PageTitle title="Trust & Reputation" />
      <div className="flex flex-wrap items-center gap-5 border-b pb-7">
        <span className="flex size-20 items-center justify-center rounded-full bg-secondary font-display text-3xl text-primary">
          {profile.initials}
        </span>
        <div className="flex-1">
          <h2 className="text-3xl">{profile.name}</h2>
          <p className="mt-2 flex items-center gap-1 text-sm text-muted-foreground">
            <MapPin className="size-4" />
            {LOCATIONS[profile.locationId].name} ·{" "}
            {t(profile.type === "buyer" ? "Buyer" : "Farmer")}
          </p>
        </div>
        {profile.demoVerified && (
          <span className="flex items-center gap-2 rounded border px-3 py-2 text-xs text-primary">
            <ShieldCheck className="size-4" />
            {t("Demo-verified sample profile")}
          </span>
        )}
      </div>
      <p className="my-6 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        {localized(profile.bio)}
      </p>
      <div className="grid grid-cols-2 gap-y-7 border-y py-6 md:grid-cols-4">
        <Metric label="Completed trades" value={number(trust.completedTrades)} />
        <Metric
          label="On-time deliveries"
          value={trust.totalDeliveries ? `${trust.onTimeDeliveries}/${trust.totalDeliveries}` : "—"}
        />
        <Metric
          label="Quantity accuracy"
          value={trust.totalDeliveries ? `${trust.quantityAccuracyPct}%` : "—"}
        />
        <Metric
          label="Buyer feedback"
          value={`${trust.feedbackAvg} / 5`}
          detail={`${trust.feedbackCount} ${t("Reviews")}`}
        />
      </div>
      <div className="mt-8 grid gap-8 md:grid-cols-2">
        <section>
          <h2 className="mb-5 text-2xl">{t("Reviews")}</h2>
          {profile.reviews.length ? (
            profile.reviews.map((r) => (
              <div key={r.id} className="border-b py-5">
                <div className="flex items-center justify-between text-sm">
                  <span>{users[r.authorId]?.name}</span>
                  <span className="flex items-center gap-1 text-warning-foreground">
                    <Star className="size-4" />
                    {r.rating} / 5
                  </span>
                </div>
                <p className="mt-3 text-sm leading-relaxed">{localized(r.text)}</p>
                <p className="mt-3 text-xs text-muted-foreground">
                  {date(r.date)} · {t("Sample translation")}
                </p>
              </div>
            ))
          ) : (
            <p className="text-sm text-muted-foreground">{t("No reviews yet.")}</p>
          )}
        </section>
        <section className="space-y-5 border-s ps-5">
          <h2 className="text-2xl">{t("Earned through trade")}</h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {t(
              "Reliability comes from completed trades, delivery timing, committed quantities and participant feedback — not an arbitrary score.",
            )}
          </p>
          <p className="text-sm">
            {t("Open disputes")}: {trust.openDisputes}
          </p>
          <p className="text-xs text-muted-foreground">
            {t("All profiles, reviews and trade records are sample data.")}
          </p>
          <Button asChild variant="outline">
            <Link to="/trades">{t("My Trades")}</Link>
          </Button>
        </section>
      </div>
    </>
  );
}
export function Passport({ id = "pp-potato-1000" }: { id?: string }) {
  const { t, number, date } = useI18n();
  const users = useUsers();
  const [selected, setSelected] = useState(id);
  const passport = demoPassports.find((p) => p.id === selected);
  if (!passport) return <Empty title="Sample passport not found" />;
  return (
    <>
      <PageTitle title="Produce Passport">
        <select
          aria-label={t("Produce Passport")}
          className="h-10 rounded-md border bg-card px-3 text-sm"
          value={selected}
          onChange={(e) => setSelected(e.target.value)}
        >
          {demoPassports.map((p) => (
            <option key={p.id} value={p.id}>
              {p.code}
            </option>
          ))}
        </select>
      </PageTitle>
      <div className="grid gap-8 md:grid-cols-[1fr_280px]">
        <section>
          <div className="relative mb-6 aspect-[2.5] overflow-hidden">
            <img
              src={CROPS[passport.cropId].image}
              alt={t(passport.cropId)}
              className="h-full w-full object-cover"
            />
          </div>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-3xl">
                {t(passport.cropId)} · {passport.variety}
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">{passport.code}</p>
            </div>
            <span className="text-xl font-semibold text-primary">
              {number(passport.quantityKg)} kg
            </span>
          </div>
          <div className="space-y-3 border-y py-5 text-sm">
            <p>
              {t("Location")}: {LOCATIONS[passport.originLocationId].name}
            </p>
            <p>
              {t("Harvest date")}: {date(passport.harvestDate)}
            </p>
            <p>
              {t("Grade")}: {passport.grade}
            </p>
            <p>
              {t("Quality")}:{" "}
              {passport.qualityNotes.map((q) => t(q.replaceAll("_", " "))).join(" · ")}
            </p>
          </div>
          <h2 className="mb-2 mt-7 text-2xl">{t("Trade journey")}</h2>
          <p className="mb-6 text-xs text-muted-foreground">
            {t("Sample journey — not independently verified")}
          </p>
          {passport.events.map((e) => (
            <div key={e.id} className="flex gap-4 border-s pb-6 ps-5">
              <CheckCircle2 className="size-5 shrink-0 text-primary" />
              <div>
                <p className="text-sm font-semibold">{t(e.label.replaceAll("_", " "))}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {e.location} · {date(e.date)}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">{users[e.actorId ?? ""]?.name}</p>
              </div>
            </div>
          ))}
        </section>
        <aside>
          <div className="border p-6 text-center">
            <QrCode className="mx-auto size-24 text-muted-foreground" />
            <p className="mt-3 text-xs text-muted-foreground">
              {t("QR placeholder — not scannable")}
            </p>
          </div>
          <h3 className="mb-3 mt-6 text-xl">{t("Suppliers")}</h3>
          {passport.farmerIds.map((id) => (
            <Link
              key={id}
              to="/trust"
              search={{ user: id }}
              className="mb-3 block text-sm text-primary"
            >
              {users[id]?.name}
            </Link>
          ))}
          <p className="mt-6 text-xs leading-relaxed text-muted-foreground">
            {t("Sample traceability records. Not blockchain-backed or tamper-proof.")}
          </p>
          {passport.tradeId && (
            <Button asChild variant="outline" className="mt-5 w-full">
              <Link to="/trades/$id" params={{ id: passport.tradeId }}>
                <FileText />
                {t("My Trades")}
              </Link>
            </Button>
          )}
        </aside>
      </div>
    </>
  );
}
export function Impact() {
  const { t, number } = useI18n();
  const users = useUsers();
  const trades = useTrades();
  const pools = usePools();
  const completed = trades.filter((tr) => tr.status === "completed");
  const farmers = Object.values(users).filter((u) => u.type === "farmer");
  const pooled = pools.reduce((s, p) => s + poolTotals(p).committedKg, 0);
  return (
    <>
      <PageTitle title="Impact" subtitle="Growing together" />
      <section className="relative -mx-5 mb-8 min-h-64 bg-forest md:-mx-9">
        <img
          src={images.market}
          alt={t("Fresh produce at a local Kenyan market")}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-hero-scrim" />
        <div className="relative max-w-xl p-8 text-forest-foreground">
          <Sprout className="mb-4 size-6 text-lime" />
          <h2 className="text-4xl">{t("Every harvest counts.")}</h2>
          <p className="mt-4 text-sm">{t("Sample data — not real platform traction.")}</p>
        </div>
      </section>
      <div className="grid grid-cols-2 gap-y-7 border-b pb-7 md:grid-cols-4">
        <Metric
          label="Sample farmer profiles"
          value={farmers.length}
          icon={<Users className="size-4" />}
        />
        <Metric
          label="Simulated completed trade volume"
          value={`${number(completed.reduce((s, tr) => s + tr.quantityKg, 0))} kg`}
        />
        <Metric label="Supply pooled" value={`${number(pooled)} kg`} />
        <Metric label="Languages supported" value="5" icon={<Globe className="size-4" />} />
      </div>
      <div className="mt-8 grid gap-8 md:grid-cols-2">
        <section>
          <h2 className="mb-6 text-2xl">{t("Supply Pools")}</h2>
          {pools.map((p) => (
            <div key={p.id} className="mb-5">
              <div className="mb-2 flex justify-between text-sm">
                <span>
                  {t(p.cropId)} · {number(p.targetKg)} kg
                </span>
                <span>{poolTotals(p).pct}%</span>
              </div>
              <Progress value={poolTotals(p).pct} />
            </div>
          ))}
        </section>
        <section className="border-s ps-6">
          <h2 className="mb-5 text-2xl">{t("One community. Many languages.")}</h2>
          {["English", "Kiswahili", "Français", "Español", "العربية"].map((lang) => (
            <div key={lang} className="flex items-center justify-between border-b py-3 text-sm">
              <span>{lang}</span>
              <Globe className="size-4 text-primary" />
            </div>
          ))}
          <p className="mt-5 text-xs text-muted-foreground">
            {t("Waste reduction is not measured in this prototype.")}
          </p>
        </section>
      </div>
    </>
  );
}

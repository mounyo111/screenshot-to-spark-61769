import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Plus, Users, ArrowRight, MapPin } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import {
  PageTitle,
  Metric,
  Progress,
  Field,
  inputClass,
  Status,
  Empty,
} from "@/components/piharvest/shared";
import { CropSelect, LocationSelect } from "@/features/forms";
import { usePools, useUsers, useListings } from "@/lib/selectors";
import { useDemoState } from "@/lib/demoState";
import { createPool, setMyContribution, setRole, DEMO_FARMER_ID } from "@/lib/actions";
import { poolTotals, maxContribution } from "@/lib/pools";
import { useI18n } from "@/i18n";
import { images, CROPS, LOCATIONS, toKg } from "@/data/catalog";
import { todayIso, daysFromNow, daysUntil } from "@/lib/dates";
import type { CropId, LocationId } from "@/types";
export function Pools() {
  const { t, number, date } = useI18n();
  const pools = usePools();
  const [open, setOpen] = useState(false);
  const [crop, setCrop] = useState<CropId>("potatoes");
  const [target, setTarget] = useState(500);
  const [location, setLocation] = useState<LocationId>("nakuru");
  const [point, setPoint] = useState("Nakuru Collection Centre, Lanet");
  const [deadline, setDeadline] = useState(daysFromNow(7));
  const [error, setError] = useState("");
  return (
    <>
      <PageTitle title="Supply Pools" subtitle="Growing together">
        <Button onClick={() => setOpen(true)}>
          <Plus />
          {t("Create pool")}
        </Button>
      </PageTitle>
      <section className="relative -mx-5 mb-7 h-52 overflow-hidden bg-forest md:-mx-9">
        <img
          src={images.cooperative}
          alt={t("Farmers loading produce together")}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-hero-scrim" />
        <div className="relative p-7 text-forest-foreground">
          <Users className="mb-3 size-6 text-lime" />
          <h2 className="text-3xl">{t("Small harvests. Bigger possibilities.")}</h2>
          <p className="mt-3 text-sm">
            {t("Supply Pools")} · {t("Local demo")}
          </p>
        </div>
      </section>
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {pools.map((p) => {
          const totals = poolTotals(p);
          return (
            <article key={p.id} className="overflow-hidden rounded-lg border bg-card">
              <img
                src={CROPS[p.cropId].image}
                alt={t(p.cropId)}
                className="aspect-[2.5] w-full object-cover"
              />
              <div className="p-5">
                <div className="flex justify-between gap-2">
                  <h2 className="text-xl">{t(p.cropId)}</h2>
                  <Status value={totals.status} />
                </div>
                <p className="mt-2 text-sm text-muted-foreground">
                  {LOCATIONS[p.locationId].name} · {date(p.deadline)}
                </p>
                <p className="mb-3 mt-6 text-2xl font-semibold">
                  {number(totals.committedKg)}{" "}
                  <span className="text-sm font-normal text-muted-foreground">
                    / {number(p.targetKg)} kg
                  </span>
                </p>
                <Progress value={totals.pct} />
                <div className="my-4 flex justify-between text-xs text-muted-foreground">
                  <span>
                    {totals.members} {t("Members")}
                  </span>
                  <span>
                    {number(totals.remainingKg)} kg {t("Remaining gap")}
                  </span>
                </div>
                <Button asChild variant="outline" className="w-full">
                  <Link to="/pools/$id" params={{ id: p.id }}>
                    {t("Details")}
                    <ArrowRight />
                  </Link>
                </Button>
              </div>
            </article>
          );
        })}
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogTitle>{t("Create pool")}</DialogTitle>
          <DialogDescription>{t("Local demo")}</DialogDescription>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (target <= 0 || !point.trim() || deadline < todayIso()) {
                setError("Please complete all required fields.");
                return;
              }
              createPool({
                cropId: crop,
                targetKg: target,
                locationId: location,
                aggregationPoint: point,
                deadline,
                grade: "B",
              });
              setOpen(false);
              toast.success(t("Saved on this device"));
            }}
          >
            <Field label="Crop">
              <CropSelect value={crop} onChange={setCrop} />
            </Field>
            <Field label="Target">
              <input
                type="number"
                required
                min="1"
                className={inputClass}
                value={target}
                onChange={(e) => setTarget(Number(e.target.value))}
              />
            </Field>
            <Field label="Location">
              <LocationSelect value={location} onChange={setLocation} />
            </Field>
            <Field label="Aggregation point">
              <input
                className={inputClass}
                required
                value={point}
                onChange={(e) => setPoint(e.target.value)}
              />
            </Field>
            <Field label="Deadline">
              <input
                type="date"
                required
                className={inputClass}
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
              />
            </Field>
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {t(error)}
              </p>
            )}
            <Button type="submit">{t("Create pool")}</Button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
export function PoolDetail({ id }: { id: string }) {
  const { t, number, date } = useI18n();
  const pool = usePools().find((p) => p.id === id);
  const users = useUsers();
  const state = useDemoState();
  const listings = useListings();
  const [amount, setAmount] = useState(String(state.myContributions[id] ?? 50));
  const [error, setError] = useState(false);
  if (!pool) return <Empty />;
  const totals = poolTotals(pool);
  const mine = pool.contributions.find((c) => c.farmerId === DEMO_FARMER_ID)?.quantityKg ?? 0;
  const max = maxContribution(pool, DEMO_FARMER_ID);
  const expired = daysUntil(pool.deadline) < 0;
  const myAvailable = listings
    .filter(
      (l) => l.sellerId === DEMO_FARMER_ID && l.cropId === pool.cropId && l.status === "active",
    )
    .reduce((s, l) => s + toKg(l.quantity, l.unit), 0);
  function contribute() {
    if (!pool) return;
    const value = Number(amount);
    if (!Number.isFinite(value) || value < 0 || value > max) {
      setError(true);
      return;
    }
    setMyContribution(id, value);
    setError(false);
    toast.success(t("Saved on this device"));
  }
  return (
    <>
      <Button asChild variant="ghost" className="mb-4 px-0">
        <Link to="/pools">← {t("Supply Pools")}</Link>
      </Button>
      <PageTitle title="Supply Pools">
        <Status value={totals.status} />
      </PageTitle>
      <div className="grid gap-8 xl:grid-cols-[1fr_320px]">
        <section>
          <div className="flex items-center gap-5">
            <img
              src={CROPS[pool.cropId].image}
              alt={t(pool.cropId)}
              className="size-24 rounded-md object-cover"
            />
            <div>
              <h2 className="text-3xl">
                {t(pool.cropId)} · {number(pool.targetKg)} kg
              </h2>
              <p className="mt-2 flex items-center gap-1 text-sm text-muted-foreground">
                <MapPin className="size-4" />
                {LOCATIONS[pool.locationId].name}
              </p>
            </div>
          </div>
          <div className="my-7 grid grid-cols-3 gap-3">
            <Metric label="Target" value={`${number(pool.targetKg)} kg`} />
            <Metric label="Committed" value={`${number(totals.committedKg)} kg`} />
            <Metric label="Remaining gap" value={`${number(totals.remainingKg)} kg`} />
          </div>
          <Progress value={totals.pct} />
          <h2 className="mb-3 mt-8 text-2xl">
            {t("Members")} · {totals.members}
          </h2>
          {pool.contributions.map((c) => (
            <div key={c.farmerId} className="flex items-center justify-between border-b py-4">
              <div className="flex items-center gap-3">
                <span className="flex size-9 items-center justify-center rounded-full bg-secondary text-xs text-primary">
                  {users[c.farmerId]?.initials}
                </span>
                <div>
                  <p className="text-sm font-medium">{users[c.farmerId]?.name}</p>
                  <p className="text-xs text-muted-foreground">{date(c.joinedAt)}</p>
                </div>
              </div>
              <span className="font-semibold">{number(c.quantityKg)} kg</span>
            </div>
          ))}
          <div className="mt-7 space-y-4 border-t pt-6 text-sm">
            <p>
              <span className="text-muted-foreground">{t("Aggregation point")}: </span>
              {pool.aggregationPoint}
            </p>
            <p>
              <span className="text-muted-foreground">{t("Deadline")}: </span>
              {date(pool.deadline)}
            </p>
            <p>
              <span className="text-muted-foreground">{t("Coordinator")}: </span>
              {users[pool.coordinatorId]?.name}
            </p>
            <Button asChild variant="outline">
              <Link to="/messages">{t("Messages")}</Link>
            </Button>
          </div>
        </section>
        <aside className="border-s ps-0 xl:ps-7">
          <h2 className="mb-5 text-xl">{t(mine ? "Update contribution" : "Join pool")}</h2>
          <p className="mb-4 text-xs text-muted-foreground">
            {t("Local demo")} · {t("No actual supply is reserved.")}
          </p>
          {state.role === "buyer" ? (
            <Button onClick={() => setRole("farmer")}>
              {t("Farmer")} · {t("Join pool")}
            </Button>
          ) : (
            <>
              <Field label="Your contribution (kg)">
                <input
                  type="number"
                  min="0"
                  max={max}
                  className={inputClass}
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
              </Field>
              <p className="my-3 text-xs text-muted-foreground">
                {t("Available produce")}: {myAvailable} kg · {t("Maximum")}: {number(max)} kg
              </p>
              {!myAvailable && (
                <p className="mb-3 text-xs text-warning-foreground">
                  {t("Unlinked demo contribution — not a verified listing.")}
                </p>
              )}
              {error && (
                <p role="alert" className="my-3 text-sm text-destructive">
                  {t("Your contribution (kg)")}: 0–{number(max)}
                </p>
              )}
              <Button
                className="w-full"
                disabled={expired || pool.status === "closed" || (max === 0 && !mine)}
                onClick={contribute}
              >
                {t(mine ? "Update contribution" : "Contribute")}
              </Button>
              {mine > 0 && (
                <Button
                  variant="ghost"
                  className="mt-2 w-full"
                  onClick={() => {
                    setMyContribution(id, 0);
                    setAmount("0");
                  }}
                >
                  {t("Remove contribution")}
                </Button>
              )}
              {expired && (
                <p className="mt-3 text-xs text-muted-foreground">{t("Deadline passed")}</p>
              )}
            </>
          )}
        </aside>
      </div>
    </>
  );
}

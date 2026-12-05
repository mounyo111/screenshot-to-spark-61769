import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Check, Sparkles, Bell, ArrowUpRight } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  PageTitle,
  Field,
  inputClass,
  Progress,
  Metric,
  Empty,
  ListingDetails,
} from "@/components/piharvest/shared";
import { CropSelect, LocationSelect, UnitSelect } from "@/features/forms";
import { useListings, useRequests, useUsers } from "@/lib/selectors";
import { useDemoState } from "@/lib/demoState";
import { addReservations, toggleGapAlert } from "@/lib/actions";
import { matchSupply, needKey, type SourcingNeed } from "@/lib/matching";
import { useI18n } from "@/i18n";
import { toKg, LOCATIONS } from "@/data/catalog";
import { daysFromNow } from "@/lib/dates";
import type { CropId, LocationId, QualityRequirement, Listing, Unit } from "@/types";
export function SmartMatch({ request }: { request?: string }) {
  const { t, number, date } = useI18n();
  const all = useListings();
  const requests = useRequests();
  const users = useUsers();
  const state = useDemoState();
  const seed = requests.find((r) => r.id === (request ?? "r-potatoes-500"));
  const [crop, setCrop] = useState<CropId>(seed?.cropId ?? "potatoes");
  const [quantity, setQuantity] = useState(seed?.quantity ?? 500);
  const [unit, setUnit] = useState<Unit>(seed?.unit ?? "kg");
  const [location, setLocation] = useState<LocationId>(seed?.locationId ?? "nakuru");
  const [radius, setRadius] = useState(80);
  const [price, setPrice] = useState(seed?.targetPriceMax ?? 60);
  const [required, setRequired] = useState(seed?.requiredBy ?? daysFromNow(7));
  const [grade, setGrade] = useState<QualityRequirement>(seed?.quality ?? "B");
  const [detail, setDetail] = useState<Listing>();
  const need: SourcingNeed = {
    cropId: crop,
    quantityKg: toKg(quantity, unit),
    locationId: location,
    radiusKm: radius,
    maxPricePerKg: price,
    neededBy: required,
    quality: grade,
  };
  const result = matchSupply(need, all, (id) => users[id]);
  const key = needKey(need);
  const reserved = state.reservations.some((r) => r.needKey === key);
  return (
    <>
      <PageTitle title="Smart Match" subtitle="Sourcing need" />
      <p className="mb-6 flex items-center gap-2 border-b pb-4 text-xs text-muted-foreground">
        <Sparkles className="size-4 text-primary" />
        {t("Rule-based frontend prototype — no live AI or supply reservation.")}
      </p>
      <div className="grid gap-8 xl:grid-cols-[300px_1fr]">
        <form className="space-y-4 border-e pe-0 xl:pe-6" onSubmit={(e) => e.preventDefault()}>
          <h2 className="mb-5 text-xl">{t("Sourcing need")}</h2>
          <Field label="Crop">
            <CropSelect value={crop} onChange={setCrop} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Quantity">
              <input
                className={inputClass}
                type="number"
                min="1"
                value={quantity}
                onChange={(e) => setQuantity(Math.max(0, Number(e.target.value)))}
              />
            </Field>
            <Field label="Unit">
              <UnitSelect value={unit} onChange={setUnit} />
            </Field>
          </div>
          <Field label="Location">
            <LocationSelect value={location} onChange={setLocation} />
          </Field>
          <Field label="Search radius (km)">
            <div className="flex gap-3">
              <input
                className="w-full accent-primary"
                type="range"
                min="0"
                max="400"
                step="10"
                value={radius}
                onChange={(e) => setRadius(Number(e.target.value))}
              />
              <span className="min-w-10 text-end">{radius}</span>
            </div>
          </Field>
          <Field label="Maximum price">
            <input
              type="number"
              className={inputClass}
              min="1"
              value={price}
              onChange={(e) => setPrice(Number(e.target.value))}
            />
          </Field>
          <Field label="Required by">
            <input
              type="date"
              className={inputClass}
              value={required}
              onChange={(e) => setRequired(e.target.value)}
            />
          </Field>
          <Field label="Quality">
            <select
              className={inputClass}
              value={grade}
              onChange={(e) => setGrade(e.target.value as QualityRequirement)}
            >
              <option value="any">{t("Any grade")}</option>
              {["A", "B", "C"].map((g) => (
                <option key={g}>{g}</option>
              ))}
            </select>
          </Field>
          <Button type="button" variant="outline" className="w-full" onClick={() => setRadius(400)}>
            {t("Expand search area")}
          </Button>
        </form>
        <section>
          <div className="grid grid-cols-3 gap-4 border-b pb-6">
            <Metric label="Requested" value={`${number(result.requestedKg)} kg`} />
            <Metric label="Matched" value={`${number(result.matchedKg)} kg`} />
            <Metric label="Remaining gap" value={`${number(result.gapKg)} kg`} />
          </div>
          <div className="py-6">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-2xl">
                {number(result.coveragePct)}% {t("Coverage")}
              </h2>
              <span className="text-sm text-muted-foreground">
                {result.allocations.length} {t("Suppliers")}
              </span>
            </div>
            <Progress value={result.coveragePct} />
          </div>
          {result.allocations.length > 0 && (
            <div className="mb-5 rounded-lg bg-secondary p-4">
              <p className="text-xs font-semibold uppercase text-primary">{t("Allocation plan")}</p>
              <p className="mt-2 text-lg font-semibold tabular-nums">
                {result.allocations.map((a) => number(a.allocatedKg)).join(" + ")} ={" "}
                {number(result.matchedKg)} kg
              </p>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                {t("Matched by crop, distance, price, availability and grade.")}
              </p>
            </div>
          )}
          <div className="mb-2 flex flex-wrap gap-2">
            <Button
              disabled={!result.matchedKg}
              onClick={() => {
                addReservations(
                  result.allocations.map((a) => ({
                    needKey: key,
                    listingId: a.candidate.listing.id,
                    quantityKg: a.allocatedKg,
                  })),
                );
                toast.success(t("Saved on this device"));
              }}
            >
              {reserved ? <Check /> : <Sparkles />}
              {t(reserved ? "Saved on this device" : "Save allocation on this device")}
            </Button>
            <Button variant="outline" onClick={() => toggleGapAlert(key)}>
              <Bell />
              {t(state.gapAlerts.includes(key) ? "Alert saved" : "Notify me when filled")}
            </Button>
            <Button asChild variant="outline">
              <Link to="/pools">
                {t("Supply Pools")}
                <ArrowUpRight />
              </Link>
            </Button>
          </div>
          <p className="mb-5 text-xs text-muted-foreground">
            {t("No produce is reserved and no suppliers are notified.")}
          </p>
          {result.allocations.length ? (
            result.allocations.map(({ candidate: c, allocatedKg }) => (
              <article key={c.listing.id} className="border-b py-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold">{users[c.listing.sellerId]?.name}</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {LOCATIONS[c.listing.locationId].name} · {c.distanceKm} km · KES{" "}
                      {number(c.listing.pricePerKg)} / kg
                    </p>
                  </div>
                  <div className="text-end">
                    <p className="text-xl font-semibold text-primary">{number(allocatedKg)} kg</p>
                    <p className="text-xs text-muted-foreground">
                      {c.score}% {t("Match quality")}
                    </p>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-2 text-xs">
                  <span className="rounded bg-secondary px-2 py-1">
                    {t("Grade")} {c.listing.grade} ≥ {t(grade)}
                  </span>
                  <span className="rounded bg-secondary px-2 py-1">
                    {t("Available from")}: {date(c.listing.availableFrom)}
                  </span>
                  <span className="rounded bg-secondary px-2 py-1">
                    {t("On-time deliveries")}: {users[c.listing.sellerId]?.trust.onTimeDeliveries}/
                    {users[c.listing.sellerId]?.trust.totalDeliveries}
                  </span>
                </div>
                <Button variant="link" className="mt-2 px-0" onClick={() => setDetail(c.listing)}>
                  {t("Details")}
                  <ArrowUpRight />
                </Button>
              </article>
            ))
          ) : (
            <Empty />
          )}
          {result.alternatives.length > 0 && (
            <div className="mt-8">
              <h2 className="mb-4 text-xl">{t("Alternative supply")}</h2>
              {result.alternatives.map((c) => (
                <div
                  key={c.listing.id}
                  className="flex flex-wrap items-center justify-between gap-3 border-b py-3 text-sm"
                >
                  <span>
                    {users[c.listing.sellerId]?.name} · {number(c.availableKg)} kg
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {c.excludedBy
                      .map((k) =>
                        t(
                          k === "distance"
                            ? "Outside search radius"
                            : k === "availability"
                              ? "Available too late"
                              : k === "price"
                                ? "Above budget"
                                : "Quality below requirement",
                        ),
                      )
                      .join(" · ")}
                  </span>
                  <Button variant="ghost" size="sm" onClick={() => setDetail(c.listing)}>
                    {t("Details")}
                  </Button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
      {detail && <ListingDetails listing={detail} open onOpenChange={() => setDetail(undefined)} />}
    </>
  );
}

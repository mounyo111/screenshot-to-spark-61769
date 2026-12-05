import {
  cloneElement,
  isValidElement,
  useId,
  useState,
  type ReactElement,
  type ReactNode,
} from "react";
import { ArrowUpRight, Heart, MapPin, Star, Package, Truck } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { CROPS, LOCATIONS, toKg } from "@/data/catalog";
import { useI18n } from "@/i18n";
import { toggleFavorite } from "@/lib/actions";
import { useDemoState } from "@/lib/demoState";
import { useUsers } from "@/lib/selectors";
import { cn } from "@/lib/utils";
import type { Listing } from "@/types";

export function PageTitle({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children?: ReactNode;
}) {
  const { t } = useI18n();
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        <div className="mb-2 text-xs font-semibold uppercase text-primary">
          PiHarvest / {t("Sample data")}
        </div>
        <h1 className="text-3xl md:text-4xl">{t(title)}</h1>
        {subtitle && <p className="mt-2 max-w-2xl text-muted-foreground">{t(subtitle)}</p>}
      </div>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}
export function Status({ value }: { value: string }) {
  const { t } = useI18n();
  return (
    <span
      className={cn(
        "inline-flex rounded px-2 py-1 text-xs font-medium",
        ["active", "open", "completed", "filled", "fulfilled"].includes(value)
          ? "bg-success-soft text-primary"
          : ["disputed", "cancelled"].includes(value)
            ? "bg-danger-soft text-destructive"
            : "bg-warning-soft text-warning-foreground",
      )}
    >
      {t(value)}
    </span>
  );
}
export function Empty({
  title = "No results",
  children,
}: {
  title?: string;
  children?: ReactNode;
}) {
  const { t } = useI18n();
  return (
    <div className="py-16 text-center">
      <Package className="mx-auto mb-4 size-9 text-muted-foreground" />
      <h2 className="text-xl">{t(title)}</h2>
      <p className="mt-2 text-muted-foreground">{children ?? t("Try adjusting your filters.")}</p>
    </div>
  );
}
export function Metric({
  label,
  value,
  detail,
  icon,
}: {
  label: string;
  value: ReactNode;
  detail?: ReactNode;
  icon?: ReactNode;
}) {
  const { t } = useI18n();
  return (
    <div className="min-w-0 border-e border-border pe-5 last:border-e-0">
      <div className="mb-3 flex items-center justify-between gap-2 text-sm text-muted-foreground">
        {t(label)}
        {icon}
      </div>
      <div className="text-3xl font-semibold tabular-nums">{value}</div>
      {detail && <div className="mt-2 text-xs text-muted-foreground">{detail}</div>}
    </div>
  );
}
export function Progress({ value }: { value: number }) {
  return (
    <div
      className="h-2 w-full overflow-hidden rounded-full bg-secondary"
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className="h-full bg-primary transition-all"
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  );
}
export function Field({ label, children }: { label: string; children: ReactNode }) {
  const { t } = useI18n();
  const id = useId();
  return (
    <div className="flex min-w-0 flex-col gap-2 text-sm font-medium">
      <label id={`${id}-label`} htmlFor={id}>
        {t(label)}
      </label>
      {isValidElement(children)
        ? cloneElement(children as ReactElement<{ id: string; "aria-labelledby": string }>, {
            id,
            "aria-labelledby": `${id}-label`,
          })
        : children}
    </div>
  );
}
export const inputClass =
  "h-11 w-full min-w-0 rounded-md border border-input bg-card px-3 text-sm text-foreground focus:outline-ring";
export function ListingCard({ listing, compact = false }: { listing: Listing; compact?: boolean }) {
  const { t, number } = useI18n();
  const state = useDemoState();
  const users = useUsers();
  const seller = users[listing.sellerId];
  const [open, setOpen] = useState(false);
  return (
    <>
      <article className="group overflow-hidden rounded-lg border border-border bg-card transition-shadow hover:shadow-soft">
        <div className="relative aspect-[16/10] overflow-hidden">
          <img
            src={listing.photoUrl ?? CROPS[listing.cropId].image}
            alt={t(listing.cropId)}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
          <div className="absolute start-3 top-3 rounded bg-card/95 px-2 py-1 text-xs font-semibold">
            {t("Grade")} {listing.grade}
          </div>
          <Button
            size="icon"
            variant="secondary"
            className="absolute end-3 top-3 rounded-full"
            aria-label={t("Save listing")}
            aria-pressed={state.favorites.includes(listing.id)}
            title={t("Save listing")}
            onClick={() => toggleFavorite(listing.id)}
          >
            <Heart
              className={state.favorites.includes(listing.id) ? "fill-primary text-primary" : ""}
            />
          </Button>
        </div>
        <div className="p-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-sans text-lg font-semibold">
                {listing.variety ? `${listing.variety} · ` : ""}
                {t(listing.cropId)}
              </h3>
              <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                <MapPin className="size-3" />
                {LOCATIONS[listing.locationId].name}
              </p>
            </div>
            <span className="shrink-0 text-sm font-semibold text-primary">
              KES {number(listing.pricePerKg)}
              <span className="block text-end text-xs font-normal text-muted-foreground">/ kg</span>
            </span>
          </div>
          <div className="my-4 flex items-center gap-2 text-sm">
            <Package className="size-4 text-primary" />
            {number(toKg(listing.quantity, listing.unit))} kg{" "}
            <span className="text-muted-foreground">{t("Available produce")}</span>
          </div>
          {!compact && (
            <div className="mb-4 flex items-center justify-between border-t pt-3 text-xs">
              <span>{seller?.name}</span>
              <span className="flex items-center gap-1">
                <Star className="size-3 fill-warning text-warning" />
                {seller?.trust.feedbackAvg ?? "—"}
              </span>
            </div>
          )}
          <Button variant="outline" className="w-full" onClick={() => setOpen(true)}>
            {t("Details")}
            <ArrowUpRight />
          </Button>
        </div>
      </article>
      <ListingDetails listing={listing} open={open} onOpenChange={setOpen} />
    </>
  );
}
export function ListingDetails({
  listing,
  open,
  onOpenChange,
}: {
  listing: Listing;
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const { t, number, date, localized, language } = useI18n();
  const users = useUsers();
  const seller = users[listing.sellerId];
  const [translated, setTranslated] = useState(true);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-xl">
        <DialogTitle>
          {t(listing.cropId)}
          {listing.variety ? ` · ${listing.variety}` : ""}
        </DialogTitle>
        <DialogDescription>
          {t("Sample data")} · {seller?.name} · {LOCATIONS[listing.locationId].name}
        </DialogDescription>
        <img
          src={listing.photoUrl ?? CROPS[listing.cropId].image}
          alt={t(listing.cropId)}
          className="aspect-video w-full rounded-md object-cover"
        />
        <div className="grid grid-cols-2 gap-5">
          <Metric
            label="Available produce"
            value={`${number(toKg(listing.quantity, listing.unit))} kg`}
          />
          <Metric label="Price per kg" value={`KES ${number(listing.pricePerKg)}`} />
        </div>
        <div className="flex flex-wrap gap-3 text-sm">
          <span>
            {t("Grade")} {listing.grade}
          </span>
          <span className="flex gap-1">
            <Truck className="size-4" />
            {listing.delivery ? t("Delivery available") : t("Pickup")}
          </span>
          <Status value={listing.status} />
        </div>
        <div className="text-sm">
          <p>
            {t("Harvest date")}: {date(listing.harvestDate)}
          </p>
          <p>
            {t("Available from")}: {date(listing.availableFrom)}
          </p>
        </div>
        <Button variant="ghost" onClick={() => setTranslated(!translated)}>
          {t(translated ? "Original" : "Translation")} ·{" "}
          {listing.description.original.toUpperCase()}
        </Button>
        <p className="text-sm leading-relaxed">{localized(listing.description, translated)}</p>
        {translated &&
          listing.description.text[language] &&
          listing.description.original !== language && (
            <p className="text-xs text-muted-foreground">{t("Sample translation")}</p>
          )}
        {listing.organic && (
          <p className="text-xs text-muted-foreground">
            {t("Organic — farmer’s own statement; not certified.")}
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          <Button asChild>
            <Link
              to="/requests"
              search={{ crop: listing.cropId, create: true }}
              onClick={() => onOpenChange(false)}
            >
              {t("Source this produce")}
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link
              to="/messages"
              search={{ seller: listing.sellerId, context: listing.id }}
              onClick={() => onOpenChange(false)}
            >
              {t("Contact seller")}
            </Link>
          </Button>
          <Button asChild variant="ghost">
            <Link
              to="/trust"
              search={{ user: listing.sellerId }}
              onClick={() => onOpenChange(false)}
            >
              {t("Trust & Reputation")}
            </Link>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

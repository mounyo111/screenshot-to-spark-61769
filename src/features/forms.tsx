import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Plus, Pencil, Trash2, Eye } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import {
  PageTitle,
  Field,
  inputClass,
  Empty,
  Status,
  ListingDetails,
} from "@/components/piharvest/shared";
import { CROP_IDS, CROPS, LOCATION_IDS, LOCATIONS, UNITS, toKg } from "@/data/catalog";
import { useI18n } from "@/i18n";
import { useListings, useRequests, usePersona, useUsers } from "@/lib/selectors";
import {
  createListing,
  updateListing,
  deleteListing,
  createRequest,
  updateRequest,
  setRole,
} from "@/lib/actions";
import { todayIso, daysFromNow } from "@/lib/dates";
import { localProducePhoto } from "@/lib/produce-photo";
import { DEMO_FARMER_ID, DEMO_BUYER_ID } from "@/data/demoUsers";
import type {
  Listing,
  BuyerRequest,
  CropId,
  LocationId,
  Unit,
  Grade,
  QualityRequirement,
} from "@/types";
export function CropSelect({
  value,
  onChange,
  ...accessibility
}: {
  value: CropId;
  onChange: (v: CropId) => void;
  id?: string;
  "aria-labelledby"?: string;
}) {
  const { t } = useI18n();
  return (
    <select
      {...accessibility}
      className={inputClass}
      value={value}
      onChange={(e) => onChange(e.target.value as CropId)}
    >
      {CROP_IDS.map((c) => (
        <option key={c} value={c}>
          {t(c)}
        </option>
      ))}
    </select>
  );
}
export function LocationSelect({
  value,
  onChange,
  ...accessibility
}: {
  value: LocationId;
  onChange: (v: LocationId) => void;
  id?: string;
  "aria-labelledby"?: string;
}) {
  return (
    <select
      {...accessibility}
      className={inputClass}
      value={value}
      onChange={(e) => onChange(e.target.value as LocationId)}
    >
      {LOCATION_IDS.map((c) => (
        <option key={c} value={c}>
          {LOCATIONS[c].name}
        </option>
      ))}
    </select>
  );
}
export function UnitSelect({
  value,
  onChange,
  ...accessibility
}: {
  value: Unit;
  onChange: (v: Unit) => void;
  id?: string;
  "aria-labelledby"?: string;
}) {
  const { t } = useI18n();
  return (
    <select
      {...accessibility}
      className={inputClass}
      value={value}
      onChange={(e) => onChange(e.target.value as Unit)}
    >
      {UNITS.map((c) => (
        <option key={c} value={c}>
          {t(c === "bag90" ? "90 kg bag" : c === "crate25" ? "25 kg crate" : c)}
        </option>
      ))}
    </select>
  );
}
export function ProduceForm({
  kind,
  initial,
  crop = "potatoes",
  onClose,
}: {
  kind: "listing" | "request";
  initial?: Listing | BuyerRequest;
  crop?: CropId;
  onClose: () => void;
}) {
  const { t, language } = useI18n();
  const me = usePersona();
  const listing = kind === "listing";
  const editListing = initial && "sellerId" in initial ? initial : undefined;
  const editRequest = initial && "buyerId" in initial ? initial : undefined;
  const [cropId, setCrop] = useState<CropId>(initial?.cropId ?? crop);
  const [quantity, setQuantity] = useState(String(initial?.quantity ?? ""));
  const [unit, setUnit] = useState<Unit>(initial?.unit ?? "kg");
  const [price, setPrice] = useState(
    String(editListing?.pricePerKg ?? editRequest?.targetPriceMax ?? ""),
  );
  const [location, setLocation] = useState<LocationId>(initial?.locationId ?? me.locationId);
  const [grade, setGrade] = useState<QualityRequirement>(
    editListing?.grade ?? editRequest?.quality ?? "B",
  );
  const [date, setDate] = useState(
    editListing?.harvestDate ?? editRequest?.requiredBy ?? daysFromNow(listing ? 0 : 7),
  );
  const [available, setAvailable] = useState(editListing?.availableFrom ?? todayIso());
  const [description, setDescription] = useState(
    editListing?.description.text[language] ??
      editListing?.description.text[editListing.description.original] ??
      editRequest?.notes?.text[language] ??
      "",
  );
  const originalDescription =
    editListing?.description.text[language] ??
    editListing?.description.text[editListing.description.original] ??
    "";
  const originalNotes =
    editRequest?.notes?.text[language] ??
    editRequest?.notes?.text[editRequest.notes.original] ??
    "";
  const [delivery, setDelivery] = useState(editListing?.delivery ?? true);
  const [pickup, setPickup] = useState(editListing?.pickup ?? true);
  const [error, setError] = useState("");
  const [photo, setPhoto] = useState(editListing?.photoUrl ?? "");
  const [photoLoading, setPhotoLoading] = useState(false);
  function save(draft = false) {
    if (!Number.isFinite(Number(quantity)) || Number(quantity) <= 0) {
      setError("Please enter a positive quantity.");
      return;
    }
    if (
      !date ||
      !available ||
      !price ||
      !Number.isFinite(Number(price)) ||
      Number(price) <= 0 ||
      (listing && !description.trim()) ||
      (listing && !pickup && !delivery)
    ) {
      setError("Please complete all required fields.");
      return;
    }
    if (!listing && date < todayIso()) {
      setError("Required date cannot be in the past.");
      return;
    }
    if (listing && available < date) {
      setError("Availability cannot precede harvest.");
      return;
    }
    const common = { cropId, quantity: Number(quantity), unit, locationId: location };
    if (listing) {
      const value = {
        ...common,
        sellerId: editListing?.sellerId ?? DEMO_FARMER_ID,
        ...(photo ? { photoUrl: photo } : {}),
        pricePerKg: Number(price),
        harvestDate: date,
        availableFrom: available,
        grade: grade === "any" ? ("B" as Grade) : grade,
        description:
          editListing && description === originalDescription
            ? editListing.description
            : { original: language, text: { [language]: description } },
        delivery,
        pickup,
        status: draft ? ("draft" as const) : ("active" as const),
      };
      if (editListing) updateListing(editListing.id, value);
      else createListing(value);
    } else {
      const value = {
        ...common,
        buyerId: editRequest?.buyerId ?? DEMO_BUYER_ID,
        targetPriceMax: Number(price),
        requiredBy: date,
        quality: grade,
        status: draft ? ("draft" as const) : ("open" as const),
        notes:
          editRequest?.notes && description === originalNotes
            ? editRequest.notes
            : { original: language, text: { [language]: description } },
      };
      if (editRequest) updateRequest(editRequest.id, value);
      else createRequest(value);
    }
    toast.success(t("Saved on this device"));
    onClose();
  }
  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
      className="space-y-5"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Crop">
          <CropSelect value={cropId} onChange={setCrop} />
        </Field>
        <Field label="Location">
          <LocationSelect value={location} onChange={setLocation} />
        </Field>
        <Field label="Quantity">
          <input
            className={inputClass}
            type="number"
            min="0.01"
            step="any"
            required
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
          />
        </Field>
        <Field label="Unit">
          <UnitSelect value={unit} onChange={setUnit} />
        </Field>
        <Field label={listing ? "Price per kg" : "Maximum price"}>
          <input
            className={inputClass}
            type="number"
            min="0.01"
            step="any"
            required
            value={price}
            onChange={(e) => setPrice(e.target.value)}
          />
        </Field>
        <Field label="Quality">
          <select
            className={inputClass}
            value={grade}
            onChange={(e) => setGrade(e.target.value as QualityRequirement)}
          >
            {!listing && <option value="any">{t("Any grade")}</option>}
            {["A", "B", "C"].map((g) => (
              <option key={g}>{g}</option>
            ))}
          </select>
        </Field>
        <Field label={listing ? "Harvest date" : "Required by"}>
          <input
            className={inputClass}
            type="date"
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </Field>
        {listing && (
          <Field label="Available from">
            <input
              className={inputClass}
              type="date"
              required
              value={available}
              onChange={(e) => setAvailable(e.target.value)}
            />
          </Field>
        )}
      </div>
      {listing && (
        <div className="space-y-3">
          <Field label="Produce photo">
            <input
              type="file"
              accept="image/*"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                setPhotoLoading(true);
                try {
                  setPhoto(await localProducePhoto(file));
                  setError("");
                } catch (error) {
                  const message = error instanceof Error ? error.message : "";
                  setError(
                    ["Choose an image file.", "Image must be smaller than 10 MB."].includes(message)
                      ? message
                      : "Unable to read image.",
                  );
                } finally {
                  setPhotoLoading(false);
                }
              }}
              className="block w-full text-sm"
            />
          </Field>
          {photo && (
            <img src={photo} alt={t(cropId)} className="h-28 w-full rounded-md object-cover" />
          )}
          <p className="text-xs text-muted-foreground">
            {t("Optional photo, saved only on this device.")}
          </p>
        </div>
      )}
      <Field label={listing ? "Description" : "Notes"}>
        <textarea
          required={listing}
          rows={3}
          className={`${inputClass} h-auto py-3`}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </Field>
      {listing && (
        <div className="flex gap-5">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={delivery}
              onChange={(e) => setDelivery(e.target.checked)}
            />
            {t("Delivery")}
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={pickup} onChange={(e) => setPickup(e.target.checked)} />
            {t("Pickup")}
          </label>
        </div>
      )}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {t(error)}
        </p>
      )}
      <p className="text-xs text-muted-foreground">
        {t("Local demo")} · {t("Saved on this device")}
      </p>
      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={photoLoading}>
          {t(listing ? "List Produce" : "Create Request")}
        </Button>
        <Button type="button" disabled={photoLoading} variant="outline" onClick={() => save(true)}>
          {t("Save draft")}
        </Button>
        <Button type="button" variant="ghost" onClick={onClose}>
          {t("Cancel")}
        </Button>
      </div>
    </form>
  );
}
export function Listings({ create = false }: { create?: boolean }) {
  const { t, number } = useI18n();
  const me = usePersona();
  const listings = useListings().filter((l) => l.sellerId === me.id);
  const [open, setOpen] = useState(create);
  const [edit, setEdit] = useState<Listing>();
  const [preview, setPreview] = useState<Listing>();
  const [deleting, setDeleting] = useState<Listing>();
  useEffect(() => {
    if (create) {
      setRole("farmer");
      setOpen(true);
    }
  }, [create]);
  return (
    <>
      <PageTitle title="My Listings">
        <Button
          onClick={() => {
            setRole("farmer");
            setEdit(undefined);
            setOpen(true);
          }}
        >
          <Plus />
          {t("List Produce")}
        </Button>
      </PageTitle>
      {me.type !== "farmer" && (
        <p className="mb-5 text-sm text-muted-foreground">
          {t("Farmer")} ·{" "}
          <Button variant="link" onClick={() => setRole("farmer")}>
            {t("List Produce")}
          </Button>
        </p>
      )}
      {listings.length ? (
        listings.map((l) => (
          <article key={l.id} className="flex flex-wrap items-center gap-4 border-b py-5">
            <img
              src={l.photoUrl ?? CROPS[l.cropId].image}
              alt={t(l.cropId)}
              className="size-20 rounded-md object-cover"
            />
            <div className="min-w-[150px] flex-1">
              <h2 className="font-sans text-lg font-semibold">{t(l.cropId)}</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {number(toKg(l.quantity, l.unit))} kg · KES {number(l.pricePerKg)} / kg
              </p>
              <p className="mt-2 text-xs text-muted-foreground">
                {l.views} views · {l.inquiries} inquiries · {t("Sample data")}
              </p>
            </div>
            <select
              aria-label={`${t("Status")} ${t(l.cropId)}`}
              className={`${inputClass} w-32`}
              value={l.status}
              onChange={(e) => updateListing(l.id, { status: e.target.value as Listing["status"] })}
            >
              {["active", "paused", "sold_out", "draft"].map((s) => (
                <option key={s} value={s}>
                  {t(s)}
                </option>
              ))}
            </select>
            <div className="flex gap-1">
              <Button
                variant="ghost"
                size="icon"
                title={t("Details")}
                aria-label={t("Details")}
                onClick={() => setPreview(l)}
              >
                <Eye />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                title={t("Edit")}
                aria-label={t("Edit")}
                onClick={() => {
                  setEdit(l);
                  setOpen(true);
                }}
              >
                <Pencil />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                title={t("Delete")}
                aria-label={t("Delete")}
                onClick={() => setDeleting(l)}
              >
                <Trash2 />
              </Button>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link to="/requests" search={{ crop: l.cropId }}>
                {t("Find Buyers")}
              </Link>
            </Button>
          </article>
        ))
      ) : (
        <Empty />
      )}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
          <DialogTitle>{t(edit ? "Edit" : "List Produce")}</DialogTitle>
          <DialogDescription>{t("Local demo")}</DialogDescription>
          <ProduceForm
            key={edit?.id ?? "new"}
            kind="listing"
            {...(edit ? { initial: edit } : {})}
            onClose={() => setOpen(false)}
          />
        </DialogContent>
      </Dialog>
      {preview && (
        <ListingDetails listing={preview} open onOpenChange={() => setPreview(undefined)} />
      )}
      <Dialog open={!!deleting} onOpenChange={() => setDeleting(undefined)}>
        <DialogContent>
          <DialogTitle>
            {t("Delete")} {deleting ? t(deleting.cropId) : ""}?
          </DialogTitle>
          <DialogDescription>{t("Local demo")}</DialogDescription>
          <Button
            variant="destructive"
            onClick={() => {
              if (deleting) deleteListing(deleting.id);
              setDeleting(undefined);
            }}
          >
            {t("Delete")}
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}
export function Requests({ create = false, crop }: { create?: boolean; crop?: CropId }) {
  const { t, number, date, localized } = useI18n();
  const all = useRequests();
  const me = usePersona();
  const users = useUsers();
  const [open, setOpen] = useState(create);
  const [detail, setDetail] = useState<BuyerRequest>();
  const [edit, setEdit] = useState<BuyerRequest>();
  const [mine, setMine] = useState(false);
  const [cropFilter, setCropFilter] = useState(crop ?? "all");
  useEffect(() => {
    if (create) {
      setRole("buyer");
      setOpen(true);
    }
  }, [create]);
  return (
    <>
      <PageTitle title="Buyer Requests">
        <Button
          onClick={() => {
            setRole("buyer");
            setEdit(undefined);
            setOpen(true);
          }}
        >
          <Plus />
          {t("Create Request")}
        </Button>
      </PageTitle>
      <div className="mb-5 flex gap-3">
        <select
          className={`${inputClass} max-w-56`}
          value={cropFilter}
          onChange={(e) => setCropFilter(e.target.value as CropId | "all")}
        >
          <option value="all">{t("All produce")}</option>
          {CROP_IDS.map((c) => (
            <option key={c} value={c}>
              {t(c)}
            </option>
          ))}
        </select>
        <Button variant={mine ? "secondary" : "outline"} onClick={() => setMine(!mine)}>
          {t("Active requests")} · {t("Profile")}
        </Button>
      </div>
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {all
          .filter(
            (r) =>
              (cropFilter === "all" || r.cropId === cropFilter) &&
              (!mine || r.buyerId === me.id) &&
              (r.status !== "draft" || r.buyerId === me.id),
          )
          .map((r) => (
            <article key={r.id} className="rounded-lg border bg-card p-5">
              <div className="flex items-center justify-between gap-3">
                <img
                  src={CROPS[r.cropId].image}
                  alt={t(r.cropId)}
                  className="size-14 rounded-md object-cover"
                />
                <Status value={r.status} />
              </div>
              <h2 className="mt-4 font-sans text-lg font-semibold">
                {number(toKg(r.quantity, r.unit))} kg {t(r.cropId)}
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                {users[r.buyerId]?.organization ?? users[r.buyerId]?.name}
              </p>
              <p className="mt-2 text-sm">
                {LOCATIONS[r.locationId].name} · {date(r.requiredBy)}
              </p>
              <p className="my-4 text-sm text-primary">
                KES {r.targetPriceMin ? `${number(r.targetPriceMin)}–` : ""}
                {r.targetPriceMax ? number(r.targetPriceMax) : "—"} / kg
              </p>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setDetail(r)}>
                  {t("Details")}
                </Button>
                <Button asChild>
                  <Link to="/match" search={{ request: r.id }}>
                    {t("Smart Match")}
                  </Link>
                </Button>
              </div>
            </article>
          ))}
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
          <DialogTitle>{t(edit ? "Edit" : "Create Request")}</DialogTitle>
          <DialogDescription>{t("Local demo")}</DialogDescription>
          <ProduceForm
            kind="request"
            key={edit?.id ?? "new"}
            {...(edit ? { initial: edit } : {})}
            {...(crop ? { crop } : {})}
            onClose={() => setOpen(false)}
          />
        </DialogContent>
      </Dialog>
      <Dialog open={!!detail} onOpenChange={() => setDetail(undefined)}>
        <DialogContent>
          <DialogTitle>
            {detail
              ? `${t(detail.cropId)} · ${number(toKg(detail.quantity, detail.unit))} kg`
              : t("Details")}
          </DialogTitle>
          <DialogDescription>{t("Sample data")}</DialogDescription>
          {detail && (
            <>
              <Status value={detail.status} />
              <p>
                {users[detail.buyerId]?.name} · {LOCATIONS[detail.locationId].name}
              </p>
              <p>
                {t("Required by")}: {date(detail.requiredBy)}
              </p>
              <p>
                {t("Grade")}: {t(detail.quality)}
              </p>
              {detail.notes && <p>{localized(detail.notes)}</p>}
              <Button asChild>
                <Link
                  to="/match"
                  search={{ request: detail.id }}
                  onClick={() => setDetail(undefined)}
                >
                  {t("Smart Match")}
                </Link>
              </Button>
              {detail.poolId && (
                <Button asChild variant="outline">
                  <Link to="/pools/$id" params={{ id: detail.poolId }}>
                    {t("Supply Pools")}
                  </Link>
                </Button>
              )}
              {detail.buyerId === me.id && (
                <Button
                  variant="outline"
                  onClick={() => {
                    setEdit(detail);
                    setDetail(undefined);
                    setOpen(true);
                  }}
                >
                  {t("Edit")}
                </Button>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

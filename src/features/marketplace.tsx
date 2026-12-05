import { useEffect, useState } from "react";
import { Search, SlidersHorizontal, Grid2X2, List, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageTitle, ListingCard, Field, inputClass, Empty } from "@/components/piharvest/shared";
import { useListings, useUsers } from "@/lib/selectors";
import { useDemoState } from "@/lib/demoState";
import { useI18n } from "@/i18n";
import { CROPS, CATEGORY_IDS, LOCATION_IDS, LOCATIONS, toKg } from "@/data/catalog";
import type { CategoryId } from "@/types";
const categories: Record<CategoryId, string> = {
  vegetables: "Vegetables",
  fruits: "Fruits",
  cereals: "Cereals & grains",
  legumes: "Legumes",
  roots: "Roots & tubers",
  livestock: "Livestock products",
  other: "Other produce",
};
export function Marketplace({ q = "" }: { q?: string }) {
  const { t, number } = useI18n();
  const all = useListings();
  const users = useUsers();
  const state = useDemoState();
  const [query, setQuery] = useState(q);
  useEffect(() => {
    setQuery(q);
  }, [q]);
  const [category, setCategory] = useState("all");
  const [location, setLocation] = useState("all");
  const [grade, setGrade] = useState("all");
  const [maxPrice, setMaxPrice] = useState("");
  const [minQuantity, setMinQuantity] = useState("");
  const [harvest, setHarvest] = useState("");
  const [delivery, setDelivery] = useState(false);
  const [saved, setSaved] = useState(false);
  const [sort, setSort] = useState("newest");
  const [filters, setFilters] = useState(false);
  const [list, setList] = useState(false);
  const records = all
    .filter(
      (l) =>
        l.status === "active" &&
        (!saved || state.favorites.includes(l.id)) &&
        (category === "all" || CROPS[l.cropId].category === category) &&
        (location === "all" || l.locationId === location) &&
        (grade === "all" || l.grade === grade) &&
        (!maxPrice || l.pricePerKg <= Number(maxPrice)) &&
        (!minQuantity || toKg(l.quantity, l.unit) >= Number(minQuantity)) &&
        (!harvest || l.harvestDate >= harvest) &&
        (!delivery || l.delivery) &&
        [t(l.cropId), l.variety ?? "", users[l.sellerId]?.name ?? "", LOCATIONS[l.locationId].name]
          .join(" ")
          .toLowerCase()
          .includes(query.toLowerCase()),
    )
    .sort((a, b) =>
      sort === "price"
        ? a.pricePerKg - b.pricePerKg
        : sort === "quantity"
          ? toKg(b.quantity, b.unit) - toKg(a.quantity, a.unit)
          : b.createdAt.localeCompare(a.createdAt),
    );
  function clear() {
    setQuery("");
    setCategory("all");
    setLocation("all");
    setGrade("all");
    setMaxPrice("");
    setMinQuantity("");
    setHarvest("");
    setDelivery(false);
    setSaved(false);
  }
  return (
    <>
      <PageTitle title="Marketplace" subtitle="Fresh from the community" />
      <div className="mb-5 flex flex-wrap gap-3">
        <div className="flex min-w-[200px] flex-1 items-center gap-2 rounded-md border bg-card px-3">
          <Search className="size-4 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label={t("Search")}
            placeholder={t("Search produce, farmers, locations…")}
            className="h-11 w-full bg-transparent text-sm outline-none"
            list="crop-suggestions"
          />
          <datalist id="crop-suggestions">
            {Object.keys(CROPS).map((c) => (
              <option key={c} value={t(c)} />
            ))}
          </datalist>
        </div>
        <Button
          variant={filters ? "secondary" : "outline"}
          className="h-11"
          onClick={() => setFilters(!filters)}
        >
          <SlidersHorizontal />
          {t("Quality")} / {t("Location")}
        </Button>
        <Button
          variant={saved ? "secondary" : "outline"}
          className="h-11"
          onClick={() => setSaved(!saved)}
          aria-pressed={saved}
        >
          <Heart />
          {t("Saved only")}
        </Button>
      </div>
      <div className="mb-5 flex gap-2 overflow-x-auto pb-2 scrollbar-none">
        <Button
          variant={category === "all" ? "default" : "outline"}
          onClick={() => setCategory("all")}
        >
          {t("All produce")}
        </Button>
        {CATEGORY_IDS.map((c) => (
          <Button
            key={c}
            variant={category === c ? "default" : "outline"}
            onClick={() => setCategory(c)}
          >
            {t(categories[c])}
          </Button>
        ))}
      </div>
      {filters && (
        <div className="mb-6 grid gap-4 border-y py-5 sm:grid-cols-2 xl:grid-cols-4">
          <Field label="Location">
            <select
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className={inputClass}
            >
              <option value="all">{t("All locations")}</option>
              {LOCATION_IDS.map((id) => (
                <option key={id} value={id}>
                  {LOCATIONS[id].name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Quality">
            <select value={grade} onChange={(e) => setGrade(e.target.value)} className={inputClass}>
              <option value="all">{t("Any grade")}</option>
              {["A", "B", "C"].map((g) => (
                <option key={g}>{g}</option>
              ))}
            </select>
          </Field>
          <Field label="Maximum price">
            <input
              type="number"
              min="0"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className={inputClass}
              placeholder="KES / kg"
            />
          </Field>
          <Field label="Minimum quantity">
            <input
              type="number"
              min="0"
              value={minQuantity}
              onChange={(e) => setMinQuantity(e.target.value)}
              className={inputClass}
              placeholder="kg"
            />
          </Field>
          <Field label="Harvest date">
            <input
              type="date"
              value={harvest}
              onChange={(e) => setHarvest(e.target.value)}
              className={inputClass}
            />
          </Field>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={delivery}
              onChange={(e) => setDelivery(e.target.checked)}
            />
            {t("Delivery available")}
          </label>
          <Button variant="ghost" onClick={clear}>
            {t("Clear filters")}
          </Button>
        </div>
      )}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 text-sm">
        <span className="text-muted-foreground">
          {number(records.length)} {t("Active listings")} · {t("Sample data")}
        </span>
        <div className="flex items-center gap-3">
          <select
            aria-label={t("Sort")}
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="max-w-[170px] bg-transparent text-sm"
          >
            <option value="newest">{t("Newest first")}</option>
            <option value="price">{t("Price: low to high")}</option>
            <option value="quantity">{t("Quantity: high to low")}</option>
          </select>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setList(!list)}
            title={t("Grid / list")}
            aria-label={t("Grid / list")}
          >
            {list ? <Grid2X2 /> : <List />}
          </Button>
        </div>
      </div>
      {records.length ? (
        <div
          className={
            list
              ? "grid gap-5 sm:grid-cols-2"
              : "grid gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
          }
        >
          {records.map((l) => (
            <ListingCard key={l.id} listing={l} />
          ))}
        </div>
      ) : (
        <Empty>
          <Button variant="outline" onClick={clear}>
            {t("Clear filters")}
          </Button>
        </Empty>
      )}
    </>
  );
}

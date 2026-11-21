import potatoes from "@/assets/potatoes.jpg.asset.json";
import tomatoes from "@/assets/tomatoes.jpg.asset.json";
import onions from "@/assets/onions.jpg.asset.json";
import maize from "@/assets/maize.jpg.asset.json";
import beans from "@/assets/beans.jpg.asset.json";
import avocados from "@/assets/avocados.jpg.asset.json";
import bananas from "@/assets/bananas.jpg.asset.json";
import cabbage from "@/assets/cabbage.jpg.asset.json";
import rice from "@/assets/rice.jpg.asset.json";
import heroFarmer from "@/assets/hero-farmer.jpg.asset.json";
import cooperative from "@/assets/cooperative.jpg.asset.json";
import market from "@/assets/market.jpg.asset.json";

import type { CategoryId, CropId, LocationId, Unit } from "@/types";

export const images = {
  heroFarmer: heroFarmer.url,
  cooperative: cooperative.url,
  market: market.url,
} as const;

export interface CropInfo {
  id: CropId;
  category: CategoryId;
  image: string;
}

/** Crop names are translated through i18n keys `crops.<id>`; never translate silently elsewhere. */
export const CROPS: Record<CropId, CropInfo> = {
  potatoes: { id: "potatoes", category: "roots", image: potatoes.url },
  tomatoes: { id: "tomatoes", category: "vegetables", image: tomatoes.url },
  onions: { id: "onions", category: "vegetables", image: onions.url },
  maize: { id: "maize", category: "cereals", image: maize.url },
  beans: { id: "beans", category: "legumes", image: beans.url },
  avocados: { id: "avocados", category: "fruits", image: avocados.url },
  bananas: { id: "bananas", category: "fruits", image: bananas.url },
  cabbage: { id: "cabbage", category: "vegetables", image: cabbage.url },
  rice: { id: "rice", category: "cereals", image: rice.url },
};

export const CROP_IDS = Object.keys(CROPS) as CropId[];

export const CATEGORY_IDS: CategoryId[] = [
  "vegetables",
  "fruits",
  "cereals",
  "legumes",
  "roots",
  "livestock",
  "other",
];

export interface LocationInfo {
  id: LocationId;
  /** Proper noun — shown as-is in every language. */
  name: string;
  county: string;
}

export const LOCATIONS: Record<LocationId, LocationInfo> = {
  nakuru: { id: "nakuru", name: "Nakuru", county: "Nakuru County" },
  naivasha: { id: "naivasha", name: "Naivasha", county: "Nakuru County" },
  eldoret: { id: "eldoret", name: "Eldoret", county: "Uasin Gishu County" },
  nairobi: { id: "nairobi", name: "Nairobi", county: "Nairobi County" },
  kisumu: { id: "kisumu", name: "Kisumu", county: "Kisumu County" },
};

export const LOCATION_IDS = Object.keys(LOCATIONS) as LocationId[];

/** Approximate road distances in km (sample values for matching). */
const DISTANCES: Record<string, number> = {
  "nakuru|naivasha": 70,
  "nakuru|eldoret": 160,
  "nakuru|nairobi": 160,
  "nakuru|kisumu": 185,
  "naivasha|nairobi": 90,
  "naivasha|eldoret": 230,
  "naivasha|kisumu": 255,
  "eldoret|kisumu": 120,
  "eldoret|nairobi": 310,
  "nairobi|kisumu": 340,
};

export function distanceKm(a: LocationId, b: LocationId): number {
  if (a === b) return 0;
  return DISTANCES[`${a}|${b}`] ?? DISTANCES[`${b}|${a}`] ?? 400;
}

export const UNITS: Unit[] = ["kg", "tonne", "bag90", "crate25"];

export const KG_PER_UNIT: Record<Unit, number> = {
  kg: 1,
  tonne: 1000,
  bag90: 90,
  crate25: 25,
};

export function toKg(quantity: number, unit: Unit): number {
  return quantity * KG_PER_UNIT[unit];
}

export const CURRENCY = "KES";

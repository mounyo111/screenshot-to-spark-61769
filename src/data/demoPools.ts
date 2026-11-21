import { daysFromNow } from "@/lib/dates";
import type { SupplyPool } from "@/types";

/**
 * SAMPLE supply pools. Contributions add up exactly:
 * - p-potatoes-500: 120 + 80 + 150 + 100 = 450 of 500 kg (gap 50 kg — the demo story)
 * - p-potatoes-1000: 250 + 200 + 150 + 300 + 100 = 1,000 of 1,000 kg (filled)
 * - p-tomatoes-600: 250 of 600 kg
 */
export const demoPools: SupplyPool[] = [
  {
    id: "p-potatoes-500",
    cropId: "potatoes",
    targetKg: 500,
    requestId: "r-potatoes-500",
    coordinatorId: "u-coop-rift",
    locationId: "nakuru",
    aggregationPoint: "Nakuru Collection Centre, Lanet",
    deadline: daysFromNow(5),
    grade: "B",
    status: "open",
    createdAt: daysFromNow(-3),
    contributions: [
      { farmerId: "u-kiprop", quantityKg: 120, listingId: "l-pot-1", joinedAt: daysFromNow(-3) },
      { farmerId: "u-achieng", quantityKg: 80, listingId: "l-pot-2", joinedAt: daysFromNow(-2) },
      { farmerId: "u-mwangi", quantityKg: 150, listingId: "l-pot-3", joinedAt: daysFromNow(-2) },
      { farmerId: "u-njoroge", quantityKg: 100, listingId: "l-pot-4", joinedAt: daysFromNow(-1) },
    ],
  },
  {
    id: "p-potatoes-1000",
    cropId: "potatoes",
    targetKg: 1000,
    requestId: "r-lucia-potatoes",
    coordinatorId: "u-coop-rift",
    locationId: "nakuru",
    aggregationPoint: "Nakuru Collection Centre, Lanet",
    deadline: daysFromNow(-3),
    grade: "B",
    status: "filled",
    createdAt: daysFromNow(-12),
    contributions: [
      { farmerId: "u-kiprop", quantityKg: 250, joinedAt: daysFromNow(-12) },
      { farmerId: "u-mwangi", quantityKg: 200, joinedAt: daysFromNow(-11) },
      { farmerId: "u-achieng", quantityKg: 150, joinedAt: daysFromNow(-10) },
      { farmerId: "u-chebet", quantityKg: 300, joinedAt: daysFromNow(-9) },
      { farmerId: "u-njoroge", quantityKg: 100, joinedAt: daysFromNow(-8) },
    ],
  },
  {
    id: "p-tomatoes-600",
    cropId: "tomatoes",
    targetKg: 600,
    requestId: "r-hassan-tomatoes",
    coordinatorId: "u-coop-rift",
    locationId: "naivasha",
    aggregationPoint: "Naivasha Fresh Produce Shed",
    deadline: daysFromNow(4),
    grade: "A",
    status: "open",
    createdAt: daysFromNow(-2),
    contributions: [
      { farmerId: "u-njoroge", quantityKg: 250, listingId: "l-tom-1", joinedAt: daysFromNow(-2) },
    ],
  },
];

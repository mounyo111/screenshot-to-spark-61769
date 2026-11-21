import { daysFromNow, daysFromNowAt } from "@/lib/dates";
import type { ProducePassport } from "@/types";

/** SAMPLE produce passports. The QR code shown in the UI is a placeholder only. */
export const demoPassports: ProducePassport[] = [
  {
    id: "pp-potato-1000",
    code: "PH-PP-2026-0193",
    tradeId: "t-potato-1000",
    cropId: "potatoes",
    variety: "Shangi",
    originLocationId: "nakuru",
    farmerIds: ["u-kiprop", "u-mwangi", "u-achieng", "u-chebet", "u-njoroge"],
    harvestDate: daysFromNow(-6),
    quantityKg: 1000,
    grade: "B",
    qualityNotes: ["sorted_by_size", "no_greening", "moisture_ok"],
    events: [
      { id: "ev1", label: "harvested", date: daysFromNowAt(-6, 7, 0), location: "Molo, Nakuru County", actorId: "u-kiprop" },
      { id: "ev2", label: "received_at_aggregation", date: daysFromNowAt(-4, 10, 0), location: "Nakuru Collection Centre, Lanet", actorId: "u-coop-rift" },
      { id: "ev3", label: "quality_checked", date: daysFromNowAt(-2, 14, 0), location: "Nakuru Collection Centre, Lanet", actorId: "u-coop-rift" },
      { id: "ev4", label: "dispatched", date: daysFromNowAt(0, 5, 30), location: "Nakuru", actorId: "u-swift" },
    ],
  },
  {
    id: "pp-avocado",
    code: "PH-PP-2026-0187",
    tradeId: "t-avocado",
    cropId: "avocados",
    variety: "Hass",
    originLocationId: "nakuru",
    farmerIds: ["u-wanjiku"],
    harvestDate: daysFromNow(-4),
    quantityKg: 150,
    grade: "A",
    qualityNotes: ["hand_picked", "dry_matter_ok"],
    events: [
      { id: "ev1", label: "harvested", date: daysFromNowAt(-4, 7, 0), location: "Nakuru", actorId: "u-wanjiku" },
      { id: "ev2", label: "quality_checked", date: daysFromNowAt(-3, 12, 0), location: "Nakuru", actorId: "u-wanjiku" },
      { id: "ev3", label: "dispatched", date: daysFromNowAt(-2, 6, 0), location: "Nakuru", actorId: "u-wanjiku" },
      { id: "ev4", label: "delivered", date: daysFromNowAt(-1, 10, 30), location: "Nairobi", actorId: "u-wanjiku" },
    ],
  },
];

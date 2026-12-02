import { createFileRoute } from "@tanstack/react-router";
import { Requests } from "@/features/forms";
import { pageHead } from "@/lib/metadata";
import { CROP_IDS } from "@/data/catalog";
import type { CropId } from "@/types";
export const Route = createFileRoute("/requests")({
  validateSearch: (s: Record<string, unknown>): { create?: boolean; crop?: CropId } => ({
    ...(s["create"] === true || s["create"] === "true" ? { create: true } : {}),
    ...(typeof s["crop"] === "string" && CROP_IDS.includes(s["crop"] as CropId)
      ? { crop: s["crop"] as CropId }
      : {}),
  }),
  head: () =>
    pageHead("Buyer Requests", "Browse buyer demand and create local sample sourcing requests."),
  component: Page,
});
function Page() {
  const s = Route.useSearch();
  return <Requests {...s} />;
}

import { createFileRoute } from "@tanstack/react-router";
import { Listings } from "@/features/forms";
import { pageHead } from "@/lib/metadata";
export const Route = createFileRoute("/listings")({
  validateSearch: (s: Record<string, unknown>): { create?: boolean } =>
    s["create"] === true || s["create"] === "true" ? { create: true } : {},
  head: () =>
    pageHead(
      "My Listings",
      "Manage your local demo produce listings, quantities and availability.",
    ),
  component: Page,
});
function Page() {
  const s = Route.useSearch();
  return <Listings {...s} />;
}

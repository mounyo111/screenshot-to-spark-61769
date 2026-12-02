import { createFileRoute } from "@tanstack/react-router";
import { Marketplace } from "@/features/marketplace";
import { pageHead } from "@/lib/metadata";
export const Route = createFileRoute("/marketplace")({
  validateSearch: (s: Record<string, unknown>): { q?: string } =>
    typeof s["q"] === "string" ? { q: s["q"] } : {},
  head: () =>
    pageHead("Marketplace", "Explore sample produce, farmers and sourcing opportunities."),
  component: Page,
});
function Page() {
  const s = Route.useSearch();
  return <Marketplace {...s} />;
}

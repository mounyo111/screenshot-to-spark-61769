import { createFileRoute } from "@tanstack/react-router";
import { Passport } from "@/features/community";
import { pageHead } from "@/lib/metadata";
export const Route = createFileRoute("/passport")({
  validateSearch: (s: Record<string, unknown>): { id?: string } =>
    typeof s["id"] === "string" ? { id: s["id"] } : {},
  head: () =>
    pageHead(
      "Produce Passport",
      "Explore sample crop origin, quality and produce journey records.",
    ),
  component: Page,
});
function Page() {
  const s = Route.useSearch();
  return <Passport {...s} />;
}

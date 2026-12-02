import { createFileRoute } from "@tanstack/react-router";
import { SmartMatch } from "@/features/match";
import { pageHead } from "@/lib/metadata";
export const Route = createFileRoute("/match")({
  validateSearch: (s: Record<string, unknown>): { request?: string } =>
    typeof s["request"] === "string" ? { request: s["request"] } : {},
  head: () =>
    pageHead(
      "Smart Match",
      "Match buyer needs with local sample supply and calculate coverage and remaining gaps.",
    ),
  component: Page,
});
function Page() {
  const s = Route.useSearch();
  return <SmartMatch {...s} />;
}

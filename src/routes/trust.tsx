import { createFileRoute } from "@tanstack/react-router";
import { Trust } from "@/features/community";
import { pageHead } from "@/lib/metadata";
export const Route = createFileRoute("/trust")({
  validateSearch: (s: Record<string, unknown>): { user?: string } =>
    typeof s["user"] === "string" ? { user: s["user"] } : {},
  head: () =>
    pageHead(
      "Trust and reputation",
      "Transparent sample supplier reputation based on trade history and feedback.",
    ),
  component: Page,
});
function Page() {
  const s = Route.useSearch();
  return <Trust {...s} />;
}

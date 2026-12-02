import { createFileRoute } from "@tanstack/react-router";
import { Messages } from "@/features/messages";
import { pageHead } from "@/lib/metadata";
export const Route = createFileRoute("/messages")({
  validateSearch: (s: Record<string, unknown>): { seller?: string; context?: string } => ({
    ...(typeof s["seller"] === "string" ? { seller: s["seller"] } : {}),
    ...(typeof s["context"] === "string" ? { context: s["context"] } : {}),
  }),
  head: () =>
    pageHead("Messages", "Communicate across languages using pre-authored sample translations."),
  component: Page,
});
function Page() {
  const s = Route.useSearch();
  return <Messages {...s} />;
}

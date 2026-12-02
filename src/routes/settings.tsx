import { createFileRoute } from "@tanstack/react-router";
import { Settings } from "@/features/settings";
import { pageHead } from "@/lib/metadata";
export const Route = createFileRoute("/settings")({
  head: () =>
    pageHead("Settings", "Manage local language, accessibility, profile and demo preferences."),
  component: Page,
});
function Page() {
  return <Settings />;
}

import { createFileRoute } from "@tanstack/react-router";
import { Assistant } from "@/features/assistant";
import { pageHead } from "@/lib/metadata";
export const Route = createFileRoute("/assistant")({
  head: () =>
    pageHead("Assistant", "A sample agricultural assistant interface for the PiHarvest frontend."),
  component: Page,
});
function Page() {
  return <Assistant />;
}

import { createFileRoute } from "@tanstack/react-router";
import { Payments } from "@/features/assistant";
import { pageHead } from "@/lib/metadata";
export const Route = createFileRoute("/payments")({
  head: () =>
    pageHead(
      "Pi Payments",
      "Future Pi integration preparation. No Pi payment or account is connected.",
    ),
  component: Page,
});
function Page() {
  return <Payments />;
}

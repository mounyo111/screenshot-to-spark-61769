import { createFileRoute } from "@tanstack/react-router";
import { TradeDetail } from "@/features/trades";
import { pageHead } from "@/lib/metadata";
export const Route = createFileRoute("/trades_/$id")({
  head: () =>
    pageHead(
      "Trade details",
      "Follow a sample trade journey with participants, delivery and fulfillment milestones.",
    ),
  component: Page,
});
function Page() {
  const { id } = Route.useParams();
  return <TradeDetail id={id} />;
}

import { createFileRoute } from "@tanstack/react-router";
import { Trades } from "@/features/trades";
import { pageHead } from "@/lib/metadata";
export const Route = createFileRoute("/trades")({
  head: () =>
    pageHead("Trades", "Follow agricultural sample trades from agreement through delivery."),
  component: Page,
});
function Page() {
  return <Trades />;
}

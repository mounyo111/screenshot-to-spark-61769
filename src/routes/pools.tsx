import { createFileRoute } from "@tanstack/react-router";
import { Pools } from "@/features/pools";
import { pageHead } from "@/lib/metadata";
export const Route = createFileRoute("/pools")({
  head: () =>
    pageHead("Pools", "Combine smallholder harvests to fulfill larger sample produce orders."),
  component: Page,
});
function Page() {
  return <Pools />;
}

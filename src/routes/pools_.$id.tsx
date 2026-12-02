import { createFileRoute } from "@tanstack/react-router";
import { PoolDetail } from "@/features/pools";
import { pageHead } from "@/lib/metadata";
export const Route = createFileRoute("/pools_/$id")({
  head: () =>
    pageHead(
      "Supply pool details",
      "View pooled produce contributions and add your local demo share.",
    ),
  component: Page,
});
function Page() {
  const { id } = Route.useParams();
  return <PoolDetail id={id} />;
}

import { createFileRoute } from "@tanstack/react-router";
import { Impact } from "@/features/community";
import { pageHead } from "@/lib/metadata";
export const Route = createFileRoute("/impact")({
  head: () =>
    pageHead(
      "Impact",
      "Explore demonstration metrics for farmer inclusion, pooled supply and languages.",
    ),
  component: Page,
});
function Page() {
  return <Impact />;
}

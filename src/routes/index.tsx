import { createFileRoute } from "@tanstack/react-router";
import { Overview } from "@/features/overview";
import { pageHead } from "@/lib/metadata";
export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "Your agricultural overview",
      "Connect your harvest to a bigger market. Explore local sample produce, buyer demand and collective supply on PiHarvest.",
    ),
  component: Overview,
});

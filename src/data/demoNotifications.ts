import { daysFromNowAt } from "@/lib/dates";
import type { NotificationItem } from "@/types";

/** SAMPLE notifications. Text comes from i18n keys under `notifications.*`. */
export const demoNotifications: NotificationItem[] = [
  { id: "n1", role: "farmer", titleKey: "notifications.poolInvite.title", bodyKey: "notifications.poolInvite.body", vars: { kg: 50 }, date: daysFromNowAt(0, 6, 45), href: "/pools/p-potatoes-500" },
  { id: "n2", role: "farmer", titleKey: "notifications.tradeProposed.title", bodyKey: "notifications.tradeProposed.body", vars: { name: "Hassan Ali" }, date: daysFromNowAt(0, 6, 16), href: "/trades/t-cabbage" },
  { id: "n3", role: "farmer", titleKey: "notifications.demand.title", bodyKey: "notifications.demand.body", date: daysFromNowAt(-1, 9, 0), href: "/requests" },
  { id: "n4", role: "buyer", titleKey: "notifications.matchUpdate.title", bodyKey: "notifications.matchUpdate.body", vars: { pct: 90 }, date: daysFromNowAt(-1, 18, 30), href: "/match" },
  { id: "n5", role: "buyer", titleKey: "notifications.delivered.title", bodyKey: "notifications.delivered.body", date: daysFromNowAt(-1, 10, 31), href: "/trades/t-avocado" },
  { id: "n6", role: "buyer", titleKey: "notifications.agreement.title", bodyKey: "notifications.agreement.body", vars: { name: "Grace Achieng" }, date: daysFromNowAt(-1, 14, 0), href: "/trades/t-beans" },
];

/**
 * Derive the current demo world (seed sample data + changes made in this browser).
 * Results are cached per state object so components get stable references.
 */
import { useMemo } from "react";

import { demoConversations } from "@/data/demoMessages";
import { demoListings } from "@/data/demoListings";
import { demoNotifications } from "@/data/demoNotifications";
import { demoPools } from "@/data/demoPools";
import { demoRequests } from "@/data/demoRequests";
import { demoTrades } from "@/data/demoTrades";
import { DEMO_BUYER_ID, DEMO_FARMER_ID, demoUsers, usersById } from "@/data/demoUsers";
import { useDemoState, type DemoState } from "@/lib/demoState";
import { poolTotals } from "@/lib/pools";
import type {
  BuyerRequest,
  Conversation,
  DemoUser,
  Listing,
  NotificationItem,
  Role,
  SupplyPool,
  Trade,
} from "@/types";

function cached<T>(fn: (s: DemoState) => T): (s: DemoState) => T {
  const cache = new WeakMap<DemoState, T>();
  return (s) => {
    const hit = cache.get(s);
    if (hit !== undefined) return hit;
    const v = fn(s);
    cache.set(s, v);
    return v;
  };
}

export function personaId(role: Role): string {
  return role === "buyer" ? DEMO_BUYER_ID : DEMO_FARMER_ID;
}

export const selectUsers = cached((s): DemoUser[] =>
  demoUsers.map((u) => {
    const edit = s.profileEdits[u.id];
    return edit ? { ...u, ...(edit.name ? { name: edit.name } : {}), ...(edit.locationId ? { locationId: edit.locationId } : {}) } : u;
  }),
);

export const selectUsersById = cached((s) => Object.fromEntries(selectUsers(s).map((u) => [u.id, u])) as Record<string, DemoUser>);

export function getUserFrom(s: DemoState, id: string): DemoUser | undefined {
  return selectUsersById(s)[id] ?? usersById[id];
}

export const selectListings = cached((s): Listing[] => {
  const deleted = new Set(s.deletedListingIds);
  const seed = demoListings
    .filter((l) => !deleted.has(l.id))
    .map((l) => (s.listingEdits[l.id] ? { ...l, ...s.listingEdits[l.id] } : l));
  const created = s.createdListings
    .filter((l) => !deleted.has(l.id))
    .map((l) => (s.listingEdits[l.id] ? { ...l, ...s.listingEdits[l.id] } : l));
  return [...created, ...seed];
});

export const selectRequests = cached((s): BuyerRequest[] => {
  const seed = demoRequests.map((r) => (s.requestEdits[r.id] ? { ...r, ...s.requestEdits[r.id] } : r));
  const created = s.createdRequests.map((r) => (s.requestEdits[r.id] ? { ...r, ...s.requestEdits[r.id] } : r));
  return [...created, ...seed];
});

export const selectPools = cached((s): SupplyPool[] =>
  [...s.createdPools, ...demoPools].map((p) => {
    const mine = s.myContributions[p.id];
    const others = p.contributions.filter((c) => c.farmerId !== DEMO_FARMER_ID);
    if (!mine) return { ...p, contributions: others.length === p.contributions.length ? p.contributions : others };
    const existing = p.contributions.find((c) => c.farmerId === DEMO_FARMER_ID);
    return {
      ...p,
      contributions: [
        ...others,
        { farmerId: DEMO_FARMER_ID, quantityKg: mine, joinedAt: existing?.joinedAt ?? new Date().toISOString().slice(0, 10) },
      ],
    };
  }),
);

export const selectTrades = cached((s): Trade[] =>
  demoTrades.map((t) => {
    const extra = s.tradeEvents[t.id];
    if (!extra || extra.length === 0) return t;
    const events = [...t.events, ...extra];
    const last = events[events.length - 1];
    return { ...t, events, status: last ? last.status : t.status };
  }),
);

export const selectConversations = cached((s): Conversation[] =>
  [...s.createdConversations, ...demoConversations].map((c) => {
    const sent = s.sentMessages[c.id];
    return sent && sent.length ? { ...c, messages: [...c.messages, ...sent] } : c;
  }),
);

/** Trades the active persona takes part in. */
export function tradesForRole(s: DemoState, role: Role): Trade[] {
  const me = personaId(role);
  const pools = selectPools(s);
  return selectTrades(s).filter((t) => {
    if (role === "buyer") return t.buyerId === me;
    if (t.sellerIds.includes(me)) return true;
    const pool = t.poolId ? pools.find((p) => p.id === t.poolId) : undefined;
    return !!pool?.contributions.some((c) => c.farmerId === me);
  });
}

export function conversationsForRole(s: DemoState, role: Role): Conversation[] {
  const me = personaId(role);
  return selectConversations(s)
    .filter((c) => c.participantIds.includes(me))
    .sort((a, b) => {
      const la = a.messages[a.messages.length - 1]?.sentAt ?? "";
      const lb = b.messages[b.messages.length - 1]?.sentAt ?? "";
      return lb.localeCompare(la);
    });
}

export function unreadCount(s: DemoState, c: Conversation, role: Role): number {
  if (s.readConversations.includes(c.id)) return 0;
  return c.unread[personaId(role)] ?? 0;
}

export function notificationsForRole(s: DemoState, role: Role): NotificationItem[] {
  return demoNotifications
    .filter((n) => n.role === role || n.role === "all")
    .map((n) => ({ ...n, read: s.readNotifications.includes(n.id) }));
}

export function poolForRequest(s: DemoState, requestId: string): SupplyPool | undefined {
  return selectPools(s).find((p) => p.requestId === requestId);
}

/* ---------- hooks ---------- */

export function useListings() {
  const s = useDemoState();
  return selectListings(s);
}
export function useRequests() {
  const s = useDemoState();
  return selectRequests(s);
}
export function usePools() {
  const s = useDemoState();
  return selectPools(s);
}
export function useTrades() {
  const s = useDemoState();
  return selectTrades(s);
}
export function useUsers() {
  const s = useDemoState();
  return selectUsersById(s);
}
export function useRole(): Role {
  return useDemoState().role;
}
export function usePersona(): DemoUser {
  const s = useDemoState();
  const id = personaId(s.role);
  return selectUsersById(s)[id] as DemoUser;
}
export function usePoolTotals(pool: SupplyPool | undefined) {
  return useMemo(() => (pool ? poolTotals(pool) : undefined), [pool]);
}

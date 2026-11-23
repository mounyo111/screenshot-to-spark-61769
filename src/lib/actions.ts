/** Demo-state actions. Every change stays in this browser (localStorage). */
import { DEMO_COOP_ID, DEMO_FARMER_ID } from "@/data/demoUsers";
import { makeId, setDemoState, type ProfileEdit, type Reservation } from "@/lib/demoState";
import { clampContribution } from "@/lib/pools";
import { getDemoState } from "@/lib/demoState";
import { selectPools } from "@/lib/selectors";
import type {
  BuyerRequest,
  ChatMessage,
  Conversation,
  LanguageCode,
  Listing,
  Preferences,
  Role,
  SupplyPool,
  TradeStatus,
} from "@/types";

export function setRole(role: Role) {
  setDemoState((s) => ({ ...s, role }));
}

export function toggleFavorite(listingId: string) {
  setDemoState((s) => ({
    ...s,
    favorites: s.favorites.includes(listingId)
      ? s.favorites.filter((id) => id !== listingId)
      : [...s.favorites, listingId],
  }));
}

export function createListing(listing: Omit<Listing, "id" | "createdAt" | "views" | "inquiries" | "demoCreated">): Listing {
  const full: Listing = {
    ...listing,
    id: makeId("l-demo"),
    createdAt: new Date().toISOString().slice(0, 10),
    views: 0,
    inquiries: 0,
    demoCreated: true,
  };
  setDemoState((s) => ({ ...s, createdListings: [full, ...s.createdListings] }));
  return full;
}

export function updateListing(id: string, patch: Partial<Listing>) {
  setDemoState((s) => {
    const created = s.createdListings.find((l) => l.id === id);
    if (created) {
      return { ...s, createdListings: s.createdListings.map((l) => (l.id === id ? { ...l, ...patch } : l)) };
    }
    return { ...s, listingEdits: { ...s.listingEdits, [id]: { ...s.listingEdits[id], ...patch } } };
  });
}

export function deleteListing(id: string) {
  setDemoState((s) => ({
    ...s,
    createdListings: s.createdListings.filter((l) => l.id !== id),
    deletedListingIds: s.createdListings.some((l) => l.id === id) ? s.deletedListingIds : [...s.deletedListingIds, id],
    favorites: s.favorites.filter((f) => f !== id),
  }));
}

export function createRequest(req: Omit<BuyerRequest, "id" | "createdAt" | "demoCreated">): BuyerRequest {
  const full: BuyerRequest = {
    ...req,
    id: makeId("r-demo"),
    createdAt: new Date().toISOString().slice(0, 10),
    demoCreated: true,
  };
  setDemoState((s) => ({ ...s, createdRequests: [full, ...s.createdRequests] }));
  return full;
}

export function updateRequest(id: string, patch: Partial<BuyerRequest>) {
  setDemoState((s) => {
    if (s.createdRequests.some((r) => r.id === id)) {
      return { ...s, createdRequests: s.createdRequests.map((r) => (r.id === id ? { ...r, ...patch } : r)) };
    }
    return { ...s, requestEdits: { ...s.requestEdits, [id]: { ...s.requestEdits[id], ...patch } } };
  });
}

export function deleteRequest(id: string) {
  setDemoState((s) => ({ ...s, createdRequests: s.createdRequests.filter((r) => r.id !== id) }));
}

export function createPool(pool: Omit<SupplyPool, "id" | "createdAt" | "contributions" | "status" | "coordinatorId" | "demoCreated">): SupplyPool {
  const full: SupplyPool = {
    ...pool,
    id: makeId("p-demo"),
    coordinatorId: DEMO_COOP_ID,
    contributions: [],
    status: "open",
    createdAt: new Date().toISOString().slice(0, 10),
    demoCreated: true,
  };
  setDemoState((s) => ({
    ...s,
    createdPools: [full, ...s.createdPools],
    createdRequests: pool.requestId
      ? s.createdRequests.map((r) => (r.id === pool.requestId ? { ...r, poolId: full.id, status: "matching" } : r))
      : s.createdRequests,
    requestEdits:
      pool.requestId && !s.createdRequests.some((r) => r.id === pool.requestId)
        ? { ...s.requestEdits, [pool.requestId]: { ...s.requestEdits[pool.requestId], poolId: full.id } }
        : s.requestEdits,
  }));
  return full;
}

/** Set the demo farmer's contribution (0 removes it). Returns the stored kg after clamping. */
export function setMyContribution(poolId: string, kg: number): number {
  const pool = selectPools(getDemoState()).find((p) => p.id === poolId);
  if (!pool) return 0;
  const value = clampContribution(pool, DEMO_FARMER_ID, kg);
  setDemoState((s) => {
    const next = { ...s.myContributions };
    if (value > 0) next[poolId] = value;
    else delete next[poolId];
    return { ...s, myContributions: next };
  });
  return value;
}

export function addTradeEvent(tradeId: string, status: TradeStatus, actorId: string, note?: string) {
  setDemoState((s) => ({
    ...s,
    tradeEvents: {
      ...s.tradeEvents,
      [tradeId]: [
        ...(s.tradeEvents[tradeId] ?? []),
        { id: makeId("ev"), status, date: new Date().toISOString(), actorId, ...(note ? { note } : {}) },
      ],
    },
  }));
}

export function sendMessage(conversationId: string, senderId: string, text: string, language: LanguageCode, attachmentName?: string) {
  const msg: ChatMessage = {
    id: makeId("m"),
    senderId,
    sentAt: new Date().toISOString(),
    text: { original: language, text: { [language]: text } },
    demoCreated: true,
    ...(attachmentName ? { attachmentName } : {}),
  };
  setDemoState((s) => ({
    ...s,
    sentMessages: { ...s.sentMessages, [conversationId]: [...(s.sentMessages[conversationId] ?? []), msg] },
  }));
}

export function startConversation(participantIds: string[], context?: Conversation["context"]): string {
  const state = getDemoState();
  const existing = [...state.createdConversations].find(
    (c) =>
      c.participantIds.length === participantIds.length &&
      participantIds.every((p) => c.participantIds.includes(p)) &&
      c.context?.id === context?.id,
  );
  if (existing) return existing.id;
  const conv: Conversation = {
    id: makeId("c-demo"),
    participantIds,
    messages: [],
    unread: {},
    ...(context ? { context } : {}),
  };
  setDemoState((s) => ({ ...s, createdConversations: [conv, ...s.createdConversations] }));
  return conv.id;
}

export function markConversationRead(id: string) {
  setDemoState((s) => (s.readConversations.includes(id) ? s : { ...s, readConversations: [...s.readConversations, id] }));
}

export function markNotificationsRead(ids: string[]) {
  setDemoState((s) => ({ ...s, readNotifications: Array.from(new Set([...s.readNotifications, ...ids])) }));
}

export function addReservations(items: Omit<Reservation, "id" | "createdAt">[]) {
  setDemoState((s) => ({
    ...s,
    reservations: [
      ...s.reservations.filter((r) => !items.some((i) => i.needKey === r.needKey)),
      ...items.map((i) => ({ ...i, id: makeId("rs"), createdAt: new Date().toISOString() })),
    ],
  }));
}

export function clearReservations(needKey: string) {
  setDemoState((s) => ({ ...s, reservations: s.reservations.filter((r) => r.needKey !== needKey) }));
}

export function toggleGapAlert(key: string) {
  setDemoState((s) => ({
    ...s,
    gapAlerts: s.gapAlerts.includes(key) ? s.gapAlerts.filter((k) => k !== key) : [...s.gapAlerts, key],
  }));
}

export function updatePreferences(patch: Partial<Preferences>) {
  setDemoState((s) => ({ ...s, preferences: { ...s.preferences, ...patch } }));
}

export function updateProfile(userId: string, patch: ProfileEdit) {
  setDemoState((s) => ({ ...s, profileEdits: { ...s.profileEdits, [userId]: { ...s.profileEdits[userId], ...patch } } }));
}

export function setOnboarded() {
  setDemoState((s) => ({ ...s, onboarded: true }));
}

export { DEMO_FARMER_ID };

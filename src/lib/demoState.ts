/**
 * Local prototype state for PiHarvest. Everything here lives in this browser only
 * (localStorage) — nothing is sent to a server, network, or payment system.
 */
import { useSyncExternalStore } from "react";

import type {
  BuyerRequest,
  ChatMessage,
  Conversation,
  Listing,
  Preferences,
  Role,
  SupplyPool,
  TradeEvent,
  LocationId,
} from "@/types";

export const STORAGE_KEY = "piharvest.demo.v1";

export interface ProfileEdit {
  name?: string;
  locationId?: LocationId;
  phone?: string;
}

export interface Reservation {
  id: string;
  needKey: string;
  listingId: string;
  quantityKg: number;
  createdAt: string;
}

export interface DemoState {
  version: 1;
  role: Role;
  favorites: string[];
  createdListings: Listing[];
  listingEdits: Record<string, Partial<Listing>>;
  deletedListingIds: string[];
  createdRequests: BuyerRequest[];
  requestEdits: Record<string, Partial<BuyerRequest>>;
  createdPools: SupplyPool[];
  /** kg the demo farmer has committed to each pool. */
  myContributions: Record<string, number>;
  /** Trade events appended in this browser, per trade id. */
  tradeEvents: Record<string, TradeEvent[]>;
  createdConversations: Conversation[];
  sentMessages: Record<string, ChatMessage[]>;
  readConversations: string[];
  readNotifications: string[];
  reservations: Reservation[];
  gapAlerts: string[];
  profileEdits: Record<string, ProfileEdit>;
  preferences: Preferences;
  /** Set once the visitor dismisses the welcome tour hint. */
  onboarded: boolean;
}

export const defaultPreferences: Preferences = {
  largeText: false,
  reduceMotion: false,
  highContrast: false,
  notifyMatches: true,
  notifyMessages: true,
  notifyTrades: true,
  notifySms: false,
  showProfilePublicly: true,
  shareLocation: true,
  defaultUnit: "kg",
  autoTranslate: true,
};

export function createDefaultState(): DemoState {
  return {
    version: 1,
    role: "farmer",
    favorites: [],
    createdListings: [],
    listingEdits: {},
    deletedListingIds: [],
    createdRequests: [],
    requestEdits: {},
    createdPools: [],
    myContributions: {},
    tradeEvents: {},
    createdConversations: [],
    sentMessages: {},
    readConversations: [],
    readNotifications: [],
    reservations: [],
    gapAlerts: [],
    profileEdits: {},
    preferences: { ...defaultPreferences },
    onboarded: false,
  };
}

const SERVER_STATE = createDefaultState();
let state: DemoState = SERVER_STATE;
let hydrated = false;
const listeners = new Set<() => void>();

function emit() {
  for (const l of listeners) l();
}

function persist() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* storage full or blocked — the demo keeps working in memory */
  }
}

/** Load saved demo state. Called once after hydration so SSR markup matches. */
export function hydrateDemoState() {
  if (hydrated || typeof window === "undefined") return;
  hydrated = true;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<DemoState>;
      if (parsed && parsed.version === 1) {
        const base = createDefaultState();
        state = {
          ...base,
          ...parsed,
          preferences: { ...base.preferences, ...(parsed.preferences ?? {}) },
        };
        emit();
      }
    }
  } catch {
    /* corrupted storage — start fresh */
  }
}

export function getDemoState(): DemoState {
  return state;
}

export function setDemoState(updater: (s: DemoState) => DemoState) {
  state = updater(state);
  persist();
  emit();
}

export function resetDemoState() {
  const role = state.role;
  state = { ...createDefaultState(), role, onboarded: true };
  persist();
  emit();
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function useDemoState(): DemoState {
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => SERVER_STATE,
  );
}

let idCounter = 0;
export function makeId(prefix: string): string {
  idCounter += 1;
  return `${prefix}-${Date.now().toString(36)}${idCounter.toString(36)}`;
}

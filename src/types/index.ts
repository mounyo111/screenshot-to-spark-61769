/**
 * PiHarvest shared domain types. All records in this frontend are SAMPLE / DEMO data.
 */

export type LanguageCode = "en" | "sw" | "fr" | "es" | "ar";
export type Role = "farmer" | "buyer";
export type ParticipantType = "farmer" | "buyer" | "cooperative" | "transporter";

export type CategoryId =
  | "vegetables"
  | "fruits"
  | "cereals"
  | "legumes"
  | "roots"
  | "livestock"
  | "other";

export type CropId =
  | "potatoes"
  | "tomatoes"
  | "onions"
  | "maize"
  | "beans"
  | "avocados"
  | "bananas"
  | "cabbage"
  | "rice";

export type LocationId = "nakuru" | "naivasha" | "eldoret" | "nairobi" | "kisumu";

/** Units are always converted to kg for matching/pooling maths. */
export type Unit = "kg" | "tonne" | "bag90" | "crate25";

export type Grade = "A" | "B" | "C";
export type QualityRequirement = Grade | "any";

/** Text written in one language with optional pre-authored sample translations. */
export interface LocalizedText {
  original: LanguageCode;
  text: Partial<Record<LanguageCode, string>>;
}

export interface TrustStats {
  completedTrades: number;
  onTimeDeliveries: number;
  totalDeliveries: number;
  /** delivered quantity / committed quantity across completed trades, 0-100 */
  quantityAccuracyPct: number;
  feedbackAvg: number; // 0-5
  feedbackCount: number;
  openDisputes: number;
  resolvedDisputes: number;
}

export interface Review {
  id: string;
  authorId: string;
  rating: number;
  date: string; // ISO date
  text: LocalizedText;
  tradeId?: string;
}

export interface DemoUser {
  id: string;
  name: string;
  organization?: string;
  type: ParticipantType;
  locationId: LocationId;
  language: LanguageCode;
  initials: string;
  /** Explicitly marked as demo-verified sample profile. Never implies real verification. */
  demoVerified: boolean;
  memberSince: string; // ISO date
  crops: CropId[];
  bio: LocalizedText;
  trust: TrustStats;
  reviews: Review[];
}

export type ListingStatus = "active" | "paused" | "sold_out" | "draft";

export interface Listing {
  id: string;
  sellerId: string;
  cropId: CropId;
  variety?: string;
  /** Compressed photo selected by the visitor; stored only in local demo state. */
  photoUrl?: string;
  quantity: number;
  unit: Unit;
  /** Price per kg in KES (sample). */
  pricePerKg: number;
  locationId: LocationId;
  harvestDate: string; // ISO date
  availableFrom: string; // ISO date
  grade: Grade;
  /** Only set when explicitly represented in sample data (self-declared). */
  organic?: boolean;
  delivery: boolean;
  pickup: boolean;
  status: ListingStatus;
  description: LocalizedText;
  createdAt: string;
  /** Sample performance numbers for the seller's own view. */
  views: number;
  inquiries: number;
  /** True when created in this browser via the demo UI. */
  demoCreated?: boolean;
}

export type RequestStatus =
  | "draft"
  | "open"
  | "matching"
  | "partially_fulfilled"
  | "fulfilled"
  | "closed";

export interface BuyerRequest {
  id: string;
  buyerId: string;
  cropId: CropId;
  quantity: number;
  unit: Unit;
  targetPriceMin?: number; // KES per kg
  targetPriceMax?: number;
  locationId: LocationId;
  requiredBy: string; // ISO date
  quality: QualityRequirement;
  notes?: LocalizedText;
  status: RequestStatus;
  createdAt: string;
  poolId?: string;
  demoCreated?: boolean;
}

export interface PoolContribution {
  farmerId: string;
  quantityKg: number;
  listingId?: string;
  joinedAt: string;
}

export type PoolStatus = "open" | "filled" | "closed";

export interface SupplyPool {
  id: string;
  cropId: CropId;
  targetKg: number;
  requestId?: string;
  coordinatorId: string;
  locationId: LocationId;
  aggregationPoint: string;
  deadline: string; // ISO date
  grade: QualityRequirement;
  contributions: PoolContribution[];
  /** Seed status; effective status is derived from totals. */
  status: PoolStatus;
  createdAt: string;
  demoCreated?: boolean;
}

export type TradeStatus =
  | "proposed"
  | "awaiting_agreement"
  | "confirmed"
  | "gathering_supply"
  | "ready_for_dispatch"
  | "in_transit"
  | "delivered"
  | "awaiting_confirmation"
  | "completed"
  | "cancelled"
  | "disputed";

/** The 10 lifecycle stages shown on the trade timeline. */
export type TradeStage =
  | "match"
  | "agreement"
  | "supply_commitment"
  | "aggregation"
  | "quality_check"
  | "dispatch"
  | "delivery"
  | "buyer_confirmation"
  | "payment"
  | "completed";

export interface TradeEvent {
  id: string;
  status: TradeStatus;
  date: string; // ISO datetime
  actorId?: string;
  note?: string;
}

export interface Trade {
  id: string;
  reference: string; // human-friendly sample reference, e.g. PH-T-1042
  requestId?: string;
  poolId?: string;
  listingIds: string[];
  buyerId: string;
  sellerIds: string[];
  transporterId?: string;
  cropId: CropId;
  quantityKg: number;
  pricePerKg: number;
  status: TradeStatus;
  deliveryPoint: string;
  deliveryDate: string;
  events: TradeEvent[];
  createdAt: string;
  passportId?: string;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  sentAt: string; // ISO datetime
  text: LocalizedText;
  attachmentName?: string;
  demoCreated?: boolean;
}

export interface Conversation {
  id: string;
  participantIds: string[];
  context?: { type: "trade" | "listing" | "request" | "pool"; id: string };
  messages: ChatMessage[];
  /** Unread counts per user id (sample). */
  unread: Record<string, number>;
}

export interface PassportEvent {
  id: string;
  label: string; // i18n key under passport.events.*
  date: string;
  location: string;
  actorId?: string;
  detail?: string;
}

export interface ProducePassport {
  id: string;
  code: string; // sample code e.g. PH-PP-2026-0193
  tradeId?: string;
  cropId: CropId;
  variety?: string;
  originLocationId: LocationId;
  farmerIds: string[];
  harvestDate: string;
  quantityKg: number;
  grade: Grade;
  qualityNotes: string[];
  events: PassportEvent[];
}

export interface NotificationItem {
  id: string;
  role: Role | "all";
  titleKey: string;
  bodyKey: string;
  vars?: Record<string, string | number>;
  date: string;
  href: string;
  read?: boolean;
}

export interface Preferences {
  largeText: boolean;
  reduceMotion: boolean;
  highContrast: boolean;
  notifyMatches: boolean;
  notifyMessages: boolean;
  notifyTrades: boolean;
  notifySms: boolean;
  showProfilePublicly: boolean;
  shareLocation: boolean;
  defaultUnit: Unit;
  /** Show produce descriptions in the reader's language when a sample translation exists. */
  autoTranslate: boolean;
}

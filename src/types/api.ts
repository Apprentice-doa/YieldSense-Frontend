/**
 * API response types — mirrors the FastAPI backend schemas.
 * See FRONTEND_CONTEXT.md for the endpoint contracts.
 */

export type MonthName =
  | 'January' | 'February' | 'March' | 'April' | 'May' | 'June'
  | 'July' | 'August' | 'September' | 'October' | 'November' | 'December';

export interface CropProfile {
  id?: number;
  crop_type: string;
  planting_month: MonthName | string;
  harvest_month: MonthName | string;
  average_yield_tons: number;
}

export interface FarmerOut {
  id: number;
  name: string;
  farm_country: string;
  farm_state_region: string;
  phone_number: string;
  email_address: string | null;
  area_of_farmland: number;
  is_verified?: boolean;
  crop_profiles: CropProfile[];
}

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type?: string;
  expires_in: number;
  session_id: string;
  /** Not in the backend schema — resolved from JWT claims instead. */
  farmer_id?: number;
}

export interface SignupRequest {
  name: string;
  farm_country: string;
  farm_state_region: string;
  phone_number: string;
  email_address: string;
  area_of_farmland: number;
  password: string;
  crop_profiles: CropProfile[];
}

export interface FarmerOnboardingResponse {
  id: number;
  name: string;
  email_address: string;
  phone_number: string;
  farm_country: string;
  farm_state_region: string;
  area_of_farmland: number;
  is_verified: boolean;
  otp_verified: boolean;
  created_at: string;
}

export interface VerifyRequest {
  email_address?: string;
  phone_number?: string;
  otp: string;
}

export interface VerifyResponse {
  status: string;
  message: string;
  farmer_id: number;
  email?: string;
  is_verified: boolean;
}

export interface LoginRequest {
  email_address?: string;
  phone_number?: string;
  password: string;
}

/* ---------------------------------- Chat ---------------------------------- */

export type SenderType = 'farmer' | 'ai';

export interface ChatMessage {
  id: number | string;
  conversation_id: number | string;
  farmer_id: number;
  sender_type: SenderType;
  content: string;
  created_at: string;
  /** Present on live AI messages that carried analytics from `get_yield_analytics`. Not persisted. */
  chart?: ChartPayload | null;
  /** Client-side only — message is still being delivered. */
  pending?: boolean;
  /** Client-side only — marks a history message that originally had a chart (not stored in DB). */
  chartUnavailable?: boolean;
}

export interface Conversation {
  id: number;
  external_id: string;
  farmer_id: number;
  title: string;
  context_type: string;
  is_active: 'active' | 'archived';
  created_at: string;
  updated_at: string;
  message_count?: number;
}

export interface ConversationDetail extends Conversation {
  messages: ChatMessage[];
}

export interface ChatRequest {
  session_id: string;
  farmer_id: number;
  message: string;
  conversation_id?: string | null;
}

export interface ChatResponse {
  message: string;
  language: string;
  session_id: string;
  conversation_id: string;
  message_id: string;
  chart?: ChartPayload | null;
}

/**
 * The backend describes `chart` as a dynamic shape. We normalise the shapes we
 * have seen into this union and render defensively — see `lib/chart.ts`.
 */
export interface ChartPayload {
  type?: 'line' | 'area' | 'bar' | string;
  title?: string;
  x_label?: string;
  y_label?: string;
  unit?: string;
  data?: Array<Record<string, string | number | null>>;
  series?: Array<{ key: string; label?: string; color?: string }>;
  labels?: string[];
  values?: number[];
  [key: string]: unknown;
}

export interface WeatherForecastDay {
  day: string;
  condition: string;
  temp_max?: number;
  temp_min?: number;
  precipitation_mm?: number;
}

export interface WeatherPayload {
  location?: string;
  condition?: string;
  temperature?: number;
  humidity?: number;
  precipitation_mm?: number;
  wind_kph?: number;
  forecast?: WeatherForecastDay[];
  [key: string]: unknown;
}

/* -------------------------------- Yield ---------------------------------- */

export interface YieldRecord {
  id?: number;
  farmer_id?: number;
  crop_type: string;
  season: string;
  planting_date?: string;
  harvest_date?: string;
  predicted_yield_kg_per_ha?: number | null;
  actual_yield_kg_per_ha?: number | null;
}

export interface ApiErrorShape {
  detail?: string | { msg?: string }[];
  message?: string;
}

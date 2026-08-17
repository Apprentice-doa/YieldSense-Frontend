import api, { apiErrorMessage } from './api';
import { useAuthStore } from '@/store/authStore';
import type {
  FarmerOnboardingResponse,
  FarmerOut,
  LoginRequest,
  SignupRequest,
  TokenResponse,
  VerifyRequest,
  VerifyResponse,
} from '@/types/api';

/** JWT payload fields the backend may use to carry the farmer id. */
interface JwtClaims {
  sub?: string | number;
  farmer_id?: number;
  id?: number;
  exp?: number;
}

/** Decodes a JWT payload without verifying it — we only read the farmer id. */
export function decodeJwt(token: string): JwtClaims | null {
  try {
    const payload = token.split('.')[1];
    if (!payload) return null;
    const normalised = payload.replace(/-/g, '+').replace(/_/g, '/');
    const json = decodeURIComponent(
      atob(normalised)
        .split('')
        .map((c) => `%${`00${c.charCodeAt(0).toString(16)}`.slice(-2)}`)
        .join(''),
    );
    return JSON.parse(json) as JwtClaims;
  } catch {
    return null;
  }
}

export function farmerIdFromToken(token: string): number | null {
  const claims = decodeJwt(token);
  if (!claims) return null;
  const raw = claims.farmer_id ?? claims.id ?? claims.sub;
  const parsed = typeof raw === 'string' ? Number.parseInt(raw, 10) : raw;
  return typeof parsed === 'number' && Number.isFinite(parsed) ? parsed : null;
}

export async function signup(payload: SignupRequest): Promise<FarmerOnboardingResponse> {
  const { data } = await api.post<FarmerOnboardingResponse>('/onboarding/signup', payload);
  // Store the farmer id so the verify step can use it.
  useAuthStore.getState().setFarmerId(data.id);
  return data;
}

export async function verifyContact(payload: VerifyRequest): Promise<VerifyResponse> {
  const { data } = await api.post<VerifyResponse>('/onboarding/verify-email', payload);
  return data;
}

/**
 * Logs in, stores tokens, then resolves the farmer id (from the token claims,
 * falling back to a lookup) and loads the full profile.
 */
export async function login(payload: LoginRequest): Promise<FarmerOut | null> {
  const { data } = await api.post<TokenResponse>('/auth/login', payload);
  const store = useAuthStore.getState();
  store.setTokens(data);

  const id = data.farmer_id ?? farmerIdFromToken(data.access_token) ?? store.farmerId;
  if (!id) return null;

  store.setFarmerId(id);
  try {
    return await fetchFarmer(id);
  } catch {
    // Profile fetch failing should not block a successful login.
    return null;
  }
}

export async function fetchFarmer(farmerId: number): Promise<FarmerOut> {
  const { data } = await api.get<FarmerOut>(`/farmers/${farmerId}`);
  useAuthStore.getState().setFarmer(data);
  return data;
}

export async function updateFarmer(
  farmerId: number,
  payload: Partial<SignupRequest>,
): Promise<FarmerOut> {
  const { data } = await api.put<FarmerOut>(`/farmers/${farmerId}`, payload);
  useAuthStore.getState().setFarmer(data);
  return data;
}

export async function deleteFarmer(farmerId: number): Promise<void> {
  await api.delete(`/farmers/${farmerId}`);
  useAuthStore.getState().logout();
}

export async function logout(): Promise<void> {
  const { sessionId } = useAuthStore.getState();
  try {
    if (sessionId) {
      await api.post(`/auth/logout`, null, { params: { session_id: sessionId } });
    }
  } catch {
    // A failed server-side logout must not trap the user in the app.
  } finally {
    useAuthStore.getState().logout();
  }
}

export { apiErrorMessage };

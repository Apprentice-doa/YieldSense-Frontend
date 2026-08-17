import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { FarmerOut, TokenResponse } from '@/types/api';

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  sessionId: string | null;
  farmerId: number | null;
  farmer: FarmerOut | null;
  /** Set once the persisted store has rehydrated — guards route redirects. */
  hydrated: boolean;
  setTokens: (data: TokenResponse) => void;
  setFarmer: (farmer: FarmerOut) => void;
  setFarmerId: (id: number) => void;
  setHydrated: (value: boolean) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      accessToken: null,
      refreshToken: null,
      sessionId: null,
      farmerId: null,
      farmer: null,
      hydrated: false,
      setTokens: (data) =>
        set((state) => ({
          accessToken: data.access_token,
          refreshToken: data.refresh_token,
          sessionId: data.session_id,
          farmerId: data.farmer_id ?? state.farmerId,
        })),
      setFarmer: (farmer) => set({ farmer, farmerId: farmer.id }),
      setFarmerId: (id) => set({ farmerId: id }),
      setHydrated: (value) => set({ hydrated: value }),
      logout: () =>
        set({
          accessToken: null,
          refreshToken: null,
          sessionId: null,
          farmerId: null,
          farmer: null,
        }),
    }),
    {
      name: 'yieldsense-auth',
      partialize: (state) => ({
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        sessionId: state.sessionId,
        farmerId: state.farmerId,
        farmer: state.farmer,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
    },
  ),
);

export const isAuthenticated = () => Boolean(useAuthStore.getState().accessToken);

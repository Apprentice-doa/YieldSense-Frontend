'use client';

import { useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { useChatStore } from '@/store/chatStore';
import { fetchFarmer, logout as logoutRequest } from '@/lib/auth';

/**
 * Auth surface for pages: session state, a profile refresher, and logout that
 * also clears chat state.
 */
export function useAuth() {
  const accessToken = useAuthStore((s) => s.accessToken);
  const farmer = useAuthStore((s) => s.farmer);
  const farmerId = useAuthStore((s) => s.farmerId);
  const sessionId = useAuthStore((s) => s.sessionId);
  const hydrated = useAuthStore((s) => s.hydrated);
  const resetChat = useChatStore((s) => s.reset);
  const router = useRouter();

  const refreshProfile = useCallback(async () => {
    if (!farmerId) return null;
    try {
      return await fetchFarmer(farmerId);
    } catch {
      return null;
    }
  }, [farmerId]);

  const logout = useCallback(async () => {
    await logoutRequest();
    resetChat();
    router.push('/login');
  }, [resetChat, router]);

  return {
    isAuthenticated: Boolean(accessToken),
    hydrated,
    farmer,
    farmerId,
    sessionId,
    accessToken,
    refreshProfile,
    logout,
  };
}

/** Redirects to /login once the persisted store confirms there is no session. */
export function useRequireAuth() {
  const { isAuthenticated, hydrated } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (hydrated && !isAuthenticated) router.replace('/login');
  }, [hydrated, isAuthenticated, router]);

  return { ready: hydrated && isAuthenticated, hydrated };
}

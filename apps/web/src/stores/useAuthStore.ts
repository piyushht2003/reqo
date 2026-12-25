import { create } from 'zustand';
import { fetchRemoteWorkspace } from '../services/sync';
import { useCollectionsStore } from './useCollectionsStore';

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
}

interface AuthState {
  user: AuthUser | null;
  checked: boolean;
  setUser: (user: AuthUser | null) => void;
  checkSession: () => Promise<void>;
  hydrateWorkspace: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  checked: false,
  setUser: (user) => set({ user, checked: true }),
  hydrateWorkspace: async () => {
    const remote = await fetchRemoteWorkspace();
    if (remote) {
      useCollectionsStore.getState().hydrateFromServer(remote);
    }
  },
  checkSession: async () => {
    try {
      const res = await fetch(`${API_BASE}/api/auth/me`, { credentials: 'include' });
      if (res.ok) {
        const data = await res.json();
        const user = data.user ?? null;
        set({ user, checked: true });
        if (user) {
          const remote = await fetchRemoteWorkspace();
          if (remote) {
            useCollectionsStore.getState().hydrateFromServer(remote);
          }
        }
        return;
      }
      set({ user: null, checked: true });
    } catch {
      set({ user: null, checked: true });
    }
  },
}));

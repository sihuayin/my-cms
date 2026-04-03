import { create } from 'zustand';
import { AuthResponse } from '@/lib/api/auth';
import { authApi } from '@/lib/api/auth';

interface User {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
  roleId: string;
  role: {
    id: string;
    name: string;
    description: string | null;
    createdAt: string;
    updatedAt: string;
    permissions: Array<{
      id: string;
      resource: string;
      action: string;
      description: string | null;
      createdAt: string;
    }>;
  };
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  hydrated: boolean;
  setUser: (user: User) => void;
  setTokens: (accessToken: string, refreshToken: string) => void;
  logout: () => void;
  setLoading: (loading: boolean) => void;
  hydrate: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  hydrated: false,

  setUser: (user) =>
    set({
      user,
      isAuthenticated: true,
      isLoading: false,
      hydrated: true,
    }),

  setTokens: (accessToken, refreshToken) => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('accessToken', accessToken);
      window.localStorage.setItem('refreshToken', refreshToken);
    }
  },

  logout: () => {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem('accessToken');
      window.localStorage.removeItem('refreshToken');
    }
    set({ user: null, isAuthenticated: false, isLoading: false, hydrated: true });
  },

  setLoading: (loading) => set({ isLoading: loading }),

  hydrate: async () => {
    if (typeof window === 'undefined') {
      set({ hydrated: true });
      return;
    }
    const refreshToken = localStorage.getItem('refreshToken');
    if (!refreshToken) {
      set({ isLoading: false, hydrated: true });
      return;
    }
    try {
      const response = await authApi.refresh(refreshToken);
      const { accessToken, refreshToken: newRefresh, user } = response;
      localStorage.setItem('accessToken', accessToken);
      localStorage.setItem('refreshToken', newRefresh);
      set({ user, isAuthenticated: true, isLoading: false, hydrated: true });
    } catch {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      set({ user: null, isAuthenticated: false, isLoading: false, hydrated: true });
    }
  },
}));

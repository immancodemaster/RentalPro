import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface UserProfile {
  userId: string;
  name?: string;
  role: 'SEEKER' | 'LISTER' | 'ADMIN';
  phone: string;
}

interface AuthState {
  token: string | null;
  user: UserProfile | null;
  isAuthenticated: boolean;
  setAuth: (token: string, user: UserProfile) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      isAuthenticated: false,
      setAuth: (token, user) => {
        localStorage.setItem('rp_token', token);
        set({ token, user, isAuthenticated: true });
      },
      logout: () => {
        localStorage.removeItem('rp_token');
        set({ token: null, user: null, isAuthenticated: false });
      },
    }),
    { name: 'rentalpro-auth' }
  )
);

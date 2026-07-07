import axios from 'axios';
import { mockAuthApi, mockListingsApi, mockUnlocksApi, mockPaymentsApi } from './mockApi';

// Use mock API for development (set to false when backend is ready)
const USE_MOCK_API = process.env.NEXT_PUBLIC_MOCK_API === 'true';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api',
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT on every request
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('rp_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auto-logout on 401
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('rp_token');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default api;

// ── Auth ──────────────────────────────────────────────────
export const authApi = USE_MOCK_API ? mockAuthApi : {
  sendOtp:   (phone: string) =>
    api.post('/auth/send-otp', { phone }),
  verifyOtp: (phone: string, otp: string, name?: string, role?: string) =>
    api.post<{ accessToken: string; role: string; isNew: boolean; userId: string }>(
      '/auth/verify-otp', { phone, otp, name, role }),
};

// ── Listings ──────────────────────────────────────────────
export const listingsApi = USE_MOCK_API ? mockListingsApi : {
  browse: (params?: { location?: string; minPrice?: number; maxPrice?: number; page?: number }) =>
    api.get('/listings', { params }),
  getById: (id: string) =>
    api.get(`/listings/${id}`),
  create: (data: Record<string, unknown>) =>
    api.post('/listings', data),
  update: (id: string, data: Record<string, unknown>) =>
    api.put(`/listings/${id}`, data),
  delete: (id: string) =>
    api.delete(`/listings/${id}`),
  mine: () =>
    api.get('/listings/mine'),
};

// ── Unlocks ───────────────────────────────────────────────
export const unlocksApi = USE_MOCK_API ? mockUnlocksApi : {
  unlock: (listingId: string) =>
    api.post<{
      success: boolean; free: boolean; freeUnlocksRemaining: number;
      phone?: string; address?: string;
    }>(`/unlocks/${listingId}`),
};

// ── Payments ──────────────────────────────────────────────
export const paymentsApi = USE_MOCK_API ? mockPaymentsApi : {
  createOrder: (listingId: string) =>
    api.post<{ orderId: string; paymentSessionId: string }>(
      `/payments/create-order?listingId=${listingId}`),
  verify: (orderId: string) =>
    api.get<{ success: boolean; phone?: string; address?: string }>(
      `/payments/verify?orderId=${orderId}`),
};

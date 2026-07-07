// Development mock API for testing without backend
// Comment out when backend is ready

import type { Listing } from '@/types';

const MOCK_LISTINGS: Listing[] = [
  {
    id: '1',
    title: '2 BHK Modern Apartment in Koramangala',
    description: 'Newly renovated 2-bedroom apartment with gym and parking',
    price: 18000,
    location: 'Koramangala, Bangalore',
    address: '123 Main Street, Koramangala, Bangalore 560034',
    phone: '9876543210',
    listingType: 'RENT',
    propertyType: 'RESIDENTIAL',
    ownerId: 'user-1',
    ownerName: 'Rajesh Kumar',
    available: true,
    verified: true,
    featured: true,
    views: 245,
    unlocksCount: 12,
    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    unlocked: false,
  },
  {
    id: '2',
    title: '3 BHK Villa with Garden',
    description: 'Spacious villa with swimming pool and large garden area',
    price: 45000,
    location: 'Indiranagar, Bangalore',
    address: '456 Oak Lane, Indiranagar, Bangalore 560038',
    phone: '9876543211',
    listingType: 'RENT',
    propertyType: 'RESIDENTIAL',
    ownerId: 'user-2',
    ownerName: 'Priya Singh',
    available: true,
    verified: true,
    featured: false,
    views: 189,
    unlocksCount: 8,
    createdAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
    unlocked: false,
  },
  {
    id: '3',
    title: '1 BHK Compact Studio',
    description: 'Perfect for working professionals, fully furnished',
    price: 12000,
    location: 'Whitefield, Bangalore',
    address: '789 Tech Park, Whitefield, Bangalore 560066',
    phone: '9876543212',
    listingType: 'RENT',
    propertyType: 'RESIDENTIAL',
    ownerId: 'user-3',
    ownerName: 'Arjun Patel',
    available: true,
    verified: false,
    featured: false,
    views: 76,
    unlocksCount: 3,
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    unlocked: false,
  },
];

export const mockAuthApi = {
  sendOtp: async (phone: string) => {
    console.log('🧪 [MOCK] Sending OTP to', phone);
    console.log('🔐 Use OTP: 123456');
    return { data: { message: 'OTP sent' } };
  },
  verifyOtp: async (phone: string, otp: string, name?: string, role?: string) => {
    console.log('🧪 [MOCK] Verifying OTP', otp, 'for', phone);
    if (otp === '123456') {
      return {
        data: {
          accessToken: 'mock-jwt-token-' + Date.now(),
          refreshToken: 'mock-refresh-token',
          userId: 'mock-user-' + phone.replace(/\D/g, ''),
          role: role || 'SEEKER',
          isNew: !name,
        },
      };
    }
    throw { response: { data: { error: 'Invalid OTP' } } };
  },
};

export const mockListingsApi = {
  browse: async (params?: any) => {
    console.log('🧪 [MOCK] Browsing listings', params);
    return { data: { content: MOCK_LISTINGS } };
  },
  getById: async (id: string) => {
    console.log('🧪 [MOCK] Getting listing', id);
    const listing = MOCK_LISTINGS.find((l) => l.id === id);
    if (!listing) throw { response: { status: 404 } };
    return { data: listing };
  },
  create: async (data: any) => {
    console.log('🧪 [MOCK] Creating listing', data);
    return { data: { id: Date.now().toString(), ...data } };
  },
  update: async (id: string, data: any) => {
    console.log('🧪 [MOCK] Updating listing', id);
    return { data: { id, ...data } };
  },
  delete: async (id: string) => {
    console.log('🧪 [MOCK] Deleting listing', id);
    return { data: { success: true } };
  },
  mine: async () => {
    console.log('🧪 [MOCK] Getting my listings');
    return { data: { content: MOCK_LISTINGS.slice(0, 1) } };
  },
};

export const mockUnlocksApi = {
  unlock: async (listingId: string) => {
    console.log('🧪 [MOCK] Unlocking contact for listing', listingId);
    return {
      data: {
        success: true,
        free: true,
        freeUnlocksRemaining: 4,
        phone: '9876543210',
        address: '123 Main Street, Koramangala',
      },
    };
  },
};

export const mockPaymentsApi = {
  createOrder: async (listingId: string) => {
    console.log('🧪 [MOCK] Creating payment order for listing', listingId);
    return {
      data: {
        orderId: 'mock-order-' + Date.now(),
        paymentSessionId: 'mock-session-' + Date.now(),
      },
    };
  },
  verify: async (orderId: string) => {
    console.log('🧪 [MOCK] Verifying payment', orderId);
    return {
      data: {
        success: true,
        phone: '9876543210',
        address: '123 Main Street, Koramangala',
      },
    };
  },
};

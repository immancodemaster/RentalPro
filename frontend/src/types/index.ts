export interface Listing {
  id: string;
  ownerId: string;
  ownerName: string;
  title: string;
  description?: string;
  price: number;
  location: string;
  listingType: 'RENT' | 'SALE';
  propertyType: 'RESIDENTIAL' | 'COMMERCIAL';
  videoUrl?: string;
  coverImage?: string;
  available: boolean;
  verified: boolean;
  featured: boolean;
  views: number;
  unlocksCount: number;
  lat?: number;
  lng?: number;
  createdAt: string;
  // After unlock
  phone?: string;
  address?: string;
  unlocked?: boolean;
}

export interface Page<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

export interface UnlockResult {
  success: boolean;
  free: boolean;
  freeUnlocksRemaining: number;
  phone?: string;
  address?: string;
  sessionId?: string;
  orderId?: string;
}

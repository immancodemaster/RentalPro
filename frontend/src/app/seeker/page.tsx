'use client';

import { useEffect, useState } from 'react';
import { listingsApi, unlocksApi, paymentsApi } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { useRouter } from 'next/navigation';
import type { Listing } from '@/types';

export default function SeekerPage() {
  const { isAuthenticated, user } = useAuthStore();
  const router = useRouter();
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [location, setLocation] = useState('');
  const [unlocking, setUnlocking] = useState<string | null>(null);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      router.replace('/login');
      return;
    }
    setAuthReady(true);
    load();
  }, [isAuthenticated, router]);

  const load = async () => {
    try {
      const res = await listingsApi.browse({ location: location || undefined });
      setListings((res.data as any).content ?? []);
    } catch {
      console.error('Error fetching listings');
    } finally {
      setLoading(false);
    }
  };

  const handleUnlock = async (listing: Listing) => {
    setUnlocking(listing.id);
    try {
      const res = await unlocksApi.unlock(listing.id);
      if (res.data.success) {
        setListings((prev) =>
          prev.map((l) =>
            l.id === listing.id
              ? {
                  ...l,
                  phone: res.data.phone,
                  address: res.data.address,
                  unlocked: true,
                }
              : l
          )
        );
      } else {
        const orderRes = await paymentsApi.createOrder(listing.id);
        const { paymentSessionId, orderId } = orderRes.data;

        if (!(window as any).Cashfree) {
          await new Promise<void>((resolve) => {
            const s = document.createElement('script');
            s.src = 'https://sdk.cashfree.com/js/v3/cashfree.js';
            s.onload = () => resolve();
            document.body.appendChild(s);
          });
        }

        (window as any).Cashfree.checkout({
          paymentSessionId,
          redirectTarget: '_modal',
          onSuccess: async () => {
            const verify = await paymentsApi.verify(orderId);
            if (verify.data.success) {
              setListings((prev) =>
                prev.map((l) =>
                  l.id === listing.id
                    ? {
                        ...l,
                        phone: verify.data.phone,
                        address: verify.data.address,
                        unlocked: true,
                      }
                    : l
                )
              );
            }
          },
        });
      }
    } catch (e) {
      console.error(e);
    } finally {
      setUnlocking(null);
    }
  };

  if (!authReady) {
    return null;
  }

  return (
    <div className="min-h-screen bg-[#F9FAFB]">
      {/* Hero Section */}
      <div className="bg-white border-b border-[#E5E7EB] md:border-b">
        <div className="section pt-6 md:pt-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-2 md:mb-3 text-[#111827]">
            Find Your Next Home
          </h1>
          <p className="text-sm md:text-base text-[#6B7280] mb-6 md:mb-8">
            Browse available rentals and properties in your area.
          </p>

          <div className="flex flex-col md:flex-row gap-2 md:gap-3 mb-6">
            <input
              type="text"
              placeholder="Location or property..."
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && load()}
              className="input-field flex-1"
            />
            <button onClick={load} className="btn btn-primary md:min-h-10 whitespace-nowrap">
              Search
            </button>
          </div>

          {/* Banner */}
          <div className="bg-[#F0FDF4] border border-[#BBFB9F] rounded-lg px-3 md:px-4 py-2 md:py-3 text-xs md:text-sm text-[#166534]">
            🎉 First <strong>5 contacts</strong> free — then ₹50 each
          </div>
        </div>
      </div>

      {/* Listings Grid */}
      <div className="section">
        {loading ? (
          <div className="text-center py-12">
            <p className="text-[#6B7280]">Loading listings...</p>
          </div>
        ) : listings.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-[#6B7280]">No listings found. Try adjusting your search.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {listings.map((listing) => (
              <div key={listing.id} className="listing-card">
                {/* Image */}
                <div className="listing-image">
                  {listing.videoUrl ? (
                    <video
                      src={listing.videoUrl}
                      muted
                      loop
                      playsInline
                      preload="metadata"
                      className="w-full h-full object-cover"
                    />
                  ) : null}
                </div>

                {/* Info */}
                <div className="listing-info">
                  <h3 className="listing-title">{listing.title}</h3>
                  <p className="listing-location">📍 {listing.location}</p>
                  <p className="listing-price">
                    ₹{listing.price.toLocaleString('en-IN')}/mo
                  </p>

                  {/* Contact Reveal */}
                  {listing.unlocked ? (
                    <div className="bg-[#F0FDF4] border border-[#BBFB9F] rounded-lg p-4 mb-4">
                      <div className="text-sm text-[#166534] font-semibold mb-2">
                        ✓ Contact Revealed
                      </div>
                      <div className="text-sm font-mono text-[#166534] space-y-1">
                        <div>{listing.phone}</div>
                        {listing.address && <div>{listing.address}</div>}
                      </div>
                    </div>
                  ) : (
                    <div className="bg-[#F9FAFB] border border-[#E5E7EB] rounded-lg p-4 mb-4">
                      <div className="text-xs text-[#6B7280] mb-3 font-medium">
                        📞 Contact hidden • Pay ₹50 to reveal
                      </div>
                      <button
                        onClick={() => handleUnlock(listing)}
                        disabled={unlocking === listing.id}
                        className="btn btn-accent w-full text-xs"
                      >
                        {unlocking === listing.id
                          ? 'Processing...'
                          : 'Show Contact'}
                      </button>
                    </div>
                  )}

                  <button className="w-full py-2 border border-[#E5E7EB] rounded-lg text-[#2563EB] text-sm font-semibold hover:bg-[#F0F4FF] transition-colors">
                    Save Property
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

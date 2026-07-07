'use client';

import { useEffect, useState } from 'react';
import { listingsApi } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import type { Listing } from '@/types';

export default function ListerPage() {
  const { isAuthenticated } = useAuthStore();
  const router = useRouter();
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated) {
      router.replace('/login');
      return;
    }
    listingsApi
      .mine()
      .then((r) => setListings(r.data as any))
      .finally(() => setLoading(false));
  }, [isAuthenticated, router]);

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this listing?')) return;
    await listingsApi.delete(id);
    setListings((prev) => prev.filter((l) => l.id !== id));
  };

  return (
    <div className="min-h-screen bg-[#F9FAFB]">
      {/* Header */}
      <div className="bg-white border-b border-[#E5E7EB]">
        <div className="section pt-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-[#111827] mb-2">My Listings</h1>
            <p className="text-[#6B7280]">Manage your properties and track unlocks</p>
          </div>
          <Link href="/listing/create" className="btn btn-accent text-sm">
            + Add Listing
          </Link>
        </div>
      </div>

      {/* Listings */}
      <div className="section">
        {loading ? (
          <div className="text-center py-12">
            <p className="text-[#6B7280]">Loading your listings...</p>
          </div>
        ) : listings.length === 0 ? (
          <div className="text-center py-12 card">
            <p className="text-[#6B7280] mb-4">No listings yet</p>
            <Link href="/listing/create" className="btn btn-primary inline-block">
              Create Your First Listing
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {listings.map((l) => (
              <div key={l.id} className="card p-5">
                <div className="flex gap-4">
                  <div className="w-32 h-24 bg-gradient-to-br from-[#2563EB] to-[#60A5FA] rounded-lg flex-shrink-0" />
                  <div className="flex-1">
                    <div className="flex justify-between items-start mb-1">
                      <h3 className="font-bold text-[#111827] text-lg">{l.title}</h3>
                      <span className="text-[#16A34A] font-bold">
                        ₹{l.price.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <p className="text-[#6B7280] text-sm mb-3">📍 {l.location}</p>
                    <div className="flex gap-2">
                      <Link
                        href={`/listing/${l.id}/edit`}
                        className="btn btn-outline text-xs flex-1"
                      >
                        Edit
                      </Link>
                      <button
                        onClick={() => handleDelete(l.id)}
                        className="px-3 py-2 rounded-lg text-xs bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 transition-colors"
                      >
                        Delete
                      </button>
                      <div className="ml-auto flex items-center text-sm text-[#16A34A] font-semibold">
                        {l.unlocksCount || 0} unlocks
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

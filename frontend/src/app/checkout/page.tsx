'use client';

import { Suspense } from 'react';
import { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { paymentsApi, listingsApi } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import type { Listing } from '@/types';

function CheckoutContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();
  const [listing, setListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');

  const listingId = searchParams.get('listing');

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }

    if (!listingId) {
      setError('No listing selected');
      setLoading(false);
      return;
    }

    listingsApi
      .getById(listingId)
      .then((res) => setListing(res.data))
      .catch(() => setError('Failed to load listing'))
      .finally(() => setLoading(false));
  }, [isAuthenticated, listingId, router]);

  const handlePayment = async () => {
    if (!listingId) return;
    setProcessing(true);
    setError('');

    try {
      const orderRes = await paymentsApi.createOrder(listingId);
      const { paymentSessionId, orderId } = orderRes.data;

      if (!(window as any).Cashfree) {
        await new Promise<void>((resolve) => {
          const script = document.createElement('script');
          script.src = 'https://sdk.cashfree.com/js/v3/cashfree.js';
          script.onload = () => resolve();
          document.body.appendChild(script);
        });
      }

      (window as any).Cashfree.checkout({
        paymentSessionId,
        redirectTarget: '_modal',
        onSuccess: async () => {
          try {
            const verifyRes = await paymentsApi.verify(orderId);
            if (verifyRes.data.success) {
              router.push('/seeker');
            } else {
              setError('Payment verification failed. Please try again.');
            }
          } catch {
            setError('Failed to verify payment');
          }
        },
        onFailure: () => {
          setError('Payment failed. Please try again.');
        },
      });
    } catch (err: any) {
      setError(err?.response?.data?.error || 'Failed to initiate payment');
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F9FAFB] flex items-center justify-center">
        <p className="text-[#6B7280]">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F9FAFB]">
      <div className="bg-white border-b border-[#E5E7EB]">
        <div className="section pt-8">
          <h1 className="text-4xl font-bold text-[#111827] mb-2">Unlock Contact</h1>
          <p className="text-[#6B7280]">Reveal the property owner's contact information</p>
        </div>
      </div>

      <div className="section max-w-xl">
        {error && (
          <div className="alert-error mb-6">
            <p className="text-sm">{error}</p>
          </div>
        )}

        {listing ? (
          <div className="card p-8 space-y-6">
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-[#111827]">Order Summary</h2>

              <div className="border-t border-[#E5E7EB] pt-4">
                <div className="flex justify-between mb-3">
                  <span className="text-[#6B7280]">Property</span>
                  <span className="font-semibold text-[#111827]">{listing.title}</span>
                </div>
                <div className="flex justify-between mb-3">
                  <span className="text-[#6B7280]">Location</span>
                  <span className="font-semibold text-[#111827]">
                    {listing.location}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6B7280]">Owner Contact</span>
                  <span className="font-semibold text-[#111827]">Hidden</span>
                </div>
              </div>

              <div className="border-t border-[#E5E7EB] pt-4">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-bold text-[#111827]">Total</span>
                  <span className="text-2xl font-bold text-[#16A34A]">₹50</span>
                </div>
              </div>
            </div>

            <div className="bg-[#F0FDF4] border border-[#BBFB9F] rounded-lg p-4">
              <h3 className="font-semibold text-[#166534] mb-3">
                You'll receive:
              </h3>
              <ul className="text-sm text-[#166534] space-y-2">
                <li>✓ Owner's phone number</li>
                <li>✓ Full property address</li>
                <li>✓ Contact information (valid for 1 year)</li>
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="font-semibold text-[#111827]">Payment Method</h3>
              <p className="text-sm text-[#6B7280] bg-[#F9FAFB] p-4 rounded-lg">
                Powered by Cashfree. Available: Credit/Debit Cards, UPI, Net
                Banking, Wallets.
              </p>
            </div>

            <div className="flex gap-3 pt-4">
              <button
                onClick={() => router.back()}
                className="btn btn-outline flex-1"
              >
                Cancel
              </button>
              <button
                onClick={handlePayment}
                disabled={processing}
                className="btn btn-accent flex-1"
              >
                {processing ? 'Processing...' : 'Pay ₹50 Now'}
              </button>
            </div>

            <p className="text-xs text-[#9CA3AF] text-center">
              🔒 Your payment is secure and encrypted
            </p>
          </div>
        ) : (
          <div className="card p-8 text-center">
            <p className="text-[#6B7280]">Property not found</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F9FAFB] flex items-center justify-center">
          <p className="text-[#6B7280]">Loading...</p>
        </div>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}

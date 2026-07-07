'use client';

import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function ProfilePage() {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (!user) {
      router.push('/login');
    } else {
      setIsReady(true);
    }
  }, [user, router]);

  if (!isReady || !user) {
    return null;
  }

  const currentUser = user;

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <div className="min-h-screen bg-[#F9FAFB]">
      {/* Header */}
      <div className="bg-white border-b border-[#E5E7EB] md:border-b">
        <div className="section pt-6 md:pt-8">
          <h1 className="text-3xl md:text-4xl font-bold text-[#111827] mb-2">Account</h1>
          <p className="text-sm md:text-base text-[#6B7280]">Manage your profile and preferences</p>
        </div>
      </div>

      {/* Profile */}
      <div className="section max-w-2xl space-y-4 md:space-y-6">
        {/* User Info */}
        <div className="card p-8">
          <h2 className="text-xl font-bold text-[#111827] mb-6">Your Profile</h2>

          <div className="space-y-4">
            <div>
              <label className="label">Name</label>
              <input
                type="text"
                value={currentUser.name || 'Not set'}
                disabled
                className="input-field bg-[#F9FAFB] text-[#6B7280]"
              />
            </div>

            <div>
              <label className="label">Phone</label>
              <input
                type="tel"
                value={currentUser.phone}
                disabled
                className="input-field bg-[#F9FAFB] text-[#6B7280]"
              />
            </div>

            <div>
              <label className="label">Role</label>
              <input
                type="text"
                value={currentUser.role}
                disabled
                className="input-field bg-[#F9FAFB] text-[#6B7280]"
              />
            </div>
          </div>

          <div className="mt-6 pt-6 border-t border-[#E5E7EB]">
            <p className="text-sm text-[#6B7280] mb-3">
              To update your profile information, contact our support team.
            </p>
          </div>
        </div>

        {/* Quick Links */}
        <div className="card p-8">
          <h2 className="text-xl font-bold text-[#111827] mb-6">Quick Links</h2>
          <div className="space-y-3">
            {currentUser.role === 'LISTER' && (
              <Link
                href="/lister"
                className="block p-4 border border-[#E5E7EB] rounded-lg hover:bg-[#F9FAFB] transition-colors"
              >
                <div className="font-semibold text-[#111827]">My Listings</div>
                <div className="text-sm text-[#6B7280]">Manage your properties</div>
              </Link>
            )}
            {currentUser.role === 'SEEKER' && (
              <Link
                href="/seeker"
                className="block p-4 border border-[#E5E7EB] rounded-lg hover:bg-[#F9FAFB] transition-colors"
              >
                <div className="font-semibold text-[#111827]">Browse Properties</div>
                <div className="text-sm text-[#6B7280]">Find your next home</div>
              </Link>
            )}
            <Link
              href="/saved"
              className="block p-4 border border-[#E5E7EB] rounded-lg hover:bg-[#F9FAFB] transition-colors"
            >
              <div className="font-semibold text-[#111827]">Saved Properties</div>
              <div className="text-sm text-[#6B7280]">Your bookmarked listings</div>
            </Link>
          </div>
        </div>

        {/* Logout */}
        <div className="card p-8">
          <button
            onClick={handleLogout}
            className="w-full py-3 border border-red-200 text-red-600 rounded-lg font-semibold hover:bg-red-50 transition-colors"
          >
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}

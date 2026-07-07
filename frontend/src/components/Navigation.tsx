'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';

export default function Navigation() {
  const router = useRouter();
  const { token, user, logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <nav className="bg-white/80 backdrop-blur-md border-b border-[#E2E8F0] sticky top-0 z-40 hidden md:block">
      <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 font-bold text-xl text-gradient">
          <div className="w-8 h-8 bg-gradient-to-br from-[#2563EB] to-[#4F46E5] rounded-lg flex items-center justify-center text-white text-base">
            🏠
          </div>
          RentalPro
        </Link>

        {/* Links */}
        <div className="flex gap-8 items-center">
          {token ? (
            <>
              <Link href="/seeker" className="text-sm font-medium text-[#0F172A] hover:text-[#2563EB] transition">
                Browse
              </Link>
              <Link href="/saved" className="text-sm font-medium text-[#0F172A] hover:text-[#2563EB] transition">
                Saved
              </Link>
              {user?.role === 'LISTER' && (
                <Link href="/lister" className="text-sm font-medium text-[#0F172A] hover:text-[#2563EB] transition">
                  My Listings
                </Link>
              )}
              <div className="flex items-center gap-4">
                <span className="text-sm font-medium text-[#0F172A]">
                  {user?.name || 'Account'}
                </span>
                <button
                  onClick={handleLogout}
                  className="text-sm font-medium text-[#0F172A] hover:text-red-500 transition"
                >
                  Sign Out
                </button>
              </div>
            </>
          ) : (
            <>
              <Link href="/login?role=seeker" className="text-sm font-medium text-[#0F172A] hover:text-[#2563EB] transition">
                Browse
              </Link>
              <Link href="/login?role=lister" className="btn btn-secondary text-sm">
                List Property
              </Link>
              <Link href="/login" className="btn btn-primary text-sm">
                Sign In
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

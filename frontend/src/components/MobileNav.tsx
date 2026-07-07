'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Search, User, LogOut } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';

export default function MobileNav() {
  const pathname = usePathname();
  const { user, logout } = useAuthStore();

  const isActive = (path: string) => pathname === path;

  const handleLogout = () => {
    logout();
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-[#E5E7EB] md:hidden z-40">
      <div className="flex justify-around items-stretch h-16">
        <Link
          href="/"
          className={`flex-1 flex flex-col items-center justify-center gap-1 transition-colors ${
            isActive('/') ? 'text-[#2563EB]' : 'text-[#6B7280] hover:text-[#111827]'
          }`}
        >
          <Home size={24} />
          <span className="text-xs font-medium">Home</span>
        </Link>

        <Link
          href="/seeker"
          className={`flex-1 flex flex-col items-center justify-center gap-1 transition-colors ${
            isActive('/seeker') ? 'text-[#2563EB]' : 'text-[#6B7280] hover:text-[#111827]'
          }`}
        >
          <Search size={24} />
          <span className="text-xs font-medium">Browse</span>
        </Link>

        <Link
          href="/profile"
          className={`flex-1 flex flex-col items-center justify-center gap-1 transition-colors ${
            isActive('/profile') ? 'text-[#2563EB]' : 'text-[#6B7280] hover:text-[#111827]'
          }`}
        >
          <User size={24} />
          <span className="text-xs font-medium">Profile</span>
        </Link>

        <button
          onClick={handleLogout}
          className="flex-1 flex flex-col items-center justify-center gap-1 text-[#6B7280] hover:text-red-600 transition-colors"
        >
          <LogOut size={24} />
          <span className="text-xs font-medium">Sign Out</span>
        </button>
      </div>
    </nav>
  );
}

import type { Metadata } from 'next';
import './globals.css';
import Navigation from '@/components/Navigation';
import MobileNav from '@/components/MobileNav';

export const metadata: Metadata = {
  title: 'RentalPro — Find or List Properties',
  description: 'Enterprise rental marketplace. Find rentals or list your property.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-[#F9FAFB] text-[#111827]">
        <Navigation />
        <main className="pb-20 md:pb-0">{children}</main>
        <MobileNav />
      </body>
    </html>
  );
}

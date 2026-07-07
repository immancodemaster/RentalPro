'use client';

import Link from 'next/link';
import { Search, MapPin, ChevronRight } from 'lucide-react';
import PropertyCard from '@/components/PropertyCard';
import FeatureCard from '@/components/FeatureCard';
import TestimonialCard from '@/components/TestimonialCard';
import StatsCard from '@/components/StatsCard';
import { useState } from 'react';

export default function Home() {
  const [searchQuery, setSearchQuery] = useState('');

  const categories = [
    { icon: '🏠', name: 'Apartments', count: '2,450' },
    { icon: '🏡', name: 'Villas', count: '890' },
    { icon: '🏢', name: 'Flats', count: '1,230' },
    { icon: '🏘️', name: 'PG', count: '560' },
    { icon: '🏬', name: 'Commercial', count: '340' },
    { icon: '🛏️', name: 'Roommates', count: '720' },
  ];

  const featuredProperties = [
    {
      id: '1',
      title: '2 BHK Modern Apartment in Koramangala',
      location: 'Koramangala, Bangalore',
      price: 18000,
      type: 'RENT' as const,
      beds: 2,
      rating: 4.8,
      reviews: 245,
      verified: true,
    },
    {
      id: '2',
      title: '3 BHK Villa with Garden',
      location: 'Indiranagar, Bangalore',
      price: 45000,
      type: 'RENT' as const,
      beds: 3,
      rating: 4.9,
      reviews: 189,
      verified: true,
    },
    {
      id: '3',
      title: '1 BHK Compact Studio',
      location: 'Whitefield, Bangalore',
      price: 12000,
      type: 'RENT' as const,
      beds: 1,
      rating: 4.7,
      reviews: 76,
      verified: true,
    },
  ];

  const features = [
    {
      icon: '✓',
      title: 'Verified Listings',
      description: 'All properties are verified by our team for authenticity and quality.',
      gradient: 'primary' as const,
    },
    {
      icon: '💳',
      title: 'Affordable Unlock',
      description: 'First 5 contacts free, then just ₹50 per contact—no hidden charges.',
      gradient: 'warm' as const,
    },
    {
      icon: '⚡',
      title: 'Instant Verification',
      description: 'OTP-based instant login. No lengthy signup process, just phone verification.',
      gradient: 'cool' as const,
    },
    {
      icon: '🛡️',
      title: 'Trusted Owners',
      description: 'Connect directly with verified property owners. No brokers, no middlemen.',
      gradient: 'success' as const,
    },
    {
      icon: '📞',
      title: '24/7 Support',
      description: 'Our support team is always available to help with any questions.',
      gradient: 'primary' as const,
    },
    {
      icon: '🔒',
      title: 'Secure Transactions',
      description: 'All transactions are encrypted and secure. Your data is protected.',
      gradient: 'warm' as const,
    },
  ];

  const testimonials = [
    {
      name: 'Priya Sharma',
      role: 'First-time Renter',
      avatar: 'P',
      rating: 5,
      quote: 'Found my perfect apartment in just 2 days! The platform is so easy to use.',
    },
    {
      name: 'Rajesh Kumar',
      role: 'Property Owner',
      avatar: 'R',
      rating: 5,
      quote: 'Best experience listing my property. Got genuine inquiries within hours!',
    },
    {
      name: 'Ananya Patel',
      role: 'Corporate Relocating',
      avatar: 'A',
      rating: 5,
      quote: 'Verified listings saved me so much time. Highly recommend RentalPro!',
    },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* HERO SECTION */}
      <div className="relative bg-gradient-to-br from-[#0F172A] via-[#2563EB] to-[#4F46E5] text-white overflow-hidden pt-16 md:pt-24 pb-20 md:pb-32">
        {/* Animated background elements */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#4F46E5]/20 rounded-full blur-3xl -mr-48 -mt-48" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-[#2563EB]/20 rounded-full blur-3xl -ml-48 -mb-48" />

        <div className="section relative z-10">
          {/* Headline */}
          <div className="max-w-3xl mx-auto text-center mb-12 animate-fadeInUp">
            <h1 className="text-4xl md:text-6xl font-bold mb-4 md:mb-6 leading-tight">
              Find Your
              <br />
              <span className="bg-gradient-to-r from-[#60A5FA] to-[#A78BFA] bg-clip-text text-transparent">
                Perfect Home
              </span>
            </h1>
            <p className="text-lg md:text-xl text-[#E0E7FF] opacity-90">
              Verified rentals and sale properties across your city. Connect directly with owners, no brokers.
            </p>
          </div>

          {/* Search Bar */}
          <div className="max-w-2xl mx-auto mb-12 animate-slideInRight">
            <div className="glass p-2 flex flex-col md:flex-row gap-2">
              <div className="flex-1 flex items-center gap-3 bg-white/90 rounded-xl px-4 py-3">
                <Search size={20} className="text-[#2563EB]" />
                <input
                  type="text"
                  placeholder="Search by city, locality or landmark..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="flex-1 outline-none bg-transparent text-[#0F172A] placeholder-[#94A3B8] text-base"
                />
              </div>
              <button className="btn btn-primary whitespace-nowrap">
                <Search size={20} />
                Search
              </button>
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="max-w-md mx-auto flex flex-col md:flex-row gap-4 justify-center">
            <Link href="/login?role=seeker" className="flex-1">
              <button className="btn btn-primary w-full">
                Explore Homes
                <ChevronRight size={20} />
              </button>
            </Link>
            <Link href="/login?role=lister" className="flex-1">
              <button className="btn btn-secondary w-full text-white hover:bg-white/20">
                Post Property
              </button>
            </Link>
          </div>
        </div>
      </div>

      {/* QUICK CATEGORIES */}
      <div className="section py-8 md:py-12">
        <h2 className="section-title">Browse by Category</h2>
        <div className="overflow-x-auto pb-4 -mx-4 md:mx-0 px-4 md:px-0 md:grid md:grid-cols-6 gap-4">
          <div className="flex gap-4 md:gap-0">
            {categories.map((cat) => (
              <button
                key={cat.name}
                className="flex-shrink-0 card p-4 text-center hover:shadow-lg hover:border-[#2563EB] transition-all group md:flex md:flex-col md:items-center md:justify-center"
              >
                <div className="text-3xl md:text-4xl mb-2">{cat.icon}</div>
                <p className="font-semibold text-[#0F172A] text-sm">{cat.name}</p>
                <p className="text-xs text-[#64748B]">{cat.count}</p>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* FEATURED PROPERTIES */}
      <div className="section py-8 md:py-16">
        <div className="flex items-end justify-between gap-4 mb-8 md:mb-12">
          <div>
            <h2 className="section-title">Featured Properties</h2>
            <p className="text-[#64748B]">Hand-picked properties just for you</p>
          </div>
          <Link href="/seeker">
            <button className="btn btn-outline text-sm">
              View All
              <ChevronRight size={18} />
            </button>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredProperties.map((prop) => (
            <PropertyCard key={prop.id} {...prop} />
          ))}
        </div>
      </div>

      {/* WHY CHOOSE RENTALPRO */}
      <div className="bg-white border-t border-[#E2E8F0]">
        <div className="section py-8 md:py-16">
          <div className="max-w-3xl mx-auto mb-12 text-center">
            <h2 className="section-title">Why Choose RentalPro?</h2>
            <p className="section-subtitle">We're building the most trusted property marketplace in India</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <FeatureCard
                key={i}
                icon={feature.icon}
                title={feature.title}
                description={feature.description}
                gradient={feature.gradient}
              />
            ))}
          </div>
        </div>
      </div>

      {/* STATISTICS */}
      <div className="section py-8 md:py-16">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          <StatsCard number="10K+" label="Properties" icon="🏠" gradient="primary" />
          <StatsCard number="50K+" label="Happy Users" icon="👥" gradient="warm" />
          <StatsCard number="100+" label="Cities" icon="🌍" gradient="cool" />
          <StatsCard number="98%" label="Satisfaction" icon="⭐" gradient="success" />
        </div>
      </div>

      {/* TESTIMONIALS */}
      <div className="bg-white border-t border-[#E2E8F0]">
        <div className="section py-8 md:py-16">
          <div className="max-w-3xl mx-auto mb-12 text-center">
            <h2 className="section-title">What Users Love</h2>
            <p className="section-subtitle">Join thousands who found their perfect home on RentalPro</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((testimonial, i) => (
              <TestimonialCard key={i} {...testimonial} />
            ))}
          </div>
        </div>
      </div>

      {/* CTA SECTION */}
      <div className="relative bg-gradient-to-br from-[#2563EB] to-[#4F46E5] overflow-hidden py-12 md:py-20">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-96 h-96 bg-white rounded-full blur-3xl -mr-48 -mt-48" />
        </div>

        <div className="section relative z-10 text-center">
          <h2 className="text-3xl md:text-5xl font-bold text-white mb-4 md:mb-6">Ready to Find Your Home?</h2>
          <p className="text-lg md:text-xl text-[#E0E7FF] mb-8 max-w-2xl mx-auto">
            Join thousands of happy renters and buyers. Get verified contact information in seconds.
          </p>

          <div className="flex flex-col md:flex-row gap-4 justify-center max-w-md mx-auto">
            <Link href="/login?role=seeker" className="flex-1">
              <button className="btn bg-white text-[#2563EB] hover:bg-gray-100 w-full font-semibold">
                Get Started
              </button>
            </Link>
            <Link href="/login?role=lister" className="flex-1">
              <button className="btn border-2 border-white text-white hover:bg-white/10 w-full">
                List Property
              </button>
            </Link>
          </div>

          <p className="text-sm text-[#E0E7FF] mt-6">
            First 5 contact unlocks free • No credit card required
          </p>
        </div>
      </div>

      {/* FOOTER */}
      <footer className="bg-[#0F172A] text-[#94A3B8] py-8 md:py-12">
        <div className="section">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-8">
            <div>
              <h4 className="font-semibold text-white mb-4">Company</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white transition">About Us</a></li>
                <li><a href="#" className="hover:text-white transition">Blog</a></li>
                <li><a href="#" className="hover:text-white transition">Careers</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-4">Support</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white transition">Help Center</a></li>
                <li><a href="#" className="hover:text-white transition">Contact Us</a></li>
                <li><a href="#" className="hover:text-white transition">FAQs</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-4">Legal</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white transition">Privacy</a></li>
                <li><a href="#" className="hover:text-white transition">Terms</a></li>
                <li><a href="#" className="hover:text-white transition">Security</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-4">Follow</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white transition">Twitter</a></li>
                <li><a href="#" className="hover:text-white transition">Instagram</a></li>
                <li><a href="#" className="hover:text-white transition">LinkedIn</a></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-[#1E293B] pt-8 flex flex-col md:flex-row items-center justify-between">
            <p className="font-semibold text-white mb-4 md:mb-0">© 2025 RentalPro. All rights reserved.</p>
            <p className="text-sm">Made with ❤️ for property seekers and listers</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

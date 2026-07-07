import { Star } from 'lucide-react';

interface TestimonialCardProps {
  name: string;
  role: string;
  avatar: string;
  rating: number;
  quote: string;
}

export default function TestimonialCard({ name, role, avatar, rating, quote }: TestimonialCardProps) {
  return (
    <div className="card-elevated p-6 md:p-8 animate-fadeInUp">
      {/* Rating */}
      <div className="flex gap-1 mb-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star
            key={i}
            size={16}
            className={i < rating ? 'fill-[#F59E0B] text-[#F59E0B]' : 'text-[#E2E8F0]'}
          />
        ))}
      </div>

      {/* Quote */}
      <p className="text-[#0F172A] font-medium text-base md:text-lg mb-6 leading-relaxed italic">
        "{quote}"
      </p>

      {/* Author */}
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#2563EB] to-[#4F46E5] flex items-center justify-center text-white font-semibold">
          {avatar}
        </div>
        <div>
          <p className="font-semibold text-[#0F172A]">{name}</p>
          <p className="text-sm text-[#64748B]">{role}</p>
        </div>
      </div>
    </div>
  );
}

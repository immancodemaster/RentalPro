import { Heart, MapPin, Star, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';

interface PropertyCardProps {
  id: string;
  image?: string;
  price: number;
  title: string;
  location: string;
  type: 'RENT' | 'SALE';
  beds?: number;
  rating?: number;
  reviews?: number;
  verified?: boolean;
  isFavorite?: boolean;
  onFavoriteClick?: () => void;
}

export default function PropertyCard({
  id,
  image,
  price,
  title,
  location,
  type,
  beds = 2,
  rating = 4.8,
  reviews = 124,
  verified = true,
  isFavorite = false,
  onFavoriteClick,
}: PropertyCardProps) {
  return (
    <Link href={`/property/${id}`}>
      <div className="card-elevated group cursor-pointer h-full flex flex-col animate-fadeInUp">
        {/* Image Container */}
        <div className="relative w-full h-48 md:h-56 bg-gradient-to-br from-[#2563EB] to-[#4F46E5] overflow-hidden">
          {image ? (
            <img src={image} alt={title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <div className="text-white/20 text-6xl">🏠</div>
            </div>
          )}

          {/* Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

          {/* Price Badge */}
          <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-sm px-3 py-2 rounded-xl text-white font-semibold">
            ₹{(price / 1000).toFixed(0)}K{type === 'RENT' ? '/mo' : ''}
          </div>

          {/* Type Badge */}
          <div className="absolute top-3 right-3 flex gap-2">
            <span className="badge badge-accent text-xs">
              {type === 'RENT' ? '🏠 For Rent' : '🛍️ For Sale'}
            </span>
          </div>

          {/* Favorite Button */}
          <button
            onClick={(e) => {
              e.preventDefault();
              onFavoriteClick?.();
            }}
            className="absolute bottom-3 right-3 bg-white rounded-full p-2 shadow-lg hover:scale-110 transition-transform"
          >
            <Heart
              size={20}
              className={isFavorite ? 'fill-red-500 text-red-500' : 'text-[#64748B]'}
            />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 md:p-5 flex-1 flex flex-col">
          {/* Title & Verified */}
          <div className="flex items-start justify-between gap-2 mb-2">
            <h3 className="font-semibold text-base md:text-lg text-[#0F172A] line-clamp-2 flex-1">
              {title}
            </h3>
            {verified && <CheckCircle2 size={20} className="text-[#22C55E] flex-shrink-0 mt-0.5" />}
          </div>

          {/* Location */}
          <div className="flex items-center gap-1 text-[#64748B] text-sm mb-3">
            <MapPin size={16} />
            <span className="line-clamp-1">{location}</span>
          </div>

          {/* Rating & Reviews */}
          {rating && (
            <div className="flex items-center gap-2 mb-4">
              <div className="flex items-center gap-1">
                <Star size={16} className="fill-[#F59E0B] text-[#F59E0B]" />
                <span className="font-semibold text-[#0F172A]">{rating}</span>
              </div>
              <span className="text-[#94A3B8] text-xs">({reviews} reviews)</span>
            </div>
          )}

          {/* Tags */}
          <div className="flex gap-2 flex-wrap">
            <span className="text-xs px-2 py-1 rounded-lg bg-[#F0F4FF] text-[#2563EB]">
              {beds} BHK
            </span>
            <span className="text-xs px-2 py-1 rounded-lg bg-[#F0FDF4] text-[#22C55E]">
              Ready to Move
            </span>
          </div>
        </div>

        {/* CTA */}
        <div className="px-4 md:px-5 pb-4 md:pb-5">
          <button className="w-full py-2 rounded-lg bg-[#F0F4FF] text-[#2563EB] font-semibold hover:bg-[#2563EB] hover:text-white transition-colors text-sm">
            View Details
          </button>
        </div>
      </div>
    </Link>
  );
}

import React from 'react';

interface FeatureCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  gradient: 'primary' | 'warm' | 'cool' | 'success';
}

const gradients = {
  primary: 'from-[#2563EB] to-[#4F46E5]',
  warm: 'from-[#F59E0B] to-[#EC4899]',
  cool: 'from-[#0EA5E9] to-[#2563EB]',
  success: 'from-[#22C55E] to-[#16A34A]',
};

export default function FeatureCard({ icon, title, description, gradient }: FeatureCardProps) {
  return (
    <div className="card-elevated group p-6 md:p-8 h-full animate-fadeInUp hover:scale-105 transition-transform">
      {/* Icon Background */}
      <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${gradients[gradient]} p-3 mb-6 group-hover:scale-110 transition-transform`}>
        <div className="text-white text-3xl">{icon}</div>
      </div>

      {/* Content */}
      <h3 className="text-lg font-semibold text-[#0F172A] mb-2">{title}</h3>
      <p className="text-[#64748B] text-sm md:text-base leading-relaxed">{description}</p>

      {/* Bottom Accent */}
      <div className={`h-1 w-8 bg-gradient-to-r ${gradients[gradient]} rounded-full mt-6 group-hover:w-12 transition-all`} />
    </div>
  );
}

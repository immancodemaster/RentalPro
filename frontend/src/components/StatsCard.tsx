interface StatsCardProps {
  number: string;
  label: string;
  icon?: string;
  gradient: 'primary' | 'warm' | 'cool' | 'success';
}

const gradients = {
  primary: 'from-[#2563EB]/10 to-[#4F46E5]/10',
  warm: 'from-[#F59E0B]/10 to-[#EC4899]/10',
  cool: 'from-[#0EA5E9]/10 to-[#2563EB]/10',
  success: 'from-[#22C55E]/10 to-[#16A34A]/10',
};

const borderGradients = {
  primary: 'border-[#2563EB]',
  warm: 'border-[#F59E0B]',
  cool: 'border-[#0EA5E9]',
  success: 'border-[#22C55E]',
};

export default function StatsCard({ number, label, icon, gradient }: StatsCardProps) {
  return (
    <div className={`card-elevated bg-gradient-to-br ${gradients[gradient]} border-l-4 ${borderGradients[gradient]} p-6 md:p-8 text-center animate-fadeInUp`}>
      {icon && <div className="text-4xl mb-4">{icon}</div>}
      <p className="text-3xl md:text-5xl font-bold text-gradient mb-2">{number}</p>
      <p className="text-[#64748B] font-medium">{label}</p>
    </div>
  );
}

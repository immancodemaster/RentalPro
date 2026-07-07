'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { authApi } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { Search, Home, ArrowRight, RefreshCw } from 'lucide-react';

type Step = 'role' | 'phone' | 'otp' | 'name';
type Role = 'SEEKER' | 'LISTER';

function LoginContent() {
  const router     = useRouter();
  const searchParams = useSearchParams();
  const { setAuth } = useAuthStore();
  const [step, setStep]         = useState<Step>('role');
  const [role, setRole]         = useState<Role>('SEEKER');
  const [phone, setPhone]       = useState('');
  const [otp, setOtp]           = useState('');
  const [name, setName]         = useState('');
  const [isNew, setIsNew]       = useState(false);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState('');
  const [countdown, setCountdown] = useState(0);

  useEffect(() => {
    const roleParam = searchParams.get('role');
    if (roleParam === 'lister' || roleParam === 'LISTER') {
      setRole('LISTER');
    } else if (roleParam === 'seeker' || roleParam === 'SEEKER') {
      setRole('SEEKER');
    }
  }, [searchParams]);

  const startCountdown = () => {
    setCountdown(30);
    const t = setInterval(() => setCountdown(c => { if (c <= 1) { clearInterval(t); return 0; } return c - 1; }), 1000);
  };

  const sendOtp = async () => {
    setError(''); setLoading(true);
    try {
      await authApi.sendOtp(`+91${phone}`);
      setStep('otp'); startCountdown();
    } catch (e: any) {
      setError(e?.response?.data?.error || 'Failed to send OTP');
    } finally { setLoading(false); }
  };

  const verifyOtp = async () => {
    setError(''); setLoading(true);
    try {
      const res = await authApi.verifyOtp(`+91${phone}`, otp, undefined, role);
      if (res.data.isNew) { setIsNew(true); setStep('name'); }
      else {
        setAuth(res.data.accessToken, { userId: res.data.userId, role: res.data.role as Role, phone });
        router.replace(res.data.role === 'LISTER' ? '/lister' : '/seeker');
      }
    } catch (e: any) {
      setError(e?.response?.data?.error || 'Invalid OTP');
    } finally { setLoading(false); }
  };

  const saveName = async () => {
    if (!name.trim()) { setError('Please enter your name'); return; }
    setError(''); setLoading(true);
    try {
      const res = await authApi.verifyOtp(`+91${phone}`, otp, name.trim(), role);
      setAuth(res.data.accessToken, { userId: res.data.userId, role: res.data.role as Role, phone });
      router.replace(role === 'LISTER' ? '/lister' : '/seeker');
    } catch (e: any) {
      setError(e?.response?.data?.error || 'Failed to save');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F9FAFB]">
      {/* Header */}
      <div className="bg-[#2563EB] px-4 md:px-6 pt-12 md:pt-16 pb-8 md:pb-10 text-white text-center">
        <div className="text-3xl md:text-4xl font-bold mb-1">RentalPro</div>
        <div className="text-[#60A5FA] text-xs md:text-sm">Find or list properties — fast</div>
      </div>

      <div className="flex-1 px-4 md:px-6 pt-6 md:pt-8">
        {/* Role Selection */}
        {step === 'role' && (
          <div className="bg-white rounded-lg border border-[#E5E7EB] p-6">
            <h2 className="text-xl font-bold text-[#111827] mb-1">I am a...</h2>
            <p className="text-[#6B7280] text-sm mb-6">Choose your role to continue</p>
            <div className="grid grid-cols-2 gap-4 mb-6">
              {([['SEEKER', Search, 'Looking for a property'], ['LISTER', Home, 'Have a property to list']] as const).map(([r, Icon, desc]) => (
                <button
                  key={r}
                  onClick={() => setRole(r)}
                  className={`flex flex-col items-center py-6 rounded-lg border-2 transition-all gap-2 ${
                    role === r
                      ? 'border-[#2563EB] bg-[#F0F4FF] text-[#2563EB]'
                      : 'border-[#E5E7EB] bg-white text-[#6B7280]'
                  }`}
                >
                  <Icon size={36} />
                  <span className="font-bold text-sm">{r === 'SEEKER' ? 'Seeker' : 'Lister'}</span>
                  <span className="text-xs text-[#9CA3AF] text-center leading-tight">{desc}</span>
                </button>
              ))}
            </div>
            <button
              onClick={() => setStep('phone')}
              className="btn btn-primary w-full flex items-center justify-center gap-2"
            >
              Continue <ArrowRight size={16} />
            </button>
          </div>
        )}

        {/* Phone */}
        {step === 'phone' && (
          <div className="bg-white rounded-lg border border-[#E5E7EB] p-6">
            <button onClick={() => setStep('role')} className="text-[#2563EB] text-sm font-medium mb-4 flex items-center gap-1">
              ← Back
            </button>
            <h2 className="text-xl font-bold text-[#111827] mb-6">Enter your mobile number</h2>
            <div className="flex items-center border border-[#E5E7EB] rounded-lg overflow-hidden bg-white focus-within:ring-2 focus-within:ring-[#2563EB] mb-4">
              <span className="px-3 py-3 text-[#6B7280] bg-[#F9FAFB] border-r border-[#E5E7EB] font-medium">+91</span>
              <input
                type="tel"
                inputMode="numeric"
                maxLength={10}
                placeholder="98765 43210"
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                onKeyDown={(e) => e.key === 'Enter' && sendOtp()}
                className="flex-1 px-3 py-3 focus:outline-none text-[#111827]"
                autoFocus
              />
            </div>
            {error && <p className="text-red-600 text-sm mb-3">{error}</p>}
            {phone.length > 0 && phone.length < 10 && (
              <p className="text-amber-600 text-sm mb-3">Enter a valid 10-digit mobile number</p>
            )}
            <button
              onClick={sendOtp}
              disabled={loading || phone.length !== 10}
              className="btn btn-primary w-full"
            >
              {loading ? 'Sending...' : 'Send OTP'}
            </button>
          </div>
        )}

        {/* OTP */}
        {step === 'otp' && (
          <div className="bg-white rounded-lg border border-[#E5E7EB] p-6">
            <button onClick={() => setStep('phone')} className="text-[#2563EB] text-sm font-medium mb-4">
              ← Back
            </button>
            <h2 className="text-xl font-bold text-[#111827] mb-1">Enter OTP</h2>
            <p className="text-[#6B7280] text-sm mb-6">Sent to +91 {phone}</p>
            <input
              type="tel"
              inputMode="numeric"
              maxLength={6}
              placeholder="• • • • • •"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
              onKeyDown={(e) => e.key === 'Enter' && verifyOtp()}
              className="w-full border border-[#E5E7EB] rounded-lg px-4 py-3 text-center text-2xl tracking-widest focus:outline-none focus:ring-2 focus:ring-[#2563EB] mb-4 text-[#111827]"
              autoFocus
            />
            {error && <p className="text-red-600 text-sm mb-3">{error}</p>}
            <button
              onClick={verifyOtp}
              disabled={loading || otp.length !== 6}
              className="btn btn-primary w-full mb-3"
            >
              {loading ? 'Verifying...' : 'Verify & Continue'}
            </button>
            <div className="text-center">
              {countdown > 0 ? (
                <span className="text-[#6B7280] text-sm">Resend in {countdown}s</span>
              ) : (
                <button onClick={sendOtp} className="text-[#2563EB] text-sm font-medium flex items-center gap-1 mx-auto">
                  <RefreshCw size={14} /> Resend OTP
                </button>
              )}
            </div>
          </div>
        )}

        {/* Name (new users) */}
        {step === 'name' && (
          <div className="bg-white rounded-lg border border-[#E5E7EB] p-6">
            <h2 className="text-xl font-bold text-[#111827] mb-1 text-center">What's your name?</h2>
            <p className="text-[#6B7280] text-sm mb-6 text-center">Shown to people you connect with</p>
            <input
              type="text"
              placeholder="e.g. Ravi Kumar"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && saveName()}
              className="input-field mb-4"
              autoFocus
            />
            {error && <p className="text-red-600 text-sm mb-3">{error}</p>}
            <button onClick={saveName} disabled={loading} className="btn btn-primary w-full">
              {loading ? 'Saving...' : 'Get Started'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <LoginContent />
    </Suspense>
  );
}

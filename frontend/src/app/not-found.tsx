import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#F9FAFB] flex items-center justify-center">
      <div className="card p-8 max-w-md text-center">
        <h1 className="text-4xl font-bold text-[#111827] mb-2">404</h1>
        <p className="text-lg font-semibold text-[#111827] mb-2">Page Not Found</p>
        <p className="text-[#6B7280] mb-6">The page you're looking for doesn't exist.</p>
        <Link href="/" className="btn btn-primary">
          Go Home
        </Link>
      </div>
    </div>
  );
}

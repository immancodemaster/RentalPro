'use client';

import { useEffect } from 'react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-screen bg-[#F9FAFB] flex items-center justify-center">
      <div className="card p-8 max-w-md text-center">
        <h1 className="text-4xl font-bold text-[#111827] mb-4">Oops!</h1>
        <p className="text-[#6B7280] mb-6">Something went wrong. Please try again.</p>
        <button
          onClick={reset}
          className="btn btn-primary"
        >
          Try Again
        </button>
      </div>
    </div>
  );
}

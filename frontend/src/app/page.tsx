'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';

export default function Home() {
  const { user, loading, isAuthenticated } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (isAuthenticated && user) {
        if (user.role === 'ADMIN') {
          router.replace('/admin/dashboard');
        } else {
          router.replace('/student/dashboard');
        }
      } else {
        router.replace('/auth/login');
      }
    }
  }, [loading, isAuthenticated, user, router]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-slate-950">
      <div className="flex flex-col items-center space-y-4">
        <div className="w-12 h-12 rounded-full border-4 border-slate-900 border-t-blue-500 animate-spin" />
        <span className="text-sm font-medium text-slate-500 tracking-wider">Redirecting...</span>
      </div>
    </div>
  );
}

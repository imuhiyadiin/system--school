'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: ('ADMIN' | 'STUDENT')[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, allowedRoles }) => {
  const { user, loading, isAuthenticated } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (!isAuthenticated) {
        router.replace('/auth/login');
      } else if (allowedRoles && user && !allowedRoles.includes(user.role)) {
        // Role mismatch: redirect to their respective home
        if (user.role === 'ADMIN') {
          router.replace('/admin/dashboard');
        } else {
          router.replace('/student/dashboard');
        }
      }
    }
  }, [loading, isAuthenticated, user, allowedRoles, router]);

  if (loading || !isAuthenticated || (allowedRoles && user && !allowedRoles.includes(user.role))) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-950 text-slate-100">
        <div className="relative flex items-center justify-center">
          {/* Animated Spinner Rings */}
          <div className="w-16 h-16 rounded-full border-4 border-slate-900 border-t-blue-500 animate-spin" />
          <div className="absolute w-10 h-10 rounded-full border-4 border-slate-900 border-b-blue-400 animate-spin animate-reverse" />
        </div>
        <span className="mt-6 text-sm font-semibold tracking-wider text-slate-400 uppercase animate-pulse">
          Securing Session...
        </span>
      </div>
    );
  }

  return <>{children}</>;
};

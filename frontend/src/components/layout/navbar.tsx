'use client';

import React from 'react';
import { useAuth } from '@/lib/auth';
import { User, Bell } from 'lucide-react';
import { usePathname } from 'next/navigation';

export const Navbar: React.FC = () => {
  const { user } = useAuth();
  const pathname = usePathname();

  if (!user) return null;

  const getPageTitle = () => {
    const parts = pathname.split('/');
    const page = parts[parts.length - 1];
    if (!page || page === 'dashboard') return 'Dashboard Overview';
    return page.charAt(0).toUpperCase() + page.slice(1).replace('-', ' ');
  };

  return (
    <header className="sticky top-0 z-20 flex h-16 w-full items-center justify-between border-b border-slate-900 bg-slate-950/60 backdrop-blur-md px-6 lg:px-8">
      {/* Title */}
      <div>
        <h2 className="text-lg font-bold text-white tracking-wide">{getPageTitle()}</h2>
      </div>

      {/* Profile & Notifications */}
      <div className="flex items-center space-x-4 pl-12 lg:pl-0">
        {/* Simple Notification Dot */}
        <button className="relative p-2 text-slate-400 hover:text-white transition-colors rounded-lg hover:bg-slate-900/50">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-blue-500" />
        </button>

        {/* User Card */}
        <div className="flex items-center space-x-3 px-3 py-1.5 rounded-lg border border-slate-900 bg-slate-900/20">
          <div className="p-1.5 rounded-full bg-slate-800 text-slate-300">
            <User className="w-4 h-4" />
          </div>
          <div className="hidden sm:flex flex-col text-left">
            <span className="text-xs font-bold text-slate-200">{user.fullName}</span>
            <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">{user.role}</span>
          </div>
        </div>
      </div>
    </header>
  );
};

'use client';

import React from 'react';
import { useAuth } from '@/lib/auth';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { User, Shield, IdentificationCard, Landmark } from 'lucide-react';

export default function StudentProfilePage() {
  const { user } = useAuth();

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-white tracking-wide">My Profile</h1>
        <p className="text-sm text-slate-400">Manage your student portal account details.</p>
      </div>

      {/* Profile Card */}
      <Card>
        <CardHeader className="border-b border-slate-900 pb-4">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 rounded-full bg-blue-600/10 border border-blue-500/20 text-blue-500 flex items-center justify-center">
              <User className="w-8 h-8" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white tracking-wide">{user?.fullName}</h2>
              <p className="text-sm text-slate-500 font-semibold uppercase tracking-wider mt-0.5">@{user?.username}</p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Full Name */}
            <div className="flex items-start space-x-3 p-3.5 rounded-lg bg-slate-900/40 border border-slate-800">
              <div className="p-2 rounded-lg bg-slate-800 text-slate-400">
                <User className="w-5 h-5" />
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Full Name</span>
                <span className="text-sm font-bold text-white mt-0.5">{user?.fullName}</span>
              </div>
            </div>

            {/* Username */}
            <div className="flex items-start space-x-3 p-3.5 rounded-lg bg-slate-900/40 border border-slate-800">
              <div className="p-2 rounded-lg bg-slate-800 text-slate-400">
                <Shield className="w-5 h-5" />
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Username</span>
                <span className="text-sm font-bold text-white mt-0.5">@{user?.username}</span>
              </div>
            </div>

            {/* Student ID */}
            <div className="flex items-start space-x-3 p-3.5 rounded-lg bg-slate-900/40 border border-slate-800">
              <div className="p-2 rounded-lg bg-slate-800 text-slate-400">
                {/* Fallback to user icon if Lucide version doesn't support IdentificationCard */}
                <IdentificationCard className="w-5 h-5" />
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Student ID</span>
                <span className="text-sm font-bold text-white mt-0.5">{user?.studentProfile?.studentId || 'N/A'}</span>
              </div>
            </div>

            {/* Class Name */}
            <div className="flex items-start space-x-3 p-3.5 rounded-lg bg-slate-900/40 border border-slate-800">
              <div className="p-2 rounded-lg bg-slate-800 text-slate-400">
                <Landmark className="w-5 h-5" />
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Assigned Class</span>
                <span className="text-sm font-bold text-white mt-0.5">{user?.studentProfile?.className || 'N/A'}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

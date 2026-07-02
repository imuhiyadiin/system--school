'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth';
import {
  Home,
  BookOpen,
  Award,
  User,
  Users,
  BarChart2,
  LogOut,
  Menu,
  X,
  GraduationCap
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  if (!user) return null;

  const role = user.role;

  const adminMenu = [
    { name: 'Dashboard', path: '/admin/dashboard', icon: Home },
    { name: 'Students', path: '/admin/students', icon: Users },
    { name: 'Assessments', path: '/admin/assessments', icon: BookOpen },
    { name: 'Exams', path: '/admin/exams', icon: Award },
    { name: 'Reports', path: '/admin/reports', icon: BarChart2 },
  ];

  const studentMenu = [
    { name: 'Dashboard', path: '/student/dashboard', icon: Home },
    { name: 'Assessments', path: '/student/assessment', icon: BookOpen },
    { name: 'Exam Results', path: '/student/exam-results', icon: Award },
    { name: 'Profile', path: '/student/profile', icon: User },
  ];

  const menuItems = role === 'ADMIN' ? adminMenu : studentMenu;

  return (
    <>
      {/* Mobile Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="lg:hidden fixed top-4 left-4 z-40 p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white"
      >
        {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {/* Sidebar Backdrop on Mobile */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="lg:hidden fixed inset-0 z-30 bg-slate-950/60 backdrop-blur-sm"
        />
      )}

      {/* Sidebar Panel */}
      <aside
        className={`fixed top-0 left-0 z-30 h-full w-64 border-r border-slate-800/80 bg-slate-950/80 backdrop-blur-md transition-transform duration-300 flex flex-col justify-between ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Upper Brand / Menu */}
        <div>
          {/* Brand Logo */}
          <div className="flex items-center space-x-3 px-6 py-6 border-b border-slate-900">
            <div className="p-2 rounded-lg bg-blue-600/10 border border-blue-500/20 text-blue-500">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-bold text-white tracking-wide text-sm">SYSTEM SCHOOL</h1>
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{role} Portal</span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="px-4 py-6 space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.path;

              return (
                <Link
                  key={item.path}
                  href={item.path}
                  onClick={() => setIsOpen(false)}
                  className={`flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-semibold tracking-wide transition-all duration-200 ${
                    isActive
                      ? 'bg-blue-600/10 text-blue-400 border-l-2 border-blue-500'
                      : 'text-slate-400 hover:bg-slate-900/50 hover:text-slate-200'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Lower Logout / Profile */}
        <div className="p-4 border-t border-slate-900">
          <div className="flex items-center justify-between mb-4 px-2">
            <div className="flex flex-col">
              <span className="text-sm font-bold text-white truncate max-w-[130px]">{user.fullName}</span>
              <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">{user.username}</span>
            </div>
          </div>
          <button
            onClick={() => {
              setIsOpen(false);
              logout();
            }}
            className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-semibold text-red-400 hover:bg-red-950/20 hover:text-red-300 transition-all duration-200"
          >
            <LogOut className="w-5 h-5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
};

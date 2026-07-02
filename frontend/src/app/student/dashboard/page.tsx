'use client';

import React from 'react';
import { useAuth } from '@/lib/auth';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { BookOpen, Award, User, Percent, ArrowUpRight } from 'lucide-react';
import Link from 'next/link';

interface Assessment {
  id: string;
  subject: string;
  assessmentName: string;
  score: number;
  grade: string;
  date: string;
}

export default function StudentDashboard() {
  const { user } = useAuth();

  // Fetch assessments for the student
  const { data: response, isLoading } = useQuery({
    queryKey: ['assessments', 'student'],
    queryFn: async () => {
      const res = await api.get('/assessments');
      return res.data;
    },
  });

  const assessments: Assessment[] = response?.data || [];

  // Calculate statistics
  const totalAssessments = assessments.length;
  const averageScore = totalAssessments
    ? (assessments.reduce((acc, curr) => acc + curr.score, 0) / totalAssessments).toFixed(1)
    : '0.0';

  // Count top grades (A or B)
  const topGrades = assessments.filter((a) => ['A', 'B'].includes(a.grade)).length;

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 p-6 lg:p-8 text-white shadow-xl shadow-blue-900/10">
        <h1 className="text-2xl lg:text-3xl font-extrabold tracking-wide">
          Welcome back, {user?.fullName}!
        </h1>
        <p className="mt-2 text-blue-100 max-w-xl text-sm lg:text-base">
          Track your grades, exam details, and class assessments in real-time. Keep up the great work!
        </p>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Profile Card */}
        <Card className="md:col-span-1">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <User className="w-5 h-5 text-blue-500" />
              <span>My Profile</span>
            </CardTitle>
            <CardDescription>Academic registration details.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col space-y-1.5 p-3 rounded-lg bg-slate-900/60 border border-slate-800">
              <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Full Name</span>
              <span className="text-sm font-bold text-white">{user?.fullName}</span>
            </div>
            <div className="flex flex-col space-y-1.5 p-3 rounded-lg bg-slate-900/60 border border-slate-800">
              <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Student ID</span>
              <span className="text-sm font-bold text-white">{user?.studentProfile?.studentId || 'N/A'}</span>
            </div>
            <div className="flex flex-col space-y-1.5 p-3 rounded-lg bg-slate-900/60 border border-slate-800">
              <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Classroom</span>
              <span className="text-sm font-bold text-white">{user?.studentProfile?.className || 'N/A'}</span>
            </div>
            <div className="flex flex-col space-y-1.5 p-3 rounded-lg bg-slate-900/60 border border-slate-800">
              <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Username</span>
              <span className="text-sm font-bold text-white">@{user?.username}</span>
            </div>
          </CardContent>
        </Card>

        {/* Statistics & Activity Grid */}
        <div className="md:col-span-2 space-y-6">
          
          {/* Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <Card>
              <CardContent className="pt-6 flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Assessments</span>
                  <h3 className="text-2xl font-bold text-white mt-1">{isLoading ? '...' : totalAssessments}</h3>
                </div>
                <div className="p-3 rounded-lg bg-blue-500/10 text-blue-500 border border-blue-500/20">
                  <BookOpen className="w-5 h-5" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6 flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Average Score</span>
                  <h3 className="text-2xl font-bold text-white mt-1">{isLoading ? '...' : `${averageScore}%`}</h3>
                </div>
                <div className="p-3 rounded-lg bg-indigo-500/10 text-indigo-500 border border-indigo-500/20">
                  <Percent className="w-5 h-5" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6 flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Top Grades</span>
                  <h3 className="text-2xl font-bold text-white mt-1">{isLoading ? '...' : topGrades}</h3>
                </div>
                <div className="p-3 rounded-lg bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                  <Award className="w-5 h-5" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Recent Activity */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div>
                <CardTitle className="text-lg">Recent Assessments</CardTitle>
                <CardDescription>Your latest academic assessment submissions.</CardDescription>
              </div>
              <Link
                href="/student/assessment"
                className="text-xs font-semibold text-blue-500 hover:text-blue-400 flex items-center hover:underline"
              >
                <span>View all</span>
                <ArrowUpRight className="w-3.5 h-3.5 ml-0.5" />
              </Link>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-3 py-2">
                  <div className="h-10 bg-slate-900/60 border border-slate-800 rounded-lg animate-pulse" />
                  <div className="h-10 bg-slate-900/60 border border-slate-800 rounded-lg animate-pulse" />
                </div>
              ) : assessments.length === 0 ? (
                <div className="text-center py-6 text-slate-500 text-sm">
                  No assessments found yet.
                </div>
              ) : (
                <div className="divide-y divide-slate-800/60">
                  {assessments.slice(0, 3).map((item) => (
                    <div key={item.id} className="flex justify-between items-center py-3.5">
                      <div>
                        <h4 className="text-sm font-bold text-white">{item.assessmentName}</h4>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {item.subject} • {new Date(item.date).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex items-center space-x-4">
                        <span className="text-sm font-semibold text-slate-300">{item.score}%</span>
                        <span className="px-2.5 py-1 text-xs font-bold rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20">
                          Grade {item.grade}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

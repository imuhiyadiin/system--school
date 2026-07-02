'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Users, BookOpen, Award, Bell } from 'lucide-react';

export default function AdminDashboard() {
  // Fetch students count
  const { data: studentsResponse, isLoading: loadingStudents } = useQuery({
    queryKey: ['students'],
    queryFn: async () => {
      const res = await api.get('/students');
      return res.data;
    },
  });

  // Fetch assessments count
  const { data: assessmentsResponse, isLoading: loadingAssessments } = useQuery({
    queryKey: ['assessments'],
    queryFn: async () => {
      const res = await api.get('/assessments');
      return res.data;
    },
  });

  // Fetch exams count
  const { data: examsResponse, isLoading: loadingExams } = useQuery({
    queryKey: ['exams'],
    queryFn: async () => {
      const res = await api.get('/exams');
      return res.data;
    },
  });

  const totalStudents = studentsResponse?.data?.total || 0;
  const totalAssessments = assessmentsResponse?.data?.length || 0;
  const totalExams = examsResponse?.data?.length || 0;

  const assessments = assessmentsResponse?.data || [];
  const exams = examsResponse?.data || [];

  // Combine recent items to simulate recent activities
  const recentActivities = [
    ...assessments.slice(0, 3).map((a: any) => ({
      id: `a-${a.id}`,
      type: 'Assessment Added',
      title: `${a.assessmentName} (${a.score}%)`,
      description: `Subject: ${a.subject} linked to student ${a.student?.user?.fullName || 'Student'}`,
      date: new Date(a.date),
    })),
    ...exams.slice(0, 3).map((e: any) => ({
      id: `e-${e.id}`,
      type: 'Exam Recorded',
      title: `${e.subject} Result (${e.marks}%)`,
      description: `Academic Year ${e.academicYear} linked to student ${e.student?.user?.fullName || 'Student'}`,
      date: new Date(e.createdAt),
    })),
  ].sort((a, b) => b.date.getTime() - a.date.getTime()).slice(0, 5);

  const isLoading = loadingStudents || loadingAssessments || loadingExams;

  return (
    <div className="space-y-6">
      {/* Welcome Message */}
      <div>
        <h1 className="text-2xl font-bold text-white tracking-wide">Admin Control Center</h1>
        <p className="text-sm text-slate-400">Monitor school metrics, manage accounts, and assign continuous grade records.</p>
      </div>

      {/* Widgets Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {/* Total Students */}
        <Card>
          <CardContent className="pt-6 flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Students</span>
              <h3 className="text-2xl font-bold text-white mt-1">{isLoading ? '...' : totalStudents}</h3>
            </div>
            <div className="p-3 rounded-lg bg-blue-500/10 text-blue-500 border border-blue-500/20">
              <Users className="w-6 h-6" />
            </div>
          </CardContent>
        </Card>

        {/* Total Assessments */}
        <Card>
          <CardContent className="pt-6 flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Assessments Logged</span>
              <h3 className="text-2xl font-bold text-white mt-1">{isLoading ? '...' : totalAssessments}</h3>
            </div>
            <div className="p-3 rounded-lg bg-indigo-500/10 text-indigo-500 border border-indigo-500/20">
              <BookOpen className="w-6 h-6" />
            </div>
          </CardContent>
        </Card>

        {/* Total Exams */}
        <Card>
          <CardContent className="pt-6 flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider font-medium">Exam Records</span>
              <h3 className="text-2xl font-bold text-white mt-1">{isLoading ? '...' : totalExams}</h3>
            </div>
            <div className="p-3 rounded-lg bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
              <Award className="w-6 h-6" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity Section */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Recent Administrative Activity</CardTitle>
          <CardDescription>A live log of academic records entered into the system.</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3 py-2 animate-pulse">
              <div className="h-10 bg-slate-900 border border-slate-800 rounded-lg" />
              <div className="h-10 bg-slate-900 border border-slate-800 rounded-lg" />
            </div>
          ) : recentActivities.length === 0 ? (
            <div className="text-center py-8 text-slate-500 text-sm">
              No recent activities found. Create students, assessments, or exams to populate the feed.
            </div>
          ) : (
            <div className="relative border-l-2 border-slate-800 ml-4 pl-6 space-y-6">
              {recentActivities.map((act) => (
                <div key={act.id} className="relative">
                  {/* Activity Indicator Dot */}
                  <span className="absolute -left-[31px] top-1 p-1 rounded-full bg-slate-950 border-2 border-blue-500 text-blue-500">
                    <Bell className="w-2.5 h-2.5" />
                  </span>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      {act.type} • {act.date.toLocaleDateString()}
                    </span>
                    <h4 className="text-sm font-bold text-white mt-0.5">{act.title}</h4>
                    <p className="text-xs text-slate-400 mt-1">{act.description}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

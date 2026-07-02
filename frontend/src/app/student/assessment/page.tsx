'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { BookOpen, Search, Inbox } from 'lucide-react';

interface Assessment {
  id: string;
  subject: string;
  assessmentName: string;
  score: number;
  grade: string;
  date: string;
}

export default function StudentAssessmentPage() {
  const [search, setSearch] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('All');

  // Fetch assessments for the student
  const { data: response, isLoading } = useQuery({
    queryKey: ['assessments', 'student'],
    queryFn: async () => {
      const res = await api.get('/assessments');
      return res.data;
    },
  });

  const assessments: Assessment[] = response?.data || [];

  // Get unique subjects list for filter dropdown
  const subjects = ['All', ...Array.from(new Set(assessments.map((a) => a.subject)))];

  // Search & Filter Logic
  const filteredAssessments = assessments.filter((item) => {
    const matchesSearch =
      item.assessmentName.toLowerCase().includes(search.toLowerCase()) ||
      item.subject.toLowerCase().includes(search.toLowerCase());
    
    const matchesSubject = subjectFilter === 'All' || item.subject === subjectFilter;

    return matchesSearch && matchesSubject;
  });

  return (
    <div className="space-y-6">
      {/* Header Info */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-wide">Assessments</h1>
          <p className="text-sm text-slate-400">View and track all continuous assessment grades.</p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <Card className="p-4 bg-slate-950/40 border border-slate-900/60">
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <div className="relative w-full sm:w-72">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-500">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              placeholder="Search assessment or subject..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 pr-4 h-10 w-full rounded-lg border border-slate-800 bg-slate-900/60 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex items-center space-x-2 w-full sm:w-auto">
            <label className="text-xs text-slate-500 font-semibold uppercase tracking-wider shrink-0">Subject:</label>
            <select
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              className="h-10 px-3 w-full sm:w-48 rounded-lg border border-slate-800 bg-slate-900/60 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {subjects.map((subj) => (
                <option key={subj} value={subj} className="bg-slate-950 text-slate-100">
                  {subj}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      {/* Table Content */}
      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-12 space-y-4">
              <div className="h-12 bg-slate-900/60 border border-slate-800 rounded-lg animate-pulse" />
              <div className="h-12 bg-slate-900/60 border border-slate-800 rounded-lg animate-pulse" />
              <div className="h-12 bg-slate-900/60 border border-slate-800 rounded-lg animate-pulse" />
            </div>
          ) : filteredAssessments.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="p-4 rounded-full bg-slate-900 text-slate-600 border border-slate-800 mb-4">
                <Inbox className="w-8 h-8" />
              </div>
              <h3 className="text-base font-bold text-slate-300">No assessments found</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-xs">
                {assessments.length === 0
                  ? "You haven't been assigned any continuous assessments yet."
                  : "No assessments match your current search queries or filters."}
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Subject</TableHead>
                  <TableHead>Assessment Name</TableHead>
                  <TableHead>Score</TableHead>
                  <TableHead>Grade</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAssessments.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-semibold text-slate-200">
                      <div className="flex items-center space-x-2.5">
                        <span className="p-1.5 rounded-lg bg-blue-500/10 text-blue-500 border border-blue-500/20">
                          <BookOpen className="w-4 h-4" />
                        </span>
                        <span>{item.subject}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-slate-300">{item.assessmentName}</TableCell>
                    <TableCell className="font-bold text-slate-100">{item.score}%</TableCell>
                    <TableCell>
                      <span className="px-2.5 py-1 text-xs font-bold rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20">
                        {item.grade}
                      </span>
                    </TableCell>
                    <TableCell className="text-slate-400 text-xs">
                      {new Date(item.date).toLocaleDateString()}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

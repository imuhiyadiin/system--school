'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Award, Inbox, MessageSquare } from 'lucide-react';

interface ExamResult {
  id: string;
  academicYear: string;
  subject: string;
  marks: number;
  grade: string;
  position: number;
  remarks: string;
}

export default function StudentExamResultsPage() {
  const years = ['2023', '2024', '2025', '2026'];
  const [activeYear, setActiveYear] = useState('2026');

  // Fetch exam results for the student
  const { data: response, isLoading } = useQuery({
    queryKey: ['exams', 'student'],
    queryFn: async () => {
      const res = await api.get('/exams');
      return res.data;
    },
  });

  const exams: ExamResult[] = response?.data || [];

  // Filter exams by the active year tab
  const filteredExams = exams.filter((exam) => exam.academicYear === activeYear);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white tracking-wide">Exam Results</h1>
        <p className="text-sm text-slate-400">View official term exam reports and positions grouped by year.</p>
      </div>

      {/* Tabs Selector */}
      <div className="flex border-b border-slate-900 overflow-x-auto space-x-2">
        {years.map((year) => {
          const isActive = activeYear === year;
          return (
            <button
              key={year}
              onClick={() => setActiveYear(year)}
              className={`px-6 py-3 text-sm font-semibold tracking-wide border-b-2 transition-all duration-200 shrink-0 ${
                isActive
                  ? 'border-blue-500 text-blue-400 font-bold bg-blue-500/5'
                  : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900/20'
              }`}
            >
              Academic Year {year}
            </button>
          );
        })}
      </div>

      {/* Table Content */}
      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-12 space-y-4">
              <div className="h-12 bg-slate-900/60 border border-slate-800 rounded-lg animate-pulse" />
              <div className="h-12 bg-slate-900/60 border border-slate-800 rounded-lg animate-pulse" />
            </div>
          ) : filteredExams.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="p-4 rounded-full bg-slate-900 text-slate-600 border border-slate-800 mb-4">
                <Inbox className="w-8 h-8" />
              </div>
              <h3 className="text-base font-bold text-slate-300">No exam results</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-xs">
                No official exam records found for the academic year {activeYear}.
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Subject</TableHead>
                  <TableHead>Marks</TableHead>
                  <TableHead>Grade</TableHead>
                  <TableHead>Class Position</TableHead>
                  <TableHead>Teacher Remarks</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredExams.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-semibold text-slate-200">
                      <div className="flex items-center space-x-2.5">
                        <span className="p-1.5 rounded-lg bg-blue-500/10 text-blue-500 border border-blue-500/20">
                          <Award className="w-4 h-4" />
                        </span>
                        <span>{item.subject}</span>
                      </div>
                    </TableCell>
                    <TableCell className="font-bold text-slate-100">{item.marks}%</TableCell>
                    <TableCell>
                      <span className="px-2.5 py-1 text-xs font-bold rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20">
                        {item.grade}
                      </span>
                    </TableCell>
                    <TableCell className="text-slate-300 font-medium">#{item.position}</TableCell>
                    <TableCell className="text-slate-400 max-w-xs text-xs">
                      <div className="flex items-start space-x-2">
                        <MessageSquare className="w-4 h-4 shrink-0 text-slate-600 mt-0.5" />
                        <span>{item.remarks}</span>
                      </div>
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

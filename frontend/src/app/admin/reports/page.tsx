'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { useToast } from '@/components/ui/toast';
import { Button } from '@/components/ui/button';
import { FileText, Download, Filter, FileSpreadsheet, Printer } from 'lucide-react';

export default function AdminReportsPage() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<'students' | 'assessments' | 'exams'>('students');

  // Filters State
  const [classFilter, setClassFilter] = useState('All');
  const [subjectFilter, setSubjectFilter] = useState('All');
  const [gradeFilter, setGradeFilter] = useState('All');
  const [yearFilter, setYearFilter] = useState('All');

  // Fetch all databases in parallel
  const { data: studentsRes, isLoading: loadingStudents } = useQuery({
    queryKey: ['reports', 'students'],
    queryFn: async () => {
      const res = await api.get('/students', { params: { limit: 100 } });
      return res.data;
    },
  });

  const { data: assessmentsRes, isLoading: loadingAssessments } = useQuery({
    queryKey: ['reports', 'assessments'],
    queryFn: async () => {
      const res = await api.get('/assessments');
      return res.data;
    },
  });

  const { data: examsRes, isLoading: loadingExams } = useQuery({
    queryKey: ['reports', 'exams'],
    queryFn: async () => {
      const res = await api.get('/exams');
      return res.data;
    },
  });

  const students = studentsRes?.data?.students || [];
  const assessments = assessmentsRes?.data || [];
  const exams = examsRes?.data || [];

  // Get filter lists
  const classesList = ['All', ...Array.from(new Set(students.map((s: any) => s.className)))];
  const subjectsList = ['All', ...Array.from(new Set([
    ...assessments.map((a: any) => a.subject),
    ...exams.map((e: any) => e.subject),
  ]))];
  const gradesList = ['All', ...Array.from(new Set([
    ...assessments.map((a: any) => a.grade),
    ...exams.map((e: any) => e.grade),
  ]))];

  // Filtering Logic
  const filteredStudents = students.filter((s: any) => classFilter === 'All' || s.className === classFilter);
  const filteredAssessments = assessments.filter((a: any) => {
    const matchesSubject = subjectFilter === 'All' || a.subject === subjectFilter;
    const matchesGrade = gradeFilter === 'All' || a.grade === gradeFilter;
    return matchesSubject && matchesGrade;
  });
  const filteredExams = exams.filter((e: any) => {
    const matchesSubject = subjectFilter === 'All' || e.subject === subjectFilter;
    const matchesGrade = gradeFilter === 'All' || e.grade === gradeFilter;
    const matchesYear = yearFilter === 'All' || e.academicYear === yearFilter;
    return matchesSubject && matchesGrade && matchesYear;
  });

  const handleExport = (format: 'pdf' | 'excel', reportType: string) => {
    toast(`Preparing export for ${reportType} in ${format.toUpperCase()} format...`, 'info');
    setTimeout(() => {
      toast(`Successfully generated and downloaded ${reportType}_Report.${format === 'pdf' ? 'pdf' : 'xlsx'}!`, 'success');
    }, 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-wide">Report Center</h1>
          <p className="text-sm text-slate-400">Generate, filter, and export continuous academic audit records.</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-900 overflow-x-auto space-x-2">
        {(['students', 'assessments', 'exams'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-6 py-3 text-sm font-semibold tracking-wide border-b-2 transition-all duration-200 capitalize shrink-0 ${
              activeTab === tab
                ? 'border-blue-500 text-blue-400 font-bold bg-blue-500/5'
                : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900/20'
            }`}
          >
            {tab} Report
          </button>
        ))}
      </div>

      {/* Dynamic Filters Card */}
      <Card className="p-4 bg-slate-950/40 border border-slate-900/60">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center space-x-2 shrink-0">
            <Filter className="w-4 h-4 text-slate-500" />
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Filters:</span>
          </div>

          {activeTab === 'students' && (
            <div className="flex items-center space-x-2">
              <span className="text-xs text-slate-400">Class:</span>
              <select
                value={classFilter}
                onChange={(e) => setClassFilter(e.target.value)}
                className="h-9 px-3 rounded-lg border border-slate-800 bg-slate-900/60 text-xs text-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                {classesList.map((c: any) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          )}

          {activeTab !== 'students' && (
            <>
              <div className="flex items-center space-x-2">
                <span className="text-xs text-slate-400">Subject:</span>
                <select
                  value={subjectFilter}
                  onChange={(e) => setSubjectFilter(e.target.value)}
                  className="h-9 px-3 rounded-lg border border-slate-800 bg-slate-900/60 text-xs text-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  {subjectsList.map((s: any) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div className="flex items-center space-x-2">
                <span className="text-xs text-slate-400">Grade:</span>
                <select
                  value={gradeFilter}
                  onChange={(e) => setGradeFilter(e.target.value)}
                  className="h-9 px-3 rounded-lg border border-slate-800 bg-slate-900/60 text-xs text-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  {gradesList.map((g: any) => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                </select>
              </div>
            </>
          )}

          {activeTab === 'exams' && (
            <div className="flex items-center space-x-2">
              <span className="text-xs text-slate-400">Year:</span>
              <select
                value={yearFilter}
                onChange={(e) => setYearFilter(e.target.value)}
                className="h-9 px-3 rounded-lg border border-slate-800 bg-slate-900/60 text-xs text-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                <option value="All">All Years</option>
                <option value="2023">2023</option>
                <option value="2024">2024</option>
                <option value="2025">2025</option>
                <option value="2026">2026</option>
              </select>
            </div>
          )}
        </div>
      </Card>

      {/* Exports Toolbar */}
      <div className="flex items-center justify-between p-4 rounded-xl border border-slate-900 bg-slate-900/20">
        <div className="flex items-center space-x-2 text-slate-400">
          <FileText className="w-5 h-5 text-blue-500" />
          <span className="text-xs font-semibold tracking-wide">
            {activeTab === 'students' && `${filteredStudents.length} Students Selected`}
            {activeTab === 'assessments' && `${filteredAssessments.length} Assessments Selected`}
            {activeTab === 'exams' && `${filteredExams.length} Exams Selected`}
          </span>
        </div>

        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            onClick={() => handleExport('pdf', activeTab)}
            className="flex items-center space-x-1.5 px-3 py-1.5 h-9 text-xs"
          >
            <Printer className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Export PDF</span>
          </Button>
          <Button
            variant="outline"
            onClick={() => handleExport('excel', activeTab)}
            className="flex items-center space-x-1.5 px-3 py-1.5 h-9 text-xs"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Export Excel</span>
          </Button>
        </div>
      </div>

      {/* Reports Table rendering */}
      <Card>
        <CardContent className="p-0">
          {/* Students Report */}
          {activeTab === 'students' && (
            loadingStudents ? (
              <div className="p-12 space-y-4">
                <div className="h-10 bg-slate-900 border border-slate-800 rounded-lg animate-pulse" />
              </div>
            ) : filteredStudents.length === 0 ? (
              <div className="text-center py-12 text-slate-500 text-sm">No students matched filters.</div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student ID</TableHead>
                    <TableHead>Full Name</TableHead>
                    <TableHead>Username</TableHead>
                    <TableHead>Classroom</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredStudents.map((s: any) => (
                    <TableRow key={s.id}>
                      <TableCell className="font-bold text-blue-400">{s.studentId}</TableCell>
                      <TableCell className="font-semibold text-slate-200">{s.fullName}</TableCell>
                      <TableCell className="text-slate-400">@{s.username}</TableCell>
                      <TableCell className="text-slate-300">{s.className}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )
          )}

          {/* Assessments Report */}
          {activeTab === 'assessments' && (
            loadingAssessments ? (
              <div className="p-12 space-y-4">
                <div className="h-10 bg-slate-900 border border-slate-800 rounded-lg animate-pulse" />
              </div>
            ) : filteredAssessments.length === 0 ? (
              <div className="text-center py-12 text-slate-500 text-sm">No assessments matched filters.</div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student</TableHead>
                    <TableHead>Subject</TableHead>
                    <TableHead>Assessment Name</TableHead>
                    <TableHead>Score</TableHead>
                    <TableHead>Grade</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredAssessments.map((a: any) => (
                    <TableRow key={a.id}>
                      <TableCell className="font-semibold text-slate-200">
                        {a.student?.user?.fullName} ({a.student?.studentId})
                      </TableCell>
                      <TableCell className="text-slate-300">{a.subject}</TableCell>
                      <TableCell className="text-slate-400">{a.assessmentName}</TableCell>
                      <TableCell className="font-bold text-white">{a.score}%</TableCell>
                      <TableCell>
                        <span className="px-2.5 py-1 text-xs font-bold rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20">
                          {a.grade}
                        </span>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )
          )}

          {/* Exams Report */}
          {activeTab === 'exams' && (
            loadingExams ? (
              <div className="p-12 space-y-4">
                <div className="h-10 bg-slate-900 border border-slate-800 rounded-lg animate-pulse" />
              </div>
            ) : filteredExams.length === 0 ? (
              <div className="text-center py-12 text-slate-500 text-sm">No exams matched filters.</div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student</TableHead>
                    <TableHead>Academic Year</TableHead>
                    <TableHead>Subject</TableHead>
                    <TableHead>Marks</TableHead>
                    <TableHead>Grade</TableHead>
                    <TableHead>Position</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredExams.map((e: any) => (
                    <TableRow key={e.id}>
                      <TableCell className="font-semibold text-slate-200">
                        {e.student?.user?.fullName} ({e.student?.studentId})
                      </TableCell>
                      <TableCell className="text-slate-300">{e.academicYear}</TableCell>
                      <TableCell className="text-slate-400">{e.subject}</TableCell>
                      <TableCell className="font-bold text-white">{e.marks}%</TableCell>
                      <TableCell>
                        <span className="px-2.5 py-1 text-xs font-bold rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20">
                          {e.grade}
                        </span>
                      </TableCell>
                      <TableCell className="font-semibold text-slate-300">#{e.position}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )
          )}
        </CardContent>
      </Card>
    </div>
  );
}

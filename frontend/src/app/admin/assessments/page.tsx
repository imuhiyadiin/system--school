'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { useToast } from '@/components/ui/toast';
import { Search, Plus, Edit2, Trash2, BookOpen } from 'lucide-react';

const formSchema = z.object({
  studentId: z.string().uuid('Please select a student'),
  subject: z.string().min(1, 'Subject is required'),
  assessmentName: z.string().min(1, 'Assessment name is required'),
  score: z.preprocess((val) => Number(val), z.number().min(0, 'Score must be >= 0').max(100, 'Score cannot exceed 100')),
  grade: z.string().min(1, 'Grade is required'),
  date: z.string().optional().or(z.literal('')),
});

type FormData = z.infer<typeof formSchema>;

export default function AdminAssessmentsPage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [search, setSearch] = useState('');
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingAssessment, setEditingAssessment] = useState<any>(null);

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(formSchema),
  });

  // Fetch assessments
  const { data: response, isLoading } = useQuery({
    queryKey: ['assessments', search],
    queryFn: async () => {
      const res = await api.get('/assessments', { params: { search } });
      return res.data;
    },
  });

  // Fetch students for the dropdown assignee selection
  const { data: studentsResponse } = useQuery({
    queryKey: ['students', 'all'],
    queryFn: async () => {
      const res = await api.get('/students', { params: { limit: 100 } });
      return res.data;
    },
  });

  const assessments = response?.data || [];
  const students = studentsResponse?.data?.students || [];

  // Create mutation
  const createMutation = useMutation({
    mutationFn: (data: FormData) => {
      const payload = { ...data, date: data.date ? new Date(data.date).toISOString() : undefined };
      return api.post('/assessments', payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assessments'] });
      toast('Assessment record logged successfully!', 'success');
      setIsAddOpen(false);
      reset();
    },
    onError: (err: any) => {
      const msg = err.response?.data?.message || 'Failed to log assessment';
      toast(msg, 'error');
    },
  });

  // Edit mutation
  const editMutation = useMutation({
    mutationFn: (data: FormData) => {
      const payload = { ...data, date: data.date ? new Date(data.date).toISOString() : undefined };
      return api.put(`/assessments/${editingAssessment.id}`, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assessments'] });
      toast('Assessment updated successfully!', 'success');
      setIsEditOpen(false);
      setEditingAssessment(null);
      reset();
    },
    onError: (err: any) => {
      const msg = err.response?.data?.message || 'Failed to update assessment';
      toast(msg, 'error');
    },
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/assessments/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assessments'] });
      toast('Assessment record deleted', 'success');
    },
    onError: (err: any) => {
      const msg = err.response?.data?.message || 'Failed to delete record';
      toast(msg, 'error');
    },
  });

  const handleOpenEdit = (item: any) => {
    setEditingAssessment(item);
    setValue('studentId', item.studentId);
    setValue('subject', item.subject);
    setValue('assessmentName', item.assessmentName);
    setValue('score', item.score);
    setValue('grade', item.grade);
    setValue('date', item.date ? new Date(item.date).toISOString().split('T')[0] : '');
    setIsEditOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this assessment record?')) {
      deleteMutation.mutate(id);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-wide">Continuous Assessments</h1>
          <p className="text-sm text-slate-400">Log and manage student continuous assessment scores.</p>
        </div>
        <Button onClick={() => { reset(); setIsAddOpen(true); }} className="flex items-center space-x-2 shrink-0 self-start sm:self-auto">
          <Plus className="w-4 h-4" />
          <span>New Assessment</span>
        </Button>
      </div>

      {/* Filter Bar */}
      <Card className="p-4 bg-slate-950/40 border border-slate-900/60">
        <div className="relative max-w-sm w-full">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-500">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder="Search by assessment name, subject..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 pr-4 h-10 w-full rounded-lg border border-slate-800 bg-slate-900/60 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </Card>

      {/* Grid Table */}
      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-12 space-y-4">
              <div className="h-12 bg-slate-900 border border-slate-800 rounded-lg animate-pulse" />
              <div className="h-12 bg-slate-900 border border-slate-800 rounded-lg animate-pulse" />
            </div>
          ) : assessments.length === 0 ? (
            <div className="text-center py-16 text-slate-500 text-sm">
              No assessments logged. Assign one above to start recording grades.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead>Subject</TableHead>
                  <TableHead>Assessment Name</TableHead>
                  <TableHead>Score</TableHead>
                  <TableHead>Grade</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {assessments.map((item: any) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-semibold text-slate-200">
                      <div className="flex flex-col">
                        <span>{item.student?.user?.fullName || 'Unknown Student'}</span>
                        <span className="text-[10px] text-slate-500 font-semibold">{item.student?.studentId || 'N/A'}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="flex items-center space-x-1.5 text-slate-300">
                        <BookOpen className="w-3.5 h-3.5 text-blue-500/80" />
                        <span>{item.subject}</span>
                      </span>
                    </TableCell>
                    <TableCell className="text-slate-300 font-medium">{item.assessmentName}</TableCell>
                    <TableCell className="font-bold text-white">{item.score}%</TableCell>
                    <TableCell>
                      <span className="px-2.5 py-1 text-xs font-bold rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20">
                        {item.grade}
                      </span>
                    </TableCell>
                    <TableCell className="text-xs text-slate-500">{new Date(item.date).toLocaleDateString()}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end space-x-2">
                        <button onClick={() => handleOpenEdit(item)} className="p-2 text-slate-400 hover:text-blue-400 transition-colors hover:bg-slate-900/50 rounded-lg">
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleDelete(item.id)} className="p-2 text-slate-400 hover:text-red-400 transition-colors hover:bg-slate-900/50 rounded-lg">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Add Dialog */}
      <Dialog isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} title="Log Student Assessment">
        <form onSubmit={handleSubmit((data) => createMutation.mutate(data))} className="space-y-4">
          <div className="flex flex-col space-y-1.5 w-full">
            <label className="text-sm font-medium text-slate-300 tracking-wide">Assign To Student</label>
            <select {...register('studentId')} className="h-10 px-3 w-full rounded-lg border border-slate-850 bg-slate-900 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="">Select a student...</option>
              {students.map((student: any) => (
                <option key={student.id} value={student.id} className="bg-slate-950 text-slate-100">
                  {student.fullName} ({student.studentId})
                </option>
              ))}
            </select>
            {errors.studentId && <span className="text-xs font-medium text-red-400 mt-1">{errors.studentId.message}</span>}
          </div>

          <Input label="Subject Name" placeholder="e.g. Mathematics" error={errors.subject?.message} {...register('subject')} />
          <Input label="Assessment Name" placeholder="e.g. Midterm Quiz 1" error={errors.assessmentName?.message} {...register('assessmentName')} />
          <Input label="Score Achieved (%)" type="number" step="0.1" placeholder="e.g. 85" error={errors.score?.message} {...register('score')} />
          <Input label="Grade Assigned" placeholder="e.g. A" error={errors.grade?.message} {...register('grade')} />
          <Input label="Assessment Date" type="date" error={errors.date?.message} {...register('date')} />

          <Button type="submit" className="w-full mt-4" isLoading={createMutation.isPending}>
            Log Assessment
          </Button>
        </form>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog isOpen={isEditOpen} onClose={() => setIsEditOpen(false)} title="Modify Assessment Log">
        <form onSubmit={handleSubmit((data) => editMutation.mutate(data))} className="space-y-4">
          <div className="flex flex-col space-y-1.5 w-full">
            <label className="text-sm font-medium text-slate-300 tracking-wide">Student Assignee</label>
            <select {...register('studentId')} className="h-10 px-3 w-full rounded-lg border border-slate-850 bg-slate-900 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500">
              {students.map((student: any) => (
                <option key={student.id} value={student.id} className="bg-slate-950 text-slate-100">
                  {student.fullName} ({student.studentId})
                </option>
              ))}
            </select>
            {errors.studentId && <span className="text-xs font-medium text-red-400 mt-1">{errors.studentId.message}</span>}
          </div>

          <Input label="Subject Name" placeholder="e.g. Mathematics" error={errors.subject?.message} {...register('subject')} />
          <Input label="Assessment Name" placeholder="e.g. Midterm Quiz 1" error={errors.assessmentName?.message} {...register('assessmentName')} />
          <Input label="Score Achieved (%)" type="number" step="0.1" placeholder="e.g. 85" error={errors.score?.message} {...register('score')} />
          <Input label="Grade Assigned" placeholder="e.g. A" error={errors.grade?.message} {...register('grade')} />
          <Input label="Assessment Date" type="date" error={errors.date?.message} {...register('date')} />

          <Button type="submit" className="w-full mt-4" isLoading={editMutation.isPending}>
            Save Changes
          </Button>
        </form>
      </Dialog>
    </div>
  );
}

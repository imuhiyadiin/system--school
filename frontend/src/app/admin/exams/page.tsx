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
import { Search, Plus, Edit2, Trash2, Award, Calendar } from 'lucide-react';

const formSchema = z.object({
  studentId: z.string().uuid('Please select a student'),
  academicYear: z.enum(['2023', '2024', '2025', '2026'], { errorMap: () => ({ message: 'Please select a valid academic year' }) }),
  subject: z.string().min(1, 'Subject is required'),
  marks: z.preprocess((val) => Number(val), z.number().min(0, 'Marks must be >= 0').max(100, 'Marks cannot exceed 100')),
  grade: z.string().min(1, 'Grade is required'),
  position: z.preprocess((val) => Number(val), z.number().int().min(1, 'Position must be >= 1')),
  remarks: z.string().min(1, 'Remarks are required'),
});

type FormData = z.infer<typeof formSchema>;

export default function AdminExamsPage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [search, setSearch] = useState('');
  const [yearFilter, setYearFilter] = useState('All');
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingExam, setEditingExam] = useState<any>(null);

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(formSchema),
  });

  // Fetch exam results
  const { data: response, isLoading } = useQuery({
    queryKey: ['exams', search, yearFilter],
    queryFn: async () => {
      const res = await api.get('/exams', {
        params: {
          search,
          academicYear: yearFilter === 'All' ? undefined : yearFilter,
        },
      });
      return res.data;
    },
  });

  // Fetch students for selection dropdown
  const { data: studentsResponse } = useQuery({
    queryKey: ['students', 'all'],
    queryFn: async () => {
      const res = await api.get('/students', { params: { limit: 100 } });
      return res.data;
    },
  });

  const exams = response?.data || [];
  const students = studentsResponse?.data?.students || [];

  // Create mutation
  const createMutation = useMutation({
    mutationFn: (data: FormData) => api.post('/exams', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['exams'] });
      toast('Exam result added successfully!', 'success');
      setIsAddOpen(false);
      reset();
    },
    onError: (err: any) => {
      const msg = err.response?.data?.message || 'Failed to add exam result';
      toast(msg, 'error');
    },
  });

  // Edit mutation
  const editMutation = useMutation({
    mutationFn: (data: FormData) => api.put(`/exams/${editingExam.id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['exams'] });
      toast('Exam result updated successfully!', 'success');
      setIsEditOpen(false);
      setEditingExam(null);
      reset();
    },
    onError: (err: any) => {
      const msg = err.response?.data?.message || 'Failed to update exam result';
      toast(msg, 'error');
    },
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/exams/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['exams'] });
      toast('Exam result deleted', 'success');
    },
    onError: (err: any) => {
      const msg = err.response?.data?.message || 'Failed to delete record';
      toast(msg, 'error');
    },
  });

  const handleOpenEdit = (item: any) => {
    setEditingExam(item);
    setValue('studentId', item.studentId);
    setValue('academicYear', item.academicYear);
    setValue('subject', item.subject);
    setValue('marks', item.marks);
    setValue('grade', item.grade);
    setValue('position', item.position);
    setValue('remarks', item.remarks);
    setIsEditOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this exam result?')) {
      deleteMutation.mutate(id);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-wide">Exam Records</h1>
          <p className="text-sm text-slate-400">Manage formal end-of-term academic exam scores.</p>
        </div>
        <Button onClick={() => { reset(); setIsAddOpen(true); }} className="flex items-center space-x-2 shrink-0 self-start sm:self-auto">
          <Plus className="w-4 h-4" />
          <span>Add Exam Result</span>
        </Button>
      </div>

      {/* Filter Options */}
      <Card className="p-4 bg-slate-950/40 border border-slate-900/60">
        <div className="flex flex-col sm:flex-row items-center gap-4">
          <div className="relative w-full sm:w-72">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-500">
              <Search className="w-4 h-4" />
            </span>
            <input
              type="text"
              placeholder="Search by subject name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 pr-4 h-10 w-full rounded-lg border border-slate-800 bg-slate-900/60 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex items-center space-x-2 w-full sm:w-auto">
            <label className="text-xs text-slate-500 font-semibold uppercase tracking-wider shrink-0">Academic Year:</label>
            <select
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
              className="h-10 px-3 w-full sm:w-48 rounded-lg border border-slate-800 bg-slate-900/60 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="All">All Years</option>
              <option value="2023">2023</option>
              <option value="2024">2024</option>
              <option value="2025">2025</option>
              <option value="2026">2026</option>
            </select>
          </div>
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
          ) : exams.length === 0 ? (
            <div className="text-center py-16 text-slate-500 text-sm">
              No exam results logged. Click 'Add Exam Result' above.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead>Year</TableHead>
                  <TableHead>Subject</TableHead>
                  <TableHead>Marks</TableHead>
                  <TableHead>Grade</TableHead>
                  <TableHead>Pos.</TableHead>
                  <TableHead>Remarks</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {exams.map((item: any) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-semibold text-slate-200">
                      <div className="flex flex-col">
                        <span>{item.student?.user?.fullName || 'Unknown Student'}</span>
                        <span className="text-[10px] text-slate-500 font-semibold">{item.student?.studentId || 'N/A'}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="flex items-center space-x-1 text-slate-300">
                        <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                        <span className="text-xs">{item.academicYear}</span>
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="flex items-center space-x-1.5 text-slate-300 font-medium">
                        <Award className="w-3.5 h-3.5 text-blue-500" />
                        <span>{item.subject}</span>
                      </span>
                    </TableCell>
                    <TableCell className="font-bold text-white">{item.marks}%</TableCell>
                    <TableCell>
                      <span className="px-2.5 py-1 text-xs font-bold rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20">
                        {item.grade}
                      </span>
                    </TableCell>
                    <TableCell className="font-medium text-slate-300">#{item.position}</TableCell>
                    <TableCell className="text-xs text-slate-400 max-w-[150px] truncate" title={item.remarks}>{item.remarks}</TableCell>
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
      <Dialog isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} title="Log Student Exam Mark">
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

          <div className="flex flex-col space-y-1.5 w-full">
            <label className="text-sm font-medium text-slate-300 tracking-wide">Academic Year</label>
            <select {...register('academicYear')} className="h-10 px-3 w-full rounded-lg border border-slate-850 bg-slate-900 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="">Select a year...</option>
              <option value="2023">2023</option>
              <option value="2024">2024</option>
              <option value="2025">2025</option>
              <option value="2026">2026</option>
            </select>
            {errors.academicYear && <span className="text-xs font-medium text-red-400 mt-1">{errors.academicYear.message}</span>}
          </div>

          <Input label="Subject Name" placeholder="e.g. Science" error={errors.subject?.message} {...register('subject')} />
          <Input label="Exam Marks (%)" type="number" placeholder="e.g. 78" error={errors.marks?.message} {...register('marks')} />
          <Input label="Grade Assigned" placeholder="e.g. B" error={errors.grade?.message} {...register('grade')} />
          <Input label="Classroom Position" type="number" placeholder="e.g. 3" error={errors.position?.message} {...register('position')} />
          <Input label="Teacher Remarks" placeholder="e.g. Strong progress in laboratory experiments." error={errors.remarks?.message} {...register('remarks')} />

          <Button type="submit" className="w-full mt-4" isLoading={createMutation.isPending}>
            Add Result
          </Button>
        </form>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog isOpen={isEditOpen} onClose={() => setIsEditOpen(false)} title="Modify Exam Record">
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

          <div className="flex flex-col space-y-1.5 w-full">
            <label className="text-sm font-medium text-slate-300 tracking-wide">Academic Year</label>
            <select {...register('academicYear')} className="h-10 px-3 w-full rounded-lg border border-slate-850 bg-slate-900 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="2023">2023</option>
              <option value="2024">2024</option>
              <option value="2025">2025</option>
              <option value="2026">2026</option>
            </select>
            {errors.academicYear && <span className="text-xs font-medium text-red-400 mt-1">{errors.academicYear.message}</span>}
          </div>

          <Input label="Subject Name" placeholder="e.g. Science" error={errors.subject?.message} {...register('subject')} />
          <Input label="Exam Marks (%)" type="number" placeholder="e.g. 78" error={errors.marks?.message} {...register('marks')} />
          <Input label="Grade Assigned" placeholder="e.g. B" error={errors.grade?.message} {...register('grade')} />
          <Input label="Classroom Position" type="number" placeholder="e.g. 3" error={errors.position?.message} {...register('position')} />
          <Input label="Teacher Remarks" placeholder="e.g. Strong progress in laboratory experiments." error={errors.remarks?.message} {...register('remarks')} />

          <Button type="submit" className="w-full mt-4" isLoading={editMutation.isPending}>
            Save Changes
          </Button>
        </form>
      </Dialog>
    </div>
  );
}

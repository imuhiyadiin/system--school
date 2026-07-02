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
import { Search, Plus, Edit2, Trash2, ArrowLeft, ArrowRight, UserPlus } from 'lucide-react';

// Form Schemas
const addSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters'),
  username: z.string().min(3, 'Username must be at least 3 characters'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  className: z.string().min(1, 'Class name is required'),
  studentId: z.string().min(1, 'Student ID is required'),
});

const editSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters').optional(),
  username: z.string().min(3, 'Username must be at least 3 characters').optional(),
  password: z.string().min(6, 'Password must be at least 6 characters').optional().or(z.literal('')),
  className: z.string().min(1, 'Class name is required').optional(),
  studentId: z.string().min(1, 'Student ID is required').optional(),
});

type AddFormData = z.infer<typeof addSchema>;
type EditFormData = z.infer<typeof editSchema>;

export default function AdminStudentsPage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<any>(null);

  // Forms setup
  const addForm = useForm<AddFormData>({ resolver: zodResolver(addSchema) });
  const editForm = useForm<EditFormData>({ resolver: zodResolver(editSchema) });

  // Fetch students
  const { data: response, isLoading } = useQuery({
    queryKey: ['students', search, page],
    queryFn: async () => {
      const res = await api.get('/students', {
        params: { search, page, limit: 6 },
      });
      return res.data;
    },
  });

  const students = response?.data?.students || [];
  const totalPages = response?.data?.totalPages || 1;

  // Add Mutation
  const addMutation = useMutation({
    mutationFn: (data: AddFormData) => api.post('/students', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
      toast('Student created successfully!', 'success');
      setIsAddOpen(false);
      addForm.reset();
    },
    onError: (err: any) => {
      const msg = err.response?.data?.message || 'Failed to create student';
      toast(msg, 'error');
    },
  });

  // Edit Mutation
  const editMutation = useMutation({
    mutationFn: (data: EditFormData) => api.put(`/students/${editingStudent.id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
      toast('Student profile updated successfully!', 'success');
      setIsEditOpen(false);
      setEditingStudent(null);
      editForm.reset();
    },
    onError: (err: any) => {
      const msg = err.response?.data?.message || 'Failed to update student';
      toast(msg, 'error');
    },
  });

  // Delete Mutation
  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/students/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
      toast('Student deleted successfully', 'success');
    },
    onError: (err: any) => {
      const msg = err.response?.data?.message || 'Failed to delete student';
      toast(msg, 'error');
    },
  });

  const handleOpenEdit = (student: any) => {
    setEditingStudent(student);
    editForm.setValue('fullName', student.fullName);
    editForm.setValue('username', student.username);
    editForm.setValue('className', student.className);
    editForm.setValue('studentId', student.studentId);
    editForm.setValue('password', ''); // Clear password placeholder
    setIsEditOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this student and their linked account?')) {
      deleteMutation.mutate(id);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-wide">Student Directory</h1>
          <p className="text-sm text-slate-400">Add, edit, or delete student academic profiles.</p>
        </div>
        <Button
          onClick={() => setIsAddOpen(true)}
          className="flex items-center space-x-2 shrink-0 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Student</span>
        </Button>
      </div>

      {/* Search Filter bar */}
      <Card className="p-4 bg-slate-950/40 border border-slate-900/60">
        <div className="relative max-w-sm w-full">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-500">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder="Search by name, ID, or class..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="pl-9 pr-4 h-10 w-full rounded-lg border border-slate-800 bg-slate-900/60 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </Card>

      {/* Directory Table */}
      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-12 space-y-4">
              <div className="h-12 bg-slate-900/60 border border-slate-800 rounded-lg animate-pulse" />
              <div className="h-12 bg-slate-900/60 border border-slate-800 rounded-lg animate-pulse" />
            </div>
          ) : students.length === 0 ? (
            <div className="text-center py-16 text-slate-500 text-sm">
              No students found. Add a student to get started.
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student ID</TableHead>
                    <TableHead>Full Name</TableHead>
                    <TableHead>Username</TableHead>
                    <TableHead>Classroom</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {students.map((student: any) => (
                    <TableRow key={student.id}>
                      <TableCell className="font-bold text-blue-400">{student.studentId}</TableCell>
                      <TableCell className="font-semibold text-slate-200">{student.fullName}</TableCell>
                      <TableCell className="text-slate-400">@{student.username}</TableCell>
                      <TableCell className="text-slate-300">{student.className}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <button
                            onClick={() => handleOpenEdit(student)}
                            className="p-2 text-slate-400 hover:text-blue-400 transition-colors hover:bg-slate-900/50 rounded-lg"
                            title="Edit Profile"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(student.id)}
                            className="p-2 text-slate-400 hover:text-red-400 transition-colors hover:bg-slate-900/50 rounded-lg"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {/* Pagination controls */}
              <div className="flex items-center justify-between p-4 border-t border-slate-900">
                <span className="text-xs text-slate-500">
                  Page {page} of {totalPages}
                </span>
                <div className="flex items-center space-x-2">
                  <Button
                    variant="outline"
                    onClick={() => setPage((p) => Math.max(p - 1, 1))}
                    disabled={page === 1}
                    className="p-2 h-9 w-9"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                    disabled={page === totalPages}
                    className="p-2 h-9 w-9"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Add Dialog */}
      <Dialog isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} title="Register New Student">
        <form onSubmit={addForm.handleSubmit((data) => addMutation.mutate(data))} className="space-y-4">
          <Input label="Student ID (Unique visual ID)" placeholder="e.g. STU1001" error={addForm.formState.errors.studentId?.message} {...addForm.register('studentId')} />
          <Input label="Full Name" placeholder="e.g. Jane Doe" error={addForm.formState.errors.fullName?.message} {...addForm.register('fullName')} />
          <Input label="Assigned Class" placeholder="e.g. Grade 10-A" error={addForm.formState.errors.className?.message} {...addForm.register('className')} />
          <Input label="System Username" placeholder="e.g. janedoe" error={addForm.formState.errors.username?.message} {...addForm.register('username')} />
          <Input label="Portal Password" type="password" placeholder="••••••••" error={addForm.formState.errors.password?.message} {...addForm.register('password')} />
          <Button type="submit" className="w-full mt-4" isLoading={addMutation.isPending}>
            Confirm Registration
          </Button>
        </form>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog isOpen={isEditOpen} onClose={() => setIsEditOpen(false)} title="Edit Student Profile">
        <form onSubmit={editForm.handleSubmit((data) => editMutation.mutate(data))} className="space-y-4">
          <Input label="Student ID" placeholder="e.g. STU1001" error={editForm.formState.errors.studentId?.message} {...editForm.register('studentId')} />
          <Input label="Full Name" placeholder="e.g. Jane Doe" error={editForm.formState.errors.fullName?.message} {...editForm.register('fullName')} />
          <Input label="Assigned Class" placeholder="e.g. Grade 10-A" error={editForm.formState.errors.className?.message} {...editForm.register('className')} />
          <Input label="System Username" placeholder="e.g. janedoe" error={editForm.formState.errors.username?.message} {...editForm.register('username')} />
          <Input label="Portal Password (Leave blank to keep current)" type="password" placeholder="••••••••" error={editForm.formState.errors.password?.message} {...editForm.register('password')} />
          <Button type="submit" className="w-full mt-4" isLoading={editMutation.isPending}>
            Save Changes
          </Button>
        </form>
      </Dialog>
    </div>
  );
}

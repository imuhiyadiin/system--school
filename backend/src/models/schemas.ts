import { z } from 'zod';

// Auth validation schemas
export const registerSchema = z.object({
  body: z.object({
    fullName: z.string().min(2, 'Full name must be at least 2 characters'),
    username: z.string().min(3, 'Username must be at least 3 characters').max(30),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string().min(6, 'Confirm password is required'),
    role: z.enum(['ADMIN', 'STUDENT']).optional()
  }).refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  }),
});

export const loginSchema = z.object({
  body: z.object({
    username: z.string().min(1, 'Username is required'),
    password: z.string().min(1, 'Password is required'),
  }),
});

export const verifySchema = z.object({
  body: z.object({
    username: z.string().min(1, 'Username is required'),
    password: z.string().min(1, 'Password is required'),
  }),
});

// Student validation schemas
export const createStudentSchema = z.object({
  body: z.object({
    fullName: z.string().min(2, 'Full name must be at least 2 characters'),
    username: z.string().min(3, 'Username must be at least 3 characters'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    className: z.string().min(1, 'Class name is required'),
    studentId: z.string().min(1, 'Student ID is required'),
  }),
});

export const updateStudentSchema = z.object({
  body: z.object({
    fullName: z.string().min(2, 'Full name must be at least 2 characters').optional(),
    username: z.string().min(3, 'Username must be at least 3 characters').optional(),
    password: z.string().min(6, 'Password must be at least 6 characters').optional().nullable(),
    className: z.string().min(1, 'Class name is required').optional(),
    studentId: z.string().min(1, 'Student ID is required').optional(),
  }),
});

// Assessment validation schemas
export const createAssessmentSchema = z.object({
  body: z.object({
    studentId: z.string().uuid('Invalid Student ID format'),
    subject: z.string().min(1, 'Subject is required'),
    assessmentName: z.string().min(1, 'Assessment name is required'),
    score: z.number().min(0, 'Score must be at least 0').max(100, 'Score cannot exceed 100'),
    grade: z.string().min(1, 'Grade is required'),
    date: z.string().optional().transform((val) => (val ? new Date(val) : new Date())),
  }),
});

export const updateAssessmentSchema = z.object({
  body: z.object({
    studentId: z.string().uuid('Invalid Student ID format').optional(),
    subject: z.string().min(1, 'Subject is required').optional(),
    assessmentName: z.string().min(1, 'Assessment name is required').optional(),
    score: z.number().min(0, 'Score must be at least 0').max(100, 'Score cannot exceed 100').optional(),
    grade: z.string().min(1, 'Grade is required').optional(),
    date: z.string().optional().transform((val) => (val ? new Date(val) : undefined)),
  }),
});

// Exam validation schemas
export const createExamSchema = z.object({
  body: z.object({
    studentId: z.string().uuid('Invalid Student ID format'),
    academicYear: z.string().min(4, 'Academic year is required'),
    subject: z.string().min(1, 'Subject is required'),
    marks: z.number().min(0).max(100),
    grade: z.string().min(1),
    position: z.number().int().min(1),
    remarks: z.string().min(1),
  }),
});

export const updateExamSchema = z.object({
  body: z.object({
    studentId: z.string().uuid('Invalid Student ID format').optional(),
    academicYear: z.string().min(4).optional(),
    subject: z.string().min(1).optional(),
    marks: z.number().min(0).max(100).optional(),
    grade: z.string().optional(),
    position: z.number().int().min(1).optional(),
    remarks: z.string().optional(),
  }),
});

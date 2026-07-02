"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateExamSchema = exports.createExamSchema = exports.updateAssessmentSchema = exports.createAssessmentSchema = exports.updateStudentSchema = exports.createStudentSchema = exports.verifySchema = exports.loginSchema = exports.registerSchema = void 0;
const zod_1 = require("zod");
// Auth validation schemas
exports.registerSchema = zod_1.z.object({
    body: zod_1.z.object({
        fullName: zod_1.z.string().min(2, 'Full name must be at least 2 characters'),
        username: zod_1.z.string().min(3, 'Username must be at least 3 characters').max(30),
        password: zod_1.z.string().min(6, 'Password must be at least 6 characters'),
        confirmPassword: zod_1.z.string().min(6, 'Confirm password is required'),
        role: zod_1.z.enum(['ADMIN', 'STUDENT']).optional()
    }).refine((data) => data.password === data.confirmPassword, {
        message: "Passwords do not match",
        path: ["confirmPassword"],
    }),
});
exports.loginSchema = zod_1.z.object({
    body: zod_1.z.object({
        username: zod_1.z.string().min(1, 'Username is required'),
        password: zod_1.z.string().min(1, 'Password is required'),
    }),
});
exports.verifySchema = zod_1.z.object({
    body: zod_1.z.object({
        username: zod_1.z.string().min(1, 'Username is required'),
        password: zod_1.z.string().min(1, 'Password is required'),
    }),
});
// Student validation schemas
exports.createStudentSchema = zod_1.z.object({
    body: zod_1.z.object({
        fullName: zod_1.z.string().min(2, 'Full name must be at least 2 characters'),
        username: zod_1.z.string().min(3, 'Username must be at least 3 characters'),
        password: zod_1.z.string().min(6, 'Password must be at least 6 characters'),
        className: zod_1.z.string().min(1, 'Class name is required'),
        studentId: zod_1.z.string().min(1, 'Student ID is required'),
    }),
});
exports.updateStudentSchema = zod_1.z.object({
    body: zod_1.z.object({
        fullName: zod_1.z.string().min(2, 'Full name must be at least 2 characters').optional(),
        username: zod_1.z.string().min(3, 'Username must be at least 3 characters').optional(),
        password: zod_1.z.string().min(6, 'Password must be at least 6 characters').optional().nullable(),
        className: zod_1.z.string().min(1, 'Class name is required').optional(),
        studentId: zod_1.z.string().min(1, 'Student ID is required').optional(),
    }),
});
// Assessment validation schemas
exports.createAssessmentSchema = zod_1.z.object({
    body: zod_1.z.object({
        studentId: zod_1.z.string().uuid('Invalid Student ID format'),
        subject: zod_1.z.string().min(1, 'Subject is required'),
        assessmentName: zod_1.z.string().min(1, 'Assessment name is required'),
        score: zod_1.z.number().min(0, 'Score must be at least 0').max(100, 'Score cannot exceed 100'),
        grade: zod_1.z.string().min(1, 'Grade is required'),
        date: zod_1.z.string().optional().transform((val) => (val ? new Date(val) : new Date())),
    }),
});
exports.updateAssessmentSchema = zod_1.z.object({
    body: zod_1.z.object({
        studentId: zod_1.z.string().uuid('Invalid Student ID format').optional(),
        subject: zod_1.z.string().min(1, 'Subject is required').optional(),
        assessmentName: zod_1.z.string().min(1, 'Assessment name is required').optional(),
        score: zod_1.z.number().min(0, 'Score must be at least 0').max(100, 'Score cannot exceed 100').optional(),
        grade: zod_1.z.string().min(1, 'Grade is required').optional(),
        date: zod_1.z.string().optional().transform((val) => (val ? new Date(val) : undefined)),
    }),
});
// Exam validation schemas
exports.createExamSchema = zod_1.z.object({
    body: zod_1.z.object({
        studentId: zod_1.z.string().uuid('Invalid Student ID format'),
        academicYear: zod_1.z.string().min(4, 'Academic year is required'),
        subject: zod_1.z.string().min(1, 'Subject is required'),
        marks: zod_1.z.number().min(0).max(100),
        grade: zod_1.z.string().min(1),
        position: zod_1.z.number().int().min(1),
        remarks: zod_1.z.string().min(1),
    }),
});
exports.updateExamSchema = zod_1.z.object({
    body: zod_1.z.object({
        studentId: zod_1.z.string().uuid('Invalid Student ID format').optional(),
        academicYear: zod_1.z.string().min(4).optional(),
        subject: zod_1.z.string().min(1).optional(),
        marks: zod_1.z.number().min(0).max(100).optional(),
        grade: zod_1.z.string().optional(),
        position: zod_1.z.number().int().min(1).optional(),
        remarks: zod_1.z.string().optional(),
    }),
});

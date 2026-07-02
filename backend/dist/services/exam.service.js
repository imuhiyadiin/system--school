"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExamService = void 0;
const db_1 = __importDefault(require("../config/db"));
const error_middleware_1 = require("../middleware/error.middleware");
class ExamService {
    static async getAllExams(query) {
        const { studentId, academicYear, search } = query;
        const where = {};
        if (studentId) {
            where.studentId = studentId;
        }
        if (academicYear) {
            where.academicYear = academicYear;
        }
        if (search) {
            where.subject = { contains: search, mode: 'insensitive' };
        }
        return db_1.default.examResult.findMany({
            where,
            include: {
                student: {
                    include: {
                        user: {
                            select: {
                                fullName: true,
                                username: true,
                            }
                        }
                    }
                }
            },
            orderBy: [
                { academicYear: 'desc' },
                { subject: 'asc' }
            ]
        });
    }
    static async createExam(data) {
        const { studentId, academicYear, subject, marks, grade, position, remarks } = data;
        // Verify student exists
        const student = await db_1.default.student.findUnique({
            where: { id: studentId },
        });
        if (!student) {
            throw new error_middleware_1.ApiError(404, 'Student not found');
        }
        return db_1.default.examResult.create({
            data: {
                studentId,
                academicYear,
                subject,
                marks,
                grade,
                position,
                remarks,
            },
            include: {
                student: {
                    include: {
                        user: {
                            select: {
                                fullName: true,
                            }
                        }
                    }
                }
            }
        });
    }
    static async updateExam(id, data) {
        const exam = await db_1.default.examResult.findUnique({
            where: { id },
        });
        if (!exam) {
            throw new error_middleware_1.ApiError(404, 'Exam result not found');
        }
        if (data.studentId) {
            const student = await db_1.default.student.findUnique({
                where: { id: data.studentId },
            });
            if (!student) {
                throw new error_middleware_1.ApiError(404, 'Student not found');
            }
        }
        return db_1.default.examResult.update({
            where: { id },
            data,
            include: {
                student: {
                    include: {
                        user: {
                            select: {
                                fullName: true,
                            }
                        }
                    }
                }
            }
        });
    }
    static async deleteExam(id) {
        const exam = await db_1.default.examResult.findUnique({
            where: { id },
        });
        if (!exam) {
            throw new error_middleware_1.ApiError(404, 'Exam result not found');
        }
        await db_1.default.examResult.delete({
            where: { id },
        });
        return { message: 'Exam result deleted successfully' };
    }
}
exports.ExamService = ExamService;

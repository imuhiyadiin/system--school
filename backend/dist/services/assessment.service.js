"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AssessmentService = void 0;
const db_1 = __importDefault(require("../config/db"));
const error_middleware_1 = require("../middleware/error.middleware");
class AssessmentService {
    static async getAllAssessments(query) {
        const { studentId, search } = query;
        const where = {};
        if (studentId) {
            where.studentId = studentId;
        }
        if (search) {
            where.OR = [
                { subject: { contains: search, mode: 'insensitive' } },
                { assessmentName: { contains: search, mode: 'insensitive' } },
            ];
        }
        return db_1.default.assessment.findMany({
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
            orderBy: {
                date: 'desc',
            },
        });
    }
    static async createAssessment(data) {
        const { studentId, subject, assessmentName, score, grade, date } = data;
        // Verify student exists
        const student = await db_1.default.student.findUnique({
            where: { id: studentId },
        });
        if (!student) {
            throw new error_middleware_1.ApiError(404, 'Student not found');
        }
        return db_1.default.assessment.create({
            data: {
                studentId,
                subject,
                assessmentName,
                score,
                grade,
                date: date || new Date(),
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
    static async updateAssessment(id, data) {
        const assessment = await db_1.default.assessment.findUnique({
            where: { id },
        });
        if (!assessment) {
            throw new error_middleware_1.ApiError(404, 'Assessment not found');
        }
        if (data.studentId) {
            const student = await db_1.default.student.findUnique({
                where: { id: data.studentId },
            });
            if (!student) {
                throw new error_middleware_1.ApiError(404, 'Student not found');
            }
        }
        return db_1.default.assessment.update({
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
    static async deleteAssessment(id) {
        const assessment = await db_1.default.assessment.findUnique({
            where: { id },
        });
        if (!assessment) {
            throw new error_middleware_1.ApiError(404, 'Assessment not found');
        }
        await db_1.default.assessment.delete({
            where: { id },
        });
        return { message: 'Assessment deleted successfully' };
    }
}
exports.AssessmentService = AssessmentService;

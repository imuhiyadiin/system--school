"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.StudentService = void 0;
const db_1 = __importDefault(require("../config/db"));
const bcrypt_1 = require("../utils/bcrypt");
const error_middleware_1 = require("../middleware/error.middleware");
class StudentService {
    static async getAllStudents(query) {
        const search = query.search || '';
        const page = parseInt(query.page || '1', 10);
        const limit = parseInt(query.limit || '10', 10);
        const skip = (page - 1) * limit;
        const where = {
            role: 'STUDENT',
            OR: [
                { fullName: { contains: search, mode: 'insensitive' } },
                { username: { contains: search, mode: 'insensitive' } },
                {
                    student: {
                        OR: [
                            { studentId: { contains: search, mode: 'insensitive' } },
                            { className: { contains: search, mode: 'insensitive' } },
                        ]
                    }
                }
            ]
        };
        const [total, users] = await db_1.default.$transaction([
            db_1.default.user.count({ where }),
            db_1.default.user.findMany({
                where,
                include: {
                    student: true,
                },
                orderBy: {
                    createdAt: 'desc',
                },
                skip,
                take: limit,
            }),
        ]);
        // Format output
        const students = users.map((u) => ({
            id: u.student?.id || u.id, // Student profile ID (which is referenced by assessment and exams)
            userId: u.id,
            fullName: u.fullName,
            username: u.username,
            studentId: u.student?.studentId || '',
            className: u.student?.className || '',
            createdAt: u.createdAt,
        }));
        return {
            students,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        };
    }
    static async createStudent(data) {
        const { fullName, username, password, className, studentId } = data;
        // Check if username is taken
        const existingUser = await db_1.default.user.findUnique({
            where: { username },
        });
        if (existingUser) {
            throw new error_middleware_1.ApiError(400, 'Username already taken');
        }
        // Check if studentId is taken
        const existingStudent = await db_1.default.student.findUnique({
            where: { studentId },
        });
        if (existingStudent) {
            throw new error_middleware_1.ApiError(400, 'Student ID already exists');
        }
        const hashedPassword = await (0, bcrypt_1.hashPassword)(password);
        const user = await db_1.default.user.create({
            data: {
                fullName,
                username,
                password: hashedPassword,
                role: 'STUDENT',
                student: {
                    create: {
                        studentId,
                        className,
                    },
                },
            },
            include: {
                student: true,
            },
        });
        return {
            id: user.student?.id || user.id,
            userId: user.id,
            fullName: user.fullName,
            username: user.username,
            studentId: user.student?.studentId || '',
            className: user.student?.className || '',
        };
    }
    static async updateStudent(id, data) {
        // Note: ID is the student profile ID
        const { fullName, username, password, className, studentId } = data;
        const studentRecord = await db_1.default.student.findUnique({
            where: { id },
        });
        if (!studentRecord) {
            throw new error_middleware_1.ApiError(404, 'Student not found');
        }
        const userId = studentRecord.userId;
        // Check if username is taken by another user
        if (username) {
            const existingUser = await db_1.default.user.findFirst({
                where: {
                    username,
                    NOT: { id: userId },
                },
            });
            if (existingUser) {
                throw new error_middleware_1.ApiError(400, 'Username already taken');
            }
        }
        // Check if studentId is taken by another student
        if (studentId) {
            const existingStudent = await db_1.default.student.findFirst({
                where: {
                    studentId,
                    NOT: { id },
                },
            });
            if (existingStudent) {
                throw new error_middleware_1.ApiError(400, 'Student ID already exists');
            }
        }
        // Prepare update data
        const userUpdate = {};
        if (fullName)
            userUpdate.fullName = fullName;
        if (username)
            userUpdate.username = username;
        if (password) {
            userUpdate.password = await (0, bcrypt_1.hashPassword)(password);
        }
        const studentUpdate = {};
        if (className)
            studentUpdate.className = className;
        if (studentId)
            studentUpdate.studentId = studentId;
        // Update inside a transaction
        await db_1.default.$transaction([
            db_1.default.user.update({
                where: { id: userId },
                data: userUpdate,
            }),
            db_1.default.student.update({
                where: { id },
                data: studentUpdate,
            }),
        ]);
        const updatedUser = await db_1.default.user.findUnique({
            where: { id: userId },
            include: { student: true },
        });
        return {
            id: updatedUser?.student?.id,
            userId: updatedUser?.id,
            fullName: updatedUser?.fullName,
            username: updatedUser?.username,
            studentId: updatedUser?.student?.studentId,
            className: updatedUser?.student?.className,
        };
    }
    static async deleteStudent(id) {
        const studentRecord = await db_1.default.student.findUnique({
            where: { id },
        });
        if (!studentRecord) {
            throw new error_middleware_1.ApiError(404, 'Student not found');
        }
        // Deleting the User will delete the Student profile via Cascade deletion
        await db_1.default.user.delete({
            where: { id: studentRecord.userId },
        });
        return { message: 'Student and associated user account deleted successfully' };
    }
}
exports.StudentService = StudentService;

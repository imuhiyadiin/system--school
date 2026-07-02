"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const db_1 = __importDefault(require("../config/db"));
const bcrypt_1 = require("../utils/bcrypt");
const jwt_1 = require("../utils/jwt");
const error_middleware_1 = require("../middleware/error.middleware");
class AuthService {
    static async register(data) {
        const { fullName, username, password, role } = data;
        // Check if username already exists
        const existingUser = await db_1.default.user.findUnique({
            where: { username },
        });
        if (existingUser) {
            throw new error_middleware_1.ApiError(400, 'Username is already taken');
        }
        const hashedPassword = await (0, bcrypt_1.hashPassword)(password);
        const userRole = role === 'ADMIN' ? 'ADMIN' : 'STUDENT';
        // Create user and conditionally create Student profile
        const user = await db_1.default.user.create({
            data: {
                fullName,
                username,
                password: hashedPassword,
                role: userRole,
                // If they register as student, create a default Student profile
                student: userRole === 'STUDENT' ? {
                    create: {
                        studentId: `STU-${Math.floor(100000 + Math.random() * 900000)}`,
                        className: 'General',
                    }
                } : undefined,
            },
            include: {
                student: true,
            }
        });
        return {
            id: user.id,
            fullName: user.fullName,
            username: user.username,
            role: user.role,
        };
    }
    static async login(data) {
        const { username, password } = data;
        const user = await db_1.default.user.findUnique({
            where: { username },
            include: { student: true }
        });
        if (!user) {
            throw new error_middleware_1.ApiError(401, 'Invalid username or password');
        }
        const isMatch = await (0, bcrypt_1.comparePassword)(password, user.password);
        if (!isMatch) {
            throw new error_middleware_1.ApiError(401, 'Invalid username or password');
        }
        const payload = {
            userId: user.id,
            role: user.role,
            username: user.username,
        };
        const token = (0, jwt_1.generateToken)(payload);
        return {
            token,
            user: {
                id: user.id,
                fullName: user.fullName,
                username: user.username,
                role: user.role,
                studentProfile: user.student || null
            }
        };
    }
    static async verify(data) {
        const { username, password } = data;
        const user = await db_1.default.user.findUnique({
            where: { username },
            include: { student: true }
        });
        if (!user) {
            throw new error_middleware_1.ApiError(401, 'Invalid credentials');
        }
        const isMatch = await (0, bcrypt_1.comparePassword)(password, user.password);
        if (!isMatch) {
            throw new error_middleware_1.ApiError(401, 'Invalid credentials');
        }
        return {
            id: user.id,
            fullName: user.fullName,
            username: user.username,
            role: user.role,
            studentProfile: user.student || null
        };
    }
}
exports.AuthService = AuthService;

import prisma from '../config/db';
import { hashPassword, comparePassword } from '../utils/bcrypt';
import { generateToken, TokenPayload } from '../utils/jwt';
import { ApiError } from '../middleware/error.middleware';

export class AuthService {
  static async register(data: any) {
    const { fullName, username, password, role } = data;

    // Check if username already exists
    const existingUser = await prisma.user.findUnique({
      where: { username },
    });

    if (existingUser) {
      throw new ApiError(400, 'Username is already taken');
    }

    const hashedPassword = await hashPassword(password);
    const userRole = role === 'ADMIN' ? 'ADMIN' : 'STUDENT';

    // Create user and conditionally create Student profile
    const user = await prisma.user.create({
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

  static async login(data: any) {
    const { username, password } = data;

    const user = await prisma.user.findUnique({
      where: { username },
      include: { student: true }
    });

    if (!user) {
      throw new ApiError(401, 'Invalid username or password');
    }

    const isMatch = await comparePassword(password, user.password);
    if (!isMatch) {
      throw new ApiError(401, 'Invalid username or password');
    }

    const payload: TokenPayload = {
      userId: user.id,
      role: user.role,
      username: user.username,
    };

    const token = generateToken(payload);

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

  static async verify(data: any) {
    const { username, password } = data;

    const user = await prisma.user.findUnique({
      where: { username },
      include: { student: true }
    });

    if (!user) {
      throw new ApiError(401, 'Invalid credentials');
    }

    const isMatch = await comparePassword(password, user.password);
    if (!isMatch) {
      throw new ApiError(401, 'Invalid credentials');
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

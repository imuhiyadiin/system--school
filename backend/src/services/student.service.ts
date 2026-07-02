import prisma from '../config/db';
import { hashPassword } from '../utils/bcrypt';
import { ApiError } from '../middleware/error.middleware';

export class StudentService {
  static async getAllStudents(query: { search?: string; page?: string; limit?: string }) {
    const search = query.search || '';
    const page = parseInt(query.page || '1', 10);
    const limit = parseInt(query.limit || '10', 10);
    const skip = (page - 1) * limit;

    const where: any = {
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

    const [total, users] = await prisma.$transaction([
      prisma.user.count({ where }),
      prisma.user.findMany({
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

  static async createStudent(data: any) {
    const { fullName, username, password, className, studentId } = data;

    // Check if username is taken
    const existingUser = await prisma.user.findUnique({
      where: { username },
    });
    if (existingUser) {
      throw new ApiError(400, 'Username already taken');
    }

    // Check if studentId is taken
    const existingStudent = await prisma.student.findUnique({
      where: { studentId },
    });
    if (existingStudent) {
      throw new ApiError(400, 'Student ID already exists');
    }

    const hashedPassword = await hashPassword(password);

    const user = await prisma.user.create({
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

  static async updateStudent(id: string, data: any) {
    // Note: ID is the student profile ID
    const { fullName, username, password, className, studentId } = data;

    const studentRecord = await prisma.student.findUnique({
      where: { id },
    });

    if (!studentRecord) {
      throw new ApiError(404, 'Student not found');
    }

    const userId = studentRecord.userId;

    // Check if username is taken by another user
    if (username) {
      const existingUser = await prisma.user.findFirst({
        where: {
          username,
          NOT: { id: userId },
        },
      });
      if (existingUser) {
        throw new ApiError(400, 'Username already taken');
      }
    }

    // Check if studentId is taken by another student
    if (studentId) {
      const existingStudent = await prisma.student.findFirst({
        where: {
          studentId,
          NOT: { id },
        },
      });
      if (existingStudent) {
        throw new ApiError(400, 'Student ID already exists');
      }
    }

    // Prepare update data
    const userUpdate: any = {};
    if (fullName) userUpdate.fullName = fullName;
    if (username) userUpdate.username = username;
    if (password) {
      userUpdate.password = await hashPassword(password);
    }

    const studentUpdate: any = {};
    if (className) studentUpdate.className = className;
    if (studentId) studentUpdate.studentId = studentId;

    // Update inside a transaction
    await prisma.$transaction([
      prisma.user.update({
        where: { id: userId },
        data: userUpdate,
      }),
      prisma.student.update({
        where: { id },
        data: studentUpdate,
      }),
    ]);

    const updatedUser = await prisma.user.findUnique({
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

  static async deleteStudent(id: string) {
    const studentRecord = await prisma.student.findUnique({
      where: { id },
    });

    if (!studentRecord) {
      throw new ApiError(404, 'Student not found');
    }

    // Deleting the User will delete the Student profile via Cascade deletion
    await prisma.user.delete({
      where: { id: studentRecord.userId },
    });

    return { message: 'Student and associated user account deleted successfully' };
  }
}

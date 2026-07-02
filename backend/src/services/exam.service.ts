import prisma from '../config/db';
import { ApiError } from '../middleware/error.middleware';

export class ExamService {
  static async getAllExams(query: { studentId?: string; academicYear?: string; search?: string }) {
    const { studentId, academicYear, search } = query;

    const where: any = {};

    if (studentId) {
      where.studentId = studentId;
    }

    if (academicYear) {
      where.academicYear = academicYear;
    }

    if (search) {
      where.subject = { contains: search, mode: 'insensitive' };
    }

    return prisma.examResult.findMany({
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

  static async createExam(data: any) {
    const { studentId, academicYear, subject, marks, grade, position, remarks } = data;

    // Verify student exists
    const student = await prisma.student.findUnique({
      where: { id: studentId },
    });

    if (!student) {
      throw new ApiError(404, 'Student not found');
    }

    return prisma.examResult.create({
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

  static async updateExam(id: string, data: any) {
    const exam = await prisma.examResult.findUnique({
      where: { id },
    });

    if (!exam) {
      throw new ApiError(404, 'Exam result not found');
    }

    if (data.studentId) {
      const student = await prisma.student.findUnique({
        where: { id: data.studentId },
      });
      if (!student) {
        throw new ApiError(404, 'Student not found');
      }
    }

    return prisma.examResult.update({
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

  static async deleteExam(id: string) {
    const exam = await prisma.examResult.findUnique({
      where: { id },
    });

    if (!exam) {
      throw new ApiError(404, 'Exam result not found');
    }

    await prisma.examResult.delete({
      where: { id },
    });

    return { message: 'Exam result deleted successfully' };
  }
}

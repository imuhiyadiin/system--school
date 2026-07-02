import prisma from '../config/db';
import { ApiError } from '../middleware/error.middleware';

export class AssessmentService {
  static async getAllAssessments(query: { studentId?: string; search?: string }) {
    const { studentId, search } = query;

    const where: any = {};

    if (studentId) {
      where.studentId = studentId;
    }

    if (search) {
      where.OR = [
        { subject: { contains: search, mode: 'insensitive' } },
        { assessmentName: { contains: search, mode: 'insensitive' } },
      ];
    }

    return prisma.assessment.findMany({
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

  static async createAssessment(data: any) {
    const { studentId, subject, assessmentName, score, grade, date } = data;

    // Verify student exists
    const student = await prisma.student.findUnique({
      where: { id: studentId },
    });

    if (!student) {
      throw new ApiError(404, 'Student not found');
    }

    return prisma.assessment.create({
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

  static async updateAssessment(id: string, data: any) {
    const assessment = await prisma.assessment.findUnique({
      where: { id },
    });

    if (!assessment) {
      throw new ApiError(404, 'Assessment not found');
    }

    if (data.studentId) {
      const student = await prisma.student.findUnique({
        where: { id: data.studentId },
      });
      if (!student) {
        throw new ApiError(404, 'Student not found');
      }
    }

    return prisma.assessment.update({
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

  static async deleteAssessment(id: string) {
    const assessment = await prisma.assessment.findUnique({
      where: { id },
    });

    if (!assessment) {
      throw new ApiError(404, 'Assessment not found');
    }

    await prisma.assessment.delete({
      where: { id },
    });

    return { message: 'Assessment deleted successfully' };
  }
}

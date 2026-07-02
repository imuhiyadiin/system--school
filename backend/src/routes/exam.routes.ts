import { Router, Response, NextFunction } from 'express';
import { ExamController } from '../controllers/exam.controller';
import { authenticate, AuthenticatedRequest } from '../middleware/auth.middleware';
import { authorize } from '../middleware/role.middleware';
import { validateRequest } from '../middleware/validation.middleware';
import { createExamSchema, updateExamSchema } from '../models/schemas';
import prisma from '../config/db';
import { ApiError } from '../middleware/error.middleware';

const router = Router();

router.use(authenticate);

// Secure query filtering: students can only fetch their own exam results
const restrictToOwnExams = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    if (req.user?.role === 'STUDENT') {
      const student = await prisma.student.findUnique({
        where: { userId: req.user.userId }
      });
      if (!student) {
        throw new ApiError(404, 'Student profile not found');
      }
      req.query.studentId = student.id;
    }
    next();
  } catch (error) {
    next(error);
  }
};

router.get('/', restrictToOwnExams, ExamController.getAllExams);

// CRUD restricted to Admin
router.post('/', authorize(['ADMIN']), validateRequest(createExamSchema), ExamController.createExam);
router.put('/:id', authorize(['ADMIN']), validateRequest(updateExamSchema), ExamController.updateExam);
router.delete('/:id', authorize(['ADMIN']), ExamController.deleteExam);

export default router;

import { Router, Response, NextFunction } from 'express';
import { AssessmentController } from '../controllers/assessment.controller';
import { authenticate, AuthenticatedRequest } from '../middleware/auth.middleware';
import { authorize } from '../middleware/role.middleware';
import { validateRequest } from '../middleware/validation.middleware';
import { createAssessmentSchema, updateAssessmentSchema } from '../models/schemas';
import prisma from '../config/db';
import { ApiError } from '../middleware/error.middleware';

const router = Router();

router.use(authenticate);

// Secure query filtering: students can only fetch their own assessments
const restrictToOwnAssessments = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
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

router.get('/', restrictToOwnAssessments, AssessmentController.getAllAssessments);

// CRUD restricted to Admin
router.post('/', authorize(['ADMIN']), validateRequest(createAssessmentSchema), AssessmentController.createAssessment);
router.put('/:id', authorize(['ADMIN']), validateRequest(updateAssessmentSchema), AssessmentController.updateAssessment);
router.delete('/:id', authorize(['ADMIN']), AssessmentController.deleteAssessment);

export default router;

import { Router } from 'express';
import { StudentController } from '../controllers/student.controller';
import { authenticate } from '../middleware/auth.middleware';
import { authorize } from '../middleware/role.middleware';
import { validateRequest } from '../middleware/validation.middleware';
import { createStudentSchema, updateStudentSchema } from '../models/schemas';

const router = Router();

// Secure all student endpoints to Admin only
router.use(authenticate);
router.use(authorize(['ADMIN']));

router.get('/', StudentController.getAllStudents);
router.post('/', validateRequest(createStudentSchema), StudentController.createStudent);
router.put('/:id', validateRequest(updateStudentSchema), StudentController.updateStudent);
router.delete('/:id', StudentController.deleteStudent);

export default router;

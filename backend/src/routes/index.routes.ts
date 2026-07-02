import { Router } from 'express';
import authRouter from './auth.routes';
import studentRouter from './student.routes';
import assessmentRouter from './assessment.routes';
import examRouter from './exam.routes';

const router = Router();

// Health check endpoint
router.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date() });
});

router.use('/auth', authRouter);
router.use('/students', studentRouter);
router.use('/assessments', assessmentRouter);
router.use('/exams', examRouter);

export default router;

import { Request, Response, NextFunction } from 'express';
import { ExamService } from '../services/exam.service';

export class ExamController {
  static async getAllExams(req: Request, res: Response, next: NextFunction) {
    try {
      const exams = await ExamService.getAllExams(req.query);
      res.status(200).json({
        success: true,
        data: exams,
      });
    } catch (error) {
      next(error);
    }
  }

  static async createExam(req: Request, res: Response, next: NextFunction) {
    try {
      const exam = await ExamService.createExam(req.body);
      res.status(201).json({
        success: true,
        message: 'Exam result created successfully',
        data: exam,
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateExam(req: Request, res: Response, next: NextFunction) {
    try {
      const exam = await ExamService.updateExam(req.params.id as string, req.body);
      res.status(200).json({
        success: true,
        message: 'Exam result updated successfully',
        data: exam,
      });
    } catch (error) {
      next(error);
    }
  }

  static async deleteExam(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await ExamService.deleteExam(req.params.id as string);
      res.status(200).json({
        success: true,
        message: result.message,
      });
    } catch (error) {
      next(error);
    }
  }
}

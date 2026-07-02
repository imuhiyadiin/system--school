import { Request, Response, NextFunction } from 'express';
import { AssessmentService } from '../services/assessment.service';

export class AssessmentController {
  static async getAllAssessments(req: Request, res: Response, next: NextFunction) {
    try {
      const assessments = await AssessmentService.getAllAssessments(req.query);
      res.status(200).json({
        success: true,
        data: assessments,
      });
    } catch (error) {
      next(error);
    }
  }

  static async createAssessment(req: Request, res: Response, next: NextFunction) {
    try {
      const assessment = await AssessmentService.createAssessment(req.body);
      res.status(201).json({
        success: true,
        message: 'Assessment created successfully',
        data: assessment,
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateAssessment(req: Request, res: Response, next: NextFunction) {
    try {
      const assessment = await AssessmentService.updateAssessment(req.params.id as string, req.body);
      res.status(200).json({
        success: true,
        message: 'Assessment updated successfully',
        data: assessment,
      });
    } catch (error) {
      next(error);
    }
  }

  static async deleteAssessment(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await AssessmentService.deleteAssessment(req.params.id as string);
      res.status(200).json({
        success: true,
        message: result.message,
      });
    } catch (error) {
      next(error);
    }
  }
}

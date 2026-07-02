import { Request, Response, NextFunction } from 'express';
import { StudentService } from '../services/student.service';

export class StudentController {
  static async getAllStudents(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await StudentService.getAllStudents(req.query);
      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  static async createStudent(req: Request, res: Response, next: NextFunction) {
    try {
      const student = await StudentService.createStudent(req.body);
      res.status(201).json({
        success: true,
        message: 'Student created successfully',
        data: student,
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateStudent(req: Request, res: Response, next: NextFunction) {
    try {
      const student = await StudentService.updateStudent(req.params.id as string, req.body);
      res.status(200).json({
        success: true,
        message: 'Student updated successfully',
        data: student,
      });
    } catch (error) {
      next(error);
    }
  }

  static async deleteStudent(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await StudentService.deleteStudent(req.params.id as string);
      res.status(200).json({
        success: true,
        message: result.message,
      });
    } catch (error) {
      next(error);
    }
  }
}

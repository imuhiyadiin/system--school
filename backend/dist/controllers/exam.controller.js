"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExamController = void 0;
const exam_service_1 = require("../services/exam.service");
class ExamController {
    static async getAllExams(req, res, next) {
        try {
            const exams = await exam_service_1.ExamService.getAllExams(req.query);
            res.status(200).json({
                success: true,
                data: exams,
            });
        }
        catch (error) {
            next(error);
        }
    }
    static async createExam(req, res, next) {
        try {
            const exam = await exam_service_1.ExamService.createExam(req.body);
            res.status(201).json({
                success: true,
                message: 'Exam result created successfully',
                data: exam,
            });
        }
        catch (error) {
            next(error);
        }
    }
    static async updateExam(req, res, next) {
        try {
            const exam = await exam_service_1.ExamService.updateExam(req.params.id, req.body);
            res.status(200).json({
                success: true,
                message: 'Exam result updated successfully',
                data: exam,
            });
        }
        catch (error) {
            next(error);
        }
    }
    static async deleteExam(req, res, next) {
        try {
            const result = await exam_service_1.ExamService.deleteExam(req.params.id);
            res.status(200).json({
                success: true,
                message: result.message,
            });
        }
        catch (error) {
            next(error);
        }
    }
}
exports.ExamController = ExamController;

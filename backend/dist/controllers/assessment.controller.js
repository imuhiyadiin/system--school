"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AssessmentController = void 0;
const assessment_service_1 = require("../services/assessment.service");
class AssessmentController {
    static async getAllAssessments(req, res, next) {
        try {
            const assessments = await assessment_service_1.AssessmentService.getAllAssessments(req.query);
            res.status(200).json({
                success: true,
                data: assessments,
            });
        }
        catch (error) {
            next(error);
        }
    }
    static async createAssessment(req, res, next) {
        try {
            const assessment = await assessment_service_1.AssessmentService.createAssessment(req.body);
            res.status(201).json({
                success: true,
                message: 'Assessment created successfully',
                data: assessment,
            });
        }
        catch (error) {
            next(error);
        }
    }
    static async updateAssessment(req, res, next) {
        try {
            const assessment = await assessment_service_1.AssessmentService.updateAssessment(req.params.id, req.body);
            res.status(200).json({
                success: true,
                message: 'Assessment updated successfully',
                data: assessment,
            });
        }
        catch (error) {
            next(error);
        }
    }
    static async deleteAssessment(req, res, next) {
        try {
            const result = await assessment_service_1.AssessmentService.deleteAssessment(req.params.id);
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
exports.AssessmentController = AssessmentController;

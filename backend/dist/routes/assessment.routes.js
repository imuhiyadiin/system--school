"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const assessment_controller_1 = require("../controllers/assessment.controller");
const auth_middleware_1 = require("../middleware/auth.middleware");
const role_middleware_1 = require("../middleware/role.middleware");
const validation_middleware_1 = require("../middleware/validation.middleware");
const schemas_1 = require("../models/schemas");
const db_1 = __importDefault(require("../config/db"));
const error_middleware_1 = require("../middleware/error.middleware");
const router = (0, express_1.Router)();
router.use(auth_middleware_1.authenticate);
// Secure query filtering: students can only fetch their own assessments
const restrictToOwnAssessments = async (req, res, next) => {
    try {
        if (req.user?.role === 'STUDENT') {
            const student = await db_1.default.student.findUnique({
                where: { userId: req.user.userId }
            });
            if (!student) {
                throw new error_middleware_1.ApiError(404, 'Student profile not found');
            }
            req.query.studentId = student.id;
        }
        next();
    }
    catch (error) {
        next(error);
    }
};
router.get('/', restrictToOwnAssessments, assessment_controller_1.AssessmentController.getAllAssessments);
// CRUD restricted to Admin
router.post('/', (0, role_middleware_1.authorize)(['ADMIN']), (0, validation_middleware_1.validateRequest)(schemas_1.createAssessmentSchema), assessment_controller_1.AssessmentController.createAssessment);
router.put('/:id', (0, role_middleware_1.authorize)(['ADMIN']), (0, validation_middleware_1.validateRequest)(schemas_1.updateAssessmentSchema), assessment_controller_1.AssessmentController.updateAssessment);
router.delete('/:id', (0, role_middleware_1.authorize)(['ADMIN']), assessment_controller_1.AssessmentController.deleteAssessment);
exports.default = router;

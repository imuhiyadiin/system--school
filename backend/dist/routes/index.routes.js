"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_routes_1 = __importDefault(require("./auth.routes"));
const student_routes_1 = __importDefault(require("./student.routes"));
const assessment_routes_1 = __importDefault(require("./assessment.routes"));
const exam_routes_1 = __importDefault(require("./exam.routes"));
const router = (0, express_1.Router)();
// Health check endpoint
router.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok', timestamp: new Date() });
});
router.use('/auth', auth_routes_1.default);
router.use('/students', student_routes_1.default);
router.use('/assessments', assessment_routes_1.default);
router.use('/exams', exam_routes_1.default);
exports.default = router;

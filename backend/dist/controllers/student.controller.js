"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StudentController = void 0;
const student_service_1 = require("../services/student.service");
class StudentController {
    static async getAllStudents(req, res, next) {
        try {
            const result = await student_service_1.StudentService.getAllStudents(req.query);
            res.status(200).json({
                success: true,
                data: result,
            });
        }
        catch (error) {
            next(error);
        }
    }
    static async createStudent(req, res, next) {
        try {
            const student = await student_service_1.StudentService.createStudent(req.body);
            res.status(201).json({
                success: true,
                message: 'Student created successfully',
                data: student,
            });
        }
        catch (error) {
            next(error);
        }
    }
    static async updateStudent(req, res, next) {
        try {
            const student = await student_service_1.StudentService.updateStudent(req.params.id, req.body);
            res.status(200).json({
                success: true,
                message: 'Student updated successfully',
                data: student,
            });
        }
        catch (error) {
            next(error);
        }
    }
    static async deleteStudent(req, res, next) {
        try {
            const result = await student_service_1.StudentService.deleteStudent(req.params.id);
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
exports.StudentController = StudentController;

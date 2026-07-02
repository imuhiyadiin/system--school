"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const student_controller_1 = require("../controllers/student.controller");
const auth_middleware_1 = require("../middleware/auth.middleware");
const role_middleware_1 = require("../middleware/role.middleware");
const validation_middleware_1 = require("../middleware/validation.middleware");
const schemas_1 = require("../models/schemas");
const router = (0, express_1.Router)();
// Secure all student endpoints to Admin only
router.use(auth_middleware_1.authenticate);
router.use((0, role_middleware_1.authorize)(['ADMIN']));
router.get('/', student_controller_1.StudentController.getAllStudents);
router.post('/', (0, validation_middleware_1.validateRequest)(schemas_1.createStudentSchema), student_controller_1.StudentController.createStudent);
router.put('/:id', (0, validation_middleware_1.validateRequest)(schemas_1.updateStudentSchema), student_controller_1.StudentController.updateStudent);
router.delete('/:id', student_controller_1.StudentController.deleteStudent);
exports.default = router;

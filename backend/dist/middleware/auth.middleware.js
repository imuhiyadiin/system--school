"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authenticate = void 0;
const jwt_1 = require("../utils/jwt");
const error_middleware_1 = require("./error.middleware");
const authenticate = (req, res, next) => {
    try {
        let token = req.cookies?.token;
        // Check authorization header if cookie is not present
        if (!token && req.headers.authorization?.startsWith('Bearer ')) {
            token = req.headers.authorization.split(' ')[1];
        }
        if (!token) {
            throw new error_middleware_1.ApiError(401, 'Authentication token missing or invalid');
        }
        const decoded = (0, jwt_1.verifyToken)(token);
        req.user = decoded;
        next();
    }
    catch (error) {
        next(new error_middleware_1.ApiError(401, 'Authentication failed. Please login again.'));
    }
};
exports.authenticate = authenticate;

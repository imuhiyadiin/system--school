"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authorize = void 0;
const error_middleware_1 = require("./error.middleware");
const authorize = (allowedRoles) => {
    return (req, res, next) => {
        if (!req.user) {
            return next(new error_middleware_1.ApiError(401, 'Unauthorized'));
        }
        if (!allowedRoles.includes(req.user.role)) {
            return next(new error_middleware_1.ApiError(403, 'Forbidden: You do not have permission to access this resource'));
        }
        next();
    };
};
exports.authorize = authorize;

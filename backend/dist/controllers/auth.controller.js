"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthController = void 0;
const auth_service_1 = require("../services/auth.service");
class AuthController {
    static async register(req, res, next) {
        try {
            const result = await auth_service_1.AuthService.register(req.body);
            res.status(201).json({
                success: true,
                message: 'User registered successfully',
                data: result,
            });
        }
        catch (error) {
            next(error);
        }
    }
    static async login(req, res, next) {
        try {
            const { token, user } = await auth_service_1.AuthService.login(req.body);
            // Set cookie
            res.cookie('token', token, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'lax',
                maxAge: 24 * 60 * 60 * 1000, // 1 day
            });
            res.status(200).json({
                success: true,
                message: 'Logged in successfully',
                data: { token, user },
            });
        }
        catch (error) {
            next(error);
        }
    }
    static async verify(req, res, next) {
        try {
            const user = await auth_service_1.AuthService.verify(req.body);
            res.status(200).json({
                success: true,
                message: 'Credentials verified successfully',
                data: { user },
            });
        }
        catch (error) {
            next(error);
        }
    }
    static async logout(req, res, next) {
        try {
            res.clearCookie('token');
            res.status(200).json({
                success: true,
                message: 'Logged out successfully',
            });
        }
        catch (error) {
            next(error);
        }
    }
    static async me(req, res, next) {
        try {
            res.status(200).json({
                success: true,
                data: { user: req.user },
            });
        }
        catch (error) {
            next(error);
        }
    }
}
exports.AuthController = AuthController;

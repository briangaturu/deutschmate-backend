"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = register;
exports.login = login;
exports.logout = logout;
exports.refresh = refresh;
exports.me = me;
exports.verifyEmail = verifyEmail;
exports.forgotPassword = forgotPassword;
exports.resetPassword = resetPassword;
exports.changePassword = changePassword;
const authService = __importStar(require("../services/auth.service.js"));
async function register(req, res) {
    const result = await authService.registerUser(req.body);
    res.status(201).json({ success: true, data: result });
}
async function login(req, res) {
    const result = await authService.loginUser(req.body);
    res.json({ success: true, data: result });
}
async function logout(req, res) {
    await authService.logoutUser(req.body.refreshToken);
    res.json({ success: true, message: 'Logged out' });
}
async function refresh(req, res) {
    const result = await authService.refreshSession(req.body.refreshToken);
    res.json({ success: true, data: result });
}
async function me(req, res) {
    const result = await authService.getMe(req.user.id);
    res.json({ success: true, data: result });
}
async function verifyEmail(req, res) {
    const result = await authService.verifyEmail(req.body.token);
    res.json({ success: true, data: result });
}
async function forgotPassword(req, res) {
    const result = await authService.forgotPassword(req.body.email);
    res.json({
        success: true,
        message: 'If that email exists, reset instructions were generated.',
        data: result,
    });
}
async function resetPassword(req, res) {
    const result = await authService.resetPassword(req.body);
    res.json({ success: true, data: result });
}
async function changePassword(req, res) {
    const result = await authService.changePassword(req.user.id, req.body);
    res.json({ success: true, data: result });
}
//# sourceMappingURL=auth.controller.js.map
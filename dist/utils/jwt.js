"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.signAccessToken = signAccessToken;
exports.signRefreshToken = signRefreshToken;
exports.verifyAccessToken = verifyAccessToken;
exports.verifyRefreshToken = verifyRefreshToken;
exports.getRefreshExpiryDate = getRefreshExpiryDate;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const env_js_1 = require("../config/env.js");
function signAccessToken(payload) {
    return jsonwebtoken_1.default.sign({ ...payload, type: 'access' }, env_js_1.env.JWT_SECRET, {
        expiresIn: env_js_1.env.JWT_ACCESS_EXPIRES_IN,
    });
}
function signRefreshToken(payload) {
    return jsonwebtoken_1.default.sign({ ...payload, type: 'refresh' }, env_js_1.env.JWT_REFRESH_SECRET, {
        expiresIn: env_js_1.env.JWT_REFRESH_EXPIRES_IN,
    });
}
function verifyAccessToken(token) {
    const decoded = jsonwebtoken_1.default.verify(token, env_js_1.env.JWT_SECRET);
    if (decoded.type !== 'access') {
        throw new Error('Invalid access token');
    }
    return decoded;
}
function verifyRefreshToken(token) {
    const decoded = jsonwebtoken_1.default.verify(token, env_js_1.env.JWT_REFRESH_SECRET);
    if (decoded.type !== 'refresh') {
        throw new Error('Invalid refresh token');
    }
    return decoded;
}
function getRefreshExpiryDate() {
    const match = /^(\d+)([smhd])$/.exec(env_js_1.env.JWT_REFRESH_EXPIRES_IN);
    const amount = match ? Number(match[1]) : 7;
    const unit = match?.[2] ?? 'd';
    const ms = unit === 's'
        ? amount * 1000
        : unit === 'm'
            ? amount * 60_000
            : unit === 'h'
                ? amount * 3_600_000
                : amount * 86_400_000;
    return new Date(Date.now() + ms);
}
//# sourceMappingURL=jwt.js.map
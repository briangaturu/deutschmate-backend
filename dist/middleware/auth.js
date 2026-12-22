"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireAuth = requireAuth;
exports.requireSelf = requireSelf;
const drizzle_orm_1 = require("drizzle-orm");
const index_js_1 = require("../db/index.js");
const profiles_js_1 = require("../db/schema/profiles.js");
const users_js_1 = require("../db/schema/users.js");
const ApiError_js_1 = require("../utils/ApiError.js");
const jwt_js_1 = require("../utils/jwt.js");
async function requireAuth(req, _res, next) {
    try {
        const header = req.headers.authorization;
        if (!header?.startsWith('Bearer ')) {
            throw new ApiError_js_1.ApiError(401, 'Authentication required');
        }
        const token = header.slice('Bearer '.length).trim();
        const payload = (0, jwt_js_1.verifyAccessToken)(token);
        const [user] = await index_js_1.db
            .select({
            id: users_js_1.users.id,
            email: users_js_1.users.email,
            fullName: users_js_1.users.fullName,
        })
            .from(users_js_1.users)
            .where((0, drizzle_orm_1.eq)(users_js_1.users.id, payload.sub))
            .limit(1);
        if (!user) {
            throw new ApiError_js_1.ApiError(401, 'Invalid authentication token');
        }
        const [profile] = await index_js_1.db
            .select({ currentLevel: profiles_js_1.learnerProfiles.currentLevel })
            .from(profiles_js_1.learnerProfiles)
            .where((0, drizzle_orm_1.eq)(profiles_js_1.learnerProfiles.userId, user.id))
            .limit(1);
        req.user = {
            id: user.id,
            email: user.email,
            fullName: user.fullName,
            currentLevel: profile?.currentLevel,
        };
        next();
    }
    catch (error) {
        if (error instanceof ApiError_js_1.ApiError) {
            return next(error);
        }
        return next(new ApiError_js_1.ApiError(401, 'Invalid or expired token'));
    }
}
function requireSelf(paramName = 'userId') {
    return (req, _res, next) => {
        const targetId = req.params[paramName];
        if (!req.user || !targetId || req.user.id !== targetId) {
            return next(new ApiError_js_1.ApiError(403, 'You cannot access another learner\'s records'));
        }
        return next();
    };
}
//# sourceMappingURL=auth.js.map
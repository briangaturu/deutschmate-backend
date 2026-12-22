"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerUser = registerUser;
exports.loginUser = loginUser;
exports.logoutUser = logoutUser;
exports.refreshSession = refreshSession;
exports.verifyEmail = verifyEmail;
exports.forgotPassword = forgotPassword;
exports.resetPassword = resetPassword;
exports.changePassword = changePassword;
exports.getMe = getMe;
const drizzle_orm_1 = require("drizzle-orm");
const index_js_1 = require("../db/index.js");
const profiles_js_1 = require("../db/schema/profiles.js");
const progress_js_1 = require("../db/schema/progress.js");
const users_js_1 = require("../db/schema/users.js");
const ApiError_js_1 = require("../utils/ApiError.js");
const crypto_js_1 = require("../utils/crypto.js");
const jwt_js_1 = require("../utils/jwt.js");
function publicUser(user) {
    return {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        emailVerified: user.emailVerified,
    };
}
async function issueTokens(user) {
    const accessToken = (0, jwt_js_1.signAccessToken)({
        sub: user.id,
        email: user.email,
        fullName: user.fullName,
    });
    const refreshToken = (0, jwt_js_1.signRefreshToken)({ sub: user.id });
    const tokenHash = (0, crypto_js_1.hashToken)(refreshToken);
    await index_js_1.db.insert(users_js_1.refreshTokens).values({
        userId: user.id,
        tokenHash,
        expiresAt: (0, jwt_js_1.getRefreshExpiryDate)(),
    });
    return { accessToken, refreshToken };
}
async function registerUser(input) {
    const existing = await index_js_1.db.select({ id: users_js_1.users.id }).from(users_js_1.users).where((0, drizzle_orm_1.eq)(users_js_1.users.email, input.email)).limit(1);
    if (existing.length > 0) {
        throw new ApiError_js_1.ApiError(409, 'An account with this email already exists');
    }
    const passwordHash = await (0, crypto_js_1.hashPassword)(input.password);
    const emailVerificationToken = (0, crypto_js_1.generateToken)();
    const emailVerificationExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
    const [user] = await index_js_1.db
        .insert(users_js_1.users)
        .values({
        fullName: input.fullName,
        email: input.email,
        passwordHash,
        emailVerificationToken,
        emailVerificationExpiresAt,
    })
        .returning();
    await index_js_1.db.insert(profiles_js_1.learnerProfiles).values({ userId: user.id });
    await index_js_1.db.insert(progress_js_1.learningStreaks).values({ userId: user.id });
    const tokens = await issueTokens(user);
    return {
        user: publicUser(user),
        ...tokens,
        emailVerificationToken: process.env.NODE_ENV === 'production' ? undefined : emailVerificationToken,
    };
}
async function loginUser(input) {
    const [user] = await index_js_1.db.select().from(users_js_1.users).where((0, drizzle_orm_1.eq)(users_js_1.users.email, input.email)).limit(1);
    if (!user) {
        throw new ApiError_js_1.ApiError(401, 'Invalid email or password');
    }
    const valid = await (0, crypto_js_1.verifyPassword)(input.password, user.passwordHash);
    if (!valid) {
        throw new ApiError_js_1.ApiError(401, 'Invalid email or password');
    }
    const tokens = await issueTokens(user);
    return { user: publicUser(user), ...tokens };
}
async function logoutUser(refreshToken) {
    if (!refreshToken)
        return;
    const tokenHash = (0, crypto_js_1.hashToken)(refreshToken);
    await index_js_1.db
        .update(users_js_1.refreshTokens)
        .set({ revokedAt: new Date() })
        .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(users_js_1.refreshTokens.tokenHash, tokenHash), (0, drizzle_orm_1.isNull)(users_js_1.refreshTokens.revokedAt)));
}
async function refreshSession(refreshToken) {
    let payload;
    try {
        payload = (0, jwt_js_1.verifyRefreshToken)(refreshToken);
    }
    catch {
        throw new ApiError_js_1.ApiError(401, 'Invalid refresh token');
    }
    const tokenHash = (0, crypto_js_1.hashToken)(refreshToken);
    const [stored] = await index_js_1.db
        .select()
        .from(users_js_1.refreshTokens)
        .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(users_js_1.refreshTokens.tokenHash, tokenHash), (0, drizzle_orm_1.eq)(users_js_1.refreshTokens.userId, payload.sub), (0, drizzle_orm_1.isNull)(users_js_1.refreshTokens.revokedAt), (0, drizzle_orm_1.gt)(users_js_1.refreshTokens.expiresAt, new Date())))
        .limit(1);
    if (!stored) {
        throw new ApiError_js_1.ApiError(401, 'Refresh token revoked or expired');
    }
    await index_js_1.db
        .update(users_js_1.refreshTokens)
        .set({ revokedAt: new Date() })
        .where((0, drizzle_orm_1.eq)(users_js_1.refreshTokens.id, stored.id));
    const [user] = await index_js_1.db.select().from(users_js_1.users).where((0, drizzle_orm_1.eq)(users_js_1.users.id, payload.sub)).limit(1);
    if (!user) {
        throw new ApiError_js_1.ApiError(401, 'User no longer exists');
    }
    const tokens = await issueTokens(user);
    return { user: publicUser(user), ...tokens };
}
async function verifyEmail(token) {
    const [user] = await index_js_1.db
        .select()
        .from(users_js_1.users)
        .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(users_js_1.users.emailVerificationToken, token), (0, drizzle_orm_1.gt)(users_js_1.users.emailVerificationExpiresAt, new Date())))
        .limit(1);
    if (!user) {
        throw new ApiError_js_1.ApiError(400, 'Invalid or expired verification token');
    }
    await index_js_1.db
        .update(users_js_1.users)
        .set({
        emailVerified: true,
        emailVerificationToken: null,
        emailVerificationExpiresAt: null,
        updatedAt: new Date(),
    })
        .where((0, drizzle_orm_1.eq)(users_js_1.users.id, user.id));
    return { verified: true };
}
async function forgotPassword(email) {
    const [user] = await index_js_1.db.select().from(users_js_1.users).where((0, drizzle_orm_1.eq)(users_js_1.users.email, email)).limit(1);
    // Always return success to avoid email enumeration
    if (!user) {
        return { sent: true };
    }
    const passwordResetToken = (0, crypto_js_1.generateToken)();
    await index_js_1.db
        .update(users_js_1.users)
        .set({
        passwordResetToken,
        passwordResetExpiresAt: new Date(Date.now() + 60 * 60 * 1000),
        updatedAt: new Date(),
    })
        .where((0, drizzle_orm_1.eq)(users_js_1.users.id, user.id));
    return {
        sent: true,
        resetToken: process.env.NODE_ENV === 'production' ? undefined : passwordResetToken,
    };
}
async function resetPassword(input) {
    const [user] = await index_js_1.db
        .select()
        .from(users_js_1.users)
        .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(users_js_1.users.passwordResetToken, input.token), (0, drizzle_orm_1.gt)(users_js_1.users.passwordResetExpiresAt, new Date())))
        .limit(1);
    if (!user) {
        throw new ApiError_js_1.ApiError(400, 'Invalid or expired reset token');
    }
    const passwordHash = await (0, crypto_js_1.hashPassword)(input.password);
    await index_js_1.db
        .update(users_js_1.users)
        .set({
        passwordHash,
        passwordResetToken: null,
        passwordResetExpiresAt: null,
        updatedAt: new Date(),
    })
        .where((0, drizzle_orm_1.eq)(users_js_1.users.id, user.id));
    await index_js_1.db
        .update(users_js_1.refreshTokens)
        .set({ revokedAt: new Date() })
        .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(users_js_1.refreshTokens.userId, user.id), (0, drizzle_orm_1.isNull)(users_js_1.refreshTokens.revokedAt)));
    return { reset: true };
}
async function changePassword(userId, input) {
    const [user] = await index_js_1.db.select().from(users_js_1.users).where((0, drizzle_orm_1.eq)(users_js_1.users.id, userId)).limit(1);
    if (!user) {
        throw new ApiError_js_1.ApiError(404, 'User not found');
    }
    const valid = await (0, crypto_js_1.verifyPassword)(input.currentPassword, user.passwordHash);
    if (!valid) {
        throw new ApiError_js_1.ApiError(400, 'Current password is incorrect');
    }
    const passwordHash = await (0, crypto_js_1.hashPassword)(input.newPassword);
    await index_js_1.db
        .update(users_js_1.users)
        .set({ passwordHash, updatedAt: new Date() })
        .where((0, drizzle_orm_1.eq)(users_js_1.users.id, userId));
    return { changed: true };
}
async function getMe(userId) {
    const [row] = await index_js_1.db
        .select({
        id: users_js_1.users.id,
        email: users_js_1.users.email,
        fullName: users_js_1.users.fullName,
        emailVerified: users_js_1.users.emailVerified,
        profile: {
            experienceLevel: profiles_js_1.learnerProfiles.experienceLevel,
            currentLevel: profiles_js_1.learnerProfiles.currentLevel,
            learningGoals: profiles_js_1.learnerProfiles.learningGoals,
            dailyGoalMinutes: profiles_js_1.learnerProfiles.dailyGoalMinutes,
            preferredUiLanguage: profiles_js_1.learnerProfiles.preferredUiLanguage,
            themePreference: profiles_js_1.learnerProfiles.themePreference,
            notificationsEnabled: profiles_js_1.learnerProfiles.notificationsEnabled,
            onboardingCompleted: profiles_js_1.learnerProfiles.onboardingCompleted,
            placementTestTaken: profiles_js_1.learnerProfiles.placementTestTaken,
        },
    })
        .from(users_js_1.users)
        .leftJoin(profiles_js_1.learnerProfiles, (0, drizzle_orm_1.eq)(profiles_js_1.learnerProfiles.userId, users_js_1.users.id))
        .where((0, drizzle_orm_1.eq)(users_js_1.users.id, userId))
        .limit(1);
    if (!row) {
        throw new ApiError_js_1.ApiError(404, 'User not found');
    }
    return row;
}
//# sourceMappingURL=auth.service.js.map
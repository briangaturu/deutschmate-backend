import { and, eq, gt, isNull } from 'drizzle-orm';
import { db } from '../db/index.js';
import { learnerProfiles } from '../db/schema/profiles.js';
import { learningStreaks } from '../db/schema/progress.js';
import { refreshTokens, users } from '../db/schema/users.js';
import { ApiError } from '../utils/ApiError.js';
import { generateToken, hashPassword, hashToken, verifyPassword } from '../utils/crypto.js';
import {
  getRefreshExpiryDate,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from '../utils/jwt.js';

function publicUser(user: {
  id: string;
  email: string;
  fullName: string;
  emailVerified: boolean;
}) {
  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    emailVerified: user.emailVerified,
  };
}

async function issueTokens(user: { id: string; email: string; fullName: string }) {
  const accessToken = signAccessToken({
    sub: user.id,
    email: user.email,
    fullName: user.fullName,
  });
  const refreshToken = signRefreshToken({ sub: user.id });
  const tokenHash = hashToken(refreshToken);

  await db.insert(refreshTokens).values({
    userId: user.id,
    tokenHash,
    expiresAt: getRefreshExpiryDate(),
  });

  return { accessToken, refreshToken };
}

export async function registerUser(input: {
  fullName: string;
  email: string;
  password: string;
}) {
  const existing = await db.select({ id: users.id }).from(users).where(eq(users.email, input.email)).limit(1);
  if (existing.length > 0) {
    throw new ApiError(409, 'An account with this email already exists');
  }

  const passwordHash = await hashPassword(input.password);
  const emailVerificationToken = generateToken();
  const emailVerificationExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

  const [user] = await db
    .insert(users)
    .values({
      fullName: input.fullName,
      email: input.email,
      passwordHash,
      emailVerificationToken,
      emailVerificationExpiresAt,
    })
    .returning();

  await db.insert(learnerProfiles).values({ userId: user.id });
  await db.insert(learningStreaks).values({ userId: user.id });

  const tokens = await issueTokens(user);

  return {
    user: publicUser(user),
    ...tokens,
    emailVerificationToken:
      process.env.NODE_ENV === 'production' ? undefined : emailVerificationToken,
  };
}

export async function loginUser(input: { email: string; password: string }) {
  const [user] = await db.select().from(users).where(eq(users.email, input.email)).limit(1);
  if (!user) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const valid = await verifyPassword(input.password, user.passwordHash);
  if (!valid) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const tokens = await issueTokens(user);
  return { user: publicUser(user), ...tokens };
}

export async function logoutUser(refreshToken?: string) {
  if (!refreshToken) return;
  const tokenHash = hashToken(refreshToken);
  await db
    .update(refreshTokens)
    .set({ revokedAt: new Date() })
    .where(and(eq(refreshTokens.tokenHash, tokenHash), isNull(refreshTokens.revokedAt)));
}

export async function refreshSession(refreshToken: string) {
  let payload;
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch {
    throw new ApiError(401, 'Invalid refresh token');
  }

  const tokenHash = hashToken(refreshToken);
  const [stored] = await db
    .select()
    .from(refreshTokens)
    .where(
      and(
        eq(refreshTokens.tokenHash, tokenHash),
        eq(refreshTokens.userId, payload.sub),
        isNull(refreshTokens.revokedAt),
        gt(refreshTokens.expiresAt, new Date()),
      ),
    )
    .limit(1);

  if (!stored) {
    throw new ApiError(401, 'Refresh token revoked or expired');
  }

  await db
    .update(refreshTokens)
    .set({ revokedAt: new Date() })
    .where(eq(refreshTokens.id, stored.id));

  const [user] = await db.select().from(users).where(eq(users.id, payload.sub)).limit(1);
  if (!user) {
    throw new ApiError(401, 'User no longer exists');
  }

  const tokens = await issueTokens(user);
  return { user: publicUser(user), ...tokens };
}

export async function verifyEmail(token: string) {
  const [user] = await db
    .select()
    .from(users)
    .where(
      and(
        eq(users.emailVerificationToken, token),
        gt(users.emailVerificationExpiresAt, new Date()),
      ),
    )
    .limit(1);

  if (!user) {
    throw new ApiError(400, 'Invalid or expired verification token');
  }

  await db
    .update(users)
    .set({
      emailVerified: true,
      emailVerificationToken: null,
      emailVerificationExpiresAt: null,
      updatedAt: new Date(),
    })
    .where(eq(users.id, user.id));

  return { verified: true };
}

export async function forgotPassword(email: string) {
  const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
  // Always return success to avoid email enumeration
  if (!user) {
    return { sent: true };
  }

  const passwordResetToken = generateToken();
  await db
    .update(users)
    .set({
      passwordResetToken,
      passwordResetExpiresAt: new Date(Date.now() + 60 * 60 * 1000),
      updatedAt: new Date(),
    })
    .where(eq(users.id, user.id));

  return {
    sent: true,
    resetToken: process.env.NODE_ENV === 'production' ? undefined : passwordResetToken,
  };
}

export async function resetPassword(input: { token: string; password: string }) {
  const [user] = await db
    .select()
    .from(users)
    .where(
      and(eq(users.passwordResetToken, input.token), gt(users.passwordResetExpiresAt, new Date())),
    )
    .limit(1);

  if (!user) {
    throw new ApiError(400, 'Invalid or expired reset token');
  }

  const passwordHash = await hashPassword(input.password);
  await db
    .update(users)
    .set({
      passwordHash,
      passwordResetToken: null,
      passwordResetExpiresAt: null,
      updatedAt: new Date(),
    })
    .where(eq(users.id, user.id));

  await db
    .update(refreshTokens)
    .set({ revokedAt: new Date() })
    .where(and(eq(refreshTokens.userId, user.id), isNull(refreshTokens.revokedAt)));

  return { reset: true };
}

export async function changePassword(
  userId: string,
  input: { currentPassword: string; newPassword: string },
) {
  const [user] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  const valid = await verifyPassword(input.currentPassword, user.passwordHash);
  if (!valid) {
    throw new ApiError(400, 'Current password is incorrect');
  }

  const passwordHash = await hashPassword(input.newPassword);
  await db
    .update(users)
    .set({ passwordHash, updatedAt: new Date() })
    .where(eq(users.id, userId));

  return { changed: true };
}

export async function getMe(userId: string) {
  const [row] = await db
    .select({
      id: users.id,
      email: users.email,
      fullName: users.fullName,
      emailVerified: users.emailVerified,
      profile: {
        experienceLevel: learnerProfiles.experienceLevel,
        currentLevel: learnerProfiles.currentLevel,
        learningGoals: learnerProfiles.learningGoals,
        dailyGoalMinutes: learnerProfiles.dailyGoalMinutes,
        preferredUiLanguage: learnerProfiles.preferredUiLanguage,
        themePreference: learnerProfiles.themePreference,
        notificationsEnabled: learnerProfiles.notificationsEnabled,
        onboardingCompleted: learnerProfiles.onboardingCompleted,
        placementTestTaken: learnerProfiles.placementTestTaken,
      },
    })
    .from(users)
    .leftJoin(learnerProfiles, eq(learnerProfiles.userId, users.id))
    .where(eq(users.id, userId))
    .limit(1);

  if (!row) {
    throw new ApiError(404, 'User not found');
  }

  return row;
}

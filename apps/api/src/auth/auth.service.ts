import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import * as argon2 from "argon2";
import { createHash, randomBytes } from "node:crypto";
import type { Request, Response } from "express";
import { authLink, sendAuthMail } from "../mail";
import { PrismaService } from "../prisma/prisma.service";
import { skipEmailVerification } from "./email-verify";

const ACCESS = "socion_access";
const REFRESH = "socion_refresh";
const VERIFY = "socion_verify";
const ACCESS_MS = 15 * 60 * 1000;
const REFRESH_MS = 14 * 24 * 60 * 60 * 1000;
const VERIFY_MS = 48 * 60 * 60 * 1000;
const RESET_MS = 60 * 60 * 1000;

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

function yearsAgo(date: Date) {
  const now = new Date();
  let age = now.getUTCFullYear() - date.getUTCFullYear();
  const m = now.getUTCMonth() - date.getUTCMonth();
  if (m < 0 || (m === 0 && now.getUTCDate() < date.getUTCDate())) age -= 1;
  return age;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  cookieOpts() {
    const secure = process.env.COOKIE_SECURE === "true";
    return {
      httpOnly: true,
      sameSite: "lax" as const,
      secure,
      path: "/",
    };
  }

  setAuthCookies(res: Response, access: string, refresh: string) {
    const base = this.cookieOpts();
    res.cookie(ACCESS, access, { ...base, maxAge: ACCESS_MS });
    res.cookie(REFRESH, refresh, { ...base, maxAge: REFRESH_MS });
  }

  clearAuthCookies(res: Response) {
    const base = this.cookieOpts();
    res.clearCookie(ACCESS, base);
    res.clearCookie(REFRESH, base);
    res.clearCookie(VERIFY, base);
  }

  private setVerifyCookie(res: Response, raw: string) {
    res.cookie(VERIFY, raw, { ...this.cookieOpts(), maxAge: VERIFY_MS });
  }

  async revokeUserSessions(userId: string) {
    const now = new Date();
    await this.prisma.$transaction([
      this.prisma.session.updateMany({
        where: { userId, revokedAt: null },
        data: { revokedAt: now },
      }),
      this.prisma.emailToken.updateMany({
        where: { userId, usedAt: null },
        data: { usedAt: now },
      }),
    ]);
  }

  private signAccess(user: { id: string; email: string; role: string }) {
    return this.jwt.sign(
      { sub: user.id, email: user.email, role: user.role },
      { expiresIn: "15m" },
    );
  }

  private async issueRefresh(userId: string, userAgent: string | undefined, familyId?: string) {
    const raw = randomBytes(32).toString("hex");
    const family = familyId ?? randomBytes(16).toString("hex");
    await this.prisma.session.create({
      data: {
        userId,
        refreshTokenHash: hashToken(raw),
        familyId: family,
        expiresAt: new Date(Date.now() + REFRESH_MS),
        userAgent: userAgent?.slice(0, 300),
      },
    });
    return { raw, family };
  }

  private async issueEmailToken(userId: string, kind: "verify" | "reset") {
    const raw = randomBytes(32).toString("hex");
    const now = new Date();
    await this.prisma.emailToken.updateMany({
      where: { userId, kind, usedAt: null },
      data: { usedAt: now },
    });
    await this.prisma.emailToken.create({
      data: {
        userId,
        kind,
        tokenHash: hashToken(raw),
        expiresAt: new Date(Date.now() + (kind === "verify" ? VERIFY_MS : RESET_MS)),
      },
    });
    return raw;
  }

  private async consumeEmailToken(raw: string, kind: "verify" | "reset") {
    const token = raw.trim();
    if (token.length < 10) {
      throw new BadRequestException("That link is invalid or expired.");
    }
    const row = await this.prisma.emailToken.findUnique({
      where: { tokenHash: hashToken(token) },
    });
    if (!row || row.kind !== kind || row.usedAt || row.expiresAt < new Date()) {
      throw new BadRequestException("That link is invalid or expired.");
    }
    const user = await this.prisma.user.findUnique({
      where: { id: row.userId },
      include: { profile: true },
    });
    if (!user || user.deletedAt) {
      throw new BadRequestException("That link is invalid or expired.");
    }
    await this.prisma.emailToken.update({
      where: { id: row.id },
      data: { usedAt: new Date() },
    });
    return user;
  }

  private async signInUser(
    user: { id: string; email: string; role: string; emailVerifiedAt: Date | null; profile: { username: string; displayName: string; typeCode: string | null } | null },
    res: Response,
    userAgent?: string,
  ) {
    const access = this.signAccess(user);
    const refresh = await this.issueRefresh(user.id, userAgent);
    this.setAuthCookies(res, access, refresh.raw);
    return { user: this.publicUser(user) };
  }

  async register(input: {
    email: string;
    password: string;
    username: string;
    displayName: string;
    dateOfBirth: string;
  }, res: Response, userAgent?: string) {
    const dob = new Date(`${input.dateOfBirth}T00:00:00.000Z`);
    if (Number.isNaN(dob.getTime()) || yearsAgo(dob) < 18) {
      throw new ForbiddenException("Socion is for people 18 and older.");
    }
    const email = input.email.trim().toLowerCase();
    const username = input.username.trim().toLowerCase();
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) throw new BadRequestException("An account with that email already exists.");
    const taken = await this.prisma.profile.findUnique({ where: { username } });
    if (taken) throw new BadRequestException("That username is taken.");

    const passwordHash = await argon2.hash(input.password);
    const user = await this.prisma.user.create({
      data: {
        email,
        passwordHash,
        dateOfBirth: dob,
        emailVerifiedAt: skipEmailVerification() ? new Date() : null,
        profile: {
          create: {
            username,
            displayName: input.displayName.trim(),
            privacy: { create: {} },
          },
        },
      },
      include: { profile: true },
    });
    await this.prisma.auditLog.create({
      data: { userId: user.id, action: "register" },
    });
    if (!skipEmailVerification()) {
      const verificationToken = await this.issueEmailToken(user.id, "verify");
      this.setVerifyCookie(res, verificationToken);
      const verifyUrl = authLink("/verify", verificationToken);
      try {
        await sendAuthMail({
          to: email,
          subject: "Confirm your Socion email",
          text: `Confirm your Socion account:\n${verifyUrl}\n\nIf you did not create this account, ignore this message.`,
        });
      } catch {
        // Same response whether mail is configured or not.
      }
      return {
        user: this.publicUser(user),
        needsEmailVerification: true,
      };
    }
    return { ...(await this.signInUser(user, res, userAgent)), needsEmailVerification: false };
  }

  async login(email: string, password: string, res: Response, userAgent?: string) {
    const user = await this.prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() },
      include: { profile: true },
    });
    if (!user || user.deletedAt || user.profile?.isDemo) {
      throw new UnauthorizedException("Email or password is wrong.");
    }
    const ok = await argon2.verify(user.passwordHash, password);
    if (!ok) throw new UnauthorizedException("Email or password is wrong.");
    if (!user.emailVerifiedAt && !skipEmailVerification()) {
      throw new ForbiddenException("Verify your email before signing in.");
    }
    return this.signInUser(user, res, userAgent);
  }

  async logout(req: Request, res: Response) {
    const raw = req.cookies?.[REFRESH] as string | undefined;
    if (raw) {
      await this.prisma.session.updateMany({
        where: { refreshTokenHash: hashToken(raw), revokedAt: null },
        data: { revokedAt: new Date() },
      });
    }
    this.clearAuthCookies(res);
    return { ok: true };
  }

  async refresh(req: Request, res: Response, userAgent?: string) {
    const raw = req.cookies?.[REFRESH] as string | undefined;
    if (!raw) throw new UnauthorizedException("No refresh session.");
    const hashed = hashToken(raw);
    const session = await this.prisma.session.findFirst({
      where: { refreshTokenHash: hashed },
    });
    if (!session) throw new UnauthorizedException("Refresh session is invalid.");
    if (session.revokedAt) {
      await this.prisma.session.updateMany({
        where: { familyId: session.familyId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
      this.clearAuthCookies(res);
      throw new UnauthorizedException("Refresh token reuse detected. Sign in again.");
    }
    if (session.expiresAt < new Date()) {
      throw new UnauthorizedException("Refresh session expired.");
    }
    await this.prisma.session.update({
      where: { id: session.id },
      data: { revokedAt: new Date() },
    });
    const user = await this.prisma.user.findUnique({ where: { id: session.userId } });
    if (!user || user.deletedAt) throw new UnauthorizedException("Account is gone.");
    const access = this.signAccess(user);
    const next = await this.issueRefresh(user.id, userAgent, session.familyId);
    this.setAuthCookies(res, access, next.raw);
    return { ok: true };
  }

  async verifyEmail(token: string | undefined, res: Response, userAgent?: string) {
    if (!token) {
      throw new BadRequestException("That link is invalid or expired.");
    }
    const user = await this.consumeEmailToken(token, "verify");
    const verified = user.emailVerifiedAt
      ? user
      : await this.prisma.user.update({
          where: { id: user.id },
          data: { emailVerifiedAt: new Date() },
          include: { profile: true },
        });
    await this.prisma.auditLog.create({
      data: { userId: user.id, action: "verify-email" },
    });
    const signed = await this.signInUser(verified, res, userAgent);
    res.clearCookie(VERIFY, this.cookieOpts());
    return { ok: true, ...signed };
  }

  async forgotPassword(email: string) {
    const generic = {
      ok: true as const,
      message: "If that account exists, we sent reset instructions to the inbox.",
    };
    const user = await this.prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() },
      include: { profile: true },
    });
    if (!user || user.deletedAt || user.profile?.isDemo) {
      return generic;
    }
    const resetToken = await this.issueEmailToken(user.id, "reset");
    const resetUrl = authLink("/reset-password", resetToken);
    try {
      await sendAuthMail({
        to: user.email,
        subject: "Reset your Socion password",
        text: `Reset your Socion password:\n${resetUrl}\n\nIf you did not ask for this, ignore this message.`,
      });
    } catch {
      // Same generic response on mail failure.
    }
    await this.prisma.auditLog.create({
      data: { userId: user.id, action: "forgot-password" },
    });
    return generic;
  }

  async resetPassword(token: string, password: string, res: Response) {
    const user = await this.consumeEmailToken(token, "reset");
    const passwordHash = await argon2.hash(password);
    await this.prisma.user.update({
      where: { id: user.id },
      data: { passwordHash },
    });
    await this.revokeUserSessions(user.id);
    this.clearAuthCookies(res);
    await this.prisma.auditLog.create({
      data: { userId: user.id, action: "reset-password" },
    });
    return { ok: true, message: "Password updated. Sign in with your new password." };
  }

  publicUser(user: {
    id: string;
    email: string;
    role: string;
    emailVerifiedAt: Date | null;
    profile: { username: string; displayName: string; typeCode: string | null } | null;
  }) {
    return {
      id: user.id,
      email: user.email,
      role: user.role,
      emailVerified: Boolean(user.emailVerifiedAt),
      username: user.profile?.username ?? null,
      displayName: user.profile?.displayName ?? null,
      typeCode: user.profile?.typeCode ?? null,
    };
  }
}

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
import { PrismaService } from "../prisma/prisma.service";
import { skipEmailVerification } from "./email-verify";

const ACCESS = "socion_access";
const REFRESH = "socion_refresh";
const ACCESS_MS = 15 * 60 * 1000;
const REFRESH_MS = 14 * 24 * 60 * 60 * 1000;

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
      return {
        user: this.publicUser(user),
        needsEmailVerification: true,
      };
    }
    const access = this.signAccess(user);
    const refresh = await this.issueRefresh(user.id, userAgent);
    this.setAuthCookies(res, access, refresh.raw);
    return { user: this.publicUser(user), needsEmailVerification: false };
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
    const access = this.signAccess(user);
    const refresh = await this.issueRefresh(user.id, userAgent);
    this.setAuthCookies(res, access, refresh.raw);
    return { user: this.publicUser(user) };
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

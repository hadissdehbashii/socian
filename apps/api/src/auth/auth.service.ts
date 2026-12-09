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
import {
  authorizeUrl,
  callbackUrl,
  exchangeCode,
  fetchOAuthProfile,
  oauthConfigured,
  pkcePair,
  safeNext,
  suggestUsername,
  webOrigin,
  type OAuthProvider,
} from "./oauth";

const ACCESS = "socion_access";
const REFRESH = "socion_refresh";
const VERIFY = "socion_verify";
const OAUTH_STATE = "socion_oauth_state";
const OAUTH_PENDING = "socion_oauth_pending";
const OAUTH_MS = 10 * 60 * 1000;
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
    res.clearCookie(OAUTH_STATE, base);
    res.clearCookie(OAUTH_PENDING, base);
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
      const verifyUrl = authLink("/verify");
      try {
        await sendAuthMail({
          to: email,
          subject: "Confirm your Socion email",
          text: `Confirm your Socion account in the same browser you used to sign up:\n${verifyUrl}\n\nIf you did not create this account, ignore this message.`,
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
    const resetUrl = authLink("/reset-password");
    try {
      await sendAuthMail({
        to: user.email,
        subject: "Reset your Socion password",
        text: `Open ${resetUrl} and enter this one-time code:\n\n${resetToken}\n\nIf you did not ask for this, ignore this message.`,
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

  oauthStatus() {
    return {
      google: oauthConfigured("google"),
      github: oauthConfigured("github"),
    };
  }

  startOAuth(provider: OAuthProvider, req: Request, res: Response) {
    const next = safeNext(typeof req.query.next === "string" ? req.query.next : undefined);
    const origin = webOrigin(req);
    if (!oauthConfigured(provider)) {
      res.redirect(`${origin}/login?error=oauth_unavailable`);
      return;
    }
    const state = randomBytes(16).toString("hex");
    const { verifier, challenge } = pkcePair();
    const payload = this.jwt.sign(
      { typ: "oauth_state", provider, state, next, verifier },
      { expiresIn: "10m" },
    );
    res.cookie(OAUTH_STATE, payload, { ...this.cookieOpts(), maxAge: OAUTH_MS });
    res.redirect(authorizeUrl(provider, { redirectUri: callbackUrl(req, provider), state, challenge }));
  }

  async oauthCallback(provider: OAuthProvider, req: Request, res: Response) {
    const origin = webOrigin(req);
    const fail = (code: string) => {
      res.redirect(`${origin}/login?error=${code}`);
    };
    if (req.query.error) {
      fail("oauth_denied");
      return;
    }
    const code = typeof req.query.code === "string" ? req.query.code : "";
    const state = typeof req.query.state === "string" ? req.query.state : "";
    const raw = req.cookies?.[OAUTH_STATE] as string | undefined;
    if (!code || !state || !raw) {
      fail("oauth_failed");
      return;
    }
    try {
      const parsed = this.jwt.verify(raw) as {
        typ?: string;
        provider?: OAuthProvider;
        state?: string;
        next?: string;
        verifier?: string;
      };
      if (parsed.typ !== "oauth_state" || parsed.provider !== provider || parsed.state !== state || !parsed.verifier) {
        fail("oauth_failed");
        return;
      }
      const tokens = await exchangeCode(provider, {
        code,
        redirectUri: callbackUrl(req, provider),
        verifier: parsed.verifier,
      });
      const profile = await fetchOAuthProfile(provider, tokens.accessToken);
      const existingLink = await this.prisma.oAuthAccount.findUnique({
        where: { provider_providerAccountId: { provider, providerAccountId: profile.providerAccountId } },
        include: { user: { include: { profile: true } } },
      });
      const next = safeNext(parsed.next);
      if (existingLink?.user && !existingLink.user.deletedAt && !existingLink.user.profile?.isDemo) {
        await this.signInUser(existingLink.user, res, req.header("user-agent"));
        res.clearCookie(OAUTH_STATE, this.cookieOpts());
        res.redirect(`${origin}${next}`);
        return;
      }
      const byEmail = await this.prisma.user.findUnique({
        where: { email: profile.email },
        include: { profile: true },
      });
      if (byEmail && !byEmail.deletedAt && !byEmail.profile?.isDemo) {
        const sessionUserId = this.sessionUserId(req);
        if (sessionUserId === byEmail.id) {
          await this.bindOAuthAccount(provider, profile.providerAccountId, byEmail.id);
          await this.signInUser(byEmail, res, req.header("user-agent"));
          res.clearCookie(OAUTH_STATE, this.cookieOpts());
          res.redirect(`${origin}${next}`);
          return;
        }
        const pending = this.jwt.sign(
          {
            typ: "oauth_link",
            provider,
            providerAccountId: profile.providerAccountId,
            email: profile.email,
            name: profile.name,
            next,
          },
          { expiresIn: "10m" },
        );
        res.cookie(OAUTH_PENDING, pending, { ...this.cookieOpts(), maxAge: OAUTH_MS });
        res.clearCookie(OAUTH_STATE, this.cookieOpts());
        res.redirect(`${origin}/login/oauth-link`);
        return;
      }
      const pending = this.jwt.sign(
        {
          typ: "oauth_pending",
          provider,
          providerAccountId: profile.providerAccountId,
          email: profile.email,
          name: profile.name,
          next,
        },
        { expiresIn: "10m" },
      );
      res.cookie(OAUTH_PENDING, pending, { ...this.cookieOpts(), maxAge: OAUTH_MS });
      res.clearCookie(OAUTH_STATE, this.cookieOpts());
      res.redirect(`${origin}/register/oauth`);
    } catch {
      fail("oauth_failed");
    }
  }

  private sessionUserId(req: Request) {
    const token = req.cookies?.[ACCESS] as string | undefined;
    if (!token) return null;
    try {
      const payload = this.jwt.verify(token) as { sub?: string };
      return typeof payload.sub === "string" ? payload.sub : null;
    } catch {
      return null;
    }
  }

  private async bindOAuthAccount(provider: OAuthProvider, providerAccountId: string, userId: string) {
    await this.prisma.oAuthAccount.upsert({
      where: { provider_providerAccountId: { provider, providerAccountId } },
      update: { userId },
      create: { provider, providerAccountId, userId },
    });
  }

  oauthPending(req: Request) {
    const raw = req.cookies?.[OAUTH_PENDING] as string | undefined;
    if (!raw) return { pending: false as const };
    try {
      const parsed = this.jwt.verify(raw) as {
        typ?: string;
        email?: string;
        name?: string;
        provider?: OAuthProvider;
      };
      if (
        (parsed.typ !== "oauth_pending" && parsed.typ !== "oauth_link") ||
        !parsed.email ||
        !parsed.provider
      ) {
        return { pending: false as const };
      }
      return {
        pending: true as const,
        kind: parsed.typ === "oauth_link" ? ("link" as const) : ("register" as const),
        email: parsed.email,
        displayName: parsed.name || parsed.email.split("@")[0],
        username: suggestUsername(parsed.email, parsed.name || ""),
        provider: parsed.provider,
      };
    } catch {
      return { pending: false as const };
    }
  }

  async linkOAuth(password: string, req: Request, res: Response, userAgent?: string) {
    const raw = req.cookies?.[OAUTH_PENDING] as string | undefined;
    if (!raw) throw new BadRequestException("Start with Google or GitHub first.");
    let pending: {
      typ?: string;
      provider?: OAuthProvider;
      providerAccountId?: string;
      email?: string;
      next?: string;
    };
    try {
      pending = this.jwt.verify(raw) as typeof pending;
    } catch {
      throw new BadRequestException("Start with Google or GitHub first.");
    }
    if (
      pending.typ !== "oauth_link" ||
      !pending.provider ||
      !pending.providerAccountId ||
      !pending.email
    ) {
      throw new BadRequestException("Start with Google or GitHub first.");
    }
    const user = await this.prisma.user.findUnique({
      where: { email: pending.email },
      include: { profile: true },
    });
    if (!user || user.deletedAt || user.profile?.isDemo) {
      throw new UnauthorizedException("Email or password is wrong.");
    }
    const ok = await argon2.verify(user.passwordHash, password);
    if (!ok) throw new UnauthorizedException("Email or password is wrong.");
    await this.bindOAuthAccount(pending.provider, pending.providerAccountId, user.id);
    if (!user.emailVerifiedAt) {
      await this.prisma.user.update({
        where: { id: user.id },
        data: { emailVerifiedAt: new Date() },
      });
      user.emailVerifiedAt = new Date();
    }
    await this.prisma.auditLog.create({
      data: { userId: user.id, action: `oauth-link-${pending.provider}` },
    });
    const signed = await this.signInUser(user, res, userAgent);
    res.clearCookie(OAUTH_PENDING, this.cookieOpts());
    return { ...signed, next: safeNext(pending.next) };
  }

  async completeOAuth(
    input: { username: string; displayName: string; dateOfBirth: string },
    req: Request,
    res: Response,
    userAgent?: string,
  ) {
    const raw = req.cookies?.[OAUTH_PENDING] as string | undefined;
    if (!raw) throw new BadRequestException("Start with Google or GitHub first.");
    let pending: {
      typ?: string;
      provider?: OAuthProvider;
      providerAccountId?: string;
      email?: string;
      name?: string;
      next?: string;
    };
    try {
      pending = this.jwt.verify(raw) as typeof pending;
    } catch {
      throw new BadRequestException("Start with Google or GitHub first.");
    }
    if (
      pending.typ !== "oauth_pending" ||
      !pending.provider ||
      !pending.providerAccountId ||
      !pending.email
    ) {
      throw new BadRequestException("Start with Google or GitHub first.");
    }
    const dob = new Date(`${input.dateOfBirth}T00:00:00.000Z`);
    if (Number.isNaN(dob.getTime()) || yearsAgo(dob) < 18) {
      throw new ForbiddenException("Socion is for people 18 and older.");
    }
    const username = input.username.trim().toLowerCase();
    const taken = await this.prisma.profile.findUnique({ where: { username } });
    if (taken) throw new BadRequestException("That username is taken.");
    const existing = await this.prisma.user.findUnique({ where: { email: pending.email } });
    if (existing && !existing.deletedAt) {
      throw new BadRequestException("An account with that email already exists. Sign in instead.");
    }
    const passwordHash = await argon2.hash(randomBytes(32).toString("hex"));
    const user = await this.prisma.user.create({
      data: {
        email: pending.email,
        passwordHash,
        dateOfBirth: dob,
        emailVerifiedAt: new Date(),
        profile: {
          create: {
            username,
            displayName: input.displayName.trim(),
            privacy: { create: {} },
          },
        },
        oauthAccounts: {
          create: {
            provider: pending.provider,
            providerAccountId: pending.providerAccountId,
          },
        },
      },
      include: { profile: true },
    });
    await this.prisma.auditLog.create({
      data: { userId: user.id, action: `oauth-${pending.provider}` },
    });
    const signed = await this.signInUser(user, res, userAgent);
    res.clearCookie(OAUTH_PENDING, this.cookieOpts());
    return { ...signed, next: safeNext(pending.next) };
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

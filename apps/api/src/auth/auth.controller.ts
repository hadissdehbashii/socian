import { Body, Controller, Get, Post, Req, Res } from "@nestjs/common";
import { Throttle } from "@nestjs/throttler";
import type { Request, Response } from "express";
import {
  forgotPasswordSchema,
  loginSchema,
  oauthCompleteSchema,
  oauthLinkSchema,
  registerSchema,
  resetPasswordSchema,
  verifyEmailSchema,
} from "@socion/types";
import { AuthService } from "./auth.service";
import { Public } from "./public.decorator";
import { parseBody } from "../common/parse-body";

@Controller("auth")
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Public()
  @Throttle({ default: { limit: 8, ttl: 60000 } })
  @Post("register")
  register(@Body() body: unknown, @Res({ passthrough: true }) res: Response, @Req() req: Request) {
    const input = parseBody(registerSchema, body);
    return this.auth.register(input, res, req.header("user-agent"));
  }

  @Public()
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @Post("login")
  login(@Body() body: unknown, @Res({ passthrough: true }) res: Response, @Req() req: Request) {
    const input = parseBody(loginSchema, body);
    return this.auth.login(input.email, input.password, res, req.header("user-agent"));
  }

  @Public()
  @Post("logout")
  logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    return this.auth.logout(req, res);
  }

  @Public()
  @Post("refresh")
  refresh(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    return this.auth.refresh(req, res, req.header("user-agent"));
  }

  @Public()
  @Throttle({ default: { limit: 8, ttl: 60000 } })
  @Post("forgot-password")
  forgot(@Body() body: unknown) {
    const input = parseBody(forgotPasswordSchema, body);
    return this.auth.forgotPassword(input.email);
  }

  @Public()
  @Throttle({ default: { limit: 8, ttl: 60000 } })
  @Post("reset-password")
  reset(@Body() body: unknown, @Res({ passthrough: true }) res: Response) {
    const input = parseBody(resetPasswordSchema, body);
    return this.auth.resetPassword(input.token, input.password, res);
  }

  @Public()
  @Throttle({ default: { limit: 8, ttl: 60000 } })
  @Post("verify-email")
  verify(@Body() body: unknown, @Res({ passthrough: true }) res: Response, @Req() req: Request) {
    const input = parseBody(verifyEmailSchema, body ?? {});
    const fromBody = input.token?.trim();
    const token =
      fromBody && fromBody.length >= 10 ? fromBody : (req.cookies?.socion_verify as string | undefined);
    return this.auth.verifyEmail(token, res, req.header("user-agent"));
  }

  @Public()
  @Get("oauth/providers")
  providers() {
    return this.auth.oauthStatus();
  }

  @Public()
  @Get("oauth/pending")
  pending(@Req() req: Request) {
    return this.auth.oauthPending(req);
  }

  @Public()
  @Throttle({ default: { limit: 8, ttl: 60000 } })
  @Get("google")
  google(@Req() req: Request, @Res() res: Response) {
    return this.auth.startOAuth("google", req, res);
  }

  @Public()
  @Throttle({ default: { limit: 8, ttl: 60000 } })
  @Get("github")
  github(@Req() req: Request, @Res() res: Response) {
    return this.auth.startOAuth("github", req, res);
  }

  @Public()
  @Get("google/callback")
  googleCallback(@Req() req: Request, @Res() res: Response) {
    return this.auth.oauthCallback("google", req, res);
  }

  @Public()
  @Get("github/callback")
  githubCallback(@Req() req: Request, @Res() res: Response) {
    return this.auth.oauthCallback("github", req, res);
  }

  @Public()
  @Throttle({ default: { limit: 8, ttl: 60000 } })
  @Post("oauth/complete")
  complete(@Body() body: unknown, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const input = parseBody(oauthCompleteSchema, body);
    return this.auth.completeOAuth(input, req, res, req.header("user-agent"));
  }

  @Public()
  @Throttle({ default: { limit: 8, ttl: 60000 } })
  @Post("oauth/link")
  link(@Body() body: unknown, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const input = parseBody(oauthLinkSchema, body);
    return this.auth.linkOAuth(input.password, req, res, req.header("user-agent"));
  }
}

import { Body, Controller, Post, Req, Res } from "@nestjs/common";
import { Throttle } from "@nestjs/throttler";
import type { Request, Response } from "express";
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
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
  @Post("forgot-password")
  forgot(@Body() body: unknown) {
    parseBody(forgotPasswordSchema, body);
    return {
      ok: true,
      message:
        "If that account exists, a reset path would be emailed. Local/demo mode does not send mail.",
    };
  }

  @Public()
  @Post("reset-password")
  reset(@Body() body: unknown) {
    parseBody(resetPasswordSchema, body);
    return { ok: false, message: "Password reset email is not configured in this environment." };
  }

  @Public()
  @Post("verify-email")
  verify() {
    return {
      ok: false,
      message: "Email verification requires a token from a configured mail provider.",
    };
  }
}

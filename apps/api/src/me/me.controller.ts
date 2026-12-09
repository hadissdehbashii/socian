import { Body, Controller, Delete, Get, Patch, Post, Res } from "@nestjs/common";
import type { Response } from "express";
import { patchMeSchema, patchPrivacySchema } from "@socion/types";
import { AssessmentService } from "../assessment/assessment.service";
import { AuthService } from "../auth/auth.service";
import { CurrentUser, type AuthUser } from "../auth/current-user";
import { parseBody } from "../common/parse-body";
import { MeService } from "./me.service";

@Controller("me")
export class MeController {
  constructor(
    private readonly me: MeService,
    private readonly assessments: AssessmentService,
    private readonly auth: AuthService,
  ) {}

  @Get()
  get(@CurrentUser() user: AuthUser) {
    return this.me.get(user.id);
  }

  @Patch()
  patch(@CurrentUser() user: AuthUser, @Body() body: unknown) {
    return this.me.patch(user.id, parseBody(patchMeSchema, body));
  }

  @Patch("privacy")
  privacy(@CurrentUser() user: AuthUser, @Body() body: unknown) {
    return this.me.patchPrivacy(user.id, parseBody(patchPrivacySchema, body));
  }

  @Get("assessments")
  history(@CurrentUser() user: AuthUser) {
    return this.assessments.history(user.id);
  }

  @Post("export")
  export(@CurrentUser() user: AuthUser) {
    return this.me.exportAll(user.id);
  }

  @Delete()
  async remove(@CurrentUser() user: AuthUser, @Res({ passthrough: true }) res: Response) {
    const result = await this.me.deleteAccount(user.id);
    this.auth.clearAuthCookies(res);
    return result;
  }
}

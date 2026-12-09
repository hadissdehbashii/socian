import { Body, Controller, Delete, Get, Param, Post } from "@nestjs/common";
import { blockSchema, reportSchema } from "@socion/types";
import { CurrentUser, type AuthUser } from "../auth/current-user";
import { parseBody } from "../common/parse-body";
import { ModerationService } from "./moderation.service";

@Controller()
export class ModerationController {
  constructor(private readonly moderation: ModerationService) {}

  @Get("blocks")
  list(@CurrentUser() user: AuthUser) {
    return this.moderation.listBlocks(user.id);
  }

  @Post("blocks")
  block(@CurrentUser() user: AuthUser, @Body() body: unknown) {
    const input = parseBody(blockSchema, body);
    return this.moderation.block(user.id, input.username);
  }

  @Delete("blocks/:username")
  unblock(@CurrentUser() user: AuthUser, @Param("username") username: string) {
    return this.moderation.unblock(user.id, username);
  }

  @Post("reports")
  report(@CurrentUser() user: AuthUser, @Body() body: unknown) {
    const input = parseBody(reportSchema, body);
    return this.moderation.report(user.id, input.username, input.reason, input.details);
  }
}

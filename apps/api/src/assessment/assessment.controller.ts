import { Body, Controller, Get, Param, Post } from "@nestjs/common";
import { Throttle } from "@nestjs/throttler";
import { answerSchema } from "@socion/types";
import { CurrentUser, type AuthUser } from "../auth/current-user";
import { parseBody } from "../common/parse-body";
import { AssessmentService } from "./assessment.service";

@Controller("assessments")
export class AssessmentController {
  constructor(private readonly assessments: AssessmentService) {}

  @Post()
  start(@CurrentUser() user: AuthUser) {
    return this.assessments.start(user.id);
  }

  @Get(":id")
  get(@CurrentUser() user: AuthUser, @Param("id") id: string) {
    return this.assessments.view(user.id, id);
  }

  @Get(":id/next")
  next(@CurrentUser() user: AuthUser, @Param("id") id: string) {
    return this.assessments.next(user.id, id);
  }

  @Throttle({ default: { limit: 40, ttl: 60000 } })
  @Post(":id/answers")
  answer(@CurrentUser() user: AuthUser, @Param("id") id: string, @Body() body: unknown) {
    const input = parseBody(answerSchema, body);
    return this.assessments.answer(user.id, id, input.questionId, input.optionId, input.latencyMs);
  }

  @Post(":id/complete")
  complete(@CurrentUser() user: AuthUser, @Param("id") id: string) {
    return this.assessments.complete(user.id, id);
  }

  @Get(":id/result")
  result(@CurrentUser() user: AuthUser, @Param("id") id: string) {
    return this.assessments.result(user.id, id);
  }
}

import { Controller, Get, Param, Query } from "@nestjs/common";
import { peopleQuerySchema } from "@socion/types";
import { CurrentUser, type AuthUser } from "../auth/current-user";
import { parseBody } from "../common/parse-body";
import { DiscoveryService } from "./discovery.service";

@Controller("people")
export class DiscoveryController {
  constructor(private readonly discovery: DiscoveryService) {}

  @Get()
  list(@CurrentUser() user: AuthUser, @Query() query: Record<string, string>) {
    const parsed = parseBody(peopleQuerySchema, query);
    return this.discovery.list(user.id, parsed);
  }

  @Get(":username/relation")
  relation(@CurrentUser() user: AuthUser, @Param("username") username: string) {
    return this.discovery.relation(user.id, username);
  }

  @Get(":username")
  one(@CurrentUser() user: AuthUser, @Param("username") username: string) {
    return this.discovery.one(user.id, username);
  }
}

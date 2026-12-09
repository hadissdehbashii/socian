import { Module } from "@nestjs/common";
import { AssessmentModule } from "../assessment/assessment.module";
import { MeController } from "./me.controller";
import { MeService } from "./me.service";

@Module({
  imports: [AssessmentModule],
  controllers: [MeController],
  providers: [MeService],
  exports: [MeService],
})
export class MeModule {}

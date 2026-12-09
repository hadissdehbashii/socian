import "./env";
import { NestFactory } from "@nestjs/core";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import { AppModule } from "./app.module";
import { PrismaService } from "./prisma/prisma.service";
import { seedQuestionsAndDemo } from "./seed-runtime";

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { cors: false });
  const webOrigin = process.env.WEB_ORIGIN || "http://127.0.0.1:4317";
  app.use(helmet({ contentSecurityPolicy: false, crossOriginEmbedderPolicy: false }));
  app.use(cookieParser());
  app.enableCors({
    origin: webOrigin.split(",").map((s) => s.trim()),
    credentials: true,
  });
  app.setGlobalPrefix("api/v1");

  if (process.env.ENABLE_SWAGGER === "true" && process.env.NODE_ENV !== "production") {
    const swagger = new DocumentBuilder()
      .setTitle("Socion API")
      .setDescription("Classical Model A discovery platform")
      .setVersion("0.1.0")
      .build();
    SwaggerModule.setup("api/docs", app, SwaggerModule.createDocument(app, swagger), {
      useGlobalPrefix: false,
    });
  }

  const prisma = app.get(PrismaService);
  await seedQuestionsAndDemo(prisma);

  const port = Number(process.env.API_PORT || process.env.PORT || 4318);
  await app.listen(port, "0.0.0.0");
  // eslint-disable-next-line no-console
  console.log(`Socion API on :${port}`);
}

void bootstrap();

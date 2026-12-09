import { NestFactory } from "@nestjs/core";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import type { Express } from "express";
import type { INestApplication } from "@nestjs/common";
import { AppModule } from "./app.module";
import { PrismaService } from "./prisma/prisma.service";
import { seedQuestionsAndDemo } from "./seed-runtime";
import { dispatchToExpress } from "./web-dispatch";

let nestApp: INestApplication | undefined;
let expressApp: Express | undefined;
let ready: Promise<Express> | undefined;

export async function createNestApp() {
  const app = await NestFactory.create(AppModule, { cors: false });
  const webOrigin =
    process.env.WEB_ORIGIN ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://127.0.0.1:4317");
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
  return app;
}

async function expressInstance() {
  if (expressApp) return expressApp;
  if (!ready) {
    ready = (async () => {
      nestApp = await createNestApp();
      await nestApp.init();
      expressApp = nestApp.getHttpAdapter().getInstance() as Express;
      return expressApp;
    })();
  }
  return ready;
}

export async function handleNestWebRequest(request: Request) {
  const app = await expressInstance();
  return dispatchToExpress(app, request);
}

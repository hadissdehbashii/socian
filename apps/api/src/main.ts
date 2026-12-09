import "./env";
import { createNestApp } from "./http-app";

async function bootstrap() {
  const app = await createNestApp();
  const port = Number(process.env.API_PORT || process.env.PORT || 4318);
  await app.listen(port, "0.0.0.0");
  // eslint-disable-next-line no-console
  console.log(`Socion API on :${port}`);
}

void bootstrap();

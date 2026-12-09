import { PrismaClient } from "@prisma/client";
import { seedQuestionsAndDemo } from "../src/seed-runtime";

const prisma = new PrismaClient();

seedQuestionsAndDemo(prisma as never)
  .then(() => prisma.$disconnect())
  .catch((err) => {
    console.error(err);
    prisma.$disconnect();
    process.exit(1);
  });

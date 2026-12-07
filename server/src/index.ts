import { PrismaClient } from "@prisma/client";
import { createApp } from "./app.js";
import { createPrismaRepository } from "./repository.js";

const prisma = new PrismaClient();
const app = createApp(createPrismaRepository(prisma));
const port = Number(process.env.PORT ?? 3001);

const server = app.listen(port, () => {
  console.log(`Open Shelf API listening on http://localhost:${port}`);
});

for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.on(signal, () => {
    server.close(async () => {
      await prisma.$disconnect();
      process.exit(0);
    });
  });
}

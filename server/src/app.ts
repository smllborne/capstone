import cors from "cors";
import express from "express";
import { createLibraryService, LibraryError } from "./services/libraryService.js";
import type { ReadingRepository } from "./types.js";

export function createApp(repository: ReadingRepository) {
  const app = express();
  const library = createLibraryService(repository);

  app.use(cors());
  app.use(express.json());

  app.get("/api/health", (_request, response) => {
    response.json({ status: "ok" });
  });

  app.get("/api/library", async (request, response) => {
    const search = typeof request.query.search === "string" ? request.query.search : undefined;
    const category = typeof request.query.category === "string" ? request.query.category : undefined;
    response.json(await library.listBooks(search, category));
  });

  app.get("/api/reading-list", async (_request, response) => {
    response.json(await library.listEntries("demo-reader"));
  });

  app.post("/api/reading-list", async (request, response) => {
    if (typeof request.body?.bookId !== "string" || !request.body.bookId.trim()) {
      throw new LibraryError("A book id is required.", 400);
    }
    response.status(201).json(await library.saveBook("demo-reader", request.body.bookId));
  });

  app.patch("/api/reading-list/:bookId", async (request, response) => {
    response.json(
      await library.updateEntry("demo-reader", request.params.bookId, request.body ?? {}),
    );
  });

  app.get("/api/recommendations", async (_request, response) => {
    response.json(await library.recommend("demo-reader"));
  });

  app.use((error: unknown, _request: express.Request, response: express.Response, _next: express.NextFunction) => {
    if (error instanceof LibraryError) {
      response.status(error.statusCode).json({ error: error.message });
      return;
    }
    console.error(error);
    response.status(500).json({ error: "Something went wrong. Please try again." });
  });

  return app;
}

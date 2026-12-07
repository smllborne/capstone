import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { MemoryRepository } from "./fixtures.js";

describe("reading shelf API flow", () => {
  it("discovers, saves, updates, and recommends books end to end", async () => {
    const repository = new MemoryRepository();
    const app = createApp(repository);

    const catalog = await request(app).get("/api/library?category=Nature").expect(200);
    expect(catalog.body).toHaveLength(2);

    const saved = await request(app)
      .post("/api/reading-list")
      .send({ bookId: "garden" })
      .expect(201);
    expect(saved.body).toMatchObject({ status: "saved", bookId: "garden" });

    const updated = await request(app)
      .patch("/api/reading-list/garden")
      .send({ status: "reading", progress: 37 })
      .expect(200);
    expect(updated.body).toMatchObject({ status: "reading", progress: 37 });

    const recommendation = await request(app).get("/api/recommendations").expect(200);
    expect(recommendation.body.id).toBe("forest");

    const shelf = await request(app).get("/api/reading-list").expect(200);
    expect(shelf.body).toHaveLength(1);
    expect(shelf.body[0].book.title).toBe("The Wild Garden");
  });

  it("returns clear client errors for invalid shelf actions", async () => {
    const app = createApp(new MemoryRepository());
    await request(app).post("/api/reading-list").send({}).expect(400);
    await request(app).patch("/api/reading-list/missing").send({ progress: 30 }).expect(404);
  });
});

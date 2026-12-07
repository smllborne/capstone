import { describe, expect, it } from "vitest";
import { createLibraryService, LibraryError } from "./libraryService.js";
import { MemoryRepository } from "../../tests/fixtures.js";

describe("library service", () => {
  it("rejects unknown and duplicate books rather than creating invalid shelf entries", async () => {
    const repository = new MemoryRepository();
    const service = createLibraryService(repository);

    await expect(service.saveBook("reader", "missing")).rejects.toMatchObject({
      statusCode: 404,
    });
    await service.saveBook("reader", "garden");
    await expect(service.saveBook("reader", "garden")).rejects.toMatchObject({
      statusCode: 409,
    });
    expect(repository.entries).toHaveLength(1);
  });

  it("validates progress and marks a book finished at 100 percent", async () => {
    const repository = new MemoryRepository();
    const service = createLibraryService(repository);
    await service.saveBook("reader", "garden");

    await expect(
      service.updateEntry("reader", "garden", { progress: 101 }),
    ).rejects.toBeInstanceOf(LibraryError);
    await expect(
      service.updateEntry("reader", "garden", { progress: 2.5 }),
    ).rejects.toMatchObject({ statusCode: 400 });
    const updated = await service.updateEntry("reader", "garden", { progress: 100 });
    expect(updated).toMatchObject({ status: "finished", progress: 100 });
  });

  it("recommends an unread book in the reader's active category", async () => {
    const repository = new MemoryRepository();
    await repository.saveEntry("reader", "garden");
    await repository.updateEntry("reader", "garden", { status: "reading", progress: 20 });
    const next = await createLibraryService(repository).recommend("reader");

    expect(next?.id).toBe("forest");
  });
});

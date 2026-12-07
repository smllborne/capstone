import type { ReadingRepository, ReadingStatus } from "../types.js";

export class LibraryError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
  ) {
    super(message);
    this.name = "LibraryError";
  }
}

const statuses = new Set<ReadingStatus>(["saved", "reading", "finished"]);

export function createLibraryService(repository: ReadingRepository) {
  return {
    listBooks: (search?: string, category?: string) =>
      repository.listBooks(search?.trim(), category),

    listEntries: (readerId: string) => repository.listEntries(readerId),

    saveBook: async (readerId: string, bookId: string) => {
      const [books, entries] = await Promise.all([
        repository.listBooks(),
        repository.listEntries(readerId),
      ]);
      if (!books.some((book) => book.id === bookId)) {
        throw new LibraryError("That book could not be found.", 404);
      }
      if (entries.some((entry) => entry.bookId === bookId)) {
        throw new LibraryError("That book is already on your shelf.", 409);
      }
      return repository.saveEntry(readerId, bookId);
    },

    updateEntry: async (
      readerId: string,
      bookId: string,
      input: { status?: unknown; progress?: unknown },
    ) => {
      if (input.status !== undefined && !statuses.has(input.status as ReadingStatus)) {
        throw new LibraryError("Choose saved, reading, or finished.", 400);
      }
      if (
        input.progress !== undefined &&
        (!Number.isInteger(input.progress) || Number(input.progress) < 0 || Number(input.progress) > 100)
      ) {
        throw new LibraryError("Progress must be a whole number from 0 to 100.", 400);
      }
      const status = input.status as ReadingStatus | undefined;
      const progress = input.progress as number | undefined;
      const updated = await repository.updateEntry(readerId, bookId, {
        status: progress === 100 ? "finished" : status,
        progress: status === "finished" ? 100 : progress,
      });
      if (!updated) throw new LibraryError("That book is not on your shelf.", 404);
      return updated;
    },

    recommend: async (readerId: string) => {
      const [books, entries] = await Promise.all([
        repository.listBooks(),
        repository.listEntries(readerId),
      ]);
      const ownedIds = new Set(entries.map((entry) => entry.bookId));
      const preferences = new Map<string, number>();
      for (const entry of entries) {
        if (entry.status !== "saved") {
          preferences.set(entry.book.category, (preferences.get(entry.book.category) ?? 0) + 1);
        }
      }
      return books
        .filter((book) => !ownedIds.has(book.id))
        .sort((a, b) => {
          const preference =
            (preferences.get(b.category) ?? 0) - (preferences.get(a.category) ?? 0);
          return preference || a.pages - b.pages || a.title.localeCompare(b.title);
        })[0] ?? null;
    },
  };
}

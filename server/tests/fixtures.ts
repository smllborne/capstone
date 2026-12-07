import type { Book, ReadingEntry, ReadingRepository, ReadingStatus } from "../src/types.js";

export const books: Book[] = [
  {
    id: "garden",
    title: "The Wild Garden",
    author: "A. Green",
    category: "Nature",
    description: "A story about the natural world.",
    cover: "/garden.jpg",
    color: "#9bb9a1",
    pages: 180,
    published: 2024,
  },
  {
    id: "forest",
    title: "Under the Forest",
    author: "B. Green",
    category: "Nature",
    description: "A little more about the natural world.",
    cover: "/forest.jpg",
    color: "#8eaa8b",
    pages: 220,
    published: 2023,
  },
  {
    id: "poems",
    title: "Small Poems",
    author: "C. Blue",
    category: "Poetry",
    description: "A collection of short poems.",
    cover: "/poems.jpg",
    color: "#9aabc5",
    pages: 90,
    published: 2022,
  },
];

export class MemoryRepository implements ReadingRepository {
  entries: ReadingEntry[] = [];

  async listBooks(search?: string, category?: string) {
    const term = search?.toLowerCase();
    return books.filter(
      (book) =>
        (!category || category === "All" || book.category === category) &&
        (!term || `${book.title} ${book.author} ${book.category}`.toLowerCase().includes(term)),
    );
  }

  async listEntries(readerId: string) {
    return this.entries.filter((entry) => entry.readerId === readerId);
  }

  async saveEntry(readerId: string, bookId: string) {
    const entry: ReadingEntry = {
      id: `${readerId}-${bookId}`,
      readerId,
      bookId,
      status: "saved",
      progress: 0,
      updatedAt: new Date(),
      book: books.find((book) => book.id === bookId)!,
    };
    this.entries.push(entry);
    return entry;
  }

  async updateEntry(
    readerId: string,
    bookId: string,
    update: { status?: ReadingStatus; progress?: number },
  ) {
    const entry = this.entries.find(
      (candidate) => candidate.readerId === readerId && candidate.bookId === bookId,
    );
    if (!entry) return null;
    if (update.status) entry.status = update.status;
    if (update.progress !== undefined) entry.progress = update.progress;
    entry.updatedAt = new Date();
    return entry;
  }
}

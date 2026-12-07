export type ReadingStatus = "saved" | "reading" | "finished";

export interface Book {
  id: string;
  title: string;
  author: string;
  category: string;
  description: string;
  cover: string;
  color: string;
  pages: number;
  published: number;
}

export interface ReadingEntry {
  id: string;
  readerId: string;
  bookId: string;
  status: ReadingStatus;
  progress: number;
  updatedAt: Date;
  book: Book;
}

export interface ReadingRepository {
  listBooks(search?: string, category?: string): Promise<Book[]>;
  listEntries(readerId: string): Promise<ReadingEntry[]>;
  saveEntry(readerId: string, bookId: string): Promise<ReadingEntry>;
  updateEntry(
    readerId: string,
    bookId: string,
    update: { status?: ReadingStatus; progress?: number },
  ): Promise<ReadingEntry | null>;
}

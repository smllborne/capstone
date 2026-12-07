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
  bookId: string;
  status: ReadingStatus;
  progress: number;
  book: Book;
}

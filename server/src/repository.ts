import type { Prisma, PrismaClient } from "@prisma/client";
import type { ReadingEntry, ReadingRepository, ReadingStatus } from "./types.js";

type PrismaEntry = Prisma.ReadingEntryGetPayload<{ include: { book: true } }>;

const readingStatuses: readonly ReadingStatus[] = ["saved", "reading", "finished"];

function toReadingEntry(entry: PrismaEntry): ReadingEntry {
  if (!readingStatuses.includes(entry.status as ReadingStatus)) {
    throw new Error(`Unknown reading status returned by the database: ${entry.status}`);
  }
  return { ...entry, status: entry.status as ReadingStatus };
}

export function createPrismaRepository(prisma: PrismaClient): ReadingRepository {
  return {
    listBooks: (search, category) =>
      prisma.book.findMany({
        where: {
          ...(category && category !== "All" ? { category } : {}),
          ...(search
            ? {
                OR: [
                  { title: { contains: search } },
                  { author: { contains: search } },
                  { category: { contains: search } },
                ],
              }
            : {}),
        },
        orderBy: { title: "asc" },
      }),
    listEntries: async (readerId) =>
      (await prisma.readingEntry.findMany({
        where: { readerId },
        include: { book: true },
        orderBy: { updatedAt: "desc" },
      })).map(toReadingEntry),
    saveEntry: async (readerId, bookId) =>
      toReadingEntry(await prisma.readingEntry.create({
        data: { readerId, bookId },
        include: { book: true },
      })),
    updateEntry: async (readerId, bookId, update) => {
      const entry = await prisma.readingEntry.findUnique({
        where: { readerId_bookId: { readerId, bookId } },
      });
      if (!entry) return null;
      return toReadingEntry(await prisma.readingEntry.update({
        where: { readerId_bookId: { readerId, bookId } },
        data: {
          ...(update.status ? { status: update.status } : {}),
          ...(update.progress !== undefined ? { progress: update.progress } : {}),
        },
        include: { book: true },
      }));
    },
  };
}

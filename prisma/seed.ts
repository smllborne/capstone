import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const books = [
  {
    id: "small-things",
    title: "The Art of Small Things",
    author: "Mina Okafor",
    category: "Mindful living",
    description: "A gentle guide to noticing the moments that make a life.",
    cover: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=600&q=85",
    color: "#e7b784",
    pages: 184,
    published: 2023,
  },
  {
    id: "wild-garden",
    title: "A Wild Kind of Garden",
    author: "Cleo Hart",
    category: "Nature",
    description: "What happens when we make room for the untamed.",
    cover: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=600&q=85",
    color: "#9bb9a1",
    pages: 212,
    published: 2022,
  },
  {
    id: "blue-hour",
    title: "Notes from the Blue Hour",
    author: "Elias Rivera",
    category: "Fiction",
    description: "A tender story about finding your way back to each other.",
    cover: "https://images.unsplash.com/photo-1495640388908-05fa85288e61?auto=format&fit=crop&w=600&q=85",
    color: "#9aabc5",
    pages: 268,
    published: 2024,
  },
  {
    id: "good-enough",
    title: "The Good Enough Table",
    author: "Samira Wells",
    category: "Food & culture",
    description: "Recipes and stories for feeding the people you love.",
    cover: "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=600&q=85",
    color: "#d8a08c",
    pages: 176,
    published: 2021,
  },
  {
    id: "slow-morning",
    title: "A Map of Slow Mornings",
    author: "Nora Linden",
    category: "Mindful living",
    description: "Small rituals for making ordinary days feel like yours.",
    cover: "https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=600&q=85",
    color: "#c6b6d5",
    pages: 148,
    published: 2024,
  },
  {
    id: "understory",
    title: "The Understory",
    author: "Jun Park",
    category: "Nature",
    description: "A forest's hidden life, and the connections beneath our feet.",
    cover: "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=600&q=85",
    color: "#8eaa8b",
    pages: 236,
    published: 2023,
  },
  {
    id: "ordinary-magic",
    title: "Ordinary Magic",
    author: "Ari Bennett",
    category: "Fiction",
    description: "A luminous novel about the places we call home.",
    cover: "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=600&q=85",
    color: "#e6c27a",
    pages: 244,
    published: 2022,
  },
  {
    id: "open-water",
    title: "Open Water, Open Sky",
    author: "Leila Dlamini",
    category: "Nature",
    description: "A field journal from the shores we share.",
    cover: "https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=600&q=85",
    color: "#90b8ba",
    pages: 192,
    published: 2025,
  },
];

async function seed() {
  for (const book of books) {
    await prisma.book.upsert({
      where: { id: book.id },
      update: book,
      create: book,
    });
  }
  const starterEntry = await prisma.readingEntry.findUnique({
    where: { readerId_bookId: { readerId: "demo-reader", bookId: "small-things" } },
  });
  if (!starterEntry) {
    await prisma.readingEntry.create({
      data: { readerId: "demo-reader", bookId: "small-things", status: "reading", progress: 42 },
    });
  }
  console.log(`Seeded ${books.length} books and the demo reader's starter shelf.`);
}

seed()
  .catch((error: unknown) => {
    console.error("Could not seed the database.", error);
    process.exitCode = 1;
  })
  .finally(async () => prisma.$disconnect());

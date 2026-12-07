import { useEffect, useMemo, useState } from "react";
import {
  ArrowDownRight,
  ArrowRight,
  Bookmark,
  BookOpen,
  Check,
  ChevronDown,
  Compass,
  Leaf,
  Library,
  ListFilter,
  Search,
  Sparkles,
  Sprout,
  Target,
  X,
} from "lucide-react";
import type { Book, ReadingEntry } from "./types";

const categories = ["All", "Fiction", "Nature", "Mindful living", "Food & culture"];

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  if (!response.ok) {
    const body = (await response.json().catch(() => ({}))) as { error?: string };
    throw new Error(body.error ?? "Could not complete that request.");
  }
  return response.json() as Promise<T>;
}

function Cover({ book, className = "" }: { book: Book; className?: string }) {
  return (
    <div className={`book-cover ${className}`} style={{ backgroundColor: book.color }}>
      <img src={book.cover} alt="" loading="lazy" />
      <div className="cover-wash" />
      <div className="cover-caption">
        <span>{book.category}</span>
        <strong>{book.title}</strong>
        <small>{book.author}</small>
      </div>
      <span className="cover-spine" />
    </div>
  );
}

function App() {
  const [books, setBooks] = useState<Book[]>([]);
  const [entries, setEntries] = useState<ReadingEntry[]>([]);
  const [recommendation, setRecommendation] = useState<Book | null>(null);
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [shelfView, setShelfView] = useState<"reading" | "saved">("reading");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function loadData() {
    setLoading(true);
    setError("");
    try {
      const [catalog, shelf, nextRead] = await Promise.all([
        request<Book[]>("/api/library"),
        request<ReadingEntry[]>("/api/reading-list"),
        request<Book | null>("/api/recommendations"),
      ]);
      setBooks(catalog);
      setEntries(shelf);
      setRecommendation(nextRead);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "The library is unavailable.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadData();
  }, []);

  const filteredBooks = useMemo(
    () =>
      books.filter((book) => {
        const matchesCategory = category === "All" || book.category === category;
        const query = search.trim().toLowerCase();
        return (
          matchesCategory &&
          (!query ||
            `${book.title} ${book.author} ${book.category}`.toLowerCase().includes(query))
        );
      }),
    [books, category, search],
  );

  const readingEntries = entries.filter((entry) => entry.status === "reading");
  const savedEntries = entries.filter((entry) => entry.status === "saved");
  const finishedEntries = entries.filter((entry) => entry.status === "finished");
  const activeEntries = shelfView === "reading" ? readingEntries : savedEntries;
  const progressTotal = readingEntries.reduce((total, entry) => total + entry.progress, 0);
  const weeklyProgress = Math.min(100, Math.round(progressTotal / 2));

  async function addBook(bookId: string) {
    setNotice("");
    setError("");
    try {
      await request<ReadingEntry>("/api/reading-list", {
        method: "POST",
        body: JSON.stringify({ bookId }),
      });
      setNotice("Added to your shelf. Happy reading!");
      await loadData();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not add that book.");
    }
  }

  async function finishBook(bookId: string) {
    setError("");
    try {
      await request<ReadingEntry>(`/api/reading-list/${bookId}`, {
        method: "PATCH",
        body: JSON.stringify({ status: "finished" }),
      });
      setNotice("One more story in the books. Nicely done!");
      await loadData();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not update your progress.");
    }
  }

  function scrollToLibrary() {
    document.getElementById("library")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="Open Shelf home">
          <span className="brand-mark"><BookOpen size={19} strokeWidth={2.2} /></span>
          <span>open<span className="brand-light">shelf</span></span>
        </a>
        <nav className="top-nav" aria-label="Main navigation">
          <a className="nav-link active" href="#library"><Library size={16} /> Discover</a>
          <a className="nav-link" href="#my-shelf"><Bookmark size={15} /> My shelf</a>
        </nav>
        <div className="profile-wrap">
          <span className="avatar">M</span>
          <span className="profile-name">Maya</span>
          <ChevronDown size={15} />
        </div>
      </header>

      <main>
        <section className="welcome-row">
          <div>
            <p className="eyebrow"><span className="eyebrow-dot" /> YOUR LITTLE CORNER OF THE INTERNET</p>
            <h1>Good afternoon, Maya <span className="wave">✳</span></h1>
            <p className="welcome-copy">A good book makes room for a whole new world.</p>
          </div>
          <div className="sdg-tag">
            <span className="sdg-icon"><Sprout size={19} /></span>
            <span><b>Reading changes everything</b><small>Inspired by UN Sustainable Development Goal 4</small></span>
          </div>
        </section>

        {error && (
          <div className="alert" role="alert">
            <span>{error} Check that the API is running, then try again.</span>
            <button type="button" onClick={() => void loadData()}>Retry</button>
          </div>
        )}
        {notice && (
          <div className="notice" role="status">
            <Check size={16} /> {notice}
            <button type="button" aria-label="Dismiss message" onClick={() => setNotice("")}><X size={15} /></button>
          </div>
        )}

        <section className="hero">
          <div className="hero-copy">
            <span className="hero-kicker"><Sparkles size={14} /> A good place to begin</span>
            <h2>Find a story<br />that <em>stays</em> with you.</h2>
            <p>Thoughtful reads for curious minds. Pick up where you left off, or let us find something new.</p>
            <button type="button" className="button button-light" onClick={scrollToLibrary}>
              Explore the library <ArrowRight size={16} />
            </button>
            <div className="hero-note"><Leaf size={14} /> Every reader belongs here.</div>
          </div>
          <div className="hero-art" aria-label="Featured book recommendation">
            <span className="orbit orbit-one" /><span className="orbit orbit-two" />
            <div className="art-sun" />
            {recommendation ? (
              <button type="button" className="feature-book" onClick={() => void addBook(recommendation.id)} title={`Add ${recommendation.title} to your shelf`}>
                <Cover book={recommendation} className="feature-cover" />
                <span className="recommend-badge"><Sparkles size={12} /> YOUR NEXT READ</span>
              </button>
            ) : <div className="feature-empty"><BookOpen size={42} /></div>}
            <span className="art-sparkle sparkle-a">✳</span>
            <span className="art-sparkle sparkle-b">✳</span>
            <div className="recommend-caption"><span>Picked for your next chapter</span><strong>{recommendation?.title ?? "A fresh start"}</strong></div>
          </div>
          <span className="hero-number">01 / 04</span>
        </section>

        <section className="insight-grid" aria-label="Your reading stats">
          <article className="insight-card week-card">
            <div className="insight-heading"><span className="icon-disc green"><Target size={17} /></span><span className="card-label">YOUR WEEKLY INTENTION</span></div>
            <div className="weekly-count"><strong>{weeklyProgress}</strong><span>%</span><small>of your 20-page<br />daily goal</small></div>
            <div className="progress-track"><span style={{ width: `${weeklyProgress}%` }} /></div>
            <div className="card-foot"><span>You're making space for you.</span><span className="tiny-spark">✳</span></div>
          </article>
          <article className="insight-card streak-card">
            <div className="insight-heading"><span className="icon-disc peach"><BookOpen size={16} /></span><span className="card-label">PAGES THIS WEEK</span></div>
            <div className="stat-number">{Math.round(progressTotal * 1.4)}<small> pages</small></div>
            <p className="stat-caption">Little by little adds up.</p>
            <div className="week-dots" aria-label="Reading activity this week">
              {["M", "T", "W", "T", "F", "S", "S"].map((day, index) => (
                <span className={index < Math.min(5, readingEntries.length + 2) ? "day active" : "day"} key={`${day}-${index}`}>
                  <i />{day}
                </span>
              ))}
            </div>
          </article>
          <article className="insight-card shelf-card">
            <div className="insight-heading"><span className="icon-disc lilac"><Bookmark size={16} /></span><span className="card-label">YOUR LITTLE LIBRARY</span></div>
            <div className="stat-number">{entries.length.toString().padStart(2, "0")}<small> books</small></div>
            <p className="stat-caption">{finishedEntries.length} finished, {savedEntries.length} waiting in the wings.</p>
            <a className="text-link" href="#my-shelf">Take a look <ArrowDownRight size={14} /></a>
          </article>
        </section>

        <section className="shelf-section" id="my-shelf">
          <div className="section-title-row">
            <div>
              <p className="eyebrow">YOUR READING NOOK</p>
              <h2>A shelf of your own<span className="heading-period">.</span></h2>
            </div>
            <div className="shelf-switch" role="tablist" aria-label="Your shelf">
              <button type="button" role="tab" aria-selected={shelfView === "reading"} className={shelfView === "reading" ? "selected" : ""} onClick={() => setShelfView("reading")}>In progress <span>{readingEntries.length}</span></button>
              <button type="button" role="tab" aria-selected={shelfView === "saved"} className={shelfView === "saved" ? "selected" : ""} onClick={() => setShelfView("saved")}>Want to read <span>{savedEntries.length}</span></button>
            </div>
          </div>
          {loading ? (
            <div className="shelf-empty"><span className="loader" /> Setting up your reading nook…</div>
          ) : activeEntries.length === 0 ? (
            <div className="shelf-empty">
              <span className="empty-icon"><BookOpen size={22} /></span>
              <div><strong>{shelfView === "reading" ? "A fresh page." : "Your next favorite is out there."}</strong><p>{shelfView === "reading" ? "Start a book and it will find a home here." : "Save a book from the library to keep it close."}</p></div>
              <button type="button" className="text-link" onClick={scrollToLibrary}>Find a book <ArrowRight size={14} /></button>
            </div>
          ) : (
            <div className="reading-strip">
              {activeEntries.slice(0, 3).map((entry) => (
                <article className="reading-item" key={entry.id}>
                  <Cover book={entry.book} className="shelf-cover" />
                  <div className="reading-info">
                    <span className="book-category">{entry.book.category}</span>
                    <h3>{entry.book.title}</h3>
                    <p>{entry.book.author}</p>
                    {shelfView === "reading" ? (
                      <>
                        <div className="reading-progress"><span style={{ width: `${entry.progress}%` }} /></div>
                        <div className="reading-progress-label"><span>{entry.progress}% complete</span><span>{Math.max(1, Math.ceil(entry.book.pages * (100 - entry.progress) / 100))} pages left</span></div>
                        <button className="finish-button" type="button" onClick={() => void finishBook(entry.bookId)}>Mark as finished <Check size={13} /></button>
                      </>
                    ) : (
                      <button className="finish-button" type="button" onClick={() => void finishBook(entry.bookId)}>Start reading <ArrowRight size={13} /></button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="library-section" id="library">
          <div className="section-title-row library-title-row">
            <div>
              <p className="eyebrow">A FEW GOOD STORIES</p>
              <h2>Find your next read<span className="heading-period">.</span></h2>
              <p className="section-subtitle">A small, considered collection. Take your time.</p>
            </div>
            <div className="search-wrap">
              <Search size={16} />
              <input aria-label="Search books" placeholder="Search a title, author…" value={search} onChange={(event) => setSearch(event.target.value)} />
              {search && <button type="button" aria-label="Clear search" onClick={() => setSearch("")}><X size={14} /></button>}
            </div>
          </div>
          <div className="filter-row">
            <span className="filter-label"><ListFilter size={14} /> BROWSE BY MOOD</span>
            <div className="category-list" role="group" aria-label="Filter by category">
              {categories.map((item) => (
                <button key={item} type="button" className={`category-chip ${category === item ? "chosen" : ""}`} onClick={() => setCategory(item)}>{item}</button>
              ))}
            </div>
          </div>
          {loading ? (
            <div className="book-grid skeleton-grid" aria-hidden="true">{[1, 2, 3, 4].map((item) => <div className="skeleton-card" key={item} />)}</div>
          ) : filteredBooks.length === 0 ? (
            <div className="no-results"><Compass size={22} /><span>No stories found. Try a different search or mood.</span></div>
          ) : (
            <div className="book-grid">
              {filteredBooks.map((book) => {
                const onShelf = entries.some((entry) => entry.bookId === book.id);
                return (
                  <article className="book-card" key={book.id}>
                    <div className="book-card-cover-wrap">
                      <Cover book={book} />
                      <span className="year-tag">{book.published}</span>
                      {onShelf ? (
                        <span className="added-tag"><Check size={12} /> On your shelf</span>
                      ) : (
                        <button type="button" className="save-button" aria-label={`Add ${book.title} to your shelf`} onClick={() => void addBook(book.id)}><Bookmark size={16} /></button>
                      )}
                    </div>
                    <div className="book-card-copy">
                      <span className="book-category">{book.category}</span>
                      <h3>{book.title}</h3>
                      <p className="book-author">by {book.author}</p>
                      <p className="book-description">{book.description}</p>
                      <div className="book-card-foot"><span>{book.pages} pages</span><span className="foot-star">✳</span></div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <section className="closing-note">
          <span className="closing-flower">✳</span>
          <p>Every page is a small beginning.</p>
          <span>Take the one you need.</span>
        </section>
      </main>
      <footer className="footer">
        <a className="brand footer-brand" href="#"><span className="brand-mark"><BookOpen size={17} /></span><span>open<span className="brand-light">shelf</span></span></a>
        <span>More stories. More possibility.</span>
        <a className="footer-sdg" href="https://sdgs.un.org/goals/goal4" target="_blank" rel="noreferrer">UN SDG 4 <ArrowRight size={13} /></a>
      </footer>
    </div>
  );
}

export default App;

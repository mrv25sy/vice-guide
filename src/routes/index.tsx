import { createFileRoute } from "@tanstack/react-router";
import heroRave from "@/assets/hero-rave.jpg";
import storyFood from "@/assets/story-food.jpg";
import storyClimate from "@/assets/story-climate.jpg";
import storyMusic from "@/assets/story-music.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "STATIC — Noise, Culture, Resistance" },
      {
        name: "description",
        content:
          "STATIC is an independent editorial magazine covering underground culture, music, food, and the people fighting for the planet.",
      },
      { property: "og:title", content: "STATIC — Noise, Culture, Resistance" },
      {
        property: "og:description",
        content:
          "Independent journalism from the underground: raves, street food, climate resistance, and the artists making noise.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const NAV_SECTIONS = ["News", "Music", "Food", "Climate", "Tech", "Video"];

const TICKER_ITEMS = [
  "Warehouse scene raided — again",
  "Street food is the last honest cuisine",
  "There is no Planet B",
  "The death of the studio album",
  "Your city after dark",
];

const STORIES = [
  {
    image: storyFood,
    width: 912,
    height: 1104,
    section: "Food",
    title: "The Night Market Vendors Feeding a City Nobody Writes About",
    dek: "Steam, neon, and 40-hour shifts. We spent a week with the people behind the stalls.",
    author: "Mia Chen",
    readTime: "12 min",
  },
  {
    image: storyClimate,
    width: 912,
    height: 1104,
    section: "Climate",
    title: "There Is No Planet B: Inside the New Wave of Climate Resistance",
    dek: "A generation that stopped asking politely.",
    author: "Jonas Berger",
    readTime: "9 min",
  },
  {
    image: storyMusic,
    width: 912,
    height: 1104,
    section: "Music",
    title: "The Last Analog Studio in Town Refuses to Die",
    dek: "Tape hiss, broken gear, and the tattooed engineer keeping it all alive.",
    author: "Ray Okafor",
    readTime: "7 min",
  },
];

const NEWS_ITEMS = [
  { section: "Tech", title: "Your Face Is Already in a Database You Never Agreed To" },
  { section: "News", title: "The Rent Strike Spreading Across Three Cities" },
  { section: "Music", title: "Why Every Festival Lineup Looks Exactly the Same Now" },
  { section: "Food", title: "We Ate Gas Station Sushi Across the Country So You Don't Have To" },
  { section: "Climate", title: "The Oil Executive Who Quit and Became a Whistleblower" },
];

function Index() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Masthead */}
      <header className="border-b-2 border-ink">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <span className="font-mono-meta text-muted-foreground">
            {new Date().toLocaleDateString("en-US", {
              weekday: "long",
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </span>
          <button className="brutal-border bg-acid px-4 py-1.5 font-mono-meta font-bold text-acid-foreground transition-colors hover:bg-ink hover:text-ink-foreground">
            Subscribe
          </button>
        </div>
        <div className="border-t-2 border-ink px-4 py-6 text-center sm:px-6">
          <h1 className="font-display text-[18vw] leading-none sm:text-8xl md:text-9xl">
            STATIC
          </h1>
          <p className="font-mono-meta mt-2 text-muted-foreground">
            Noise · Culture · Resistance — Est. 2026
          </p>
        </div>
        <nav className="border-t-2 border-ink">
          <ul className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-8 gap-y-2 px-4 py-3 sm:px-6">
            {NAV_SECTIONS.map((section) => (
              <li key={section}>
                <a
                  href={`#${section.toLowerCase()}`}
                  className="font-mono-meta font-bold transition-colors hover:bg-acid hover:px-1"
                >
                  {section}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      {/* Ticker */}
      <div className="overflow-hidden border-b-2 border-ink bg-ink py-2 text-ink-foreground">
        <div className="marquee-track flex w-max whitespace-nowrap">
          {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, i) => (
            <span key={i} className="font-mono-meta mx-6 flex items-center gap-6">
              <span className="inline-block size-2 bg-acid" />
              {item}
            </span>
          ))}
        </div>
      </div>

      {/* Hero story */}
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <article className="grid gap-6 md:grid-cols-2 md:items-end">
          <div className="brutal-border overflow-hidden">
            <img
              src={heroRave}
              alt="Crowd dancing at an underground warehouse rave"
              width={1600}
              height={1008}
              className="h-full w-full object-cover"
            />
          </div>
          <div>
            <span className="acid-highlight font-mono-meta font-bold">News</span>
            <h2 className="font-display mt-4 text-4xl leading-[0.95] sm:text-5xl lg:text-6xl">
              Inside the Warehouse Scene the City Keeps Trying to Kill
            </h2>
            <p className="mt-4 max-w-xl text-lg leading-relaxed text-muted-foreground">
              Raided, fined, and shut down — the underground keeps coming back.
              We spent three months embedded with the promoters, DJs, and dancers
              who refuse to let the night die.
            </p>
            <p className="font-mono-meta mt-6 text-muted-foreground">
              By Lena Voss · Photos by Dario Krall · 18 min read
            </p>
            <button className="brutal-border mt-6 bg-ink px-6 py-3 font-mono-meta font-bold text-ink-foreground transition-colors hover:bg-acid hover:text-acid-foreground">
              Read the story →
            </button>
          </div>
        </article>

        {/* Story grid */}
        <section className="mt-16">
          <div className="mb-6 flex items-center justify-between border-b-2 border-ink pb-2">
            <h3 className="font-display text-2xl sm:text-3xl">Latest</h3>
            <a href="#latest" className="font-mono-meta font-bold hover:bg-acid">
              View all →
            </a>
          </div>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {STORIES.map((story) => (
              <article key={story.title} className="group cursor-pointer">
                <div className="brutal-border overflow-hidden">
                  <img
                    src={story.image}
                    alt={story.title}
                    width={story.width}
                    height={story.height}
                    loading="lazy"
                    className="aspect-[4/5] w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <span className="acid-highlight font-mono-meta mt-4 inline-block font-bold">
                  {story.section}
                </span>
                <h4 className="font-display mt-2 text-xl leading-tight group-hover:underline sm:text-2xl">
                  {story.title}
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {story.dek}
                </p>
                <p className="font-mono-meta mt-3 text-muted-foreground">
                  {story.author} · {story.readTime}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* News list */}
        <section className="mt-16 grid gap-10 lg:grid-cols-[1fr_320px]">
          <div>
            <div className="mb-6 border-b-2 border-ink pb-2">
              <h3 className="font-display text-2xl sm:text-3xl">More Noise</h3>
            </div>
            <ul>
              {NEWS_ITEMS.map((item) => (
                <li
                  key={item.title}
                  className="group flex cursor-pointer items-baseline gap-4 border-b border-ink/20 py-4 transition-colors hover:bg-secondary"
                >
                  <span className="acid-highlight font-mono-meta shrink-0 font-bold">
                    {item.section}
                  </span>
                  <span className="font-display text-lg leading-snug group-hover:underline sm:text-xl">
                    {item.title}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter */}
          <aside className="brutal-border h-fit bg-ink p-6 text-ink-foreground">
            <h3 className="font-display text-2xl text-acid">Get the Noise</h3>
            <p className="mt-3 text-sm leading-relaxed opacity-80">
              One email a week. The stories everyone else is too scared to run.
              No spam, no algorithms.
            </p>
            <form
              className="mt-5 flex flex-col gap-3"
              onSubmit={(e) => e.preventDefault()}
            >
              <input
                type="email"
                required
                placeholder="your@email.com"
                className="brutal-border border-ink-foreground bg-transparent px-3 py-2 font-mono-meta text-ink-foreground placeholder:text-ink-foreground/50 focus:outline-none focus:ring-2 focus:ring-acid"
              />
              <button
                type="submit"
                className="brutal-border border-acid bg-acid px-4 py-2 font-mono-meta font-bold text-acid-foreground transition-colors hover:bg-transparent hover:text-acid"
              >
                Sign up
              </button>
            </form>
          </aside>
        </section>
      </main>

      {/* Footer */}
      <footer className="mt-16 border-t-2 border-ink bg-ink text-ink-foreground">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
          <p className="font-display text-5xl sm:text-7xl">STATIC</p>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <p className="font-mono-meta opacity-70">
              © 2026 STATIC Media. Independent since day one.
            </p>
            <ul className="flex gap-6">
              {["Instagram", "YouTube", "RSS"].map((social) => (
                <li key={social}>
                  <a href="#" className="font-mono-meta hover:text-acid">
                    {social}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </footer>
    </div>
  );
}

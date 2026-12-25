import { createFileRoute } from "@tanstack/react-router";
import { PRIVACY_INTRO, PRIVACY_SECTIONS, PRIVACY_UPDATED } from "@/data/privacy";

const title = "Privacy Policy — Vice";
const description = "How Vice collects, uses and protects your personal information.";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-5 py-12 font-sans text-foreground md:py-16">
      <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">Privacy Policy</h1>
      <p className="mt-3 text-sm text-muted-foreground">Effective & last updated: {PRIVACY_UPDATED}</p>
      <div className="mt-8 space-y-4 text-base leading-relaxed">{PRIVACY_INTRO.map((p) => <p key={p}>{p}</p>)}</div>
      <div className="mt-10 space-y-8">
        {PRIVACY_SECTIONS.map((s) => (
          <section key={s.title}>
            <h2 className="text-lg font-semibold leading-snug md:text-xl">{s.title}</h2>
            {s.text && <p className="mt-3 text-base leading-relaxed">{s.text}</p>}
            {s.items && (
              <ul role="list" className="mt-3 list-none space-y-3 text-base leading-relaxed">
                {s.items.map((it) => {
                  const k = it.indexOf(": ");
                  return <li key={it}>{k > 0 && k < 40 ? <span><strong className="font-semibold">{it.slice(0, k)}:</strong>{it.slice(k + 1)}</span> : <span>{it}</span>}</li>;
                })}
              </ul>
            )}
            {s.after && <p className="mt-3 text-base leading-relaxed">{s.after}</p>}
          </section>
        ))}
      </div>
    </div>
  );
}

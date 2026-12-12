import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { type Language, languageLocale } from "@/lib/i18n";
import { type FashionNewsArticle, localizeFashionNews } from "@/lib/fashion-news";

export function NewsStoryCard({
  article,
  language,
  compact = false,
}: {
  article: FashionNewsArticle;
  language: Language;
  compact?: boolean;
}) {
  const story = localizeFashionNews(article, language);
  const date = new Intl.DateTimeFormat(languageLocale(language), {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(article.publishedAt));
  const heading = (
    <>
      <time className="text-sm text-[var(--muted)]" dateTime={article.publishedAt}>
        {date}
      </time>
      <span className="serif text-2xl leading-tight text-balance group-hover:text-[var(--accent)]">
        {story.title}
      </span>
      <ArrowUpRight className="row-span-2 self-center text-[var(--accent)] sm:row-span-1" size={18} />
    </>
  );
  const row =
    "group grid grid-flow-col grid-cols-[1fr_auto] grid-rows-[auto_auto] items-center gap-x-5 gap-y-1 py-5 sm:grid-cols-[8rem_1fr_auto] sm:grid-rows-1";
  if (compact)
    return (
      <Link className={row} href={"/news#" + article.id}>
        {heading}
      </Link>
    );
  return (
    <article id={article.id} className="scroll-mt-28 py-7 target:bg-[var(--accent-soft)] target:px-4">
      <p className="text-sm text-[var(--muted)]">
        {story.source} · <time dateTime={article.publishedAt}>{date}</time> · {story.category}
      </p>
      <h2 className="serif mt-3 max-w-[36ch] text-3xl leading-tight text-balance sm:text-4xl">{story.title}</h2>
      <p className="mt-3 max-w-[68ch] leading-7 text-[var(--muted)]">{story.summary}</p>
      <a
        className="mt-2 inline-flex min-h-11 items-center gap-2 text-[var(--accent)] hover:underline"
        href={story.url}
        target="_blank"
        rel="noreferrer"
      >
        {language === "es" ? "Leer en " : "Read on "}
        {story.source}
        <ArrowUpRight size={16} />
      </a>
    </article>
  );
}

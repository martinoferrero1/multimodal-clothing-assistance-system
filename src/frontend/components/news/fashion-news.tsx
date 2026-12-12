"use client";

import { useState } from "react";

import { SiteFooter } from "@/components/layout/site-footer";
import { SiteNavigation } from "@/components/layout/site-navigation";
import { NewsStoryCard } from "@/components/news/news-story-card";
import { useLocale } from "@/components/providers/locale-provider";
import { fashionNewsArticles } from "@/lib/fashion-news";

export function FashionNews() {
  const { language, t } = useLocale();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const categories = new Map(fashionNewsArticles.map((item) => [item.category.en, item.category[language]]));
  const stories = fashionNewsArticles.filter(
    (item) =>
      (!category || item.category.en === category) &&
      normalize(
        [item.title[language], item.summary[language], item.category[language], item.source].join(" "),
      ).includes(normalize(query)),
  );
  return (
    <main className="mx-auto max-w-5xl px-5 pt-32 sm:px-8">
      <SiteNavigation />
      <div className="flex flex-wrap items-center justify-between gap-5">
        <h1 className="serif text-5xl">{t("news.navLabel")}</h1>
        <input
          type="search"
          aria-label={t("catalog.searchAction")}
          placeholder={language === "es" ? "Buscar por tema o fuente" : "Search by topic or source"}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="min-h-12 w-full rounded-full border border-[var(--line-strong)] bg-[var(--surface)] px-5 sm:w-80"
        />
      </div>
      <div className="mt-6 flex flex-wrap gap-x-5 border-b border-[var(--line)] pb-3">
        {[["", t("community.all")], ...categories].map(([key, label]) => (
          <button
            key={key}
            aria-pressed={category === key}
            onClick={() => setCategory(key)}
            className="min-h-11 text-[var(--muted)] hover:text-white aria-pressed:text-[var(--accent)] aria-pressed:underline underline-offset-8"
          >
            {label}
          </button>
        ))}
      </div>
      <div className="divide-y divide-[var(--line)] pb-16">
        {stories.map((article) => (
          <NewsStoryCard key={article.id} article={article} language={language} />
        ))}
        {!stories.length && (
          <div className="py-8" role="status">
            {language === "es" ? "No encontramos noticias." : "No stories found."}{" "}
            <button
              className="text-[var(--accent)]"
              onClick={() => {
                setQuery("");
                setCategory("");
              }}
            >
              {t("common.clear")}
            </button>
          </div>
        )}
      </div>
      <SiteFooter />
    </main>
  );
}

function normalize(value: string) {
  return value.trim().normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { NewsStoryCard } from "@/components/news/news-story-card";
import { useLocale } from "@/components/providers/locale-provider";
import { fashionNewsArticles } from "@/lib/fashion-news";

export function HomeNewsHighlights() {
  const { language, t } = useLocale();
  const featuredStories = fashionNewsArticles.filter((article) => article.homeFeature);

  return (
    <section id="news" className="grid gap-5 border-t border-[var(--line-strong)] py-8 lg:grid-cols-[14rem_1fr]">
      <div>
        <h2 className="serif text-4xl">{t("news.navLabel")}</h2>
        <Link
          className="mt-3 inline-flex items-center gap-2 text-sm text-[var(--accent)] hover:underline"
          href="/news"
        >
          {t("news.viewAll")}
          <ArrowRight size={15} />
        </Link>
      </div>
      <div className="divide-y divide-[var(--line)]">
        {featuredStories.map((article) => (
          <NewsStoryCard key={article.id} article={article} language={language} compact />
        ))}
      </div>
    </section>
  );
}

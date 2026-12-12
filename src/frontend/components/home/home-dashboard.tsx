"use client";

import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import { PhotoGlobe } from "./photo-globe";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteNavigation } from "@/components/layout/site-navigation";
import { HomeNewsHighlights } from "@/components/news/home-news-highlights";
import { useAuth } from "@/components/providers/auth-provider";
import { useLocale } from "@/components/providers/locale-provider";
import { RegionalStyleMap } from "@/components/home/regional-style-map";
import { StoreInventoryManager } from "@/components/store/store-inventory-manager";

export function HomeDashboard() {
  const { selectedStore } = useAuth();
  const { t, language } = useLocale();
  if (selectedStore?.status === "active") return <StoreInventoryManager />;
  return (
    <main className="min-h-screen overflow-x-hidden">
      <div className="mx-auto max-w-[92rem] px-5 sm:px-8 lg:px-12">
        <SiteNavigation />
        <section
          id="experiences"
          className="grid items-center gap-5 pt-28 pb-8 sm:gap-10 sm:pt-32 lg:grid-cols-[1fr_1.1fr] lg:pb-12"
        >
          <div className="lg:pl-5">
            <h1 className="serif text-[clamp(2.65rem,4.2vw,5rem)] leading-[1.02] tracking-[-0.04em] text-balance">
              {language === "es" ? "¿Qué tenés en mente?" : "What’s on your mind?"}
            </h1>
            <form
              action="/catalog"
              role="search"
              className="mt-7 flex min-h-14 items-center gap-3 rounded-full border border-[var(--line-strong)] bg-[var(--surface)] pl-5 pr-1 focus-within:border-[var(--accent)]"
            >
              <Search className="shrink-0 text-[var(--muted)]" size={19} aria-hidden />
              <input
                type="search"
                name="q"
                aria-label={t("catalog.searchLabel")}
                placeholder={language === "es" ? "Buscar una prenda" : "Search for a garment"}
                className="min-w-0 flex-1 outline-none placeholder:text-[var(--muted)]"
              />
              <button
                aria-label={t("catalog.searchAction")}
                className="grid size-11 place-items-center rounded-full hover:bg-[var(--surface-high)]"
              >
                <ArrowRight size={18} />
              </button>
            </form>
            <div className="mt-5 flex flex-col items-start gap-1 text-[var(--accent)] sm:mt-8 sm:text-lg">
              <Link href="/chat/new" className="group flex min-h-11 items-center gap-4 hover:text-white">
                {t("home.openAssistant")}
                <ArrowRight size={19} className="motion-safe:transition-transform group-hover:translate-x-1" />
              </Link>
              <Link href="/style" className="group flex min-h-11 items-center gap-4 hover:text-white">
                {t("home.styleTitle")}
                <ArrowRight size={19} className="motion-safe:transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
          <PhotoGlobe />
        </section>
        <HomeNewsHighlights />
        <RegionalStyleMap />
        <section id="about" className="border-t border-[var(--line)] py-10">
          <h2 className="serif text-3xl">{t("home.betaTitle")}</h2>
          <p className="mt-3 max-w-2xl leading-7 text-[var(--muted)]">{t("home.betaDescription")}</p>
          <p className="mt-4 text-sm text-[var(--muted)]">
            {t("home.garmentTitle")} · {t("common.comingSoon")}
          </p>
        </section>
        <SiteFooter />
      </div>
    </main>
  );
}

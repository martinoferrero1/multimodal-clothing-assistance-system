import { garmentProducts, responseSections } from "@/lib/recommendations";

import { LoaderCircle } from "lucide-react";
import type { ChatMessage, FinalResponsePayload } from "@/lib/types";
import Image from "next/image";
import { useLocale } from "@/components/providers/locale-provider";
import { formatPrice, getProductImage, getProductMeta } from "@/lib/format";
import { pluralKey } from "@/lib/i18n";

export function AssistantMessageBody({
  message,
  activeRecommendationMessageId,
  activeOutfitIndex,
  onSelectOutfit,
}: {
  message: ChatMessage;
  activeRecommendationMessageId: string | null;
  activeOutfitIndex: number;
  onSelectOutfit: (messageId: string, outfitIndex: number) => void;
}) {
  const { t } = useLocale();
  const payload = message.final_response_payload;
  const assistantTextClassName =
    "max-w-4xl whitespace-pre-wrap text-[15px] leading-8 font-medium tracking-[0.01em] text-[var(--text)]";

  function getTextParagraphs(text: string | null | undefined) {
    return (text ?? "")
      .split(/\n{2,}/)
      .map((chunk) => chunk.trim())
      .filter(Boolean);
  }

  if (!payload) {
    return (
      <div className="space-y-3">
        {getTextParagraphs(message.content).map((paragraph, index) => (
          <p key={`${message.id}-${index}`} className={assistantTextClassName}>
            {paragraph}
          </p>
        ))}
        {message.pending ? (
          <div className="inline-flex items-center gap-2 text-sm text-[var(--muted)]">
            <LoaderCircle size={14} className="animate-spin" />
            {t("chat.assistantThinking")}
          </div>
        ) : null}
      </div>
    );
  }

  const sections = responseSections(payload, message.content);

  return (
    <div className="space-y-4">
      {sections.map((section, index) => {
        if (section.type === "text" && section.content) {
          return (
            <div key={`${message.id}-text-${index}`} className="space-y-3">
              {getTextParagraphs(section.content).map((paragraph, paragraphIndex) => (
                <p key={`${message.id}-text-${index}-${paragraphIndex}`} className={assistantTextClassName}>
                  {paragraph}
                </p>
              ))}
            </div>
          );
        }

        if (section.type === "product_highlights" || section.type === "garment_recommendations") {
          return <ProductHighlightsSection key={`${message.id}-products-${index}`} payload={payload} />;
        }

        if (section.type === "outfit_recommendations") {
          return (
            <OutfitRecommendationsSection
              key={`${message.id}-outfits-${index}`}
              messageId={message.id}
              payload={payload}
              activeRecommendationMessageId={activeRecommendationMessageId}
              activeOutfitIndex={activeOutfitIndex}
              onSelectOutfit={onSelectOutfit}
            />
          );
        }

        return null;
      })}

      {message.pending ? (
        <div className="inline-flex items-center gap-2 text-sm text-[var(--muted)]">
          <LoaderCircle size={14} className="animate-spin" />
          {t("chat.assistantThinking")}
        </div>
      ) : null}
    </div>
  );
}

function ProductHighlightsSection({ payload }: { payload: FinalResponsePayload }) {
  const { language, t } = useLocale();
  const { product_highlights, garments } = payload.recommendations;
  const groups = product_highlights?.length
    ? product_highlights
    : (garments ?? [])
        .map((garment) => {
          return { group_label: garment.summary_label, products: garmentProducts(garment) };
        })
        .filter((group) => group.products.length);

  if (groups.length === 0) {
    return null;
  }

  return (
    <section className="py-2">
      <div className="space-y-3">
        {groups.map((group) => (
          <div key={`${group.group_label}-${group.products[0]?.id ?? "empty"}`} className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-semibold text-[var(--text)]">{group.group_label}</p>
              <span className="text-xs text-[var(--muted)]">
                {t(pluralKey(language, group.products.length, "chat.pick.one", "chat.pick.other"), {
                  count: group.products.length,
                })}
              </span>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {group.products.map((product, itemIndex) => {
                const image = getProductImage(product);
                return (
                  <article
                    key={`${group.group_label}-${product.id}-${itemIndex}`}
                    className="grid grid-cols-[4.75rem_minmax(0,1fr)] gap-3 rounded-lg border border-[var(--line)] bg-[var(--surface)] p-3"
                  >
                    {image ? (
                      <Image
                        alt={product.product_display_name || group.group_label}
                        className="aspect-[4/5] w-full rounded-[0.95rem] object-cover"
                        src={image}
                        width={240}
                        height={300}
                      />
                    ) : (
                      <div className="flex aspect-[4/5] items-center justify-center rounded-[0.95rem] bg-[var(--surface-high)] text-center text-[11px] text-[var(--muted)]">
                        {t("common.noImage")}
                      </div>
                    )}

                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[var(--text)]">
                        {product.product_display_name || group.group_label}
                      </p>
                      <p className="mt-2 text-[11px] uppercase tracking-[0.16em] text-[var(--muted)]">
                        {getProductMeta(product, t("product.noPreciseMatch"), t("product.curatedSelection"))}
                      </p>
                      {product.price !== null && product.price !== undefined ? (
                        <div className="mt-3 text-xs font-semibold text-[var(--text)]">
                          {formatPrice(product.price, language)}
                        </div>
                      ) : null}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function OutfitRecommendationsSection({
  messageId,
  payload,
  activeRecommendationMessageId,
  activeOutfitIndex,
  onSelectOutfit,
}: {
  messageId: string;
  payload: FinalResponsePayload;
  activeRecommendationMessageId: string | null;
  activeOutfitIndex: number;
  onSelectOutfit: (messageId: string, outfitIndex: number) => void;
}) {
  if (payload.recommendations.outfits.length === 0) {
    return null;
  }

  return (
    <section>
      <div className="grid gap-3">
        {payload.recommendations.outfits.map((outfit, index) => {
          const isSelected = activeRecommendationMessageId === messageId && activeOutfitIndex === index;

          return (
            <button
              key={`${messageId}-outfit-${index}`}
              type="button"
              className={`rounded-[1.4rem] border p-4 text-left transition ${
                isSelected
                  ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                  : "border-[var(--line)] bg-[var(--surface)] hover:border-[var(--line-strong)] hover:bg-[var(--surface-high)]"
              }`}
              aria-pressed={isSelected}
              onClick={() => onSelectOutfit(messageId, index)}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h4 className="mt-2 text-base font-semibold text-[var(--text)]">{outfit.summary_label}</h4>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {outfit.items.map((item, itemIndex) => (
                  <span
                    key={`${messageId}-outfit-chip-${index}-${itemIndex}`}
                    className="flex items-center gap-2 text-sm text-[var(--muted)]"
                  >
                    {getProductImage(item.best_match) && (
                      <Image
                        alt=""
                        src={getProductImage(item.best_match)!}
                        width={46}
                        height={58}
                        className="h-[58px] rounded-md object-cover"
                      />
                    )}
                    {item.summary_label}
                  </span>
                ))}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}

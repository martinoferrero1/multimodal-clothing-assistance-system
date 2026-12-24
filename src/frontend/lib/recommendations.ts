import type { FinalResponsePayload, FinalResponseSection, GarmentRecommendation } from "./types";

export function garmentProducts(item: GarmentRecommendation) {
  const products = item.best_match ? [item.best_match, ...item.product_highlights] : item.product_highlights;
  return products.filter((product, index) => products.findIndex((other) => other.id === product.id) === index);
}

// Older conversations may have the products but no corresponding layout sections.
export function responseSections(payload: FinalResponsePayload, content: string) {
  const sections: FinalResponseSection[] = [];
  const seen = new Set<FinalResponseSection["type"]>();
  function append(section: FinalResponseSection) {
    const key = section.type === "garment_recommendations" ? "product_highlights" : section.type;
    if (key !== "text" && seen.has(key)) return;
    seen.add(key);
    sections.push(section);
  }

  if (!payload.sections.length) append({ type: "text", content: content || payload.message });
  payload.sections.forEach(append);
  const { outfits, product_highlights, garments } = payload.recommendations;
  if (outfits.length) append({ type: "outfit_recommendations" });
  if (product_highlights?.length || garments?.length) append({ type: "product_highlights" });
  return sections;
}

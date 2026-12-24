import assert from "node:assert/strict";
import test from "node:test";
import { describeLook } from "./wardrobe";
import { garmentProducts, responseSections } from "./recommendations";
import type { FinalResponsePayload, ProductRecommendation } from "./types";

test("wardrobe links only describe known pieces once and never copy URL text", () => {
  assert.equal(describeLook("arbitrary text", true), "");
  const prompt = describeLook("13089,13089,ignored,39386", true);
  assert.match(prompt, /^Armá un look/);
  assert.equal(prompt.match(/LFC Auth Hoodie/g)?.length, 1);
  assert.match(prompt, /Party Blue Jeans/);
  assert.doesNotMatch(prompt, /ignored/);
  assert.match(describeLook("13089", false), /^Build an outfit/);
});

test("outfit alternatives keep the best match first and retain the original rank", () => {
  const best = { id: 1 } as ProductRecommendation;
  const other = { id: 2 } as ProductRecommendation;
  const options = garmentProducts({
    kind: "garment",
    garment_type_label: "Shirt",
    summary_label: "Linen",
    best_match: best,
    product_highlights: [other, { ...best }, other],
  });
  assert.deepEqual(options, [best, other]);
});

test("older responses show outfits and products even without layout sections", () => {
  const payload: FinalResponsePayload = {
    message: "Try these",
    sections: [],
    recommendations: {
      outfits: [{ kind: "outfit", summary_label: "Summer", items: [] }],
      product_highlights: [{ group_label: "Shirts", products: [] }],
      garments: [],
    },
    business_answer_texts: [],
  };
  assert.deepEqual(
    responseSections(payload, "").map((s) => s.type),
    ["text", "outfit_recommendations", "product_highlights"],
  );
  assert.equal(payload.sections.length, 0);
  payload.sections = [
    { type: "text", content: "First" },
    { type: "garment_recommendations" },
    { type: "product_highlights" },
    { type: "text", content: "Second" },
    { type: "outfit_recommendations" },
  ];
  assert.deepEqual(
    responseSections(payload, "").map((s) => s.type),
    ["text", "garment_recommendations", "text", "outfit_recommendations"],
  );
});

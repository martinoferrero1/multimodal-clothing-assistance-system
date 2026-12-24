# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Lookeate serves two equally important audiences.

- **People developing their personal style** may have an occasion in mind, a photo of a garment, or an idea they want to explore. They want to decide what to wear, find a particular piece, or discover what suits them over time.
- **Store owners and teams** bring their own product information to Lookeate. They need to set up their store, keep its catalog accurate as the assortment changes, and share activities with their community.

## Product Purpose

Lookeate helps people discover and combine clothing and gives stores a place to manage what they offer.

For an individual, a successful visit can mean putting together a look they would wear, finding a specific item from a store, or discovering an idea that helps them develop their style. Each is a valid outcome on its own.

For a store, success means being able to add or update a collection, see how many products were added or updated, and correct individual records without rebuilding the catalog.

## Positioning

People can start with words, a reference image, or a garment they want to combine. Lookeate Assistant uses the request, catalog records, and optional style preferences to suggest pieces and outfits. Create your style lets people try combinations by hand. Store teams have a dedicated workflow for managing their own inventory and community listings.

## Operating Context

- **Personal accounts** start at Home after sign-in. Someone planning an outfit can describe the occasion, attach a reference photo, inspect recommendations, and return to the conversation later. Someone exploring independently can assemble a look, read fashion stories, or follow a store’s blog, event, or space.
- **Store teams** register separately and can check their progress toward activation. An active store opens into inventory management. Teams can add individual garments, import a JSON product file, review additions and updates, and manage community listings.

## Capabilities and Constraints

- **Lookeate Assistant** supports product discovery, outfit suggestions, and store questions. Conversation history belongs to the individual. People can review or remove learned preferences and turn personalization off. Search priorities, saved style preferences, and requests limited to one conversation have different scopes.
- **Create your style** is available in a basic form. People can combine tops, bottoms, and shoes on a rotatable mannequin and review the current look. Manual looks are temporary. The preview does not establish fit.
- **Store inventory** supports manual edits and imports. A matching SKU or internal product ID updates an existing item within the store. The shopper catalog and store inventory use separate records. Importing a product does not automatically publish it to shopper search or recommendations.
- **Explore catalogs** is upcoming. The web app links to a prototype at `/catalog` with text and photo search, browsing, and filters. Product favorites are local to the browser. Keep the prototype distinct from the available store inventory tools and product search in Lookeate Assistant.
- **Create a garment** is upcoming. Editing a garment’s cut, color, or details is a separate task from combining existing pieces.

## Brand Commitments

Use **Lookeate** for the product and **Lookeate Assistant** for the conversational styling module. Beta describes Lookeate as a whole and belongs on Home. Keep both names unchanged in English and Spanish.

## Evidence on Hand

- `data/clothes.csv`, `data/images.csv`, and `data/catalog_taxonomy_nested.json` provide catalog examples, image references, and categories. They do not verify current store stock or prices.
- `data/business_knowledge/` contains the store information used for answers about topics such as payments, shipping, and returns.
- `src/frontend/components/home/regional-style-data.ts` contains curated examples of regional styles. Identify them as illustrations and avoid claims about measured local trends.
- `src/frontend/lib/fashion-news.ts` contains localized editorial summaries and links to the original publishers. Retain source credit.
- `src/frontend/lib/i18n.ts` contains the English and Spanish interface copy and established product terminology.

## Product Principles

1. Give personal styling and store management equal priority. Start each audience with the work they came to do.
2. Let people choose how to explore. They can ask for help, look for a specific piece, or experiment independently.
3. Give the current request priority over remembered taste. Let people see and correct what Lookeate has learned.
4. Make the consequences of an action clear. People should know whether a look is temporary, a preference will be remembered, or an import will update existing items.
5. Describe availability accurately. Distinguish a catalog example, a store record, and a confirmed offer.

## Accessibility & Inclusion

Support desktop and mobile browsers. Preserve keyboard access and visible focus, including alternatives to dragging the mannequin. Respect reduced-motion preferences.

Support English and Spanish throughout the interface, including errors and status updates. Use English as the fallback. Changing language should preserve the current task, conversation text, brand names, and supplied catalog content.

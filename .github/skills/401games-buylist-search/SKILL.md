---
name: 401games-buylist-search
description: 'Search 401 Games buylist prices for Magic: The Gathering cards. Use when asked to look up buylist offers on buylist.401games.ca.'
argument-hint: '[card name or buylist product name]'
user-invocable: true
---

# 401 Games Buylist Search

Search the 401 Games buylist endpoint and report product names and offer prices in a structured format.

## Procedure

1. Use the requested card or product name as the `name` parameter. If no name was provided, ask what to search for.
2. Make a GET request to `https://buylist.401games.ca/saas/search` with these query parameters:
   - `store_id`: `USYSFNJ9bg`
   - `product_line`: `Magic: the Gathering`
   - `mongo`: `true`
   - `sort`: `Relevance`
   - `buylist_products`: `true`
   - `name`: the requested name
3. Parse the JSON response and read products from `products`. If the user gave only a card name and multiple products are returned, include all relevant returned products rather than assuming a set, variant, or foil treatment.
4. Parse each product's `display_name` using the naming patterns below. Include a product only if a set code can be identified. Exclude products with no recognizable set code, even if they otherwise match the search.
5. For each included product, return:
   - `name`: the card name without its recognized set, variant, or foil suffix
   - `set_code`: the recognized set code
   - `variant`: the recognized product treatment or variant, when present
   - `foil`: the foil label, when present (for example, `Foil` or `Halo Foil`)
   - `offer_price`: the product's `offer_price`
   Use JSON `null` for other fields that cannot be identified from the product name. Do not include an unparsed product if its set code cannot be identified.
6. Return the results as an indented JSON array in a Markdown code block:

```json
[
  {
    "name": "CARD NAME",
    "set_code": "SET",
    "variant": null,
    "foil": null,
    "offer_price": 1.23
  }
]
```

## Product names

The integration builds exact product names in this form:

- Base card: `{card name} ({set code})`
- Foil: `{card name} (Foil) ({set code})`
- Other foil labels, such as `{card name} (Halo Foil) ({set code})`, are foil labels, not ordinary variants.
- Other parenthesized treatments, such as `{card name} (Etched) ({set code})`, are variants.
- Promo Pack: `{card name} - Promo Pack (P{set code})`
- Reprint: `{card name} - {set code} Reprint (PLST)`
- Extended art: `{card name} - {variant} [Scene] ({set code})`

Names may include additional variants (for example, `- Retro Frame`) and foil labels before the set code. Place the card name in `name`, product treatment in `variant`, and foil label in `foil`. When a product name does not follow a recognizable pattern, keep its full `display_name` as `name` and use `null` for fields that cannot be parsed. The integration lowercases the completed search name before sending it. Do not invent missing product details or prices. This endpoint provides an offer price, not a condition-specific NM price or collector number. If the response shape changes, the request fails, or a requested value is absent, explain the limitation instead of fabricating data.

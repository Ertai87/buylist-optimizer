---
name: f2f-buylist-search
description: 'Search Face to Face Games buylist results for a card and return each result as structured JSON. Use when asked to look up card buylist prices, NM prices, foil status, or treatments on facetofacegames.com.'
argument-hint: '[card name]'
user-invocable: true
---

# Face to Face Games Buylist Search

Query the public Face to Face Games product-indexer endpoint directly and extract the buylist card variants. This workflow does not require opening a browser.

## Procedure

1. Use the requested card name as the search query. If no card name was provided, ask the user what to search for.
2. Make one GET request to:
   `https://facetofacegames.com/apps/prod-indexer/buy/search/keyword/{query}/pageSize/24/page/1/publishedF2FSell/1`
   Encode the query as a URL path segment twice (for example, `thor, god of thunder` becomes `thor%252C%2520god%2520of%2520thunder`). Do not send browser cookies or add unrelated headers.
3. Parse the JSON response. Read results from `hits.hits[]._source`. If `hits.total.value` exceeds the returned result count, request further pages by incrementing `page`; do not repeat already fetched pages.
4. For each matching result, extract:
   - `name`: `_source.General_Card_Name`
   - `set`: `_source.MTG_Set_Name`
   - `collector_number`: `_source.MTG_Collector_Number` as a JSON number
   - `nm_price`: `sellPrice` from the `_source.variants[]` entry whose `selectedOptions` contains `{ "name": "Condition", "value": "NM" }`
   - `foil`: `_source.MTG_Foil_Option`
   - `treatment`: the first value in `_source.General_Alternate_Art_Qualifier`, or the result's displayed treatment if that field is absent
5. Include every matching variant, including variants that differ by foil or treatment.
6. If the endpoint returns HTTP 429, stop rather than repeatedly retrying. If a valid `Retry-After` header is provided, wait at least that long before a single later attempt. Do not run repeated searches to probe rate limits.
7. Return all results as a JSON array, with no prose or Markdown fences:

```json
[
  {
    "name": "STRING",
    "set": "STRING",
    "collector_number": 123,
    "nm_price": 1.23,
    "foil": "STRING",
    "treatment": "STRING"
  }
]
```

## Accuracy

- Use the endpoint response as the source of truth. Do not infer prices, treatments, or missing fields from product URLs or prior results.
- Treat the endpoint as an undocumented site interface that may change. If the response shape changes, a request fails, or a requested field cannot be verified, explain the limitation instead of inventing or returning fabricated data.

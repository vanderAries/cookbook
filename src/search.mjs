// Recipe search. Also inlined into the browser script, so no imports here.

// "Żółty ser" -> "zolty ser"
export function normalize(text) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/ł/g, "l");
}

// Every word of the query has to start some word of the text
export function matchesQuery(normalizedText, query) {
  const words = normalizedText.split(/[^\p{L}\d]+/u);
  const terms = normalize(query).split(/[^\p{L}\d]+/u).filter(Boolean);
  return terms.every((term) => words.some((word) => word.startsWith(term)));
}

// Recipe search. Also inlined into the browser script, so no imports here.

const MAX_RESULTS = 8;

// "Żółty ser" -> ["zolty", "ser"]
function toWords(text) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/ł/g, "l")
    .split(/[^\p{L}\d]+/u)
    .filter(Boolean);
}

function hasTerm(text, term) {
  return toWords(text).some((word) => word.startsWith(term));
}

// Every term has to start a word in the title, the keywords or an ingredient.
// Returns [{ recipe, ingredients }], where ingredients explain a match outside the title.
export function searchRecipes(recipes, query) {
  const terms = toWords(query);
  if (!terms.length) return [];

  const results = recipes.flatMap((recipe) => {
    const name = `${recipe.title} ${recipe.keywords}`;
    const missing = terms.filter((term) => !hasTerm(name, term));
    const ingredients = recipe.ingredients.filter((item) => missing.some((term) => hasTerm(item, term)));
    const found = missing.every((term) => ingredients.some((item) => hasTerm(item, term)));
    return found ? [{ recipe, ingredients }] : [];
  });

  const byTitleFirst = (a, b) => Boolean(a.ingredients.length) - Boolean(b.ingredients.length);
  return results.sort(byTitleFirst).slice(0, MAX_RESULTS);
}

// Estimates nutrition of a recipe from the ingredient table in data/skladniki.csv.
const COLUMNS = ["kcal", "protein", "fat", "saturated", "carbs", "sugars", "freeSugars", "fibre"];

// WHO: at most 10% of energy from saturated fat and 10% from free sugars. Twice that counts as a lot.
const LIMIT = 0.1;
// Below this many grams per 100 g the food is lean anyway, whatever the share of energy
const NEGLIGIBLE = 1.5;
const RISKS = [
  { column: "saturated", kcalPerGram: 9 },
  { column: "freeSugars", kcalPerGram: 4 },
];

const toNumber = (text) => Number(text.replace(",", "."));

// Values per 100 g and the weight of each household measure, by ingredient name
export function parseNutritionTable(source) {
  const table = new Map();
  for (const line of source.trim().split(/\r?\n/).slice(1)) {
    const cells = line.split(";");
    const values = Object.fromEntries(COLUMNS.map((column, i) => [column, toNumber(cells[i + 1])]));
    const grams = { g: 1 };
    for (const measure of cells[9].split(" ").filter(Boolean)) {
      const [unit, weight] = measure.split("=");
      grams[unit] = toNumber(weight);
    }
    if ("łyżka" in grams) Object.assign(grams, { łyżeczka: grams.łyżka / 3, ml: grams.łyżka / 15 });
    for (const name of cells[0].split(", ")) table.set(name, { values, grams });
  }
  return table;
}

const middle = ({ min, max }) => (min + max) / 2;

// What the values refer to: a brick, a piece, 100 g or 250 ml; "count" is how many of them the recipe makes
function portionOf({ bricks, yield: result }) {
  if (bricks) return { label: `Kostka ${bricks.size}\u00a0ml`, count: bricks.count, grams: bricks.size };

  const amount = middle(result.amount);
  if (result.amount.unit === "g") return { label: "100\u00a0g", count: amount / 100, grams: 100, whole: true };
  if (result.amount.unit === "ml") return { label: "250\u00a0ml", count: amount / 250, grams: 250, whole: true };

  const weight = result.note.match(/(\d+) g/);
  if (result.amount.unit === "szt." && weight) return { label: "1\u00a0szt.", count: amount, grams: Number(weight[1]) };
  return null;
}

// Up to three ingredients that bring at least 15% of the given nutrient, largest first
function mainSources(parts, column, total) {
  const byName = new Map();
  for (const part of parts) byName.set(part.name, (byName.get(part.name) ?? 0) + part[column]);
  return [...byName]
    .filter(([, value]) => value >= 0.15 * total)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([name]) => name);
}

// Whole percentages of energy that always add up to 100. Fibre counts towards carbs.
function energySplit({ protein, carbs, fibre, fat }) {
  const energy = { protein: protein * 4, carbs: carbs * 4 + fibre * 2, fat: fat * 9 };
  const sum = energy.protein + energy.carbs + energy.fat;
  const split = Object.entries(energy).map(([column, kcal]) => {
    const exact = (kcal / sum) * 100;
    return { column, percent: Math.floor(exact), rest: exact % 1 };
  });

  const missing = 100 - split.reduce((total, { percent }) => total + percent, 0);
  const byRest = [...split].sort((a, b) => b.rest - a.rest);
  for (const item of byRest.slice(0, missing)) item.percent += 1;
  return split.map(({ column, percent }) => ({ column, percent }));
}

function findWarnings({ portion, total, parts }) {
  return RISKS.flatMap(({ column, kcalPerGram }) => {
    const share = (total[column] * kcalPerGram) / total.kcal;
    const per100g = (total[column] / (portion.count * portion.grams)) * 100;
    if (share <= LIMIT || per100g < NEGLIGIBLE) return [];
    return [{ column, share, high: share > 2 * LIMIT, sources: mainSources(parts, column, total[column]) }];
  });
}

// Returns { portion, total, split, warnings }; total holds the values of the whole recipe
export function estimateNutrition(recipe, table) {
  const fail = (message) => ({ nutrition: null, errors: [`${recipe.slug}.md: ${message}`] });

  const portion = portionOf(recipe);
  if (!portion) return fail('nutrition needs a yield in g, ml or "szt. | po … g"; use "makro: nie" to skip it');

  const parts = [];
  for (const { amount, name } of recipe.ingredients.flatMap((group) => group.items)) {
    if (typeof amount === "string") continue;
    const entry = table.get(name);
    if (!entry) return fail(`no "${name}" in data/skladniki.csv`);
    const weight = entry.grams[amount.unit];
    if (weight === undefined) return fail(`no weight of "${amount.unit}" for "${name}" in data/skladniki.csv`);

    const factor = (middle(amount) * weight) / 100;
    parts.push({ name, ...Object.fromEntries(COLUMNS.map((column) => [column, entry.values[column] * factor])) });
  }

  const total = Object.fromEntries(
    COLUMNS.map((column) => [column, parts.reduce((sum, part) => sum + part[column], 0)]),
  );
  const warnings = findWarnings({ portion, total, parts });
  return { nutrition: { portion, total, split: energySplit(total), warnings }, errors: [] };
}

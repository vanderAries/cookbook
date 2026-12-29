// Amounts and units. Also inlined into the browser script, so no imports here.

// Polish plural forms: [one, few, many, fraction]
export const UNITS = {
  g: ["g", "g", "g", "g"],
  kg: ["kg", "kg", "kg", "kg"],
  ml: ["ml", "ml", "ml", "ml"],
  l: ["l", "l", "l", "l"],
  cm: ["cm", "cm", "cm", "cm"],
  "szt.": ["szt.", "szt.", "szt.", "szt."],
  "opak.": ["opak.", "opak.", "opak.", "opak."],
  łyżka: ["łyżka", "łyżki", "łyżek", "łyżki"],
  łyżeczka: ["łyżeczka", "łyżeczki", "łyżeczek", "łyżeczki"],
  szczypta: ["szczypta", "szczypty", "szczypt", "szczypty"],
  garść: ["garść", "garście", "garści", "garści"],
  ząbek: ["ząbek", "ząbki", "ząbków", "ząbka"],
  pęczek: ["pęczek", "pęczki", "pęczków", "pęczka"],
  gałązka: ["gałązka", "gałązki", "gałązek", "gałązki"],
  liść: ["liść", "liście", "liści", "liścia"],
  plaster: ["plaster", "plastry", "plastrów", "plastra"],
  puszka: ["puszka", "puszki", "puszek", "puszki"],
  kostka: ["kostka", "kostki", "kostek", "kostki"],
  słoik: ["słoik", "słoiki", "słoików", "słoika"],
  butelka: ["butelka", "butelki", "butelek", "butelki"],
  blacha: ["blacha", "blachy", "blach", "blachy"],
  forma: ["forma", "formy", "form", "formy"],
};

const LARGE_UNITS = { kg: ["g", 1000], l: ["ml", 1000] };
const SMALL_UNITS = { g: "kg", ml: "l" };
const FRACTIONS = { 0.25: "¼", 0.5: "½", 0.75: "¾" };
const PLURAL_INDEX = { one: 0, few: 1, many: 2, other: 3 };
const pluralRules = new Intl.PluralRules("pl");

export function unitForm(value, unit) {
  return UNITS[unit][PLURAL_INDEX[pluralRules.select(value)]];
}

// "2–3 łyżki" -> { min: 2, max: 3, unit: "łyżka" }; null when not a known amount
export function parseAmount(text) {
  const match = text.trim().match(/^(\d+(?:[.,]\d+)?)(?:\s*[-–]\s*(\d+(?:[.,]\d+)?))?\s+(\S+)$/);
  if (!match) return null;

  const unit = Object.keys(UNITS).find((key) => UNITS[key].includes(match[3]));
  if (!unit) return null;

  const [baseUnit, ratio] = LARGE_UNITS[unit] ?? [unit, 1];
  const toNumber = (value) => Number(value.replace(",", ".")) * ratio;
  const min = toNumber(match[1]);
  const max = match[2] ? toNumber(match[2]) : min;

  return min > 0 && max >= min ? { min, max, unit: baseUnit } : null;
}

function roundTo(value, step) {
  return Math.max(step, Math.round(value / step) * step);
}

function roundForUnit(value, unit) {
  if (unit in SMALL_UNITS) return roundTo(value, value >= 100 ? 5 : value >= 10 ? 1 : 0.5);
  return roundTo(value, 0.25);
}

function formatNumber(value) {
  const whole = Math.floor(value);
  const fraction = FRACTIONS[value - whole];
  if (fraction) return `${whole || ""}${fraction}`;
  return String(Number(value.toFixed(2))).replace(".", ",");
}

// Nutrition is an estimate, so no false precision: 5 kcal steps, decimals only below 10 g
export function formatNutrient(value, unit) {
  if (unit === "kcal") return `${Math.round(value / 5) * 5}\u00a0kcal`;
  const rounded = value < 9.95 ? Number(value.toFixed(1)) : Math.round(value);
  return `${String(rounded).replace(".", ",")}\u00a0${unit}`;
}

// ({ min: 600, max: 600, unit: "g" }, 2) -> "1,2 kg"
export function formatAmount({ min, max, unit }, factor = 1) {
  const scale = (value) => (factor === 1 ? value : roundForUnit(value * factor, unit));
  let low = scale(min);
  let high = scale(max);
  let shownUnit = unit;

  if (unit in SMALL_UNITS && low >= 1000) {
    low /= 1000;
    high /= 1000;
    shownUnit = SMALL_UNITS[unit];
    // Metric decimals read better than vulgar fractions: "1,5 kg", not "1½ kg"
    const decimal = (value) => String(Number(value.toFixed(2))).replace(".", ",");
    return `${low === high ? decimal(low) : `${decimal(low)}–${decimal(high)}`}\u00a0${shownUnit}`;
  }

  const number = low === high ? formatNumber(low) : `${formatNumber(low)}–${formatNumber(high)}`;
  return `${number}\u00a0${unitForm(high, shownUnit)}`;
}

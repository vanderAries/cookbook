import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { inline } from "../src/markdown.mjs";
import { checkBook, parseRecipe } from "../src/parse.mjs";
import { formatAmount, parseAmount } from "../src/quantity.mjs";

const example = readFileSync(new URL("../examples/ragu-bolonskie.md", import.meta.url), "utf8").replace(/\r\n/g, "\n");
const errorsOf = (source) => parseRecipe(source, "test").errors.join("\n");
const plain = (text, factor) => formatAmount(parseAmount(text), factor).replace("\u00a0", " ");

test("amounts are parsed in any plural form", () => {
  assert.deepEqual(parseAmount("2–3 łyżki"), { min: 2, max: 3, unit: "łyżka" });
  assert.deepEqual(parseAmount("1,5 kg"), { min: 1500, max: 1500, unit: "g" });
  assert.equal(parseAmount("2 szklanki"), null);
  assert.equal(parseAmount("trochę"), null);
});

test("scaled amounts use Polish plurals and readable numbers", () => {
  assert.equal(plain("1 łyżka", 0.5), "½ łyżki");
  assert.equal(plain("1 łyżka", 2), "2 łyżki");
  assert.equal(plain("2 ząbki", 3), "6 ząbków");
  assert.equal(plain("3 łyżki", 0.5), "1½ łyżki");
  assert.equal(plain("1–2 łyżki", 2), "2–4 łyżki");
  assert.equal(plain("600 g", 2), "1,2 kg");
  assert.equal(plain("1,5 kg", 1), "1,5 kg");
  assert.equal(plain("1,5 kg", 0.5), "750 g");
});

test("a valid recipe has no errors", () => {
  const { recipe, errors } = parseRecipe(example, "ragu-bolonskie");
  assert.deepEqual(errors, []);
  assert.deepEqual(recipe.bricks, { count: 8, size: 250, type: "sos" });
  assert.equal(recipe.ingredients.length, 2);
  assert.equal(recipe.steps.length, 5);
});

test("format violations are reported", () => {
  assert.match(errorsOf(example.replace("tytul:", "nazwa:")), /unknown field "nazwa"[\s\S]*missing field "tytul"/);
  assert.match(errorsOf(example.replace("200 g | cebula", "2 szklanki | cebula")), /unknown amount "2 szklanki"/);
  assert.match(errorsOf(example.replace("- Trwałość:", "- Termin:")), /needs "Trwałość"[\s\S]*unknown item/);
  assert.match(errorsOf(example.replace("## Mrożenie", "## Mrozenie")), /unknown section "Mrozenie"/);
  assert.match(errorsOf(example.replace("{100 ml}", "{trochę}")), /unknown amount in step/);
  assert.match(errorsOf(example.replace("kostki: 8 x 250 ml\n", "")), /needs "kostki"/);
});

test("links to missing recipes are reported", () => {
  const { recipe } = parseRecipe(example, "ragu-bolonskie");
  assert.deepEqual(checkBook([recipe], [{ id: "mrozenie" }]), [
    'ragu-bolonskie.md: link to a missing recipe "ryz-basmati"',
  ]);
});

test("inline text is escaped", () => {
  assert.equal(inline("**A** <b> & 1"), "<strong>A</strong> &lt;b&gt; &amp; 1");
});

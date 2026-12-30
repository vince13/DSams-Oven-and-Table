/**
 * Build src/data/catalogue-approved-descriptions.ts from src/data/products.ts
 * with demonstration wording removed (does not rewrite products.ts).
 */
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
await import(path.join(root, "tests/register-ts.mjs"));

const { demoProducts } = await import(path.join(root, "src/data/products.ts"));

function clean(text) {
  let out = text;
  const replacements = [
    [/\bOur sample party-style jollof\b/g, "Our party-style jollof"],
    [/\bA generous plate of sample jollof rice\b/g, "A generous plate of jollof rice"],
    [/\bA colourful sample pan of fried rice\b/g, "A colourful pan of fried rice"],
    [/\bA balanced sample bowl\b/g, "A balanced bowl"],
    [/\bthis comforting sample bowl\b/g, "this comforting bowl"],
    [/\bA generous sample plate\b/g, "A generous plate"],
    [/\bA sample fish-and-chips plate\b/g, "A fish-and-chips plate"],
    [/\bA simple sample breakfast\b/g, "A simple breakfast"],
    [/\bsample menu availability\b/gi, "Subject to daily availability"],
    [/\bSample serves\b/g, "Serves"],
    [/\bA demo sharing platter\b/g, "A sharing platter"],
    [/\bA demo sharing selection\b/g, "A sharing selection"],
    [/\bA sample sharing collection\b/g, "A sharing collection"],
    [/\bThe image illustrates a plating idea, not the full family portion\./g, "Portions and plating may vary."],
    [/\bsample selection\b/gi, "rotating selection"],
    [/\bsample category\b/gi, "celebration cake"],
    [/\bthis sample\b/gi, "this"],
    [/\ba sample\b/gi, "a"],
    [/\bsample /gi, ""],
  ];
  for (const [pattern, replacement] of replacements) {
    out = out.replace(pattern, replacement);
  }
  out = out.replace(/\ba bakery\b/g, "A bakery");
  out = out.replace(/\ba bakery cookie\b/g, "A bakery cookie");
  return out.trim();
}

const entries = demoProducts.map((product) => ({
  slug: product.slug,
  shortDescription: clean(product.shortDescription),
  description: clean(product.description),
  availabilityNote: product.availabilityNote ? clean(product.availabilityNote) : undefined,
  servingNote: product.servingNote ? clean(product.servingNote) : undefined,
  galleryNote: product.galleryNote ? clean(product.galleryNote) : undefined,
}));

const outPath = path.join(root, "src/data/catalogue-approved-descriptions.ts");
const body = `/** Owner-approved catalogue wording by website slug. Overrides stale BOMI import copy on the connected storefront. */
export interface CatalogueApprovedDescription {
  shortDescription: string;
  description: string;
  availabilityNote?: string;
  servingNote?: string;
  galleryNote?: string;
}

export const catalogueApprovedDescriptions: Record<string, CatalogueApprovedDescription> = ${JSON.stringify(
  Object.fromEntries(
    entries.map((e) => [
      e.slug,
      {
        shortDescription: e.shortDescription,
        description: e.description,
        ...(e.availabilityNote ? { availabilityNote: e.availabilityNote } : {}),
        ...(e.servingNote ? { servingNote: e.servingNote } : {}),
        ...(e.galleryNote ? { galleryNote: e.galleryNote } : {}),
      },
    ]),
  ),
  null,
  2,
)};
`;

writeFileSync(outPath, body);
console.log("Wrote", outPath, "entries:", entries.length);
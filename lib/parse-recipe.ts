import { Recipe, RecipeStep } from "./types";

/**
 * Extracts a schema.org Recipe from a page's JSON-LD blocks.
 * Most recipe sites embed this markup for search engines, which makes it a
 * far more reliable source than scraping the visible HTML.
 */

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type JsonLd = any;

const ENTITIES: Record<string, string> = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#39;": "'",
  "&#x27;": "'",
  "&nbsp;": " ",
  "&#8217;": "’",
  "&#8216;": "‘",
  "&#8220;": "“",
  "&#8221;": "”",
  "&#176;": "°",
  "&deg;": "°",
  "&frac12;": "½",
  "&frac14;": "¼",
  "&frac34;": "¾",
};

function decodeEntities(text: string): string {
  return text
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, code) =>
      String.fromCharCode(parseInt(code, 16))
    )
    .replace(/&[a-zA-Z]+\d*;|&#\w+;/g, (m) => ENTITIES[m] ?? m);
}

function cleanText(value: unknown): string {
  if (typeof value !== "string") return "";
  return decodeEntities(value.replace(/<[^>]*>/g, "")).replace(/\s+/g, " ").trim();
}

/** Converts an ISO 8601 duration (PT1H30M) into "1 hr 30 min". */
function humanizeDuration(iso: unknown): string | undefined {
  if (typeof iso !== "string") return undefined;
  const match = iso.match(/^P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?/);
  if (!match) return undefined;
  const [, days, hours, minutes] = match.map((n) => (n ? Number(n) : 0));
  const parts: string[] = [];
  if (days) parts.push(`${days} day${days > 1 ? "s" : ""}`);
  if (hours) parts.push(`${hours} hr`);
  if (minutes) parts.push(`${minutes} min`);
  return parts.length ? parts.join(" ") : undefined;
}

function firstString(value: JsonLd): string | undefined {
  if (typeof value === "string") return cleanText(value) || undefined;
  if (Array.isArray(value)) {
    for (const v of value) {
      const s = firstString(v);
      if (s) return s;
    }
    return undefined;
  }
  if (value && typeof value === "object") {
    return firstString(value.name ?? value.url ?? value["@id"]);
  }
  return undefined;
}

function extractImage(value: JsonLd): string | undefined {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value.length ? extractImage(value[0]) : undefined;
  if (value && typeof value === "object") return extractImage(value.url ?? value.contentUrl);
  return undefined;
}

function isRecipeNode(node: JsonLd): boolean {
  if (!node || typeof node !== "object") return false;
  const type = node["@type"];
  if (typeof type === "string") return type.toLowerCase() === "recipe";
  if (Array.isArray(type)) return type.some((t) => String(t).toLowerCase() === "recipe");
  return false;
}

/** Walks a parsed JSON-LD document (including @graph and nested arrays) for a Recipe node. */
function findRecipeNode(doc: JsonLd): JsonLd | undefined {
  if (!doc) return undefined;
  if (isRecipeNode(doc)) return doc;
  if (Array.isArray(doc)) {
    for (const item of doc) {
      const found = findRecipeNode(item);
      if (found) return found;
    }
    return undefined;
  }
  if (typeof doc === "object" && doc["@graph"]) return findRecipeNode(doc["@graph"]);
  return undefined;
}

function extractSteps(instructions: JsonLd, section?: string): RecipeStep[] {
  if (!instructions) return [];
  if (typeof instructions === "string") {
    // Some sites cram all instructions into one HTML string; split on sentences-ish breaks.
    return cleanText(instructions)
      .split(/(?:\r?\n)+|(?<=\.)\s{2,}/)
      .map((t) => t.trim())
      .filter(Boolean)
      .map((text) => ({ section, text }));
  }
  if (Array.isArray(instructions)) {
    return instructions.flatMap((item) => extractSteps(item, section));
  }
  if (typeof instructions === "object") {
    const type = String(instructions["@type"] ?? "").toLowerCase();
    if (type === "howtosection") {
      const name = cleanText(instructions.name) || section;
      return extractSteps(instructions.itemListElement, name);
    }
    const text = cleanText(instructions.text ?? instructions.name);
    return text ? [{ section, text }] : [];
  }
  return [];
}

export function parseRecipeFromHtml(html: string, sourceUrl: string): Recipe | null {
  const scripts = [
    ...html.matchAll(
      /<script[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi
    ),
  ].map(([, raw]) => raw);
  return parseRecipeFromJsonLdStrings(scripts, sourceUrl);
}

/**
 * Parses from raw JSON-LD block contents. Used directly by the browser
 * extension, which reads <script type="application/ld+json"> tags from the
 * live DOM instead of fetching HTML server-side.
 */
export function parseRecipeFromJsonLdStrings(
  blocks: string[],
  sourceUrl: string
): Recipe | null {
  for (const raw of blocks) {
    let doc: JsonLd;
    try {
      doc = JSON.parse(raw.trim());
    } catch {
      // Some sites emit invalid JSON with literal newlines inside strings; try a light repair.
      try {
        doc = JSON.parse(raw.replace(/[\r\n\t]/g, " ").trim());
      } catch {
        continue;
      }
    }

    const node = findRecipeNode(doc);
    if (!node) continue;

    const ingredients = (
      Array.isArray(node.recipeIngredient)
        ? node.recipeIngredient
        : Array.isArray(node.ingredients)
          ? node.ingredients
          : []
    )
      .map(cleanText)
      .filter(Boolean);

    const steps = extractSteps(node.recipeInstructions);
    if (!ingredients.length || !steps.length) continue;

    let sourceName: string | undefined;
    try {
      sourceName = new URL(sourceUrl).hostname.replace(/^www\./, "");
    } catch {
      sourceName = undefined;
    }

    return {
      title: firstString(node.name) ?? "Untitled recipe",
      description: firstString(node.description),
      author: firstString(node.author),
      image: extractImage(node.image),
      yield: firstString(node.recipeYield),
      prepTime: humanizeDuration(node.prepTime),
      cookTime: humanizeDuration(node.cookTime),
      totalTime: humanizeDuration(node.totalTime),
      ingredients,
      steps,
      sourceUrl,
      sourceName,
    };
  }

  return null;
}

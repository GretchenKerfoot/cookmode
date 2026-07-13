import { NextRequest, NextResponse } from "next/server";
import { parseRecipeFromHtml } from "@/lib/parse-recipe";

const FETCH_TIMEOUT_MS = 10_000;

export async function POST(request: NextRequest) {
  let url: string;
  try {
    ({ url } = await request.json());
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  let parsed: URL;
  try {
    parsed = new URL(url);
    if (!/^https?:$/.test(parsed.protocol)) throw new Error();
  } catch {
    return NextResponse.json(
      { error: "That doesn't look like a valid URL." },
      { status: 400 }
    );
  }

  let html: string;
  try {
    const response = await fetch(parsed.toString(), {
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      headers: {
        // Recipe sites often block generic bot user agents.
        "User-Agent":
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
        Accept: "text/html,application/xhtml+xml",
        "Accept-Language": "en-US,en;q=0.9",
      },
    });
    if (!response.ok) {
      const blocked = [402, 403, 429].includes(response.status);
      return NextResponse.json(
        {
          error: blocked
            ? "This site blocks automated readers, so we can't fetch it. Try a recipe from another site."
            : `Couldn't load that page (HTTP ${response.status}).`,
        },
        { status: 422 }
      );
    }
    html = await response.text();
  } catch {
    return NextResponse.json(
      { error: "Couldn't reach that site. Check the URL and try again." },
      { status: 422 }
    );
  }

  const recipe = parseRecipeFromHtml(html, parsed.toString());
  if (!recipe) {
    return NextResponse.json(
      {
        error:
          "No recipe found on that page. It may not have structured recipe data, or it may be behind a paywall.",
      },
      { status: 422 }
    );
  }

  return NextResponse.json({ recipe });
}

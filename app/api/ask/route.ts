import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { Recipe } from "@/lib/types";

export async function POST(request: NextRequest) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json(
      { error: "Q&A isn't configured on this deployment." },
      { status: 503 }
    );
  }

  let question: string;
  let recipe: Recipe;
  try {
    ({ question, recipe } = await request.json());
    if (!question?.trim() || !recipe?.title) throw new Error();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const recipeContext = [
    `Title: ${recipe.title}`,
    recipe.yield && `Yield: ${recipe.yield}`,
    recipe.totalTime && `Total time: ${recipe.totalTime}`,
    "",
    "Ingredients:",
    ...recipe.ingredients.map((i) => `- ${i}`),
    "",
    "Steps:",
    ...recipe.steps.map(
      (s, i) => `${i + 1}. ${s.section ? `[${s.section}] ` : ""}${s.text}`
    ),
  ]
    .filter((line): line is string => typeof line === "string")
    .join("\n");

  const client = new Anthropic();

  try {
    const response = await client.messages.create({
      model: "claude-opus-4-8",
      max_tokens: 1024,
      system:
        "You are a helpful cooking assistant. The user is actively cooking the recipe below and has a quick question. " +
        "Answer in 1-2 short sentences — they're reading this on a screen with messy hands. " +
        "Ground your answer in the recipe; general cooking knowledge (substitutions, techniques, food safety) is fine when the recipe doesn't say. " +
        "If you genuinely can't answer, say so briefly.\n\n" +
        `<recipe>\n${recipeContext}\n</recipe>`,
      messages: [{ role: "user", content: question.trim() }],
    });

    const answer = response.content
      .filter((block) => block.type === "text")
      .map((block) => block.text)
      .join("")
      .trim();

    return NextResponse.json({ answer });
  } catch (error) {
    if (error instanceof Anthropic.APIError) {
      return NextResponse.json(
        { error: "Couldn't get an answer right now. Try again in a moment." },
        { status: 502 }
      );
    }
    throw error;
  }
}

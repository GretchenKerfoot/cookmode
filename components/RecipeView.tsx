"use client";

import { Recipe } from "@/lib/types";
import AskBox from "@/components/AskBox";

export default function RecipeView({
  recipe,
  onStartCooking,
  onReset,
  showAsk = true,
  headerExtra,
}: {
  recipe: Recipe;
  onStartCooking: () => void;
  onReset: () => void;
  /** The Q&A box needs the web app's API — the extension turns it off. */
  showAsk?: boolean;
  /** Extra content next to the Start cooking button (e.g. send-to-phone QR). */
  headerExtra?: React.ReactNode;
}) {
  const meta = [
    recipe.yield && `Serves: ${recipe.yield}`,
    recipe.prepTime && `Prep: ${recipe.prepTime}`,
    recipe.cookTime && `Cook: ${recipe.cookTime}`,
    recipe.totalTime && `Total: ${recipe.totalTime}`,
  ].filter(Boolean) as string[];

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-10">
      <button
        onClick={onReset}
        className="text-sm text-muted transition hover:text-foreground"
      >
        ← Try another recipe
      </button>

      <header className="mt-6">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          {recipe.title}
        </h1>
        <p className="mt-2 text-sm text-muted">
          {recipe.author && <span>{recipe.author} · </span>}
          <a
            href={recipe.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-border underline-offset-4 hover:text-accent"
          >
            {recipe.sourceName ?? "Original recipe"}
          </a>
        </p>
        {meta.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-2">
            {meta.map((m) => (
              <li
                key={m}
                className="rounded-full bg-accent-soft px-3 py-1 text-sm text-foreground/80"
              >
                {m}
              </li>
            ))}
          </ul>
        )}
      </header>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <button
          onClick={onStartCooking}
          className="rounded-xl bg-accent px-6 py-4 text-lg font-medium text-white shadow-sm transition hover:opacity-90"
        >
          Start cooking →
        </button>
        {headerExtra}
      </div>

      <section className="mt-10 grid gap-10 sm:grid-cols-[1fr_1.6fr]">
        <div>
          <h2 className="text-lg font-semibold">Ingredients</h2>
          <ul className="mt-4 space-y-2.5">
            {recipe.ingredients.map((ing, i) => (
              <li key={i} className="flex gap-2 text-[15px] leading-snug">
                <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                {ing}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-lg font-semibold">Steps</h2>
          <ol className="mt-4 space-y-5">
            {recipe.steps.map((step, i) => (
              <li key={i} className="flex gap-4">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent-soft text-sm font-semibold text-accent">
                  {i + 1}
                </span>
                <div>
                  {step.section &&
                    (i === 0 || recipe.steps[i - 1].section !== step.section) && (
                      <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted">
                        {step.section}
                      </p>
                    )}
                  <p className="text-[15px] leading-relaxed">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {showAsk && <AskBox recipe={recipe} />}
    </main>
  );
}

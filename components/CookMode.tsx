"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Recipe } from "@/lib/types";

/**
 * Full-screen, one-step-at-a-time cooking view.
 * Designed for a counter-top device and messy hands: huge type,
 * whole-screen tap targets, spacebar/arrow navigation, and a screen
 * wake lock so the display doesn't sleep mid-recipe.
 */
export default function CookMode({
  recipe,
  onExit,
}: {
  recipe: Recipe;
  onExit: () => void;
}) {
  const [index, setIndex] = useState(0);
  const [showIngredients, setShowIngredients] = useState(false);
  const wakeLockRef = useRef<WakeLockSentinel | null>(null);

  const total = recipe.steps.length;
  const done = index >= total;
  const step = recipe.steps[Math.min(index, total - 1)];

  const next = useCallback(
    () => setIndex((i) => Math.min(i + 1, total)),
    [total]
  );
  const prev = useCallback(() => setIndex((i) => Math.max(i - 1, 0)), []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === " " || e.key === "ArrowRight" || e.key === "PageDown") {
        e.preventDefault();
        next();
      } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
        e.preventDefault();
        prev();
      } else if (e.key === "Escape") {
        onExit();
      } else if (e.key.toLowerCase() === "i") {
        setShowIngredients((s) => !s);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev, onExit]);

  // Keep the screen awake while cooking; re-acquire when the tab regains focus.
  useEffect(() => {
    async function acquire() {
      try {
        wakeLockRef.current = await navigator.wakeLock?.request("screen");
      } catch {
        // Wake lock is best-effort (unsupported browsers, low battery).
      }
    }
    function onVisibility() {
      if (document.visibilityState === "visible") acquire();
    }
    acquire();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      wakeLockRef.current?.release().catch(() => {});
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-background">
      {/* Progress bar */}
      <div className="h-1.5 w-full bg-border">
        <div
          className="h-full bg-accent transition-all duration-300"
          style={{ width: `${(Math.min(index, total) / total) * 100}%` }}
        />
      </div>

      {/* Top bar */}
      <div className="flex items-center justify-between px-5 py-4">
        <button
          onClick={onExit}
          className="rounded-lg px-3 py-2 text-sm text-muted transition hover:bg-accent-soft hover:text-foreground"
        >
          ✕ Exit
        </button>
        <p className="text-sm font-medium text-muted">
          {done ? "Done!" : `Step ${index + 1} of ${total}`}
        </p>
        <button
          onClick={() => setShowIngredients((s) => !s)}
          className="rounded-lg px-3 py-2 text-sm text-muted transition hover:bg-accent-soft hover:text-foreground"
        >
          Ingredients
        </button>
      </div>

      {/* Step content — the whole area is a tap target */}
      <div className="relative flex flex-1 items-center justify-center overflow-hidden px-8">
        {/* Tap zones: left quarter = back, rest = forward */}
        <button
          aria-label="Previous step"
          onClick={prev}
          className="absolute inset-y-0 left-0 w-1/4 cursor-w-resize"
        />
        <button
          aria-label="Next step"
          onClick={next}
          className="absolute inset-y-0 right-0 w-3/4 cursor-e-resize"
        />

        {done ? (
          <div className="pointer-events-none text-center">
            <p className="text-6xl">🍽️</p>
            <h2 className="mt-6 text-4xl font-semibold">That&apos;s it — enjoy!</h2>
            <p className="mt-4 text-lg text-muted">{recipe.title}</p>
          </div>
        ) : (
          <div className="pointer-events-none w-full max-w-3xl text-center">
            {step.section && (
              <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-accent">
                {step.section}
              </p>
            )}
            <p className="text-3xl font-medium leading-snug sm:text-4xl sm:leading-snug">
              {step.text}
            </p>
          </div>
        )}
      </div>

      {/* Bottom hint */}
      <p className="pb-5 text-center text-sm text-muted">
        {done
          ? "Press Esc to go back to the recipe"
          : "Space or tap to continue · ← to go back · I for ingredients"}
      </p>

      {/* Ingredients slide-over */}
      {showIngredients && (
        <div className="absolute inset-0 z-10 flex">
          <button
            aria-label="Close ingredients"
            onClick={() => setShowIngredients(false)}
            className="flex-1 bg-foreground/20"
          />
          <div className="w-full max-w-sm overflow-y-auto border-l border-border bg-card p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Ingredients</h2>
              <button
                onClick={() => setShowIngredients(false)}
                className="rounded-lg px-2 py-1 text-sm text-muted hover:bg-accent-soft"
              >
                ✕
              </button>
            </div>
            <ul className="mt-4 space-y-3">
              {recipe.ingredients.map((ing, i) => (
                <li key={i} className="flex gap-2 leading-snug">
                  <span className="mt-[8px] h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                  {ing}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}

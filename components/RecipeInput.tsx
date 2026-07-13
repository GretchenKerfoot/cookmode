"use client";

import { useState } from "react";
import { Recipe } from "@/lib/types";

export default function RecipeInput({
  onRecipe,
  initialError = null,
}: {
  onRecipe: (recipe: Recipe) => void;
  initialError?: string | null;
}) {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(initialError);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!url.trim() || loading) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/parse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: url.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Something went wrong. Try another URL.");
        return;
      }
      onRecipe(data.recipe);
    } catch {
      setError("Something went wrong. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-16">
      <div className="w-full max-w-xl text-center">
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
          Cook<span className="text-accent">Mode</span>
        </h1>
        <p className="mt-4 text-lg text-muted">
          Paste any recipe link. Get a clean, kitchen-friendly version — big
          type, one step at a time, no ads, no life story.
        </p>

        <form onSubmit={handleSubmit} className="mt-10 flex gap-2">
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://example.com/best-banana-bread"
            required
            className="min-w-0 flex-1 rounded-xl border border-border bg-card px-4 py-3 text-base shadow-sm outline-none placeholder:text-muted/60 focus:border-accent"
          />
          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-accent px-5 py-3 font-medium text-white shadow-sm transition hover:opacity-90 disabled:opacity-50"
          >
            {loading ? "Reading…" : "Cook it"}
          </button>
        </form>

        {error && (
          <p className="mt-4 rounded-lg bg-accent-soft px-4 py-3 text-sm text-accent">
            {error}
          </p>
        )}

        <p className="mt-10 text-sm text-muted">
          Works with most recipe sites — food blogs, BBC Good Food, Budget
          Bytes, Sally&apos;s Baking Addiction, and more.
        </p>
      </div>
    </main>
  );
}

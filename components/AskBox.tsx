"use client";

import { useState } from "react";
import { Recipe } from "@/lib/types";

export default function AskBox({ recipe }: { recipe: Recipe }) {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!question.trim() || loading) return;
    setLoading(true);
    setError(null);
    setAnswer(null);
    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: question.trim(), recipe }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Something went wrong.");
        return;
      }
      setAnswer(data.answer);
    } catch {
      setError("Something went wrong. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="mt-12 rounded-2xl border border-border bg-card p-6">
      <h2 className="text-lg font-semibold">Ask about this recipe</h2>
      <p className="mt-1 text-sm text-muted">
        Substitutions, techniques, timing — get a quick answer without leaving
        the recipe.
      </p>
      <form onSubmit={handleSubmit} className="mt-4 flex gap-2">
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Can I use frozen spinach instead?"
          className="min-w-0 flex-1 rounded-xl border border-border bg-background px-4 py-2.5 text-[15px] outline-none placeholder:text-muted/60 focus:border-accent"
        />
        <button
          type="submit"
          disabled={loading}
          className="rounded-xl bg-accent px-4 py-2.5 text-sm font-medium text-white transition hover:opacity-90 disabled:opacity-50"
        >
          {loading ? "Thinking…" : "Ask"}
        </button>
      </form>
      {answer && (
        <p className="mt-4 rounded-xl bg-accent-soft px-4 py-3 text-[15px] leading-relaxed">
          {answer}
        </p>
      )}
      {error && (
        <p className="mt-4 text-sm text-accent">{error}</p>
      )}
    </section>
  );
}

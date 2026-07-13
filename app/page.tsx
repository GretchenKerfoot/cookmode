"use client";

import { useEffect, useState } from "react";
import { Recipe } from "@/lib/types";
import RecipeInput from "@/components/RecipeInput";
import RecipeView from "@/components/RecipeView";
import CookMode from "@/components/CookMode";

export default function Home() {
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [cooking, setCooking] = useState(false);
  const [autoLoading, setAutoLoading] = useState(false);
  const [autoError, setAutoError] = useState<string | null>(null);

  // Handoff entry point: /?url=<recipe-url> parses immediately.
  // Used by the extension's send-to-phone QR code.
  useEffect(() => {
    const url = new URLSearchParams(window.location.search).get("url");
    if (!url) return;
    setAutoLoading(true);
    fetch("/api/parse", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
    })
      .then(async (res) => {
        const data = await res.json();
        if (res.ok) setRecipe(data.recipe);
        else setAutoError(data.error ?? "Couldn't load that recipe.");
      })
      .catch(() => setAutoError("Couldn't load that recipe."))
      .finally(() => {
        setAutoLoading(false);
        window.history.replaceState(null, "", "/");
      });
  }, []);

  if (autoLoading) {
    return (
      <main className="flex flex-1 items-center justify-center px-6">
        <p className="animate-pulse text-lg text-muted">
          Getting your recipe ready…
        </p>
      </main>
    );
  }

  if (recipe && cooking) {
    return <CookMode recipe={recipe} onExit={() => setCooking(false)} />;
  }

  if (recipe) {
    return (
      <RecipeView
        recipe={recipe}
        onStartCooking={() => setCooking(true)}
        onReset={() => setRecipe(null)}
      />
    );
  }

  return <RecipeInput onRecipe={setRecipe} initialError={autoError} />;
}

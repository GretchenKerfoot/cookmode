"use client";

import { useState } from "react";
import { Recipe } from "@/lib/types";
import RecipeInput from "@/components/RecipeInput";
import RecipeView from "@/components/RecipeView";
import CookMode from "@/components/CookMode";

export default function Home() {
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [cooking, setCooking] = useState(false);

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

  return <RecipeInput onRecipe={setRecipe} />;
}

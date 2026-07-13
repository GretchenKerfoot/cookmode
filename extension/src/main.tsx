import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { Recipe } from "@/lib/types";
import RecipeView from "@/components/RecipeView";
import CookMode from "@/components/CookMode";
import SendToPhone from "./SendToPhone";
import "./styles.css";

interface PendingSource {
  url: string;
  title: string;
}

function NoRecipe({ source }: { source: PendingSource | null }) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 text-center">
      <h1 className="text-3xl font-semibold">No recipe found on that page</h1>
      <p className="mt-4 max-w-md text-muted">
        {source?.title ? `“${source.title}” doesn't` : "That page doesn't"}{" "}
        include structured recipe data, so CookMode can&apos;t read it. Try the
        recipe&apos;s main page rather than a category or search page.
      </p>
      {source?.url && (
        <a
          href={source.url}
          className="mt-6 rounded-xl border border-border bg-card px-5 py-3 text-sm font-medium transition hover:border-accent"
        >
          Back to the original page
        </a>
      )}
    </main>
  );
}

function App() {
  const [loaded, setLoaded] = useState(false);
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [source, setSource] = useState<PendingSource | null>(null);
  const [cooking, setCooking] = useState(false);

  useEffect(() => {
    chrome.storage.local
      .get(["pendingRecipe", "pendingSource"])
      .then(({ pendingRecipe, pendingSource }) => {
        setRecipe(pendingRecipe ?? null);
        setSource(pendingSource ?? null);
        setLoaded(true);
      });
  }, []);

  if (!loaded) return null;
  if (!recipe) return <NoRecipe source={source} />;

  if (cooking) {
    return <CookMode recipe={recipe} onExit={() => setCooking(false)} />;
  }

  return (
    <RecipeView
      recipe={recipe}
      onStartCooking={() => setCooking(true)}
      onReset={() => window.close()}
      showAsk={false}
      headerExtra={<SendToPhone sourceUrl={recipe.sourceUrl} />}
    />
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);

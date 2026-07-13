import { parseRecipeFromJsonLdStrings } from "@/lib/parse-recipe";

/**
 * Runs inside the page when the user clicks the extension icon.
 * Reading JSON-LD from the live DOM means sites that block server-side
 * fetches (e.g. AllRecipes) still work — the page is already loaded.
 */
function extractFromPage() {
  return {
    blocks: Array.from(
      document.querySelectorAll('script[type="application/ld+json"]')
    ).map((s) => s.textContent ?? ""),
    url: location.href,
    title: document.title,
  };
}

chrome.action.onClicked.addListener(async (tab) => {
  if (!tab.id || !tab.url || !/^https?:/.test(tab.url)) return;

  const [injection] = await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: extractFromPage,
  });

  const extracted = injection?.result;
  const recipe = extracted
    ? parseRecipeFromJsonLdStrings(extracted.blocks, extracted.url)
    : null;

  await chrome.storage.local.set({
    pendingRecipe: recipe,
    pendingSource: {
      url: extracted?.url ?? tab.url,
      title: extracted?.title ?? tab.title ?? "",
    },
  });

  await chrome.tabs.create({ url: chrome.runtime.getURL("cook.html") });
});

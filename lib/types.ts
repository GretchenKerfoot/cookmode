export interface RecipeStep {
  /** Optional section heading, e.g. "For the sauce" */
  section?: string;
  text: string;
}

export interface Recipe {
  title: string;
  description?: string;
  author?: string;
  image?: string;
  yield?: string;
  prepTime?: string;
  cookTime?: string;
  totalTime?: string;
  ingredients: string[];
  steps: RecipeStep[];
  sourceUrl: string;
  sourceName?: string;
}

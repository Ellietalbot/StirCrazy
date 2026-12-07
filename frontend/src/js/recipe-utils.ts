import type { Recipe } from "./types.mjs";

type TimedRecipe = Pick<Recipe, "prepTime" | "cookTime">;

function validateMinutes(minutes: number, field: string): void {
  if (!Number.isSafeInteger(minutes) || minutes < 0) {
    throw new RangeError(`${field} must be a non-negative whole number of minutes.`);
  }
}

function validateServings(servings: number, field: string): void {
  if (!Number.isSafeInteger(servings) || servings < 1) {
    throw new RangeError(`${field} must be a positive whole number.`);
  }
}

export function calculateTotalCookTime(recipe: TimedRecipe): number {
  validateMinutes(recipe.prepTime, "prepTime");
  validateMinutes(recipe.cookTime, "cookTime");

  const totalTime = recipe.prepTime + recipe.cookTime;
  validateMinutes(totalTime, "totalTime");
  return totalTime;
}

export function formatTimeInHoursAndMinutes(minutes: number): string {
  validateMinutes(minutes, "minutes");

  if (minutes <= 60) {
    return `${minutes} ${minutes === 1 ? "minute" : "minutes"}`;
  }

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  const hourText = `${hours} ${hours === 1 ? "hour" : "hours"}`;

  if (remainingMinutes === 0) {
    return hourText;
  }

  const minuteText = `${remainingMinutes} ${remainingMinutes === 1 ? "minute" : "minutes"}`;
  return `${hourText}, ${minuteText}`;
}

export function scaleRecipe(recipe: Recipe, targetServings: number): Recipe {
  validateServings(recipe.servings, "recipe.servings");
  validateServings(targetServings, "targetServings");

  const scaleFactor = targetServings / recipe.servings;
  return {
    ...recipe,
    servings: targetServings,
    totalTime: calculateTotalCookTime(recipe),
    ingredients: recipe.ingredients.map((ingredient) => {
      if (!Number.isFinite(ingredient.quantity) || ingredient.quantity < 0) {
        throw new RangeError("Ingredient quantities must be non-negative finite numbers.");
      }
      return {
        ...ingredient,
        quantity: ingredient.quantity * scaleFactor,
      };
    }),
  };
}

import type { Recipe, RecipeResponse } from "./types.mjs";

type TimedRecipe = Pick<Recipe, "prepTimeMinutes" | "cookTimeMinutes">;

const tagTypes = new Set<string>([
  "cuisine",
  "mealType",
  "dietary",
  "occasion",
  "course",
  "method",
]);
const quantityTokenPattern =
  /\(|\)|\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:\.\d+)?|\.\d+/g;
const parentheticalUnitPattern =
  /^\s*(?:cups?|tablespoons?|tbsps?|teaspoons?|tsps?|ounces?|oz|pounds?|lbs?|grams?|g|kilograms?|kg|milliliters?|ml|liters?|l|pints?|quarts?|gallons?|pinches?|dashes?|cans?|eggs?|cloves?|slices?|packages?|pkgs?|sticks?|bunches?|heads?|large|medium|small|bags?|boxes|bottles?|jars?|pieces?|stalks?|sprigs?|leaves?|sheets?)\b/i;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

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

function isIngredient(value: unknown): boolean {
  return (
    isRecord(value) &&
    typeof value.amount === "string" &&
    typeof value.ingredient === "string"
  );
}

function isTag(value: unknown): boolean {
  return (
    isRecord(value) &&
    typeof value.name === "string" &&
    (value.tagType === undefined ||
      (typeof value.tagType === "string" && tagTypes.has(value.tagType)))
  );
}

export function isRecipeResponse(value: unknown): value is RecipeResponse {
  return (
    isRecord(value) &&
    typeof value._id === "string" &&
    typeof value.name === "string" &&
    (value.image === undefined || typeof value.image === "string") &&
    (value.authorId === undefined || typeof value.authorId === "string") &&
    (value.authorName === undefined || typeof value.authorName === "string") &&
    (value.description === undefined || typeof value.description === "string") &&
    Number.isSafeInteger(value.servings) &&
    Number(value.servings) >= 1 &&
    Number.isSafeInteger(value.prepTimeMinutes) &&
    Number(value.prepTimeMinutes) >= 0 &&
    Number.isSafeInteger(value.cookTimeMinutes) &&
    Number(value.cookTimeMinutes) >= 0 &&
    Array.isArray(value.ingredients) &&
    value.ingredients.every(isIngredient) &&
    Array.isArray(value.instructions) &&
    value.instructions.every((instruction) => typeof instruction === "string") &&
    Array.isArray(value.tags) &&
    value.tags.every(isTag) &&
    (value.visibility === "public" || value.visibility === "private") &&
    typeof value.createdAt === "string" &&
    (value.updatedAt === undefined || typeof value.updatedAt === "string") &&
    Number.isSafeInteger(value.totalTimeMinutes) &&
    Number(value.totalTimeMinutes) >= 0 &&
    typeof value.totalTime === "string"
  );
}

export function parseRecipeResponseArray(value: unknown): RecipeResponse[] {
  if (!Array.isArray(value) || !value.every(isRecipeResponse)) {
    throw new TypeError("The recipes endpoint did not return valid recipe data.");
  }
  return value;
}

export function calculateTotalCookTime(recipe: TimedRecipe): number {
  validateMinutes(recipe.prepTimeMinutes, "prepTimeMinutes");
  validateMinutes(recipe.cookTimeMinutes, "cookTimeMinutes");

  const totalTime = recipe.prepTimeMinutes + recipe.cookTimeMinutes;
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

function parseQuantity(value: string): number | null {
  const mixedNumber = /^(\d+)\s+(\d+)\/(\d+)$/.exec(value);
  if (mixedNumber) {
    const denominator = Number(mixedNumber[3]);
    return denominator === 0
      ? null
      : Number(mixedNumber[1]) + Number(mixedNumber[2]) / denominator;
  }

  const fraction = /^(\d+)\/(\d+)$/.exec(value);
  if (fraction) {
    const denominator = Number(fraction[2]);
    return denominator === 0 ? null : Number(fraction[1]) / denominator;
  }

  const quantity = Number(value);
  return Number.isFinite(quantity) ? quantity : null;
}

function greatestCommonDivisor(left: number, right: number): number {
  return right === 0 ? left : greatestCommonDivisor(right, left % right);
}

function formatQuantity(quantity: number): string {
  if (!Number.isFinite(quantity) || quantity < 0) {
    throw new RangeError("Scaled ingredient quantities must be non-negative finite numbers.");
  }

  const rounded = Math.round(quantity * 10000) / 10000;
  if (rounded === 0) {
    return "0";
  }
  const whole = Math.floor(rounded);
  const fraction = rounded - whole;
  if (fraction === 0) {
    return String(whole);
  }

  let bestNumerator = 0;
  let bestDenominator = 1;
  let smallestDifference = Number.POSITIVE_INFINITY;
  for (const denominator of [2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24, 32]) {
    const numerator = Math.round(fraction * denominator);
    const difference = Math.abs(fraction - numerator / denominator);
    if (difference < smallestDifference) {
      bestNumerator = numerator;
      bestDenominator = denominator;
      smallestDifference = difference;
    }
  }

  if (bestNumerator > 0 && smallestDifference <= 0.01) {
    if (bestNumerator === bestDenominator) {
      return String(whole + 1);
    }
    const divisor = greatestCommonDivisor(bestNumerator, bestDenominator);
    const fractionText = `${bestNumerator / divisor}/${bestDenominator / divisor}`;
    return whole > 0 ? `${whole} ${fractionText}` : fractionText;
  }

  return rounded.toFixed(3).replace(/0+$/, "").replace(/\.$/, "");
}

function scaleIngredientText(
  text: string,
  factor: number,
  scaleBareQuantities: boolean,
): string {
  let parenthesisDepth = 0;
  return text.replace(
    quantityTokenPattern,
    (token: string, offset: number, source: string) => {
      if (token === "(") {
        parenthesisDepth += 1;
        return token;
      }
      if (token === ")") {
        parenthesisDepth = Math.max(0, parenthesisDepth - 1);
        return token;
      }
      if (parenthesisDepth > 0) {
        const followingText = source.slice(offset + token.length);
        if (!parentheticalUnitPattern.test(followingText)) {
          return token;
        }
      } else if (!scaleBareQuantities) {
        return token;
      }

      const quantity = parseQuantity(token);
      return quantity === null ? token : formatQuantity(quantity * factor);
    },
  );
}

export function scaleRecipe(recipe: Recipe, targetServings: number): Recipe {
  validateServings(recipe.servings, "recipe.servings");
  validateServings(targetServings, "targetServings");

  const scaleFactor = targetServings / recipe.servings;
  return {
    ...recipe,
    servings: targetServings,
    ingredients: recipe.ingredients.map((ingredient) => ({
      ...ingredient,
      amount: scaleIngredientText(ingredient.amount, scaleFactor, true),
      ingredient: scaleIngredientText(ingredient.ingredient, scaleFactor, false),
    })),
  };
}

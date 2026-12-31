const INGREDIENT_SEPARATOR = /[,;:،؛+|()\s]+/u;

export function parseIngredientsInput(input = "") {
  const seen = new Set();
  const ingredients = [];

  for (const part of String(input).split(INGREDIENT_SEPARATOR)) {
    const ingredient = part.trim().replace(/\s+/g, " ");
    const key = ingredient.toLowerCase();
    if (ingredient && !seen.has(key)) {
      seen.add(key);
      ingredients.push(ingredient);
    }
  }

  return ingredients;
}

export function mergeIngredients(...lists) {
  return parseIngredientsInput(lists.flat().join(","));
}

export function extractRecipeDetails(text = "") {
  const lines = String(text)
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  const title = (lines[0] ?? "Generated Recipe")
    .replace(/^#+\s*/, "")
    .replace(/\*\*/g, "")
    .trim();

  const cookingTimeMatch = text.match(
    /(\d+(?:\.\d+)?)\s*(minutes?|mins?|hours?|hrs?)/i
  );
  const difficultyMatch = text.match(/\b(easy|medium|hard)\b/i);
  const servingsMatch =
    text.match(/(\d+)\s*(?:servings?|people|portions?)/i) ??
    text.match(/(?:serves?|servings?|people|portions?)\s*(\d+)/i);
  const cookingTime = cookingTimeMatch
    ? Number(cookingTimeMatch[1]) *
      (/^h/i.test(cookingTimeMatch[2]) ? 60 : 1)
    : null;

  return {
    title: title || "Generated Recipe",
    cookingTime,
    difficulty: difficultyMatch ? difficultyMatch[1].toLowerCase() : null,
    servings: servingsMatch ? Number(servingsMatch[1]) : null,
    instructions: text,
  };
}

export function buildRecipeRecord({ text, imageUrl = null, ingredients = [] }) {
  const details = extractRecipeDetails(text);
  return {
    title: details.title,
    ingredients: parseIngredientsInput(ingredients.join(",")),
    instructions: details.instructions,
    image_url: imageUrl,
    cooking_time: details.cookingTime,
    difficulty: details.difficulty,
    servings: details.servings,
  };
}

export function slugify(value = "") {
  return String(value)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

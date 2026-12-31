import { describe, expect, it } from "vitest";
import {
  buildRecipeRecord,
  extractRecipeDetails,
  mergeIngredients,
  parseIngredientsInput,
  slugify,
} from "./recipeParser";

describe("parseIngredientsInput", () => {
  it("splits common separators and trims values", () => {
    expect(parseIngredientsInput("chicken, rice; tomatoes onions")).toEqual([
      "chicken",
      "rice",
      "tomatoes",
      "onions",
    ]);
  });

  it("deduplicates ingredients case-insensitively", () => {
    expect(parseIngredientsInput("Chicken, chicken, CHICKEN, rice")).toEqual([
      "Chicken",
      "rice",
    ]);
  });

  it("supports Arabic separators", () => {
    const arabicComma = String.fromCharCode(0x060c);
    const arabicSemicolon = String.fromCharCode(0x061b);
    expect(
      parseIngredientsInput(`chicken${arabicComma}rice${arabicSemicolon}onion`)
    ).toEqual(["chicken", "rice", "onion"]);
  });
});

describe("mergeIngredients", () => {
  it("combines lists without duplicates", () => {
    expect(mergeIngredients(["chicken", "rice"], ["Rice", "garlic"])).toEqual([
      "chicken",
      "rice",
      "garlic",
    ]);
  });
});

describe("extractRecipeDetails", () => {
  it("extracts title and metadata", () => {
    const details = extractRecipeDetails(
      "Chicken Rice Bowl\nCook for 30 minutes. Difficulty: medium. Serves 4 people."
    );

    expect(details.title).toBe("Chicken Rice Bowl");
    expect(details.cookingTime).toBe(30);
    expect(details.difficulty).toBe("medium");
    expect(details.servings).toBe(4);
  });

  it("strips markdown from the title", () => {
    expect(extractRecipeDetails("## **Tomato Soup**\nSimmer for 20 mins.").title).toBe(
      "Tomato Soup"
    );
  });

  it("converts hours to minutes", () => {
    expect(extractRecipeDetails("Stew\nCook for 1.5 hours.").cookingTime).toBe(90);
  });
});

describe("buildRecipeRecord", () => {
  it("creates a database-ready recipe payload", () => {
    const record = buildRecipeRecord({
      text: "Pasta Primavera\nBoil for 12 minutes. Difficulty: easy. Serves 2.",
      imageUrl: "https://example.com/pasta.jpg",
      ingredients: ["pasta", "tomato", "basil"],
    });

    expect(record).toMatchObject({
      title: "Pasta Primavera",
      image_url: "https://example.com/pasta.jpg",
      cooking_time: 12,
      difficulty: "easy",
      servings: 2,
    });
    expect(record.ingredients).toEqual(["pasta", "tomato", "basil"]);
    expect(record.instructions).toContain("Pasta Primavera");
  });
});

describe("slugify", () => {
  it("creates stable slugs", () => {
    expect(slugify("Chicken & Rice Bowl!")).toBe("chicken-rice-bowl");
  });
});

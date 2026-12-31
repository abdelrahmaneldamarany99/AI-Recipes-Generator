import { useEffect, useMemo, useState } from "react";
import { supabase, recipeAPI } from "../lib/supabase";
import { isSupabaseConfigured } from "../lib/env";
import {
  buildRecipeRecord,
  extractRecipeDetails,
  mergeIngredients,
  parseIngredientsInput,
  slugify,
} from "../lib/recipeParser";
import { estimateIngredientCost, formatPrice } from "../lib/pricing";
import { fetchRecipeImage } from "../lib/recipeImages";
import useStore from "../store";
import Auth from "./Auth";
import Header from "./Header";
import Footer from "./Footer";
import RecipeList from "./RecipeList";
import SetupGuide from "./SetupGuide";
import CartModal from "./CartModal";
import AllIngredients from "./AllIngredients";
import { toast } from "react-toastify";

const RecipeApp = () => {
  const {
    user,
    setUser,
    currentView,
    setCurrentView,
    ingredients: catalog,
    addToCart,
  } = useStore();

  const [ingredientsInput, setIngredientsInput] = useState("");
  const [recipeText, setRecipeText] = useState("");
  const [generatedIngredients, setGeneratedIngredients] = useState([]);
  const [recipeImage, setRecipeImage] = useState(null);
  const [imageFailed, setImageFailed] = useState(false);
  const [recipePrice, setRecipePrice] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectedRecipe, setSelectedRecipe] = useState(null);

  const selectedIngredientNames = useMemo(
    () => catalog.filter((item) => item.isAvail).map((item) => item.ingredientName),
    [catalog]
  );

  const generatedDetails = useMemo(
    () => extractRecipeDetails(recipeText),
    [recipeText]
  );

  useEffect(() => {
    if (!isSupabaseConfigured) {
      return;
    }

    const getSession = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      setUser(session?.user ?? null);
    };

    getSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, [setUser]);

  if (!isSupabaseConfigured) {
    return <SetupGuide />;
  }

  if (!user) {
    return <Auth />;
  }

  const generateRecipe = async (event) => {
    event.preventDefault();
    const manualIngredients = parseIngredientsInput(ingredientsInput);
    const ingredients = mergeIngredients(manualIngredients, selectedIngredientNames);

    if (ingredients.length === 0) {
      setError("Select ingredients from the list or enter at least one ingredient.");
      return;
    }

    setLoading(true);
    setError("");
    setRecipeText("");
    setGeneratedIngredients(ingredients);
    setRecipeImage(null);
    setImageFailed(false);
    setSelectedRecipe(null);

    try {
      const text = await recipeAPI.generateRecipe(ingredients);
      setRecipeText(text);
      setRecipePrice(estimateIngredientCost(ingredients, catalog));

      const details = extractRecipeDetails(text);
      try {
        const image = await fetchRecipeImage(
          `${details.title} ${ingredients.slice(0, 3).join(" ")}`
        );
        setRecipeImage(image);
      } catch (imageError) {
        console.warn("Recipe image unavailable:", imageError.message);
        setRecipeImage(null);
      }

      setCurrentView("recipe");
    } catch (err) {
      setError(err.message || "Failed to generate recipe.");
    } finally {
      setLoading(false);
    }
  };

  const saveRecipe = async () => {
    if (!recipeText) return;

    try {
      setLoading(true);
      const record = buildRecipeRecord({
        text: recipeText,
        imageUrl: recipeImage,
        ingredients: generatedIngredients,
      });
      await recipeAPI.saveRecipe(record);
      toast.success("Recipe saved successfully.");
    } catch (err) {
      const message = err.message || "Failed to save recipe.";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleRecipeSelect = (recipe) => {
    setSelectedRecipe(recipe);
    setImageFailed(false);
    setCurrentView("recipe");
  };

  const handleAddToCart = () => {
    if (selectedRecipe) {
      const ingredients = Array.isArray(selectedRecipe.ingredients)
        ? selectedRecipe.ingredients
        : parseIngredientsInput(selectedRecipe.ingredients ?? "");
      addToCart({
        id: selectedRecipe.id,
        title: selectedRecipe.title,
        imageUrl: selectedRecipe.image_url ?? null,
        unitPrice: estimateIngredientCost(ingredients, catalog),
        quantity: 1,
        source: "saved",
      });
      toast.success("Recipe added to cart.");
      return;
    }

    if (!recipeText) return;
    const slug = [
      slugify(generatedDetails.title),
      slugify(generatedIngredients.slice(0, 3).join(" ")),
    ]
      .filter(Boolean)
      .join("-");

    addToCart({
      id: `generated-${slug}`,
      title: generatedDetails.title,
      imageUrl: recipeImage,
      unitPrice: recipePrice,
      quantity: 1,
      source: "generated",
    });
    toast.success("Recipe added to cart.");
  };

  const activeDetails = selectedRecipe
    ? {
        title: selectedRecipe.title,
        cookingTime: selectedRecipe.cooking_time,
        difficulty: selectedRecipe.difficulty,
        servings: selectedRecipe.servings,
        instructions: selectedRecipe.instructions,
      }
    : generatedDetails;

  const displayImage = selectedRecipe?.image_url || recipeImage;
  const displayPrice = selectedRecipe
    ? estimateIngredientCost(
        Array.isArray(selectedRecipe.ingredients)
          ? selectedRecipe.ingredients
          : parseIngredientsInput(selectedRecipe.ingredients ?? ""),
        catalog
      )
    : recipePrice;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-200 via-purple-200 to-pink-200 dark:bg-gradient-to-br dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <Header />

      <div className="flex flex-col gap-6 px-4 py-8 lg:flex-row">
        <AllIngredients />

        <main className="w-full max-w-7xl mx-auto">
          {currentView === "generate" && (
            <div className="mx-auto max-w-2xl">
              <div className="rounded-3xl border border-white/40 bg-white/70 p-8 shadow-2xl backdrop-blur-xl dark:border-gray-800 dark:bg-gray-900/70">
                <div className="mb-6 text-center">
                  <h2 className="mb-2 text-2xl font-bold text-gray-800 dark:text-gray-100">
                    Generate a recipe
                  </h2>
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    Check the ingredients you have, then add any extras below.
                  </p>
                </div>

                {selectedIngredientNames.length > 0 && (
                  <div className="mb-5 rounded-2xl border border-blue-100 bg-blue-50 p-4 dark:border-blue-900 dark:bg-blue-950/40">
                    <div className="mb-2 flex items-center justify-between text-sm font-medium text-blue-800 dark:text-blue-200">
                      <span>Selected ingredients</span>
                      <span>{selectedIngredientNames.length}</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {selectedIngredientNames.map((name) => (
                        <span
                          key={name}
                          className="rounded-full bg-white px-3 py-1 text-xs font-medium text-blue-700 shadow-sm dark:bg-gray-800 dark:text-blue-200"
                        >
                          {name}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <form onSubmit={generateRecipe} className="space-y-4">
                  <div>
                    <label
                      htmlFor="ingredients-input"
                      className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-200"
                    >
                      Additional ingredients
                    </label>
                    <input
                      id="ingredients-input"
                      type="text"
                      value={ingredientsInput}
                      onChange={(event) => setIngredientsInput(event.target.value)}
                      placeholder="e.g. chicken, rice, tomatoes, onions"
                      className="w-full rounded-xl border border-gray-300 bg-white/80 px-4 py-3 shadow-sm transition-all duration-200 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-blue-400"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 px-8 py-3 font-bold text-white shadow-lg transition-all duration-200 hover:scale-105 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {loading && (
                      <svg
                        className="h-5 w-5 animate-spin text-white"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        />
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8v8z"
                        />
                      </svg>
                    )}
                    {loading ? "Generating recipe..." : "Generate recipe"}
                  </button>
                </form>

                {error && (
                  <div className="mt-4 rounded-xl border border-red-300 bg-red-100 p-4 text-center">
                    <p className="font-semibold text-red-700">{error}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {currentView === "saved" && (
            <RecipeList onRecipeSelect={handleRecipeSelect} />
          )}

          {currentView === "recipe" && (recipeText || selectedRecipe) && (
            <div className="mx-auto max-w-4xl">
              <div className="rounded-3xl border border-white/40 bg-white/70 p-8 shadow-2xl backdrop-blur-xl dark:border-gray-800 dark:bg-gray-900/70">
                <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100">
                      {activeDetails.title}
                    </h2>
                    <div className="mt-2 flex flex-wrap gap-2 text-xs font-medium text-gray-600 dark:text-gray-300">
                      {activeDetails.cookingTime && (
                        <span className="rounded-full bg-gray-100 px-3 py-1 dark:bg-gray-800">
                          {activeDetails.cookingTime} min
                        </span>
                      )}
                      {activeDetails.difficulty && (
                        <span className="rounded-full bg-gray-100 px-3 py-1 capitalize dark:bg-gray-800">
                          {activeDetails.difficulty}
                        </span>
                      )}
                      {activeDetails.servings && (
                        <span className="rounded-full bg-gray-100 px-3 py-1 dark:bg-gray-800">
                          Serves {activeDetails.servings}
                        </span>
                      )}
                      <span className="rounded-full bg-green-100 px-3 py-1 text-green-800 dark:bg-green-900/40 dark:text-green-200">
                        Est. {formatPrice(displayPrice)}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {!selectedRecipe && recipeText && (
                      <button
                        type="button"
                        onClick={saveRecipe}
                        disabled={loading}
                        className="rounded-lg bg-green-500 px-5 py-2 text-white transition-colors hover:bg-green-600 disabled:opacity-50"
                      >
                        {loading ? "Saving..." : "Save recipe"}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handleAddToCart}
                      className="rounded-lg bg-green-500 px-5 py-2 text-white transition-colors hover:bg-green-600"
                    >
                      Add to cart
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedRecipe(null);
                        setCurrentView("generate");
                      }}
                      className="rounded-lg bg-gray-500 px-5 py-2 text-white transition-colors hover:bg-gray-600"
                    >
                      Back
                    </button>
                  </div>
                </div>

                <div className="mb-8">
                  <div className="relative">
                    {displayImage && !imageFailed ? (
                      <img
                        src={displayImage}
                        alt={activeDetails.title}
                        className="h-96 w-full rounded-2xl object-cover shadow-2xl"
                        onError={() => setImageFailed(true)}
                      />
                    ) : (
                      <div className="flex h-96 w-full items-center justify-center rounded-2xl bg-gradient-to-br from-orange-100 to-red-100 shadow-2xl dark:from-orange-950 dark:to-red-950">
                        <div className="text-center">
                          <span className="text-7xl" aria-hidden="true">
                            🍲
                          </span>
                          <p className="mt-3 text-sm font-medium text-gray-500 dark:text-gray-300">
                            Recipe image unavailable
                          </p>
                        </div>
                      </div>
                    )}
                    <div className="pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-t from-black/20 to-transparent" />
                  </div>
                </div>

                <div className="rounded-xl bg-white/50 p-6 text-base leading-relaxed text-gray-700 dark:bg-gray-800/50 dark:text-gray-300">
                  <div className="whitespace-pre-wrap">{activeDetails.instructions}</div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      <CartModal />
      <Footer />
    </div>
  );
};

export default RecipeApp;

import { useState, useEffect } from "react";
import { supabase, recipeAPI } from "../lib/supabase";
import Auth from "./Auth";
import Header from "../components/Header";
import Footer from "../components/Footer";
import RecipeList from "./RecipeList";
import SetupGuide from "./SetupGuide";
import { GoogleGenerativeAI } from "@google/generative-ai";
import useStore from "../store";
import cockingBot from "../assets/istockphoto-1010871486-612x612.jpg";
import CartModal from "./CartModal";
import AllIngredients from "./AllIngredients";
import { toast } from "react-toastify";

const RecipeApp = () => {
  const {
    user,
    setUser,
    currentView,
    setCurrentView,
    ingredients: allIngredients,
  } = useStore();
  const [ingredients, setIngredients] = useState("");
  const [recipe, setRecipe] = useState("");
  const [recipeImage, setRecipeImage] = useState("");
  const [recipePrice, setRecipePrice] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [isConfigured, setIsConfigured] = useState(true);
  const [cartData, setCartData] = useState({ display: false });

  useEffect(() => {
    // Check if environment variables are configured
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

    if (
      !supabaseUrl ||
      !supabaseAnonKey ||
      supabaseUrl === "https://your-project.supabase.co" ||
      supabaseAnonKey === "your-anon-key"
    ) {
      setIsConfigured(false);
      return;
    }

    // Check current session
    const getSession = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      setUser(session?.user || null);
    };
    getSession();

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user || null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleAuthChange = (user) => {
    setUser(user);
  };

  const generateRecipeWithAI = async (ingredientsArray) => {
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

    if (!apiKey) {
      throw new Error(
        "Gemini API key not found. Please add VITE_GEMINI_API_KEY to your .env.local file."
      );
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `Create a detailed recipe using these ingredients: ${ingredientsArray.join(
      ", "
    )}. 
    
    Please format the response with:
    - A clear title for the dish
    - Complete list of ingredients with quantities
    - Step-by-step cooking instructions
    - Cooking time in minutes
    - Difficulty level (easy/medium/hard)
    - Number of servings
    
    Make the recipe practical and delicious.`;

    try {
      const result = await model.generateContent(prompt);
      const response = await result.response;
      return response.text();
    } catch (error) {
      console.error("Gemini API Error:", error);
      throw new Error("Failed to generate recipe with AI. Please try again.");
    }
  };

  // const generateRecipeImage = async (recipeTitle, ingredientsArray) => {
  //   try {
  //     // Extract main ingredients for better image search
  //     const mainIngredients = ingredientsArray.slice(0, 3).join(" ");
  //     const searchQuery = `${recipeTitle} ${mainIngredients} food dish`;

  //     // Use Unsplash Source API (no API key required)
  //     const imageUrl = `https://source.unsplash.com/featured/800x600/?${encodeURIComponent(
  //       searchQuery
  //     )}`;

  //     // Test if the image loads successfully
  //     return new Promise((resolve) => {
  //       const img = new Image();
  //       img.onload = () => resolve(imageUrl);
  //       img.onerror = () => {
  //         // Fallback to a general food image
  //         resolve(`https://source.unsplash.com/featured/800x600/?food`);
  //       };
  //       img.src = imageUrl;
  //     });
  //   } catch (error) {
  //     console.error("Image generation error:", error);
  //     // Fallback to a general food image
  //     return `https://source.unsplash.com/featured/800x600/?food`;
  //   }
  // };

  const generateRecipeImage = async (recipeTitle, ingredientsArray) => {
    try {
      const ACCESS_KEY = import.meta.env.VITE_UNSPLASH_ACCESS_KEY;
      if (!ACCESS_KEY) {
        throw new Error("Unsplash API key not found.");
      }

      const mainIngredients = ingredientsArray.slice(0, 2).join(" ");
      const query = `${recipeTitle} ${mainIngredients}`;

      const response = await fetch(
        `https://api.unsplash.com/photos/random?query=${encodeURIComponent(
          query
        )}&orientation=landscape&client_id=${ACCESS_KEY}`
      );

      if (!response.ok) {
        console.error("Unsplash API error:", response.statusText);
        throw new Error("Failed to fetch image");
      }

      const data = await response.json();
      return data.urls?.regular || `https://source.unsplash.com/800x600/?food`;
    } catch (error) {
      console.error("Image generation error:", error);
      return `https://source.unsplash.com/800x600/?food`;
    }
  };

  const generateRecipe = async (e) => {
    e.preventDefault();
    if (!ingredients.trim()) {
      setError("Please enter some ingredients.");
      return;
    }

    setLoading(true);
    setError("");
    setRecipe("");
    setRecipeImage("");

    try {
      const ingredientsArray = ingredients
        .split(/[,;:،؛\+\-\\\/\s|]+/)
        .map((i) => i.trim())
        .filter((i) => i);

      const validIngredients = ingredientsArray.filter((ingredient) =>
        allIngredients.some(
          (ing) =>
            ing.ingredientName.trim().toLowerCase() ===
            ingredient.trim().toLocaleLowerCase()
        )
      );

      if (validIngredients.length === 0) {
        toast.error("No matching ingredients found in the database.");
        return;
      }

      const totalPrice = ingredientsArray.reduce((acc, curr) => {
        const getPrice = (currentIngredient) => {
          const price =
            allIngredients.find(
              (ing) =>
                ing.ingredientName.trim().toLowerCase() ===
                currentIngredient.trim().toLowerCase()
            )?.pricePerKGM ?? 10;
          return price;
        };
        return acc + getPrice(curr);
      }, 0);
      setRecipePrice(totalPrice);

      // Generate recipe using GoogleGenerativeAI
      const recipeText = await generateRecipeWithAI(ingredientsArray);
      setRecipe(recipeText);

      // Extract recipe title from the first line
      const lines = recipeText.split("\n").filter(Boolean);
      const recipeTitle = lines[0] || "Generated Recipe";

      // Generate image for the recipe
      try {
        const imageUrl = await generateRecipeImage(
          recipeTitle,
          ingredientsArray
        );
        setRecipeImage(imageUrl);
      } catch (imageError) {
        console.log("Image generation failed:", imageError);
        // Don't set any image URL, let the SVG placeholder show
        setRecipeImage(null);
      }

      setCurrentView("recipe");
    } catch (err) {
      setError(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const saveRecipe = async () => {
    if (!recipe) return;

    try {
      setLoading(true);

      // Parse recipe to extract title and other details
      const lines = recipe.split("\n").filter(Boolean);
      const title = lines[0] || "Generated Recipe";

      // Extract cooking time, difficulty, and servings from recipe text
      const cookingTimeMatch = recipe.match(/(\d+)\s*(?:minutes?|mins?)/i);
      const difficultyMatch = recipe.match(/(easy|medium|hard)/i);
      const servingsMatch = recipe.match(/(\d+)\s*(?:servings?|people)/i);

      const recipeData = {
        title,
        ingredients: ingredients
          .split(/[,;:،؛\-\+\\\/|\s]+/)
          .map((i) => i.trim())
          .filter(Boolean),
        instructions: recipe,
        image_url: recipeImage,
        cooking_time: cookingTimeMatch ? parseInt(cookingTimeMatch[1]) : null,
        difficulty: difficultyMatch ? difficultyMatch[1].toLowerCase() : null,
        servings: servingsMatch ? parseInt(servingsMatch[1]) : null,
      };

      await recipeAPI.saveRecipe(recipeData);
      setError("");
      toast.success("Recipe saved successfully!");
    } catch (err) {
      if (err instanceof Error) {
        setError(`Failed to save recipe: ${err.message}`);
        toast.error(`Failed to save recipe : ${err.message}`);
      } else setError("Unknown Error");
    } finally {
      setLoading(false);
    }
  };

  const handleRecipeSelect = (recipe) => {
    setSelectedRecipe(recipe);
    setCurrentView("recipe");
  };

  // Show setup guide if not configured
  if (!isConfigured) {
    return <SetupGuide />;
  }

  if (!user) {
    return <Auth onAuthChange={handleAuthChange} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-200 via-purple-200 to-pink-200 dark:bg-gradient-to-br dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <Header />

      <div className="flex">
        <AllIngredients />
        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-4 py-8">
          {currentView === "generate" && (
            <div className="max-w-2xl mx-auto">
              <div className="bg-white/70 dark:bg-gray-900/70 backdrop-blur-xl border border-white/40 dark:border-gray-800 shadow-2xl rounded-3xl p-8">
                <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-6 text-center">
                  Generate New Recipe with AI
                </h2>

                <form onSubmit={generateRecipe} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Ingredients
                    </label>
                    <input
                      type="text"
                      value={ingredients}
                      onChange={(e) => setIngredients(e.target.value)}
                      placeholder="e.g. chicken, rice, tomatoes, onions"
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all duration-200 bg-white/80 shadow-sm"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full px-8 py-3 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 text-white rounded-xl font-bold shadow-lg hover:scale-105 hover:shadow-xl transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {loading && (
                      <svg
                        className="animate-spin h-5 w-5 text-white"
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
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8v8z"
                        ></path>
                      </svg>
                    )}
                    {loading
                      ? "Generating with AI..."
                      : "Generate Recipe with AI"}
                  </button>
                </form>

                {error && (
                  <div className="mt-4 bg-red-100 border border-red-300 rounded-xl p-4 text-center">
                    <p className="text-red-700 font-semibold">{error}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {currentView === "saved" && (
            <RecipeList onRecipeSelect={handleRecipeSelect} />
          )}

          {currentView === "recipe" && (recipe || selectedRecipe) && (
            <div className="max-w-4xl mx-auto">
              <div className="bg-white/70 dark:bg-gray-900/70 backdrop-blur-xl border border-white/40 dark:border-gray-800 shadow-2xl rounded-3xl p-8">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100">
                    {selectedRecipe
                      ? selectedRecipe.title
                      : "AI Generated Recipe"}
                  </h2>
                  <div className="flex gap-2">
                    {!selectedRecipe && recipe && (
                      <button
                        onClick={saveRecipe}
                        disabled={loading}
                        className="px-6 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors disabled:opacity-50"
                      >
                        {loading ? "Saving..." : "Save Recipe"}
                      </button>
                    )}
                    <button
                      onClick={() =>
                        setCartData({ display: true, recipeImage })
                      }
                      className="px-6 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors disabled:opacity-50"
                    >
                      Add To Cart
                    </button>
                    <button
                      onClick={() => setCurrentView("generate")}
                      className="px-6 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
                    >
                      Back
                    </button>
                  </div>
                </div>

                {/* Recipe Image - Show prominently */}
                <div className="mb-8">
                  <div className="relative">
                    {recipeImage ? (
                      <img
                        src={recipeImage}
                        alt={
                          selectedRecipe
                            ? selectedRecipe.title
                            : "Generated Recipe"
                        }
                        className="w-full h-96 object-cover rounded-2xl shadow-2xl"
                        onError={(e) => {
                          console.log(
                            "Image failed to load, using SVG placeholder"
                          );
                          e.target.style.display = "none";
                          e.target.nextSibling.style.display = "block";
                        }}
                      />
                    ) : null}

                    {/* SVG Placeholder */}
                    <div
                      className={`w-full h-96 bg-gradient-to-br from-orange-100 to-red-100 rounded-2xl shadow-2xl flex items-center justify-center ${
                        recipeImage ? "hidden" : "block"
                      }`}
                    >
                      <img
                        src={cockingBot}
                        className="text-center w-full h-full mx-auto mb-4 text-orange-400"
                      />
                      {/* <div className="text-center">
                        <svg
                          className="w-24 h-24 mx-auto mb-4 text-orange-400"
                          fill="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                        </svg>
                        <h3 className="text-xl font-semibold text-gray-700 mb-2">
                          Recipe Image
                        </h3>
                        <p className="text-gray-500">Generated with AI</p>
                      </div> */}
                    </div>

                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent rounded-2xl"></div>
                  </div>
                </div>

                {/* Recipe Content */}
                <div className="prose max-w-none">
                  <div className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap leading-relaxed text-base bg-white/50 dark:bg-gray-800/50 p-6 rounded-xl">
                    {selectedRecipe ? selectedRecipe.instructions : recipe}
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      <CartModal
        cartData={cartData}
        setCartData={setCartData}
        recipeImage={recipeImage}
        recipePrice={recipePrice}
      />

      <Footer />
    </div>
  );
};

export default RecipeApp;

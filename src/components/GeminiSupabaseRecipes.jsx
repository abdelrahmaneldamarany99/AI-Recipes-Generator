import { useState } from "react";
import { GoogleGenerativeAI } from "@google/generative-ai";

const GeminiSupabaseRecipes = () => {
  const [dishName, setDishName] = useState("");
  const [recipe, setRecipe] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const generateRecipe = async (ingredients) => {
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
    if (!apiKey) throw new Error("API key not found.");

    const genAI = new GoogleGenerativeAI(apiKey);

    //  Use available model (usually gemini-1.5-flash or gemini-1.0-pro)
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `Create a recipe using these ingredients: ${ingredients.join(
      ", "
    )}`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    return text;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!dishName.trim()) {
      setError("Please enter some ingredients.");
      return;
    }
    setLoading(true);
    setError("");
    setRecipe("");
    try {
      const ingredientsArray = dishName
        .split(",")
        .map((i) => i.trim())
        .filter((i) => i);
      const generated = await generateRecipe(ingredientsArray);
      setRecipe(generated);
    } catch (err) {
      setError(`Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Helper to split recipe into sections if possible
  const renderRecipe = (text) => {
    // Try to split by lines and bold section headers
    const lines = text.split("\n").filter(Boolean);
    return (
      <div className="space-y-2">
        {lines.map((line, idx) => {
          // Bold if line looks like a section
          if (
            /^(ingredients|instructions|directions|steps|method)[:]?/i.test(
              line
            )
          ) {
            return (
              <div
                key={idx}
                className="font-semibold text-blue-700 mt-4 mb-1 uppercase tracking-wide"
              >
                {line}
              </div>
            );
          }
          return <div key={idx}>{line}</div>;
        })}
      </div>
    );
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-blue-200 via-purple-200 to-pink-200 px-2 py-8">
      <div className="backdrop-blur-xl bg-white/70 border border-white/40 shadow-2xl rounded-3xl p-8 max-w-lg w-full flex flex-col items-center">
        <div className="flex flex-col items-center mb-8">
          <div className="bg-gradient-to-tr from-blue-400 via-purple-400 to-pink-400 rounded-full p-2 shadow-lg mb-2">
            <span className="text-4xl">🍲</span>
          </div>
          <h1 className="text-3xl font-extrabold text-gray-800 text-center drop-shadow mb-1 tracking-tight">
            Food Recipe Generator
          </h1>
          <p className="text-gray-500 text-center text-base font-medium">
            Enter ingredients separated by commas and get a delicious recipe
            instantly!
          </p>
        </div>
        <form
          onSubmit={handleSubmit}
          className="w-full flex flex-col sm:flex-row gap-3 mb-6"
        >
          <input
            type="text"
            value={dishName}
            onChange={(e) => setDishName(e.target.value)}
            placeholder="e.g. chicken, rice, tomatoes"
            className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent transition-all duration-200 bg-white/80 shadow-sm text-gray-800 placeholder-gray-400"
            autoFocus
          />
          <button
            type="submit"
            disabled={loading}
            className="px-8 py-3 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 text-white rounded-xl font-bold shadow-lg hover:scale-105 hover:shadow-xl transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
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
            {loading ? "Generating..." : "Generate"}
          </button>
        </form>
        {error && (
          <div className="w-full bg-red-100 border border-red-300 rounded-xl p-4 mb-4 text-center">
            <p className="text-red-700 font-semibold">{error}</p>
            {error.includes("quota") && (
              <p className="text-sm text-red-500 mt-2">
                This service is currently free. To avoid quota limits, link your
                Google Cloud account for extended usage.
              </p>
            )}
          </div>
        )}
        {recipe && (
          <div className="w-full bg-white/90 border border-gray-200 rounded-2xl p-6 mt-2 shadow-inner animate-fade-in">
            <h2 className="text-xl font-bold text-blue-700 mb-4 flex items-center gap-2">
              <span>🍽️</span> Recipe
            </h2>
            <div className="text-gray-700 whitespace-pre-wrap leading-relaxed text-base">
              {renderRecipe(recipe)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default GeminiSupabaseRecipes;

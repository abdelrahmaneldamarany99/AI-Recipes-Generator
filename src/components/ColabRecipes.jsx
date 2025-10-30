import { useState } from "react";

function ColabRecipes() {
  const [dishName, setDishName] = useState("");
  const [recipe, setRecipe] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const generateRecipe = async (e) => {
    e.preventDefault();

    if (!dishName.trim()) {
      setError("🍽️ Please enter a dish name.");
      return;
    }

    setLoading(true);
    setError("");
    setRecipe("");

    try {
      const response = await fetch(
        "https://74e9-34-68-179-204.ngrok-free.app/generate", // ← the ngrok link
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ dish: dishName }),
        }
      );

      const data = await response.json();
      if (response.ok && data.recipe) {
        setRecipe(data.recipe);
      } else {
        setError(
          "❌ There is a problem from the server: " +
            (data.error || "Unknown error")
        );
      }
    } catch (err) {
      console.error("❌ Error generating recipe:", err);
      setError("🥴 There is a problem. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center py-8 px-2">
      <div className="max-w-2xl w-full mx-auto">
        <h1 className="text-3xl font-bold text-center mb-8 text-gray-800">🍲 Recipe Generator</h1>
        <div className="bg-white rounded-xl shadow-lg p-8">
          <form onSubmit={generateRecipe} className="flex gap-2 mb-4">
            <input
              type="text"
              value={dishName}
              onChange={(e) => setDishName(e.target.value)}
              placeholder="Enter the name of the dish you want to generate a recipe for"
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
            <button type="submit" disabled={loading} className="bg-blue-500 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-600 transition-colors disabled:opacity-60 disabled:cursor-not-allowed">
              {loading ? "It's being prepared..." : "Generate Recipe"}
            </button>
          </form>
          {error && (
            <div className="text-red-500 mt-2 text-center">{error}</div>
          )}
          {recipe && (
            <div className="mt-6 bg-gray-50 rounded-lg p-4">
              <h2 className="text-xl font-bold mb-2 text-gray-800">🍽️ Recipe:</h2>
              <div className="whitespace-pre-wrap text-gray-700">{recipe}</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ColabRecipes;

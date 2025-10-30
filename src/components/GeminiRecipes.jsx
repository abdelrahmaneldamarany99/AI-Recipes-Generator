import { useState } from "react";
import { GoogleGenerativeAI } from "@google/generative-ai";
import "../App.css";

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY);

function GeminiRecipes() {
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

    if (!import.meta.env.VITE_GEMINI_API_KEY) {
      setError("🔑 API key is missing. Please check your .env file.");
      return;
    }

    setLoading(true);
    setError("");
    setRecipe("");

    const prompt = `Create a recipe for ${dishName} with a list of required ingredients and steps in Arabic. The recipe should be detailed and easy to understand.`;

    try {
      const model = genAI.getGenerativeModel({
        model: "models/gemini-1.5-pro",
      });

      const result = await model.generateContent({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
      });

      const response = await result.response;
      setRecipe(response.text());
    } catch (err) {
      console.error("❌ Error generating recipe:", err);
      const errMsg = err.message || "";

      if (errMsg.includes("API key") || errMsg.includes("undefined")) {
        setError(
          "⚠️ API key is missing or invalid. Please check the .env file."
        );
      } else if (
        errMsg.includes("403") &&
        errMsg.includes("SERVICE_DISABLED")
      ) {
        setError(
          "🚫 Gemini API is disabled. Enable it from Google Cloud Console."
        );
      } else if (errMsg.includes("404") && errMsg.includes("model")) {
        setError("🤖 Model not found. Try changing the name to 'gemini-pro'.");
      } else if (errMsg.includes("429") && errMsg.includes("quota")) {
        setError(
          "⚠️ Free-tier quota exceeded. Try again later or upgrade your plan."
        );
      } else if (
        errMsg.includes("rate limit") ||
        errMsg.includes("Too Many Requests")
      ) {
        setError(
          "🚦 Too many requests. Please wait a few seconds and try again."
        );
      } else {
        setError("🥴 Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container">
      <div className="container">
        <h1 className="title">🍲 Food Recipe Generator</h1>

        <div className="card">
          <form onSubmit={generateRecipe} className="form-container">
            <input
              type="text"
              value={dishName}
              onChange={(e) => setDishName(e.target.value)}
              placeholder="Enter the name of the dish you want"
              className="input"
            />
            <button type="submit" disabled={loading} className="button">
              {loading ? "Generating..." : "Generate Recipe"}
            </button>
          </form>

          {error && (
            <div className="text-red-500 mt-2 text-center">
              {error}
              {error.includes("quota") && (
                <p className="text-sm mt-1">
                  This service is currently free. To avoid quota limits, link
                  your Google Cloud account for extended usage.
                </p>
              )}
            </div>
          )}

          {recipe && (
            <div className="recipe-container">
              <h2 className="recipe-title">🍽️ Recipe:</h2>
              <div className="recipe-content">{recipe}</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default GeminiRecipes;

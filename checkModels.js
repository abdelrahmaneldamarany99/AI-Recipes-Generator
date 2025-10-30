import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI("AIzaSyDQp4dogeQ32Onq1HB_u9bXs80dAeWJVZI");

async function generateRecipe(prompt) {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-pro" });

    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
    });

    const response = result.response;
    const text = response.text();

    console.log("✅ Recipe generated:\n", text);
  } catch (error) {
    console.error("❌ Error generating recipe:", error);
  }
}

generateRecipe("Make a recipe for Egyptian noodle soup");

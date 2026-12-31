const apiKey = process.env.GEMINI_API_KEY;
const prompt = process.argv.slice(2).join(" ") || "Make a recipe for Egyptian noodle soup";
const model = process.env.GEMINI_MODEL || "gemini-1.5-flash";

if (!apiKey) {
  console.error("Set GEMINI_API_KEY before running this script.");
  process.exit(1);
}

const response = await fetch(
  `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
  {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
    }),
  }
);

const data = await response.json();
if (!response.ok) {
  console.error(data.error?.message || "Gemini request failed.");
  process.exit(1);
}

const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
console.log(text || "No recipe text returned.");

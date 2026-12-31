import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("authorization");
    if (!authHeader) {
      return json({ error: "Missing authorization header" }, 401);
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );
    const token = authHeader.replace(/^Bearer\s+/i, "");
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser(token);

    if (authError || !user) {
      return json({ error: "Invalid session" }, 401);
    }

    const body = await req.json().catch(() => null);
    const ingredients = Array.isArray(body?.ingredients)
      ? body.ingredients
          .filter((item: unknown) => typeof item === "string")
          .map((item: string) => item.trim())
          .filter(Boolean)
          .slice(0, 20)
      : [];

    if (
      ingredients.length === 0 ||
      ingredients.some((item: string) => item.length > 80)
    ) {
      return json({ error: "Provide between 1 and 20 valid ingredients." }, 400);
    }

    const apiKey = Deno.env.get("GEMINI_API_KEY");
    if (!apiKey) {
      return json({ error: "Gemini API key is not configured." }, 500);
    }

    const prompt = `Create a practical recipe using these ingredients: ${ingredients.join(
      ", "
    )}.
Format the response with:
- A clear dish title on the first line
- A complete ingredient list with quantities
- Step-by-step cooking instructions
- Cooking time in minutes
- Difficulty level (easy, medium, or hard)
- Number of servings
Keep the recipe realistic and concise.`;

    const geminiResponse = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
        }),
      }
    );

    const geminiData = await geminiResponse.json().catch(() => ({}));
    const recipe = geminiData.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!geminiResponse.ok || !recipe) {
      return json(
        {
          error:
            geminiData.error?.message || "Recipe generation is unavailable.",
        },
        geminiResponse.ok ? 502 : geminiResponse.status
      );
    }

    return json({ recipe });
  } catch (error) {
    return json(
      { error: error instanceof Error ? error.message : "Unexpected error" },
      500
    );
  }
});

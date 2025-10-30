// supabase/functions/generate-recipe/index.ts

import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { ingredients, action = 'generate' } = await req.json();

    if (!ingredients || !Array.isArray(ingredients)) {
      return new Response(
        JSON.stringify({ error: "Invalid ingredients array." }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const apiKey = Deno.env.get("GEMINI_API_KEY");
    if (!apiKey) {
      return new Response(
        JSON.stringify({ error: "Gemini API key not configured." }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (action === 'generate') {
      // Generate recipe text
      const recipePrompt = `Create a detailed recipe using these ingredients: ${ingredients.join(", ")}. 
      Please format the response with clear sections for Ingredients and Instructions. 
      Also include cooking time, difficulty level (easy/medium/hard), and number of servings.`;

      const geminiResponse = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                role: "user",
                parts: [{ text: recipePrompt }],
              },
            ],
          }),
        }
      );

      const geminiData = await geminiResponse.json();
      const recipeText = geminiData.candidates?.[0]?.content?.parts?.[0]?.text;

      if (!recipeText) {
        return new Response(
          JSON.stringify({ error: "Failed to generate recipe." }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      return new Response(JSON.stringify({ recipe: recipeText }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    } else if (action === 'generate-image') {
      // Generate image using Gemini Vision API
      const imagePrompt = `Create a beautiful, appetizing image of a dish made with these ingredients: ${ingredients.join(", ")}. 
      The image should be high quality, well-lit, and showcase the finished dish in an appealing way.`;

      const imageResponse = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                role: "user",
                parts: [{ text: imagePrompt }],
              },
            ],
          }),
        }
      );

      const imageData = await imageResponse.json();
      const imageUrl = imageData.candidates?.[0]?.content?.parts?.[0]?.text;

      return new Response(JSON.stringify({ imageUrl }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    } else {
      return new Response(
        JSON.stringify({ error: "Invalid action specified." }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err.message }), 
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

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

const getUser = async (req: Request) => {
  const authHeader = req.headers.get("authorization");
  if (!authHeader) return null;

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  );
  const token = authHeader.replace(/^Bearer\s+/i, "");
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser(token);

  return error || !user ? null : { supabase, user };
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const context = await getUser(req);
    if (!context) {
      return json({ error: "Invalid session" }, 401);
    }
    const { supabase, user } = context;

    const url = new URL(req.url);
    const segments = url.pathname.split("/").filter(Boolean);
    const recipeId = segments.at(-1);

    if (req.method === "GET") {
      if (recipeId === "all" || recipeId === "recipes") {
        const { data, error } = await supabase
          .from("recipes")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false });
        if (error) throw error;
        return json({ recipes: data ?? [] });
      }

      const { data, error } = await supabase
        .from("recipes")
        .select("*")
        .eq("id", recipeId)
        .eq("user_id", user.id)
        .single();
      if (error) throw error;
      return json({ recipe: data });
    }

    if (req.method === "POST") {
      const recipeData = await req.json();
      if (!recipeData?.title || !recipeData?.instructions) {
        return json({ error: "title and instructions are required" }, 400);
      }

      const { data, error } = await supabase
        .from("recipes")
        .insert({ ...recipeData, user_id: user.id })
        .select()
        .single();
      if (error) throw error;
      return json({ recipe: data }, 201);
    }

    if (req.method === "PUT" || req.method === "PATCH") {
      const updateData = await req.json();
      const { data, error } = await supabase
        .from("recipes")
        .update(updateData)
        .eq("id", recipeId)
        .eq("user_id", user.id)
        .select()
        .single();
      if (error) throw error;
      return json({ recipe: data });
    }

    if (req.method === "DELETE") {
      if (recipeId === "all") {
        const { error } = await supabase
          .from("recipes")
          .delete()
          .eq("user_id", user.id);
        if (error) throw error;
        return json({ message: "All recipes deleted" });
      }

      const { error } = await supabase
        .from("recipes")
        .delete()
        .eq("id", recipeId)
        .eq("user_id", user.id);
      if (error) throw error;
      return json({ message: "Recipe deleted" });
    }

    return json({ error: "Method not allowed" }, 405);
  } catch (error) {
    return json(
      { error: error instanceof Error ? error.message : "Unexpected error" },
      500
    );
  }
});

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
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Get user from auth header
    const authHeader = req.headers.get('authorization');
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: "No authorization header" }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { data: { user }, error: authError } = await supabase.auth.getUser(
      authHeader.replace('Bearer ', '')
    );

    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: "Invalid token" }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const { method } = req;
    const url = new URL(req.url);
    const path = url.pathname.split('/').pop();

    switch (method) {
      case 'GET':
        if (path === 'all') {
          // Get all recipes
          const { data: recipes, error } = await supabase
            .from('recipes')
            .select('*')
            .order('created_at', { ascending: false });

          if (error) throw error;
          return new Response(JSON.stringify({ recipes }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
          });
        } else {
          // Get specific recipe
          const { data: recipe, error } = await supabase
            .from('recipes')
            .select('*')
            .eq('id', path)
            .single();

          if (error) throw error;
          return new Response(JSON.stringify({ recipe }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
          });
        }
        break;

      case 'POST':
        // Create new recipe
        const recipeData = await req.json();
        const { data: newRecipe, error: createError } = await supabase
          .from('recipes')
          .insert({
            ...recipeData,
            user_id: user.id
          })
          .select()
          .single();

        if (createError) throw createError;
        return new Response(JSON.stringify({ recipe: newRecipe }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });

      case 'PUT':
        // Update recipe
        const updateData = await req.json();
        const { data: updatedRecipe, error: updateError } = await supabase
          .from('recipes')
          .update(updateData)
          .eq('id', path)
          .eq('user_id', user.id)
          .select()
          .single();

        if (updateError) throw updateError;
        return new Response(JSON.stringify({ recipe: updatedRecipe }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });

      case 'DELETE':
        if (path === 'all') {
          // Delete all user's recipes
          const { error: deleteAllError } = await supabase
            .from('recipes')
            .delete()
            .eq('user_id', user.id);

          if (deleteAllError) throw deleteAllError;
          return new Response(JSON.stringify({ message: "All recipes deleted" }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
          });
        } else {
          // Delete specific recipe
          const { error: deleteError } = await supabase
            .from('recipes')
            .delete()
            .eq('id', path)
            .eq('user_id', user.id);

          if (deleteError) throw deleteError;
          return new Response(JSON.stringify({ message: "Recipe deleted" }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
          });
        }
        break;

      default:
        return new Response(
          JSON.stringify({ error: "Method not allowed" }),
          { status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
    }
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err.message }), 
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
}); 
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Create a dummy client if environment variables are not set
const createDummyClient = () => {
  console.warn(
    "⚠️ Supabase environment variables not found. Using dummy client for development."
  );
  return {
    auth: {
      getSession: async () => ({ data: { session: null }, error: null }),
      onAuthStateChange: () => ({
        data: { subscription: { unsubscribe: () => {} } },
      }),
      signUp: async () => ({
        error: { message: "Please configure Supabase environment variables" },
      }),
      signInWithPassword: async () => ({
        error: { message: "Please configure Supabase environment variables" },
      }),
      signOut: async () => ({ error: null }),
    },
  };
};

const isEnvMissing =
  !import.meta.env.VITE_SUPABASE_URL ||
  import.meta.env.VITE_SUPABASE_URL === "https://your-project.supabase.co" ||
  !import.meta.env.VITE_SUPABASE_ANON_KEY ||
  import.meta.env.VITE_SUPABASE_ANON_KEY === "your-anon-key";

export const supabase = isEnvMissing
  ? createDummyClient()
  : createClient(supabaseUrl, supabaseAnonKey);

// Helper function to get current session
const getCurrentSession = async () => {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  return session;
};

// Recipe API functions for database operations only
export const recipeAPI = {
  // Generate image using placeholder (can be enhanced later)
  async generateImage(ingredients) {
    if (
      !supabaseUrl ||
      supabaseUrl === "https://your-project.supabase.co" ||
      !supabaseAnonKey ||
      supabaseAnonKey === "your-anon-key"
    ) {
      throw new Error(
        "Please configure Supabase environment variables in .env.local"
      );
    }

    // For now, return a placeholder image
    return {
      imageUrl:
        "https://plus.unsplash.com/premium_photo-1670895801174-8278045808f4?q=80&w=1374&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D", // "https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=800&h=600&fit=crop&crop=center"
    };
  },

  // Save recipe to database (direct Supabase call)
  async saveRecipe(recipeData) {
    if (
      !supabaseUrl ||
      supabaseUrl === "https://your-project.supabase.co" ||
      !supabaseAnonKey ||
      supabaseAnonKey === "your-anon-key"
    ) {
      throw new Error(
        "Please configure Supabase environment variables in .env.local"
      );
    }

    const { data, error } = await supabase
      .from("recipes")
      .insert(recipeData)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to save recipe: ${error.message}`);
    }

    return { recipe: data };
  },

  // Get all recipes (direct Supabase call)
  async getAllRecipes() {
    if (
      !supabaseUrl ||
      supabaseUrl === "https://your-project.supabase.co" ||
      !supabaseAnonKey ||
      supabaseAnonKey === "your-anon-key"
    ) {
      throw new Error(
        "Please configure Supabase environment variables in .env.local"
      );
    }

    const { data, error } = await supabase
      .from("recipes")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      throw new Error(`Failed to fetch recipes: ${error.message}`);
    }

    return { recipes: data || [] };
  },

  // Get specific recipe (direct Supabase call)
  async getRecipe(id) {
    if (
      !supabaseUrl ||
      supabaseUrl === "https://your-project.supabase.co" ||
      !supabaseAnonKey ||
      supabaseAnonKey === "your-anon-key"
    ) {
      throw new Error(
        "Please configure Supabase environment variables in .env.local"
      );
    }

    const { data, error } = await supabase
      .from("recipes")
      .select("*")
      .eq("id", id)
      .single();

    if (error) {
      throw new Error(`Failed to fetch recipe: ${error.message}`);
    }

    return { recipe: data };
  },

  // Delete specific recipe (direct Supabase call)
  async deleteRecipe(id) {
    if (
      !supabaseUrl ||
      supabaseUrl === "https://your-project.supabase.co" ||
      !supabaseAnonKey ||
      supabaseAnonKey === "your-anon-key"
    ) {
      throw new Error(
        "Please configure Supabase environment variables in .env.local"
      );
    }

    const { error } = await supabase.from("recipes").delete().eq("id", id);

    if (error) {
      throw new Error(`Failed to delete recipe: ${error.message}`);
    }

    return { message: "Recipe deleted successfully" };
  },

  // Delete all recipes (direct Supabase call)
  async deleteAllRecipes() {
    if (
      !supabaseUrl ||
      supabaseUrl === "https://your-project.supabase.co" ||
      !supabaseAnonKey ||
      supabaseAnonKey === "your-anon-key"
    ) {
      throw new Error(
        "Please configure Supabase environment variables in .env.local"
      );
    }

    const { error } = await supabase
      .from("recipes")
      .delete()
      .neq("id", "00000000-0000-0000-0000-000000000000"); // Delete all

    if (error) {
      throw new Error(`Failed to delete all recipes: ${error.message}`);
    }

    return { message: "All recipes deleted successfully" };
  },
};

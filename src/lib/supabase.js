import { createClient } from "@supabase/supabase-js";
import { env, isSupabaseConfigured, requireSupabaseConfig } from "./env";

const createUnavailableClient = () => ({
  auth: {
    getSession: async () => ({ data: { session: null }, error: null }),
    getUser: async () => ({ data: { user: null }, error: null }),
    onAuthStateChange: () => ({
      data: { subscription: { unsubscribe: () => {} } },
    }),
    signUp: async () => ({
      error: { message: "Supabase is not configured" },
    }),
    signInWithPassword: async () => ({
      error: { message: "Supabase is not configured" },
    }),
    signOut: async () => ({ error: null }),
  },
  from: () => {
    throw new Error("Supabase is not configured");
  },
});

export const supabase = isSupabaseConfigured
  ? createClient(env.supabaseUrl, env.supabaseAnonKey)
  : createUnavailableClient();

const getSession = async () => {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  return session;
};

const requireUser = async () => {
  const session = await getSession();
  if (!session?.user) {
    throw new Error("You must be signed in to use recipes.");
  }
  return session.user;
};

const functionUrl = (name) =>
  `${env.supabaseUrl.replace(/\/+$/, "")}/functions/v1/${name}`;

export const recipeAPI = {
  async generateRecipe(ingredients) {
    requireSupabaseConfig();
    const session = await getSession();
    if (!session?.access_token) {
      throw new Error("You must be signed in to generate recipes.");
    }

    const response = await fetch(functionUrl("generate-recipe"), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: env.supabaseAnonKey,
        Authorization: `Bearer ${session.access_token}`,
      },
      body: JSON.stringify({ ingredients, action: "generate" }),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.error || "Failed to generate recipe.");
    }
    if (!data.recipe) {
      throw new Error("Recipe generation returned no content.");
    }
    return data.recipe;
  },

  async saveRecipe(recipeData) {
    requireSupabaseConfig();
    const user = await requireUser();
    const { data, error } = await supabase
      .from("recipes")
      .insert({ ...recipeData, user_id: recipeData.user_id ?? user.id })
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to save recipe: ${error.message}`);
    }
    return { recipe: data };
  },

  async getAllRecipes() {
    requireSupabaseConfig();
    const user = await requireUser();
    const { data, error } = await supabase
      .from("recipes")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      throw new Error(`Failed to fetch recipes: ${error.message}`);
    }
    return { recipes: data || [] };
  },

  async getRecipe(id) {
    requireSupabaseConfig();
    const user = await requireUser();
    const { data, error } = await supabase
      .from("recipes")
      .select("*")
      .eq("id", id)
      .eq("user_id", user.id)
      .single();

    if (error) {
      throw new Error(`Failed to fetch recipe: ${error.message}`);
    }
    return { recipe: data };
  },

  async deleteRecipe(id) {
    requireSupabaseConfig();
    const user = await requireUser();
    const { error } = await supabase
      .from("recipes")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id);

    if (error) {
      throw new Error(`Failed to delete recipe: ${error.message}`);
    }
    return { message: "Recipe deleted successfully" };
  },

  async deleteAllRecipes() {
    requireSupabaseConfig();
    const user = await requireUser();
    const { error } = await supabase
      .from("recipes")
      .delete()
      .eq("user_id", user.id);

    if (error) {
      throw new Error(`Failed to delete all recipes: ${error.message}`);
    }
    return { message: "All recipes deleted successfully" };
  },
};

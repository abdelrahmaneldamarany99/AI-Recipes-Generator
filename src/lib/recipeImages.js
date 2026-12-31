import { env } from "./env";

export async function fetchRecipeImage(query = "") {
  const searchQuery = String(query).trim();
  if (!env.unsplashAccessKey || !searchQuery) {
    return null;
  }

  const url = new URL("https://api.unsplash.com/photos/random");
  url.searchParams.set("query", searchQuery);
  url.searchParams.set("orientation", "landscape");
  url.searchParams.set("client_id", env.unsplashAccessKey);

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Image provider returned ${response.status}`);
  }

  const data = await response.json();
  return data.urls?.regular ?? null;
}

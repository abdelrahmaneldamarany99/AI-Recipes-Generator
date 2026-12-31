export function estimateIngredientCost(ingredients = [], catalog = []) {
  const priceByName = new Map(
    catalog.map((item) => [
      String(item.ingredientName).trim().toLowerCase(),
      Number(item.pricePerKGM) || 0,
    ])
  );

  return ingredients.reduce((total, ingredient) => {
    return total + (priceByName.get(String(ingredient).trim().toLowerCase()) ?? 0);
  }, 0);
}

export function formatPrice(value = 0) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);
}

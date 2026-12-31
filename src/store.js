import { create } from "zustand";
import { devtools } from "zustand/middleware";

const initialIngredients = [
  { id: 1, ingredientName: "tomato", isAvail: false, pricePerKGM: 15 },
  { id: 2, ingredientName: "chicken", isAvail: false, pricePerKGM: 80 },
  { id: 3, ingredientName: "rice", isAvail: false, pricePerKGM: 25 },
  { id: 4, ingredientName: "onion", isAvail: false, pricePerKGM: 12 },
  { id: 5, ingredientName: "garlic", isAvail: false, pricePerKGM: 35 },
  { id: 6, ingredientName: "potato", isAvail: false, pricePerKGM: 10 },
  { id: 7, ingredientName: "carrot", isAvail: false, pricePerKGM: 13 },
  { id: 8, ingredientName: "bell pepper", isAvail: false, pricePerKGM: 25 },
  { id: 9, ingredientName: "mushroom", isAvail: false, pricePerKGM: 60 },
  { id: 10, ingredientName: "spinach", isAvail: false, pricePerKGM: 20 },
  { id: 11, ingredientName: "egg", isAvail: false, pricePerKGM: 75 },
  { id: 12, ingredientName: "cheese", isAvail: false, pricePerKGM: 90 },
  { id: 13, ingredientName: "pasta", isAvail: false, pricePerKGM: 30 },
  { id: 14, ingredientName: "beef", isAvail: false, pricePerKGM: 160 },
  { id: 15, ingredientName: "fish", isAvail: false, pricePerKGM: 120 },
  { id: 16, ingredientName: "shrimp", isAvail: false, pricePerKGM: 200 },
  { id: 17, ingredientName: "broccoli", isAvail: false, pricePerKGM: 35 },
  { id: 18, ingredientName: "cauliflower", isAvail: false, pricePerKGM: 25 },
  { id: 19, ingredientName: "zucchini", isAvail: false, pricePerKGM: 20 },
  { id: 20, ingredientName: "eggplant", isAvail: false, pricePerKGM: 18 },
  { id: 21, ingredientName: "lemon", isAvail: false, pricePerKGM: 18 },
  { id: 22, ingredientName: "lime", isAvail: false, pricePerKGM: 20 },
  { id: 23, ingredientName: "ginger", isAvail: false, pricePerKGM: 90 },
  { id: 24, ingredientName: "turmeric", isAvail: false, pricePerKGM: 120 },
  { id: 25, ingredientName: "cumin", isAvail: false, pricePerKGM: 100 },
  { id: 26, ingredientName: "paprika", isAvail: false, pricePerKGM: 110 },
  { id: 27, ingredientName: "oregano", isAvail: false, pricePerKGM: 90 },
  { id: 28, ingredientName: "basil", isAvail: false, pricePerKGM: 90 },
  { id: 29, ingredientName: "thyme", isAvail: false, pricePerKGM: 80 },
  { id: 30, ingredientName: "rosemary", isAvail: false, pricePerKGM: 80 },
];

const useStore = create(
  devtools((set) => ({
    user: null,
    setUser: (userData) => set(() => ({ user: userData })),
    clearUser: () => set(() => ({ user: null })),

    ingredients: initialIngredients,
    setIngredients: (ingredients) => set(() => ({ ingredients })),
    toggleIngredientAvailability: (id) =>
      set((state) => ({
        ingredients: state.ingredients.map((ingredient) =>
          ingredient.id === id
            ? { ...ingredient, isAvail: !ingredient.isAvail }
            : ingredient
        ),
      })),

    currentView: "generate",
    setCurrentView: (view) => set(() => ({ currentView: view })),
    darkTheme: false,
    toggleDarkTheme: () => set((state) => ({ darkTheme: !state.darkTheme })),

    recipe: null,
    setRecipe: (update) =>
      set((state) =>
        typeof update === "function" ? update(state.recipe) : update
      ),

    cartItems: [],
    isCartOpen: false,
    openCart: () => set(() => ({ isCartOpen: true })),
    closeCart: () => set(() => ({ isCartOpen: false })),
    addToCart: (item) =>
      set((state) => {
        const existing = state.cartItems.find((cartItem) => cartItem.id === item.id);
        const cartItems = existing
          ? state.cartItems.map((cartItem) =>
              cartItem.id === item.id
                ? { ...cartItem, quantity: cartItem.quantity + item.quantity }
                : cartItem
            )
          : [...state.cartItems, item];
        return { cartItems, isCartOpen: true };
      }),
    updateCartQuantity: (id, quantity) =>
      set((state) => ({
        cartItems: state.cartItems.map((item) =>
          item.id === id ? { ...item, quantity: Math.max(1, quantity) } : item
        ),
      })),
    removeCartItem: (id) =>
      set((state) => ({
        cartItems: state.cartItems.filter((item) => item.id !== id),
      })),
    clearCart: () => set(() => ({ cartItems: [], isCartOpen: false })),
  }))
);

export default useStore;

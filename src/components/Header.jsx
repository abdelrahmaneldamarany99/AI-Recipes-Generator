import { useEffect } from "react";
import { supabase } from "../lib/supabase";
import { toast } from "react-toastify";
import useStore from "../store";

const Header = () => {
  const {
    user,
    clearUser,
    currentView,
    setCurrentView,
    toggleDarkTheme,
    darkTheme,
    cartItems,
    openCart,
  } = useStore();

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkTheme);
  }, [darkTheme]);

  const handleSignOut = async () => {
    const { error } = await supabase.auth.signOut();
    clearUser();
    if (error) {
      toast.error(error.message);
    }
  };

  const displayName = user?.email ? user.email.split("@")[0] : "Chef";
  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <header className="border-b border-white/40 bg-white/80 shadow-sm backdrop-blur-sm dark:border-gray-800 dark:bg-gray-900/80">
      <div className="mx-auto max-w-7xl px-4 py-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-full bg-gradient-to-tr from-blue-400 via-purple-400 to-pink-400 p-2">
              <span className="text-2xl" aria-hidden="true">
                🍲
              </span>
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">
                Recipe Generator
              </h1>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Cook with what you have
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={toggleDarkTheme}
              aria-label={darkTheme ? "Switch to light mode" : "Switch to dark mode"}
              className="rounded-full border border-gray-300 px-3 py-2 text-lg transition-colors hover:bg-gray-100 dark:border-gray-700 dark:hover:bg-gray-800"
            >
              {darkTheme ? "☀️" : "🌙"}
            </button>

            <button
              type="button"
              onClick={openCart}
              className="relative rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
            >
              Cart
              {cartCount > 0 && (
                <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-xs font-bold text-white">
                  {cartCount}
                </span>
              )}
            </button>

            <span className="max-w-[180px] truncate text-sm font-medium text-gray-600 dark:text-gray-300">
              Welcome, {displayName}
            </span>
            <button
              type="button"
              onClick={handleSignOut}
              className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-red-700"
            >
              Sign out
            </button>
          </div>
        </div>

        <nav className="mt-4 flex flex-wrap gap-2" aria-label="Primary">
          <button
            type="button"
            onClick={() => setCurrentView("generate")}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition-all ${
              currentView === "generate"
                ? "bg-gray-200 text-gray-900 dark:bg-gray-800 dark:text-white"
                : "bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 text-white hover:scale-105"
            }`}
          >
            Generate recipes
          </button>
          <button
            type="button"
            onClick={() => setCurrentView("saved")}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition-all ${
              currentView === "saved"
                ? "bg-gray-200 text-gray-900 dark:bg-gray-800 dark:text-white"
                : "bg-green-500 text-white hover:bg-green-600"
            }`}
          >
            My recipes
          </button>
        </nav>
      </div>
    </header>
  );
};

export default Header;

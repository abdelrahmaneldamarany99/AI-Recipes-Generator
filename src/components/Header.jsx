import React from "react";
import { supabase } from "../lib/supabase";
import { toast } from "react-toastify";
import useStore from "../store";
import { NavLink } from "react-router-dom";

const Header = () => {
  const {
    user,
    clearUser,
    currentView,
    setCurrentView,
    toggleDarkTheme,
    darkTheme,
  } = useStore();

  // Add this effect to sync Zustand darkTheme with the html class
  React.useEffect(() => {
    if (darkTheme) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkTheme]);

  const handleSignOut = async () => {
    const { error } = await supabase.auth.signOut();
    clearUser();
    if (error) {
      toast.error(error.message);
    }
  };

  return (
    <header className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-b border-white/40 dark:border-gray-800 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-tr from-blue-400 via-purple-400 to-pink-400 rounded-full p-2">
              <span className="text-2xl">🍲</span>
            </div>
            <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">
              Recipe Generator
            </h1>
          </div>

          <div className="flex items-center gap-4">
            {/* <button
              onClick={toggleDarkTheme}
              aria-label="Toggle dark mode"
              className="text-2xl focus:outline-none transition-colors"
            >
              {darkTheme ? (
                <span role="img" aria-label="moon">🌙</span>
              ) : (
                <span role="img" aria-label="sun">☀️</span>
              )}
            </button> */}
            <span className="text-xl font-bold text-gray-800 dark:text-gray-100">
              Welcome, {user?.email.match(/.+(?=@)/gi)}
            </span>
            <button
              onClick={handleSignOut}
              className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
            >
              Sign Out
            </button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex gap-4 mt-4">
          <NavLink
            onClick={() => setCurrentView("generate")}
            className={`px-4 py-2 rounded-lg transition-colors ${
              currentView === "generate"
                ? "bg-gray-100 cursor-default"
                : "bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 text-white rounded-xl font-bold shadow-lg hover:scale-105 hover:shadow-xl transition-all duration-200 gap-2"
            }`}
          >
            Generate Recipes
          </NavLink>
          <NavLink
            onClick={() => setCurrentView("saved")}
            className={`px-4 py-2 rounded-lg transition-colors ${
              currentView === "saved"
                ? "bg-gray-100 cursor-default"
                : "bg-green-500 text-white hover:bg-green/70"
            }`}
          >
            My Recipes
          </NavLink>
        </nav>
      </div>
    </header>
  );
};

export default Header;

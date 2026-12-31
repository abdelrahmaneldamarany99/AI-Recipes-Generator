const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-16 bg-gray-900 text-white dark:bg-gray-950">
      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          <div>
            <div className="mb-4 flex items-center gap-3">
              <div className="rounded-full bg-gradient-to-tr from-blue-400 via-purple-400 to-pink-400 p-2">
                <span className="text-2xl" aria-hidden="true">
                  🍲
                </span>
              </div>
              <h3 className="text-2xl font-bold">Recipe Generator</h3>
            </div>
            <p className="max-w-md text-gray-300 dark:text-gray-400">
              Generate recipes from the ingredients you already have, save your
              favorites, and keep your cooking organized in one place.
            </p>
          </div>

          <div>
            <h4 className="mb-4 text-lg font-semibold">Product</h4>
            <ul className="space-y-2 text-gray-300 dark:text-gray-400">
              <li>Ingredient-based recipe generation</li>
              <li>Saved recipe library</li>
              <li>Estimated ingredient pricing</li>
              <li>Cart and checkout flow</li>
            </ul>
          </div>

          <div>
            <h4 className="mb-4 text-lg font-semibold">Stack</h4>
            <ul className="space-y-2 text-gray-300 dark:text-gray-400">
              <li>React and Vite</li>
              <li>Supabase Auth and Postgres</li>
              <li>Gemini through Edge Functions</li>
              <li>Tailwind CSS</li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-gray-800 pt-8 text-center text-sm text-gray-400">
          © {currentYear} Recipe Generator. All rights reserved.
        </div>
      </div>
    </footer>
  );
};

export default Footer;

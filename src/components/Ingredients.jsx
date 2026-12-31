import useStore from "../store";

const Ingredients = ({ ingredients, title }) => {
  const toggleIngredientAvailability = useStore(
    (state) => state.toggleIngredientAvailability
  );

  if (ingredients.length === 0) {
    return null;
  }

  return (
    <div>
      <div className="mb-6 mt-9">
        <h3 className="mb-2 text-2xl font-bold text-gray-800 dark:text-gray-100">
          {title}
        </h3>
      </div>

      <div className="grid max-h-96 grid-cols-2 gap-3 overflow-y-auto md:grid-cols-3 lg:grid-cols-4">
        {ingredients.map((ingredient) => (
          <label
            key={ingredient.id}
            htmlFor={`ingredient-${ingredient.id}`}
            className={`flex cursor-pointer items-center rounded-xl border-2 p-3 transition-all duration-200 hover:shadow-md ${
              ingredient.isAvail
                ? "border-blue-500 bg-blue-50 dark:bg-blue-950/40"
                : "border-gray-200 bg-white/50 hover:border-gray-300 dark:border-gray-700 dark:bg-gray-900/50"
            }`}
          >
            <input
              id={`ingredient-${ingredient.id}`}
              type="checkbox"
              checked={ingredient.isAvail}
              onChange={() => toggleIngredientAvailability(ingredient.id)}
              className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-2 focus:ring-blue-500"
            />
            <span className="ml-3 flex-1 text-sm font-medium capitalize text-gray-700 dark:text-gray-200">
              {ingredient.ingredientName}
            </span>
          </label>
        ))}
      </div>
    </div>
  );
};

export default Ingredients;

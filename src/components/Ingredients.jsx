import React from "react";
import useStore from "../store";

const Ingredients = ({ ingredients, title }) => {
  const { ingredients: allIngredients, setIngredients } = useStore();

  const handleChange = (id) => {
    const ingredeint = ingredients.find((ing) => ing.id === id);
    ingredeint.isAvail = !ingredeint.isAvail;
    setIngredients([
      ...allIngredients.filter((ing) => ing.id !== id),
      ingredeint,
    ]);
  };

  return (
    ingredients.length !== 0 && (
      <div>
        <div className="mb-6 mt-9">
          <h3 className="text-2xl font-bold text-gray-800 mb-2">{title}</h3>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 max-h-96 overflow-y-auto">
          {ingredients.map((ingredient) => (
            <div
              key={ingredient.id}
              className={`flex items-center p-3 rounded-xl border-2 transition-all duration-200 cursor-pointer hover:shadow-md ${
                ingredient.isAvail
                  ? "border-blue-500 bg-blue-50"
                  : "border-gray-200 bg-white/50 hover:border-gray-300"
              }`}
            >
              <input
                type="checkbox"
                id={ingredient.id}
                checked={ingredient.isAvail}
                onChange={() => handleChange(ingredient.id)}
                className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
              />
              <label
                htmlFor={ingredient.id}
                className="ml-3 text-sm font-medium text-gray-700 capitalize cursor-pointer flex-1"
              >
                {ingredient.ingredientName}
              </label>
            </div>
          ))}
        </div>
      </div>
    )
  );
};

export default Ingredients;

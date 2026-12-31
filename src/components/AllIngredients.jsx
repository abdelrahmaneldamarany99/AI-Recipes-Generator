import Ingredients from "./Ingredients";
import useStore from "../store";

const AllIngredients = () => {
  const ingredients = useStore((state) => state.ingredients);
  const available = ingredients.filter((ingredient) => ingredient.isAvail);
  const missing = ingredients.filter((ingredient) => !ingredient.isAvail);

  return (
    <aside className="w-full rounded-3xl border border-white/40 bg-white/70 p-6 shadow-2xl backdrop-blur-xl dark:border-gray-800 dark:bg-gray-900/70 lg:w-[420px] xl:w-[480px]">
      <div className="mb-2">
        <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100">
          Pantry checklist
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Select what you already have, then generate a recipe.
        </p>
      </div>
      <Ingredients ingredients={available} title="Available" />
      <Ingredients ingredients={missing} title="Need to buy" />
    </aside>
  );
};

export default AllIngredients;

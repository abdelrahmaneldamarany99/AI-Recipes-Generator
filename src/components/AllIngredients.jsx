import React, { useState } from "react";
import Ingredients from "./Ingredients";
import useStore from "../store";

const AllIngredients = () => {
  const { ingredients } = useStore();
  return (
    <div className="bg-white/70 dark:bg-gray-900/70 w-[540px] mt-8 ml-8 backdrop-blur-xl border border-white/40 dark:border-gray-800 shadow-2xl rounded-3xl p-6">
      <Ingredients
        ingredients={ingredients.filter((ingredient) => ingredient.isAvail)}
        title="Available"
      />
      <Ingredients
        ingredients={ingredients.filter((ingredient) => !ingredient.isAvail)}
        title="Select the ingredients you have available"
      />
    </div>
  );
};

export default AllIngredients;

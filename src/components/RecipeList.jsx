import { useState, useEffect } from 'react';
import { recipeAPI } from '../lib/supabase';

const RecipeList = ({ onRecipeSelect }) => {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    loadRecipes();
  }, []);

  const loadRecipes = async () => {
    try {
      setLoading(true);
      const { recipes } = await recipeAPI.getAllRecipes();
      setRecipes(recipes || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this recipe?')) return;
    
    try {
      setDeleting(id);
      await recipeAPI.deleteRecipe(id);
      setRecipes(recipes.filter(recipe => recipe.id !== id));
    } catch (err) {
      setError(err.message);
    } finally {
      setDeleting(null);
    }
  };

  const handleDeleteAll = async () => {
    if (!confirm('Are you sure you want to delete ALL recipes? This action cannot be undone.')) return;
    
    try {
      setLoading(true);
      await recipeAPI.deleteAllRecipes();
      setRecipes([]);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800">My Recipes</h2>
        {recipes.length > 0 && (
          <button
            onClick={handleDeleteAll}
            disabled={loading}
            className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors disabled:opacity-50"
          >
            Clear All
          </button>
        )}
      </div>

      {error && (
        <div className="bg-red-100 border border-red-300 rounded-lg p-3 text-red-700">
          {error}
        </div>
      )}

      {recipes.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          <div className="text-6xl mb-4">🍽️</div>
          <p className="text-lg">No recipes saved yet</p>
          <p className="text-sm">Generate your first recipe to see it here!</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {recipes.map((recipe) => (
            <div
              key={recipe.id}
              className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow cursor-pointer"
              onClick={() => onRecipeSelect(recipe)}
            >
              {recipe.image_url && (
                <div className="h-48 overflow-hidden">
                  <img
                    src={recipe.image_url}
                    alt={recipe.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              
              <div className="p-4">
                <h3 className="font-bold text-lg text-gray-800 mb-2 line-clamp-2">
                  {recipe.title}
                </h3>
                
                <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                  {recipe.cooking_time && (
                    <span className="flex items-center gap-1">
                      ⏱️ {recipe.cooking_time} min
                    </span>
                  )}
                  {recipe.difficulty && (
                    <span className="flex items-center gap-1">
                      📊 {recipe.difficulty}
                    </span>
                  )}
                  {recipe.servings && (
                    <span className="flex items-center gap-1">
                      👥 {recipe.servings} servings
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between">
                  <div className="text-xs text-gray-500">
                    {new Date(recipe.created_at).toLocaleDateString()}
                  </div>
                  
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(recipe.id);
                    }}
                    disabled={deleting === recipe.id}
                    className="px-3 py-1 bg-red-500 text-white text-sm rounded-lg hover:bg-red-600 transition-colors disabled:opacity-50"
                  >
                    {deleting === recipe.id ? 'Deleting...' : 'Delete'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default RecipeList; 
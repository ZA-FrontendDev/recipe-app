import { API_URL } from "../constants/api";

export const USER_RECIPE_ROUTE_PREFIX = "custom-";

export const buildUserRecipeRouteId = (id) =>
  `${USER_RECIPE_ROUTE_PREFIX}${id}`;

export const isUserRecipeRouteId = (id) =>
  String(id).startsWith(USER_RECIPE_ROUTE_PREFIX);

export const getUserRecipeIdFromRouteId = (routeId) =>
  String(routeId).replace(USER_RECIPE_ROUTE_PREFIX, "");

export const transformUserRecipeData = (recipe) => ({
  ...recipe,
  routeId: buildUserRecipeRouteId(recipe.id),
  title: recipe.title,
  description:
    recipe.description || "A recipe created by the community kitchen.",
  image: recipe.image,
  cookTime: recipe.cookTime || "Flexible",
  servings: recipe.servings || "Custom",
  category: recipe.category || "Homemade",
  area: recipe.area,
  ingredients: Array.isArray(recipe.ingredients) ? recipe.ingredients : [],
  instructions: Array.isArray(recipe.instructions) ? recipe.instructions : [],
  isUserRecipe: true,
});

export const UserRecipesAPI = {
  getMyRecipes: async (userId) => {
    const response = await fetch(`${API_URL}/user-recipes/user/${userId}`);

    if (!response.ok) {
      throw new Error("Failed to load your recipes");
    }

    const recipes = await response.json();
    return recipes.map(transformUserRecipeData);
  },

  getRecipeByRouteId: async (routeId) => {
    const recipeId = getUserRecipeIdFromRouteId(routeId);
    const response = await fetch(`${API_URL}/user-recipes/${recipeId}`);

    if (!response.ok) {
      throw new Error("Failed to load recipe");
    }

    const recipe = await response.json();
    return transformUserRecipeData(recipe);
  },

  createRecipe: async (payload) => {
    const response = await fetch(`${API_URL}/user-recipes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Failed to create recipe");
    }

    return transformUserRecipeData(data);
  },

  deleteRecipe: async ({ recipeId, userId }) => {
    const response = await fetch(`${API_URL}/user-recipes/${recipeId}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Failed to delete recipe");
    }

    return data;
  },
};

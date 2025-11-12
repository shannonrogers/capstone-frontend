import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { API_URL, useAuth } from '../contexts/AuthContext';


const RecipeDetailView = () => {
  const { id } = useParams();
  const { user, token } = useAuth();
  const [recipe, setRecipe] = useState(null);
  const [message, setMessage] = useState('');
  const owner = user && recipe && recipe.user_id === user.id;
  const navigate = useNavigate();
  const location = useLocation();

  // Get the "source" from query string (local or mealdb)
  const queryParams = new URLSearchParams(location.search);
  const source = queryParams.get('source') || 'local';

  const ingredientsArray = recipe?.ingredients
  ? Array.isArray(recipe.ingredients)
    ? recipe.ingredients
    : (() => {
        try {
          return JSON.parse(recipe.ingredients);
        } catch {
          return [];
        }
      })()
  : [];
const handleDelete = async (id) => {
  if (!user || !token) {
    setMessage("You must be logged in to delete a recipe.");
    return;
  }

  try {
    const response = await fetch(`${API_URL}/recipes/${id}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.error || "Failed to delete recipe.");
    }

    setMessage("Recipe deleted successfully.");
    navigate('/home'); // Redirect to home or another appropriate page
  } catch (error) {
    console.error(error);
    setMessage(error.message);
  }
};

const handleSave = async () => {
  if (!user || !token) {
    setMessage("You must be logged in to save a recipe.");
    return;
  }

  try {
    let response;

    if (source === 'mealdb') {
      // MealDB: create recipe in local DB first
      const payload = {
        name: recipe.name,
        instructions: recipe.instructions,
        notes: recipe.notes,
        servings: recipe.servings || 1,
        cuisine: recipe.cuisine,
        ingredients: JSON.stringify(recipe.ingredients), // convert array to string
        is_public: true
      };

      response = await fetch(`${API_URL}/recipes`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to save MealDB recipe.");
      }

      const savedRecipe = await response.json();
      setRecipe(savedRecipe);
      setMessage("MealDB recipe saved to your collection!");

    } else {
      // Local recipe: just save to saved-recipes
      response = await fetch(`${API_URL}/saved-recipes/${recipe.id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to save local recipe.");
      }

      setMessage("Local recipe saved successfully!");
    }
  } catch (error) {
    console.error(error);
    setMessage(error.message);
  }
};

  useEffect(() => {
    const fetchRecipe = async () => {
      try {
        let url;
        if (source === 'mealdb') {
          url = `https://www.themealdb.com/api/json/v1/1/lookup.php?i=${id}`;
          const res = await fetch(url);
          const data = await res.json();
          if (!data.meals || data.meals.length === 0) {
            setMessage('MealDB recipe not found.');
            return;
          }
          const meal = data.meals[0];
          // Map MealDB fields to your local recipe structure
          setRecipe({
            id: meal.idMeal,
            name: meal.strMeal,
            image_mimetype: meal.strMealThumb ? 'image/jpeg' : null,
            image_url: meal.strMealThumb,
            servings: meal.strInstructions ? 1 : null, // optional default
            cuisine: meal.strArea,
            ingredients: Array.from({ length: 20 }, (_, i) => {
              const name = meal[`strIngredient${i + 1}`];
              const measure = meal[`strMeasure${i + 1}`];
              if (name && name.trim()) return { name, quantity: measure || '', unit: '' };
              return null;
            }).filter(Boolean),
            instructions: meal.strInstructions,
            notes: ''
          });
        } else {
          url = `${API_URL}/recipes/${id}`;
          const res = await fetch(url);
          const data = await res.json();
          setRecipe(data);
        }
      } catch (error) {
        console.error(error);
        setMessage('Error fetching recipe.');
      }
    };

    fetchRecipe();
  }, [id, source]);

  if (message) return <p>{message}</p>;
  if (!recipe) return <p>Loading...</p>;

  // Convert ingredients array to string for display
 

  return (
    <div>
      <h2>{recipe.name}</h2>
      {recipe.image_mimetype && (
        <img
          src={source === 'mealdb' ? recipe.image_url : `${API_URL}/recipes/${recipe.id}/image`}
          alt={recipe.name}
          width="300"
        />
      )}
      <p><strong>Servings:</strong> {recipe.servings}</p>
      <p><strong>Cuisine:</strong> {recipe.cuisine}</p>
      <p>Ingredients: {ingredientsArray.map(i => `${i.quantity} ${i.unit} ${i.name}`).join(', ')}</p>
      <p><strong>Instructions:</strong> {recipe.instructions}</p>
      <p><strong>Notes:</strong> {recipe.notes}</p>

      <button onClick={handleSave}>Save Recipe</button>
      {owner && <button onClick={() => handleDelete(recipe.id)}>Delete Recipe</button>}
      {owner && <button onClick={() => navigate(`/edit/${recipe.id}`)}>Edit Recipe</button>}
    </div>
  );
};

export default RecipeDetailView;
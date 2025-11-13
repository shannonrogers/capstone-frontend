import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { API_URL, useAuth } from '../contexts/AuthContext';
import '../components/styles/RecipeDetailView.css'


const RecipeDetailView = (props) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token, user } = useAuth();
  const { source } = props;
  const [recipe, setRecipe] = useState(null);
  const [message, setMessage] = useState('');

useEffect(() => {
  const fetchRecipe = async () => {
    try {
      let data;

      if (source === 'mealdb') {
        // Fetch directly from TheMealDB API
        const res = await fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${id}`);
        const json = await res.json();
        if (json.meals && json.meals.length > 0) {
          const meal = json.meals[0];
          // Transform TheMealDB format to match your local recipe structure
          data = {
            id: meal.idMeal,
            name: meal.strMeal,
            cuisine: meal.strArea,
            instructions: meal.strInstructions,
            ingredients: Array.from({ length: 20 }, (_, i) => {
              const name = meal[`strIngredient${i + 1}`];
              const quantity = meal[`strMeasure${i + 1}`];
              if (name && name.trim()) return { name, quantity, unit: '' };
              return null;
            }).filter(Boolean),
            image: meal.strMealThumb,
          };
        } else {
          setMessage('Meal not found.');
          return;
        }
      } else {
        // Local or saved recipes from your backend
        const endpoint =
          source === 'saved'
            ? `${API_URL}/saved-recipes/${id}`
            : `${API_URL}/recipes/${id}`;

        const res = await fetch(endpoint, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const json = await res.json();
        data = json.recipe || json;
      }

      setRecipe(data);
    } catch (error) {
      console.error('Error fetching recipe:', error);
      setMessage('Failed to load recipe.');
    }
  };

  fetchRecipe();
}, [id, source, token]);


  const handleSave = async () => {
    if (!user || !token) {
      setMessage('You must be logged in to save a recipe.');
      return;
    }

    try {
      const formData = new FormData();
      formData.append('name', recipe.name);
      formData.append('servings', recipe.servings ? String(recipe.servings) : '1');
      formData.append('cuisine', recipe.cuisine || '');
      formData.append('ingredients', JSON.stringify(recipe.ingredients));
      formData.append('instructions', recipe.instructions || '');
      formData.append('notes', recipe.notes || '');
      formData.append('source', 'mealdb');

      if (recipe.image) {
        const response = await fetch(recipe.imageUrl);
        const blob = await response.blob();
        formData.append('image', blob, 'recipe.jpg');
      }

      const res = await fetch(`${API_URL}/saved-recipes`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || errData.message || 'Failed to save recipe.');
      }

      const savedRecipe = await res.json();
      setMessage('MealDB recipe saved successfully!');
      console.log('Saved recipe:', savedRecipe);
    } catch (error) {
      console.error(error);
      setMessage(error.message);
    }
  };

  if (message && !recipe) return <p className="message">{message}</p>;
  if (!recipe) return <p className="message">Loading...</p>;

  const ingredientsArray = Array.isArray(recipe.ingredients)
    ? recipe.ingredients
    : (() => {
        try {
          return JSON.parse(recipe.ingredients);
        } catch {
          return [];
        }
      })();

  const isOwner = source === 'local' && user && recipe.user_id === user.id;

  return (
    <div className="recipe-detail card">
      <h2 className="recipe-title">{recipe.name}</h2>

      {recipe.image && (
        <img
          src={recipe.image}
          alt={recipe.name}
          className="recipe-image"
        />
      )}

      <p className="recipe-meta"><strong>Cuisine:</strong> {recipe.cuisine}</p>

      <h4 className="section-title">Ingredients</h4>
      <ul className="ingredients-list">
        {ingredientsArray.map((ing, i) => (
          <li key={i} className="ingredient-item">
            {ing.quantity} {ing.unit} {ing.name}
          </li>
        ))}
      </ul>

      <h4 className="section-title">Instructions</h4>
      <p className="recipe-instructions">{recipe.instructions}</p>

      <div className="recipe-actions">
        {isOwner && (
          <>
            <button onClick={() => navigate(`/edit/${recipe.id}`)} className="btn-primary">
              Edit
            </button>
            <button onClick={handleDelete} className="btn-accent">
              Delete
            </button>
          </>
        )}

        <button onClick={handleSave} className="btn-secondary">
          Save to My Recipes
        </button>

        <button onClick={() => navigate(-1)} className="btn-light">
          Back
        </button>
      </div>

      {message && <p className="message">{message}</p>}
    </div>
  );
};

export default RecipeDetailView;

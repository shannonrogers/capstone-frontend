import { useEffect, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { API_URL, useAuth } from '../contexts/AuthContext'; // adjust path if needed

const RecipeDetailView = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { token, user } = useAuth();

  const queryParams = new URLSearchParams(location.search);
  const source = queryParams.get('source') || 'local';

  const [recipe, setRecipe] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState(null);

  // ✅ Fetch recipe
  useEffect(() => {
    const fetchRecipe = async () => {
      try {
        let response;

        if (source === 'local') {
          response = await fetch(`${API_URL}/recipes/${id}`, {
            headers: { Authorization: `Bearer ${token}` }
          });
        } else if (source === 'saved') {
          response = await fetch(`${API_URL}/saved-recipes/${id}`,  {
            headers: { Authorization: `Bearer ${token}` }
          });
        } else if (source === 'mealdb') {
          response = await fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${id}`);
        } else {
          throw new Error(`Unknown source: ${source}`);
        }

        if (!response.ok) throw new Error('Failed to fetch recipe data');
        const data = await response.json();

        if (source === 'mealdb') {
          setRecipe(data.meals ? data.meals[0] : null);
        } else {
          setRecipe(data);
        }

      } catch (err) {
        console.error(err);
        setError(err.message);
      }
    };

    fetchRecipe();
  }, [id, source]);

  // ✅ Handle delete
  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this recipe?')) return;

    try {
      const res = await fetch(`${API_URL}/recipes/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Failed to delete recipe.');
      setMessage('Recipe deleted successfully.');
      navigate('/home');
    } catch (error) {
      console.error(error);
      setMessage(error.message);
    }
  };

  // ✅ Handle save (for MealDB recipes)
  const handleSave = async () => {
    if (!user || !token) {
      setMessage('You must be logged in to save a recipe.');
      return;
    }

    try {
      const formData = new FormData();
      formData.append('name', recipe.name || recipe.strMeal);
      formData.append('servings', recipe.servings ? String(recipe.servings) : '1');
      formData.append('cuisine', recipe.cuisine || recipe.strArea || '');
      formData.append('ingredients', JSON.stringify(recipe.ingredients || []));
      formData.append('instructions', recipe.instructions || recipe.strInstructions || '');
      formData.append('notes', recipe.notes || '');
      formData.append('source', 'mealdb');

      if (recipe.strMealThumb) {
        const response = await fetch(recipe.strMealThumb);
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

  // ✅ Guard UI
  if (error) return <p>Error: {error}</p>;
  if (!recipe) return <p>Loading...</p>;

  // Normalize ingredients array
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
    <div className="recipe-detail">
      <h2>{recipe.name || recipe.strMeal}</h2>

       {recipe.image && recipe.image_mimetype ? (
    <img
      src={`${API_URL}/recipes/${recipe.id}/image`}
      alt={recipe.name || recipe.strMeal}
      width="200"
      height="200"
    />
      ) : recipe.strMealThumb ? (
        <img src={recipe.strMealThumb} alt={recipe.strMeal} className="recipe-image" />
      ) : null}

      <p><strong>Cuisine:</strong> {recipe.cuisine || recipe.strArea}</p>

      <h4>Ingredients</h4>
      <ul>
        {ingredientsArray.map((ing, i) => (
          <li key={i}>
            {ing.quantity} {ing.unit} {ing.name}
          </li>
        ))}
      </ul>

      <h4>Instructions</h4>
      <p>{recipe.instructions || recipe.strInstructions}</p>

      <div className="recipe-actions">
        {isOwner && (
          <>
            <button onClick={() => navigate(`/edit/${recipe.id}`)}>Edit</button>
            <button onClick={handleDelete}>Delete</button>
          </>
        )}

        {source === 'mealdb' && (
          <button onClick={handleSave}>Save to My Recipes</button>
        )}

        <button onClick={() => navigate(-1)}>Back</button>
      </div>

      {message && <p className="message">{message}</p>}
    </div>
  );
};

export default RecipeDetailView;
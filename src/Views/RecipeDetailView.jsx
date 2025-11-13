import { useEffect, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { API_URL, useAuth } from '../contexts/AuthContext'; // adjust path if needed

const RecipeDetailView = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { token, user } = useAuth();
  const [localRecipeId, setLocalRecipeId] = useState(null);


  const queryParams = new URLSearchParams(location.search);
  const source = queryParams.get('source') || 'local';
  
  const [recipe, setRecipe] = useState(null);
  const [message, setMessage] = useState('');

  // ✅ Fetch recipe
  useEffect(() => {
    const fetchRecipe = async () => {
      try {
        setMessage('Loading recipe...');

        if (source === 'local') {
          const res = await fetch(`${API_URL}/recipes/${id}`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (!res.ok) throw new Error('Failed to fetch recipe.');
          const data = await res.json();
          setRecipe(data);

        } else if (source === 'mealdb') {
          const res = await fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${id}`);
          if (!res.ok) throw new Error('Failed to fetch recipe from TheMealDB.');
          const json = await res.json();

          if (json.meals && json.meals.length > 0) {
            const meal = json.meals[0];
            const mappedRecipe = {
              id: meal.idMeal,
              name: meal.strMeal,
              image: meal.strMealThumb,
              servings: 1,
              cuisine: meal.strArea || '',
              ingredients: Array.from({ length: 20 }, (_, i) => {
                const name = meal[`strIngredient${i + 1}`];
                const measure = meal[`strMeasure${i + 1}`];
                if (name && name.trim()) {
                  return { name: name.trim(), quantity: measure || '', unit: '' };
                }
                return null;
              }).filter(Boolean),
              instructions: meal.strInstructions || '',
              notes: '',
              user_id: null,
            };
            setRecipe(mappedRecipe);
          } else {
            throw new Error('Recipe not found on TheMealDB.');
          }
        }

        setMessage('');
      } catch (error) {
        console.error(error);
        setMessage(error.message || 'Error fetching recipe.');
      }
    };

    fetchRecipe();
  }, [id, source, token]);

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

  // ✅ Handle save from MealDB
  const handleSave = async () => {
  if (!user || !token) {
    setMessage('You must be logged in to save a recipe.');
    return;
  }

  try {
    // Only do this if the recipe is from MealDB
    if (source === 'mealdb') {
      const formData = new FormData();
      formData.append('name', recipe.name);
      formData.append('servings', recipe.servings ? String(recipe.servings) : '1');
      formData.append('cuisine', recipe.cuisine || '');
      formData.append('ingredients', JSON.stringify(recipe.ingredients));
      formData.append('instructions', recipe.instructions || '');
      formData.append('notes', recipe.notes || '');
      formData.append('is_public', 'true');

      console.log('FormData prepared (no image):');
      for (let [key, value] of formData.entries()) {
        console.log(key, value);
      }

      // Create recipe in backend
      const createRes = await fetch(`${API_URL}/recipes`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`, // **no Content-Type needed**
        },
        body: formData,
      });

      if (!createRes.ok) {
        const errData = await createRes.json();
        throw new Error(errData.error || 'Failed to save MealDB recipe locally.');
      }

      const createdRecipe = await createRes.json();
      setLocalRecipeId(createdRecipe.id); // store the new local recipe ID

      // Add to saved-recipes
      const saveRes = await fetch(`${API_URL}/saved-recipes/${createdRecipe.id}`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!saveRes.ok) {
        const errData = await saveRes.json();
        throw new Error(errData.error || errData.message || 'Failed to save recipe to your collection.');
      }

      setMessage('MealDB recipe saved successfully without image!');
    }
  } catch (error) {
    console.error(error);
    setMessage(error.message);
  }
};

  // ✅ Guard UI
  if (message && !recipe) return <p>{message}</p>;
  if (!recipe) return <p>Loading...</p>;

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
      <h2>{recipe.name}</h2>
      {recipe.image && (
        <img src={recipe.image} alt={recipe.name} className="recipe-image" />
      )}

      <p><strong>Cuisine:</strong> {recipe.cuisine}</p>

      <h4>Ingredients</h4>
      <ul>
        {ingredientsArray.map((ing, i) => (
          <li key={i}>
            {ing.quantity} {ing.unit} {ing.name}
          </li>
        ))}
      </ul>

      <h4>Instructions</h4>
      <p>{recipe.instructions}</p>

    
      <div className="recipe-actions">
        {isOwner && (
          <>
            <button onClick={() => navigate(`/edit/${recipe.id}`)}>Edit</button>
            <button onClick={handleDelete}>Delete</button>
          </>
        )}
          <button onClick={handleSave}>Save to My Recipes</button>
        

        <button onClick={() => navigate(-1)}>Back</button>
      </div>

      {message && <p className="message">{message}</p>}
    </div>
  );
};

export default RecipeDetailView;
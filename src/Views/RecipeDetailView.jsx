import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { API_URL, useAuth } from '../contexts/AuthContext'; // adjust path if needed

const RecipeDetailView = (props) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token, user } = useAuth();
  const { source } = props
  const [recipe, setRecipe] = useState(null);
  const [message, setMessage] = useState('');



useEffect(() => {
  const fetchRecipe = async () => {
    const endpoint = source === "saved"
      ? `${API_URL}/saved-recipes/${id}`
      : `${API_URL}/recipes/${id}`;

    const res = await fetch(endpoint, {
      headers: { Authorization: `Bearer ${token}` }
    });

    const data = await res.json();
    setRecipe(data);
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

  // ✅ Handle save from MealDB
 const handleSave = async () => {
  if (!user || !token) {
    setMessage('You must be logged in to save a recipe.');
    return;
  }

  try {
    // Prepare FormData for MealDB recipe
    const formData = new FormData();
    formData.append('name', recipe.name);
    formData.append('servings', recipe.servings ? String(recipe.servings) : '1');
    formData.append('cuisine', recipe.cuisine || '');
    formData.append('ingredients', JSON.stringify(recipe.ingredients));
    formData.append('instructions', recipe.instructions || '');
    formData.append('notes', recipe.notes || '');
    formData.append('source', 'mealdb'); // important for backend to know it's MealDB

    // Include image if present
    if (recipe.image) {
      // recipe.image should be a File or Blob object
      const response = await fetch(recipe.imageUrl);
      const blob = await response.blob();
      formData.append('image', blob, 'recipe.jpg');
    }

    console.log('FormData prepared for saving:');
    for (let [key, value] of formData.entries()) {
      console.log(key, value);
    }

    // Save the recipe to backend (creates SavedRecipe directly with source)
    const res = await fetch(`${API_URL}/saved-recipes`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`, // no Content-Type header for FormData
      },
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
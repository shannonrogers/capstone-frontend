import { useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { API_URL, useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const RecipeDetailView = () => {
  const { id } = useParams();
  const { user, token } = useAuth(); // ✅ Get from AuthContext
  const [recipe, setRecipe] = useState(null);
  const [message, setMessage] = useState('');
  const owner = user && recipe && recipe.user_id === user.id;
  const navigate = useNavigate();

  const handleSave = async () => {
    if (!user || !token) {
      setMessage("You must be logged in to save a recipe.");
      return;
    }


    try {
      const response = await fetch(`${API_URL}/saved-recipes/${recipe.id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        setMessage("Recipe saved successfully!");
      } else {
        const data = await response.json();
        setMessage(data.error || "Failed to save recipe.");
      }
    } catch (error) {
      console.error(error);
      setMessage("An error occurred while saving the recipe.");
    }
  };

  useEffect(() => {
    const fetchRecipe = async () => {
      try {
        const res = await fetch(`${API_URL}/recipes/${id}`);
        const data = await res.json();
        setRecipe(data);
      } catch (error) {
        console.error(error);
        setMessage('Error fetching recipe.');
      }
    };

    fetchRecipe();
  }, [id]);

  if (message) {
    return <p>{message}</p>;
  }

  if (!recipe) return <p>Loading...</p>;


  return (
    <div>
      <h2>{recipe.name}</h2>
      {recipe.image_mimetype && (
        <img src={`${API_URL}/recipes/${recipe.id}/image`} alt={recipe.name} width="300" />
      )}
      <p><strong>Servings:</strong> {recipe.servings}</p>
      <p><strong>Cuisine:</strong> {recipe.cuisine}</p>
      <p><strong>Ingredients:</strong> {recipe.ingredients}</p>
      <p><strong>Instructions:</strong> {recipe.instructions}</p>
      <p><strong>Notes:</strong> {recipe.notes}</p>

      <button onClick={handleSave}>Save Recipe</button>
      {owner && <button onClick={() => navigate(`/edit/${recipe.id}`)}>Edit Recipe</button>}
    </div>
  );
};

export default RecipeDetailView;
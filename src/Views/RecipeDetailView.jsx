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

  //Used AI pretty often on this one to help me get my formatting right.  Mainly with meal db ingredient handling and images
  useEffect(() => {
  const fetchRecipe = async () => {
    try {
      let response;

      if (source === 'local') {
        response = await fetch(`${API_URL}/recipes/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (!response.ok) throw new Error('Failed to fetch recipe data');

        const data = await response.json();
        setRecipe(data);
        return;
      } if (source === 'saved') {
        response = await fetch(`${API_URL}/saved-recipes/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (!response.ok) throw new Error('Failed to fetch recipe data');

        const data = await response.json();
        setRecipe(data);
        return;
      } if (source === 'mealdb') {
        response = await fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${id}`);

        if (!response.ok) throw new Error('Failed to fetch recipe data');

        const data = await response.json();
        const meal = data.meals ? data.meals[0] : null;

        const ingList = []
        for (let i = 1; i <= 20; i++) {
          const ingredient = meal[`strIngredient${i}`];
          const meas = meal[`strMeasure${i}`];

          if (ingredient && ingredient.trim()) {
            const combined = meas ? `${meas.trim()} ${ingredient.trim()}` : ingredient.trim();
            ingList.push(combined);
          }
        }

        const combinedIngredients = ingList.join(', ');
        setRecipe({
          ...meal, ingredients: combinedIngredients})

          return
        }

        throw new Error('Failed to fetch recipe data');

    } catch (error) {
      setError(error.message);
    }
  };

  fetchRecipe();
}, [id, source, token]);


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

  
  const handleSave = async () => {
    if (!user || !token) {
      setMessage('You must be logged in to save a recipe.');
      return;
    }

    //used AI help for the form data handling and image processing
    try {
      const formData = new FormData();
      formData.append('name', recipe.name || recipe.strMeal);
      formData.append('servings', recipe.servings ? String(recipe.servings) : '1');
      formData.append('cuisine', recipe.cuisine || recipe.strArea || '');
      formData.append('ingredients', recipe.ingredients || '');
      formData.append('instructions', recipe.instructions || recipe.strInstructions || '');
      formData.append('notes', recipe.notes || '');
      formData.append('source', source);
   

      if (recipe.strMealThumb) {
        const response = await fetch(recipe.strMealThumb);
        const blob = await response.blob();
        formData.append('image', blob, 'recipe.jpg');
      }

      if (source === 'local'){
        const response = await fetch(`${API_URL}/recipes/${recipe.id}/image`);
        if (!response.ok) throw new Error("Failed to fetch existing image");
        const arrayBuffer = await response.arrayBuffer();
        const mime = response.headers.get("content-type") || "image/jpeg";
        const blob = new Blob([arrayBuffer], { type: mime });
        formData.append("image", blob, "recipe.jpg");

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
      setMessage('Recipe saved successfully!');
      console.log('Saved recipe:', savedRecipe);
    } catch (error) {
      console.error(error);
      setMessage(error.message);
    }
  };


  if (error) return <p>Error: {error}</p>;
  if (!recipe) return <p>Loading...</p>;

  const isOwner = source === 'local' && user && recipe.user_id === user.id;

  console.log(recipe);



  return (
    <div className="recipe-detail card">
      <h2 className="recipe-title">{recipe.name || recipe.strMeal}</h2>

      {source === 'mealdb' && recipe.strMealThumb && (
        <img src={recipe.strMealThumb} alt={recipe.strMeal} width="200" height="200" />
      )}
      {source === 'saved' && recipe.image_mimetype && (
        <img src={`${API_URL}/saved-recipes/${recipe.id}/image`} alt={recipe.name} width="200" height="200" />
      )}
      {source === 'local' && recipe.image_mimetype && (
        <img src={`${API_URL}/recipes/${recipe.id}/image`} alt={recipe.name} width="200" height="200" />
      )}

      <p className="recipe-cuisine">
        <strong>Cuisine:</strong> {recipe.cuisine || recipe.strArea}
      </p>

      <h4 className="ingredients-header">Ingredients</h4>
      <p className="ingredients-text">{(recipe.ingredients)}</p>

      <h4 className="instructions-header">Instructions</h4>
      <p className="instructions-text">
        {recipe.instructions || recipe.strInstructions}
      </p>

      <div className="recipe-actions">
        {isOwner && (
          <>
            <button className="btn btn-edit" onClick={() => navigate(`/edit/${recipe.id}`)}>Edit</button>
            <button className="btn btn-delete" onClick={handleDelete}>Delete</button>
          </>
        )}

        <button className="btn btn-save" onClick={handleSave}>
          Save to My Recipes
        </button>

        <button className="btn btn-back" onClick={() => navigate(-1)}>
          Back
        </button>
      </div>

      {message && <p className="message">{message}</p>}
</div>
  );
};

export default RecipeDetailView;
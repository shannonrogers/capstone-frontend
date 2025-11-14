import React, { useEffect, useState } from 'react';
import { API_URL, useAuth } from '../contexts/AuthContext';
import { useParams } from 'react-router-dom';
import '../components/styles/EditView.css'

const EditView = () => {
  const [recipe, setRecipe] = useState(null); // full fetched recipe
  const [recipeTitle, setRecipeTitle] = useState('');
  const [servings, setServings] = useState('');
  const [cuisine, setCuisine] = useState('');
  const [ingredients, setIngredients] = useState();
  const [instructions, setInstructions] = useState('');
  const [notes, setNotes] = useState('');
  const [image, setImage] = useState(null);
  const [message, setMessage] = useState('');
  const [submittedRecipe, setSubmittedRecipe] = useState(null);


  const { token } = useAuth();
  const { id } = useParams();


useEffect(() => {
  if (!id || !token) return;

  const fetchRecipe = async () => {
    try {
      const response = await fetch(`${API_URL}/recipes/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error('Failed to fetch recipe');

      const data = await response.json();
      setRecipe(data);
    } catch (error) {
      console.error(error);
      setMessage('Error fetching recipe details.');
    }
  };

  fetchRecipe();
}, [id, token]);

 


const handleSubmit = async (e) => {
  e.preventDefault();

  const changedData = {};

  if (recipeTitle && recipeTitle !== recipe.name) {
    changedData.name = recipeTitle;
  }

  if (servings && Number(servings) !== recipe.servings) {
    changedData.servings = Number(servings);
  }

  if (cuisine && cuisine !== recipe.cuisine) {
    changedData.cuisine = cuisine;
  }

  if (ingredients && ingredients !== recipe.ingredients) {
    changedData.ingredients = ingredients;
  }

  if (instructions && instructions !== recipe.instructions) {
    changedData.instructions = instructions;
  }

  if (notes && notes !== recipe.notes) {
    changedData.notes = notes;
  }

  // If nothing changed, skip
  if (Object.keys(changedData).length === 0) {
    setMessage("No changes to update.");
    return;
  }

  const formData = new FormData();

  
  for (const key in changedData) {
    formData.append(key, changedData[key]);
  }


  try {
    const response = await fetch(`${API_URL}/recipes/${id}`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`, // ❗ NO Content-Type — fetch sets boundary automatically
      },
      body: formData,
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.error || "Recipe update failed");
    }

    const data = await response.json();
    setSubmittedRecipe(data);
    setMessage("Recipe updated successfully!");
  } catch (error) {
    console.error(error);
    setMessage(error.message);
  }
};

  if (!recipe) return <p>Loading...</p>;

return (
  <div className="edit-recipe-view">
    <h2 className="edit-recipe-title">Edit Recipe</h2>

    {/* Display existing recipe */}
    <div className="current-recipe-card">
      <h3 className="section-title">Current Recipe</h3>
      <p className="recipe-field"><strong>{recipe.name}</strong></p>
      <p className="recipe-field"><strong>Servings:</strong> {recipe.servings}</p>
      <p className="recipe-field"><strong>Cuisine:</strong> {recipe.cuisine}</p>
      <p className="recipe-field"><strong>Ingredients:</strong> {Array.isArray(recipe.ingredients) ? recipe.ingredients.map(i => `${i.quantity} ${i.unit} ${i.name}`).join(', ') : recipe.ingredients}</p>
      <p className="recipe-field"><strong>Instructions:</strong> {recipe.instructions}</p>
      <p className="recipe-field"><strong>Notes:</strong> {recipe.notes}</p>
    </div>

    {/* Edit form */}
    <form onSubmit={handleSubmit} className="edit-recipe-form">
      <input
        type="text"
        placeholder={recipe.name || "Recipe Title"}
        value={recipeTitle}
        onChange={(e) => setRecipeTitle(e.target.value)}
        className="form-input"
      />

      <input
        type="number"
        placeholder={recipe.servings || ""}
        min={1}
        max={20}
        value={servings}
        onChange={(e) => setServings(e.target.value)}
        className="form-input"
      />

      <label className="form-label">Cuisine:</label>
      <select
        value={cuisine}
        onChange={(e) => setCuisine(e.target.value)}
        className="form-select"
        placeholder={recipe.cuisine || ""}
      >
        <option value="">-- Select --</option>
        <option value="American">American</option>
        <option value="Italian">Italian</option>
        <option value="Mexican">Mexican</option>
        <option value="Asian">Asian</option>
        <option value="Mediterranean">Mediterranean</option>
        <option value="Other">Other</option>
      </select>

      <h3 className="section-title">Ingredients</h3>
      <textarea
        placeholder={recipe.ingredients || "Ingredients..."}
        value={ingredients}
        onChange={(e) => setIngredients(e.target.value)}
        className="form-textarea"
      />

      <h3 className="section-title">Instructions</h3>
      <textarea
        placeholder={recipe.instructions || "Instructions..."}
        value={instructions}
        onChange={(e) => setInstructions(e.target.value)}
        rows={6}
        className="form-textarea"
      />

      <h3 className="section-title">Notes</h3>
      <textarea
        placeholder="Notes..."
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        rows={3}
        className="form-textarea"
      />

      <button type="submit" className="submit-button">Update Recipe</button>
    </form>

    {message && <p className="form-message">{message}</p>}
    {submittedRecipe && <p className="form-success">Recipe updated successfully!</p>}
  </div>
);
};

export default EditView;
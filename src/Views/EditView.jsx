import React, { useEffect, useState } from 'react';
import { API_URL, useAuth } from '../contexts/AuthContext';
import { useParams } from 'react-router-dom';

const EditView = () => {
  const [recipe, setRecipe] = useState(null); // full fetched recipe
  const [recipeTitle, setRecipeTitle] = useState('');
  const [servings, setServings] = useState('');
  const [cuisine, setCuisine] = useState('');
  const [ingredients, setIngredients] = useState([{ name: '', quantity: '', unit: '' }]);
  const [instructions, setInstructions] = useState('');
  const [notes, setNotes] = useState('');
  const [image, setImage] = useState(null);
  const [message, setMessage] = useState('');
  const [submittedRecipe, setSubmittedRecipe] = useState(null);

  const { token } = useAuth();
  const { id } = useParams();

  // Fetch recipe on load
useEffect(() => {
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

  const handleIngredientChange = (index, field, value) => {
    const newIngredients = [...ingredients];
    newIngredients[index][field] = value;
    setIngredients(newIngredients);
  };

  const handleAddIngredient = () => setIngredients([...ingredients, { name: '', quantity: '', unit: '' }]);
  const handleRemoveIngredient = (index) => setIngredients(ingredients.filter((_, i) => i !== index));
  const handleImageChange = (e) => setImage(e.target.files[0]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const recipeData = {
        name: recipeTitle,
        servings: servings ? Number(servings) : undefined,
        cuisine,
        ingredients,
        instructions,
        notes
      };
      try {
      const response = await fetch(`${API_URL}/recipes/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(recipeData),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || 'Recipe update failed');
      }

      const data = await response.json();
      setSubmittedRecipe(data);
      setMessage('Recipe updated successfully!');
    } catch (error) {
      console.error(error);
      setMessage(error.message);
    }
  };

  if (!recipe) return <p>Loading...</p>;

  return (
    <div>
      <h2>Edit Recipe</h2>

      {/* Display existing recipe */}
      <div style={{ border: '1px solid #ccc', padding: '1rem', marginBottom: '1rem' }}>
        <h3>Current Recipe</h3>
        <p><strong>{recipe.name}</strong></p>
        <p><strong>Ingredients:</strong> {Array.isArray(recipe.ingredients) ? recipe.ingredients.map(i => `${i.quantity} ${i.unit} ${i.name}`).join(', ') : recipe.ingredients}</p>
        <p><strong>Instructions:</strong> {recipe.instructions}</p>
        <p><strong>Notes:</strong> {recipe.notes}</p>
      </div>

      {/* Edit form */}
      <form onSubmit={handleSubmit}>
        <input type="text" placeholder="Recipe Title" value={recipeTitle} onChange={(e) => setRecipeTitle(e.target.value)}  />
        <input type="number" placeholder="Servings" min={1} max={20} value={servings} onChange={(e) => setServings(e.target.value)} />

        <label>Cuisine:</label>
        <select value={cuisine} onChange={(e) => setCuisine(e.target.value)}>
          <option value="">-- Select --</option>
          <option value="American">American</option>
          <option value="Italian">Italian</option>
          <option value="Mexican">Mexican</option>
          <option value="Asian">Asian</option>
          <option value="Mediterranean">Mediterranean</option>
          <option value="Other">Other</option>
        </select>

        <h3>Ingredients</h3>
        {ingredients.map((ingredient, index) => (
          <div key={index}>
            <input type="text" placeholder="Ingredient" value={ingredient.name} onChange={(e) => handleIngredientChange(index, 'name', e.target.value)} />
            <input type="number" placeholder="Quantity" value={ingredient.quantity} onChange={(e) => handleIngredientChange(index, 'quantity', e.target.value)} />
            <select value={ingredient.unit} onChange={(e) => handleIngredientChange(index, 'unit', e.target.value)} >
              <option value="">-- Unit --</option>
              <option value="cups">Cups</option>
              <option value="tablespoons">Tablespoons</option>
              <option value="teaspoons">Teaspoons</option>
              <option value="grams">Grams</option>
              <option value="ounces">Ounces</option>
              <option value="pieces">Pieces</option>
            </select>
            {ingredients.length > 1 && <button type="button" onClick={() => handleRemoveIngredient(index)}>Remove</button>}
          </div>
        ))}
        <button type="button" onClick={handleAddIngredient}>Add Ingredient</button>

        <h3>Instructions</h3>
        <textarea placeholder="Instructions..." value={instructions} onChange={(e) => setInstructions(e.target.value)} rows={6} />

        <h3>Notes</h3>
        <textarea placeholder="Notes..." value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} />

        <br />
        <button type="submit">Update Recipe</button>
      </form>

      {message && <p>{message}</p>}
      {submittedRecipe && <p>Recipe updated successfully!</p>}
    </div>
  );
};

export default EditView;
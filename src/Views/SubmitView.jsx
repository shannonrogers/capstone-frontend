import React, { useState } from 'react';
import { API_URL } from '../contexts/AuthContext';

const SubmitView = () => {
  const [recipeTitle, setRecipeTitle] = useState('');
  const [servings, setServings] = useState('');
  const [cuisine, setCuisine] = useState('');
  const [ingredients, setIngredients] = useState([{ name: '', quantity: '', unit: '' }]);
  const [instructions, setInstructions] = useState('');
  const [notes, setNotes] = useState('');
  const [image, setImage] = useState(null);
  const [message, setMessage] = useState('');
  const [submittedRecipe, setSubmittedRecipe] = useState(null);

  // --- Ingredient handlers ---
  const handleIngredientChange = (index, field, value) => {
    const newIngredients = [...ingredients];
    newIngredients[index][field] = value;
    setIngredients(newIngredients);
  };

  const handleAddIngredient = () => {
    setIngredients([...ingredients, { name: '', quantity: '', unit: '' }]);
  };

  const handleRemoveIngredient = (index) => {
    const newIngredients = ingredients.filter((_, i) => i !== index);
    setIngredients(newIngredients);
  };

  const handleImageChange = (event) => {
    const file = event.target.files[0];
    if (file) setImage(file);
  };

  // --- Submit handler ---
  const handleSubmit = async (event) => {
    event.preventDefault();

    // Convert ingredients array into a text string for backend
    const ingredientsText = ingredients
      .map((i) => `${i.quantity} ${i.unit} ${i.name}`)
      .join(', ');

    const formData = new FormData();
    formData.append('name', recipeTitle);
    formData.append('servings', servings);
    formData.append('cuisine', cuisine);
    formData.append('ingredients', ingredientsText);
    formData.append('instructions', instructions);
    formData.append('notes', notes);
    if (image) formData.append('image', image);

    try {
      const token = localStorage.getItem('token'); // assuming JWT saved here
      const response = await fetch(`${API_URL}/recipes`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData, // must NOT include Content-Type manually
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || 'Recipe submission failed');
      }

      const data = await response.json();
      setSubmittedRecipe(data);
      setMessage('Recipe submitted successfully!');

    //   Reset form fields
      setRecipeTitle('');
      setServings('');
      setCuisine('');
      setIngredients([{ name: '', quantity: '', unit: '' }]);
      setInstructions('');
      setNotes('');
      setImage(null);
    } catch (error) {
      console.error(error);
      setMessage(error.message);
    }
  };

  return (
    <div>
      <h2>Recipe Submission Form</h2>

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Recipe Title"
          value={recipeTitle}
          onChange={(e) => setRecipeTitle(e.target.value)}
          required
        />

        <input
          type="number"
          placeholder="Servings"
          min={1}
          max={20}
          value={servings}
          onChange={(e) => setServings(e.target.value)}
        //   required
        />

        <label>Cuisine:</label>
        <select
          value={cuisine}
          onChange={(e) => setCuisine(e.target.value)}
        //   required
        >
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
            <input
              type="text"
              placeholder="Ingredient"
              value={ingredient.name}
              onChange={(e) =>
                handleIngredientChange(index, 'name', e.target.value)
              }
              required
            />
            <input
              type="number"
              placeholder="Quantity"
              value={ingredient.quantity}
              onChange={(e) =>
                handleIngredientChange(index, 'quantity', e.target.value)
              }
              required
            />
            <select
              value={ingredient.unit}
              onChange={(e) =>
                handleIngredientChange(index, 'unit', e.target.value)
              }
              required
            >
              <option value="">-- Unit --</option>
              <option value="cups">Cups</option>
              <option value="tablespoons">Tablespoons</option>
              <option value="teaspoons">Teaspoons</option>
              <option value="grams">Grams</option>
              <option value="ounces">Ounces</option>
              <option value="pieces">Pieces</option>
            </select>
            {ingredients.length > 1 && (
              <button
                type="button"
                onClick={() => handleRemoveIngredient(index)}
              >
                Remove
              </button>
            )}
          </div>
        ))}
        <button type="button" onClick={handleAddIngredient}>
          Add Ingredient
        </button>

        <h3>Instructions</h3>
        <textarea
          placeholder="Write full instructions here..."
          value={instructions}
          onChange={(e) => setInstructions(e.target.value)}
          rows={6}
          required
        />

        <h3>Notes</h3>
        <textarea
          placeholder="Optional notes, tips, or substitutions..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={3}
        />

        <h3>Add Image</h3>
        <input type="file" accept="image/*" onChange={handleImageChange} />
        {image && (
          <img
            src={URL.createObjectURL(image)}
            alt="Preview"
            width="200"
            height="200"
          />
        )}

        <br />
        <button type="submit">Submit Recipe</button>
      </form>

      {message && <p>{message}</p>}

      {submittedRecipe && (
        <div className="recipe-card">
          <h3>{submittedRecipe.name}</h3>
          {submittedRecipe.image_mimetype && (
            <img
              src={`${API_URL}/recipes/${submittedRecipe.id}/image`}
              alt="Recipe"
              width="200"
              height="200"
            />
          )}
          <p><strong>Servings:</strong> {submittedRecipe.servings}</p>
          <p><strong>Cuisine:</strong> {submittedRecipe.cuisine}</p>
          <p><strong>Ingredients:</strong> {submittedRecipe.ingredients}</p>
          <p><strong>Instructions:</strong> {submittedRecipe.instructions}</p>
          {submittedRecipe.notes && <p><strong>Notes:</strong> {submittedRecipe.notes}</p>}
        </div>
      )}
    </div>
  );
};

export default SubmitView;

import React, { useState } from 'react';
import {API_URL} from '../contexts/AuthContext'


//creating all states
const SubmitView = () => {
  const [recipeTitle, setRecipeTitle] = useState('');
  const [description, setDescription] = useState('');
  const [servings, setServings] = useState('');
  const [cuisine, setCuisine] = useState('');
  const [ingredients, setIngredients] = useState([{ name: '', quantity: '', unit: '' }]);
  const [instructions, setInstructions] = useState('');
  const [image, setImage] = useState(null);
  const [submittedRecipe, setSubmittedRecipe] = useState(null);


  // Handle ingredient changes
  //field tells what field to change ie. name, quantity, unit
  const handleIngredientChange = (index, field, value) => {
    const newIngredients = [...ingredients];
    //changes the field in that index spot to the input value
    newIngredients[index][field] = value;
    setIngredients(newIngredients);
  };

  const handleAddIngredient = () => {
    setIngredients([...ingredients, { name: '', quantity: '', unit: '' }]);
  };

  const handleRemoveIngredient = (index) => {
    // because we are filtering only for the index, you include an underscore in the element's place
    const newIngredients = ingredients.filter((_, i) => i !== index);
    setIngredients(newIngredients);
  };

  const handleImageChange = (event) => {
    //the index zero is to grab only the first file if multiple are uploaded
    const file = event.target.files[0];
    if (file) setImage(file);
  };


  
  const handleSubmit = async (event) => {
    event.preventDefault();
   

      const recipeData = {
        recipeTitle,
        description,
        servings,
        cuisine,
        ingredients,
        instructions,
        image,
      };

      setSubmittedRecipe(recipeData);

      // Reset form
      setRecipeTitle('');
      setDescription('');
      setServings('');
      setCuisine('');
      setIngredients([{ name: '', quantity: '', unit: '' }]);
      setInstructions('');
      setImage(null);
 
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
          type="text"
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
        />

        <input
          type="number"
          placeholder="Servings"
          min={1}
          max={20}
          value={servings}
          onChange={(e) => setServings(e.target.value)}
          required
        />


        <label>Cuisine:</label>
        <select
          value={cuisine}
          onChange={(e) => setCuisine(e.target.value)}
          required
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
            {/* creates remove button if more than one ingredient */}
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

        <h3>Add Image</h3>
        <input
          type="file"
          accept="image/*"
          onChange={handleImageChange}
          
        />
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

      {submittedRecipe && (
         <div className="recipe-card">
          <h3>Recipe Submitted Successfully!</h3>
          <h4>{submittedRecipe.recipeTitle}</h4>
            {submittedRecipe.image && (
            <img
              src={URL.createObjectURL(submittedRecipe.image)}
              alt="Recipe"
              width="200"
              height="200"
            />
          )}
          <p><strong>Description:</strong> {submittedRecipe.description}</p>
          <p><strong>Servings:</strong> {submittedRecipe.servings}</p>
          <p><strong>Cuisine:</strong> {submittedRecipe.cuisine}</p>
          <p><strong>Ingredients:</strong></p>
          <ul>
            {submittedRecipe.ingredients.map((ingredient, idx) => (
              <li key={idx}>
                {ingredient.quantity} {ingredient.unit} {ingredient.name}
              </li>
            ))}
          </ul>
          <p><strong>Instructions:</strong> {submittedRecipe.instructions}</p>
        
        </div>
      )}
    </div>
  );
};

export default SubmitView;

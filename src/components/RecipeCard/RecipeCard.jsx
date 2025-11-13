import React from 'react'
import { API_URL } from '../../contexts/AuthContext'
import './RecipeCard.css'
import { useNavigate } from 'react-router-dom'

const RecipeCard = ({ recipe }) => {
  const navigate = useNavigate();

  const ingredientsArray = (() => {
  if (Array.isArray(recipe.ingredients)) return recipe.ingredients;
  try {
    const parsed = JSON.parse(recipe.ingredients);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
})();


  return (
    <div className="recipe-card" onClick={() => navigate('/recipes/' + recipe.id)}>
      <h3>{recipe.name}</h3>
      {recipe.image_mimetype && (
        <img src={`${API_URL}/recipes/${recipe.id}/image`} alt={recipe.name}
          width="200"
          height="200"
        />
      )}
      <p>Servings: {recipe.servings}</p>
      <p>Cuisine: {recipe.cuisine}</p>
      <p>
      Ingredients: {ingredientsArray.length > 0 ? ingredientsArray.map(i => `${i.quantity} ${i.unit} ${i.name}`).join(', ') : 'N/A'}
    </p>
      <p>Notes: {recipe.notes}</p>
    </div>
  )
}

export default RecipeCard
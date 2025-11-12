import React from 'react'
import { API_URL } from '../../contexts/AuthContext'
import './RecipeCard.css'
import { useNavigate } from 'react-router-dom'

const RecipeCard = ({ recipe }) => {
  const navigate = useNavigate();

  return (
    <div className="recipe-card" onClick={() => navigate('/recipes/' + recipe.id)}>
      <h3>{recipe.name}</h3>
      {recipe.image_mimetype && (
        <img
          src={`${API_URL}/recipes/${recipe.id}/image`}
          alt={recipe.name}
          width="200"
          height="200"
        />
      )}
      <p>Servings: {recipe.servings}</p>
      <p>Cuisine: {recipe.cuisine}</p>
      <p>Ingredients: {recipe.ingredients}</p>
      <p>Instructions: {recipe.instructions}</p>
      <p>Notes: {recipe.notes}</p>
    </div>
  )
}

export default RecipeCard
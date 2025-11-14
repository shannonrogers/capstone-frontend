import React from 'react';
import { API_URL } from '../../contexts/AuthContext';
import './SavedRecipeCard.css';
import { useNavigate } from 'react-router-dom';


const SavedRecipeCard = ({ savedrecipe }) => {
const navigate = useNavigate();

  return (
      <div className="recipe-card" onClick={() => navigate(`/saved-recipes/${savedrecipe.id}?source=saved`)}>
      <h3>{savedrecipe.name || 'Untitled Recipe'}</h3>

      {savedrecipe.image_mimetype && (
              <img src={`${API_URL}/saved-recipes/${savedrecipe.id}/image`} alt={savedrecipe.name}
                width="200"
                height="200"
              />
            )}

      <p>Servings: {savedrecipe.servings}</p>
      <p>Cuisine: {savedrecipe.cuisine}</p>
      <p>Ingredients: {savedrecipe.ingredients}</p>
      <p>Notes: {savedrecipe.notes}</p>
    </div>
  );
};

export default SavedRecipeCard;

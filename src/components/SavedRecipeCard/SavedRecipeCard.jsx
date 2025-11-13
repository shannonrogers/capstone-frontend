import React from 'react';
import { API_URL } from '../../contexts/AuthContext';
import './SavedRecipeCard.css';
import { useNavigate } from 'react-router-dom';


const SavedRecipeCard = ({ savedrecipe }) => {
  const navigate = useNavigate();

  // ⛔️ Prevent crash if savedrecipe is undefined
  if (!savedrecipe) {
    console.warn('SavedRecipeCard: savedrecipe prop is missing');
    return null;
  }

  const ingredientsArray = (() => {
    // handle missing or malformed ingredients
    if (!savedrecipe.ingredients) return [];
    if (Array.isArray(savedrecipe.ingredients)) return savedrecipe.ingredients;

    try {
      const parsed = JSON.parse(savedrecipe.ingredients);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  })();

  const handleClick = () => {
    console.log('Navigating to saved recipe:', savedrecipe.id);
    navigate(`/saved-recipes/${savedrecipe.id}?source=saved`);
  };

  return (
    <div className="recipe-card" onClick={handleClick}>
      <h3>{savedrecipe.name || 'Untitled Recipe'}</h3>

      {savedrecipe.image_mimetype && (
        <img
          src={`${API_URL}/saved-recipes/${savedrecipe.id}/image`}
          alt={savedrecipe.name || 'Saved recipe image'}
          width="200"
          height="200"
        />
      )}

      <p>Servings: {savedrecipe.servings || 'N/A'}</p>
      <p>Cuisine: {savedrecipe.cuisine || 'N/A'}</p>
      <p>
        Ingredients:{' '}
        {ingredientsArray.length > 0
          ? ingredientsArray.map(i => `${i.quantity || ''} ${i.unit || ''} ${i.name || ''}`).join(', ')
          : 'N/A'}
      </p>
      <p>Notes: {savedrecipe.notes || 'None'}</p>
    </div>
  );
};

export default SavedRecipeCard;

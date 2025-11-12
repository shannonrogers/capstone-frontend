import React from 'react';
import { useParams } from 'react-router-dom';

const RecipeDetailView = () => {
  const { id } = useParams();

  return <h2>Recipe Detail Page - ID: {id}</h2>;
};

export default RecipeDetailView;
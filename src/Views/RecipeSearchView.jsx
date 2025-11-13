import React, { useState } from 'react'
import { API_URL } from '../contexts/AuthContext'
import '../components/styles/RecipeSearchView.css'
import { useNavigate } from 'react-router-dom'

const RecipeSearchView = () => {
  const [query, setQuery] = useState('')
  const [localRecipes, setLocalRecipes] = useState([])
  const [mealDbRecipes, setMealDbRecipes] = useState([])
  const [message, setMessage] = useState('')
  const navigate = useNavigate()

  const handleSearch = async (e) => {
    e.preventDefault()

    if (!query.trim()) {
      setMessage('Please enter a search term.')
      return
    }

    setMessage('Searching...')
    setLocalRecipes([])
    setMealDbRecipes([])

    try {
      const localResponse = await fetch(
        `${API_URL}/recipes/search?query=${encodeURIComponent(query)}`
      )
      const localData = await localResponse.json()

      const mealDbResponse = await fetch(
        `https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(query)}`
      )
      const mealDbData = await mealDbResponse.json()

      const mealResults = mealDbData.meals || []
      const localResults = localResponse.ok ? localData : []

      if (localResults.length === 0 && mealResults.length === 0) {
        setMessage('No recipes found.')
      } else {
        setMessage('')
      }

      setLocalRecipes(localResults)
      setMealDbRecipes(mealResults)
    } catch (error) {
      console.error(error)
      setMessage('Error: Could not fetch recipes.')
    }
  }

  return (
    <div className="search-view">
      <h3 className="search-header">Search Recipes</h3>

      <form onSubmit={handleSearch} className="search-form">
        <input
          className="search-input"
          type="text"
          placeholder="Search for recipes..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button type="submit" className="search-btn">Search</button>
      </form>

      {message && <p className="search-message">{message}</p>}

      {/* Local Recipes */}
      {localRecipes.length > 0 && (
        <div className="search-section">
          <h4 className="section-title">Your Recipes</h4>
          <ul className="results-list">
            {localRecipes.map((recipe) => (
              <li key={`local-${recipe.id}`} className="result-item">
                <strong
                  className="result-link"
                  onClick={() => navigate(`/recipes/${recipe.id}?source=local`)}
                  style={{ cursor: "pointer", color: "blue" }}
                >
                  {recipe.name}
                </strong>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* MealDB Recipes */}
      {mealDbRecipes.length > 0 && (
        <div className="search-section">
          <h4 className="section-title">MealDB Recipes</h4>
          <ul className="results-list">
            {mealDbRecipes.map((meal) => (
              <li key={`mealdb-${meal.idMeal}`} className="result-item">
                <strong
                  className="result-link"
                  onClick={() => navigate(`/recipes/${meal.idMeal}?source=mealdb`)}
                  style={{ cursor: "pointer", color: "blue" }}
                >
                  {meal.strMeal}
                </strong>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default RecipeSearchView;
import React, { useState } from 'react'
import { API_URL } from '../contexts/AuthContext'

const RecipeSearchView = () => {
  const [query, setQuery] = useState('')
  const [localRecipes, setLocalRecipes] = useState([])
  const [mealDbRecipes, setMealDbRecipes] = useState([])
  const [message, setMessage] = useState('')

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
      // Search your Flask backend
      const localResponse = await fetch(
        `${API_URL}/recipes/search?query=${encodeURIComponent(query)}`
      )
      const localData = await localResponse.json()

      // Search the MealDB API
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
    <div>
      <h3>Search Recipes</h3>

      <form onSubmit={handleSearch}>
        <input
          type="text"
          placeholder="Search for recipes..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button type="submit">Search</button>
      </form>

      {message && <p>{message}</p>}

      {/* Local Recipes */}
      {localRecipes.length > 0 && (
        <div>
          <h4>Your Recipes</h4>
          <ul>
            {localRecipes.map((recipe) => (
              <li key={`local-${recipe.id}`}>
                <strong>
                  <a href={`/recipes/${recipe.id}?source=local`}>{recipe.name}</a>
                </strong>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* MealDB Recipes */}
      {mealDbRecipes.length > 0 && (
        <div>
          <h4>MealDB Recipes</h4>
          <ul>
            {mealDbRecipes.map((meal) => (
              <li key={`mealdb-${meal.idMeal}`}>
                <strong>
                  <a href={`/recipes/${meal.idMeal}?source=mealdb`}>{meal.strMeal}</a>
                </strong>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

export default RecipeSearchView
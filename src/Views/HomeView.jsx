import React, { useEffect, useState } from 'react';
import { useAuth, API_URL } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import RecipeCard from '../components/RecipeCard/RecipeCard';
import UserProfilesCard from '../components/UserProfiles/UserProfilesCard'
import SavedRecipeCard from '../components/SavedRecipeCard/SavedRecipeCard';
import '../components/styles/HomeView.css'

const HomeView = () => {
  const { user, token, logout } = useAuth();

  const [myRecipes, setMyRecipes] = useState([]);
  const [savedRecipes, setSavedRecipes] = useState([]);
  const [following, setFollowing] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  }

 
//   I eventually had to use AI help for this.  I kept getting an error with my saved recipes fetch even though my route was the same as what it is now and my recipes, which had the same path, were pulling.
//  The only difference I notice, aside from AI writing, is that I was missing the promise
  useEffect(() => {
    if (!user || !token) return; // Ensure user is logged in

    const fetchRecipes = async () => {
      try {
        // Fetch logged-in user's own recipes
        const res = await fetch(`${API_URL}/recipes/user/${user.id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!res.ok) throw new Error('Failed to fetch recipes');
        const data = await res.json();
        setMyRecipes(data);
      } catch (err) {
        console.error(err);
      }
    };

    const fetchSavedRecipes = async () => {
      try {
        // Fetch saved recipes for the logged-in user
        const res = await fetch(`${API_URL}/saved-recipes`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!res.ok) throw new Error('Failed to fetch saved recipes');
        const data = await res.json();
        setSavedRecipes(data);
      } catch (err) {
        console.error(err);
      }
    };

    const fetchFollowing = async () => {
      try {
        // Fetch following users for the logged-in user
        const res = await fetch(`${API_URL}/users/following`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!res.ok) throw new Error('Failed to fetch following users');
        const data = await res.json();
        setFollowing(data);
      } catch (err) {
        console.error(err);
      }
    };

    setLoading(true);
    Promise.all([fetchRecipes(), fetchSavedRecipes(), fetchFollowing()]).finally(() => setLoading(false));

  }, [user, token]);

  if (loading) return <div>Loading...</div>;

  return (
  <div className="home-view">
    <h2 className="home-greeting">Welcome back, {user.first_name}</h2>
    
    <div className="home-actions">
      <button onClick={handleLogout} className="home-button logout-button">Logout</button>
      <button onClick={() => navigate('/submit')} className="home-button submit-button">Submit a New Recipe</button>
      <button onClick={() => navigate('/search')} className="home-button search-button">Search Recipes</button>
      <button onClick={() => navigate('/profile')} className="home-button profile-button">Update/Delete Profile</button>
      <button onClick={() => navigate('/users/profiles')} className="home-button users-button">Search Users</button>
    </div>

    <div className="home-section following-section">
      <h3 className="section-title">Following</h3>
      {following.length === 0 ? (
        <p className="section-message">No following users found.</p>
      ) : (
        following.map((user) => (
          <UserProfilesCard key={user.id} user={user} className="following-card" />
        ))
      )}
    </div>

    <div className="home-section my-recipes-section">
      <h3 className="section-title">My Recipes</h3>
      {myRecipes.length === 0 ? (
        <p className="section-message">No recipes found.</p>
      ) : (
        myRecipes.map((recipe) => (
          <RecipeCard key={`local-${recipe.id}`} recipe={recipe} className="recipe-card" />
        ))
      )}
    </div>

    <div className="home-section saved-recipes-section">
      <h3 className="section-title">Saved Recipes</h3>
      {savedRecipes.length === 0 ? (
        <p className="section-message">No saved recipes found.</p>
      ) : savedRecipes.map(recipe => (
  <SavedRecipeCard key={recipe.id} savedrecipe={recipe} />
))
      }
    </div>
  </div>
);
}

export default HomeView;


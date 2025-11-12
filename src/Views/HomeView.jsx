import React, { useEffect, useState } from 'react';
import { useAuth, API_URL } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import RecipeCard from '../components/RecipeCard/RecipeCard';

const HomeView = () => {
  const { user, token, logout } = useAuth();

  const [myRecipes, setMyRecipes] = useState([]);
  const [savedRecipes, setSavedRecipes] = useState([]);
  const [following, setFollowing] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  }

  const handleSearch = () => {
    if (query.trim() !== '') {
      navigate(`/search?query=${encodeURIComponent(query)}`);
    }
  };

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
    <div>
        <h2>Welcome back, {user.first_name}</h2>
        
        <button onClick={handleLogout}>Logout</button>
        <button onClick={() => navigate('/submit')}>Submit a New Recipe</button>
        <input type="text" placeholder='Search Recipes' value={query} onChange={e => setQuery(e.target.value)} />
        <button onClick={handleSearch}>Go!</button>

      <h3>Following</h3>
      {following.length === 0 ? (
        <p>No following users found.</p>
      ) : (
        following.map(u => <div key={u.id}>{u.first_name} {u.last_name}</div>)
      )}

      <h3>My Recipes</h3>
      {myRecipes.length === 0 ? (
        <p>No recipes found.</p>
      ) : (
        myRecipes.map((recipe) => <RecipeCard key={recipe.id} recipe={recipe} />)
      )}

      <h3>Saved Recipes</h3>
      {savedRecipes.length === 0 ? (
        <p>No saved recipes found.</p>
      ) : (
        savedRecipes.map((recipe) => <RecipeCard key={recipe.id} recipe={recipe} />)
      )}

      
    </div>
  );
};

export default HomeView;


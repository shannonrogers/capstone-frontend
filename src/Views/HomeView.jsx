import React from 'react'
import { useEffect, useState } from 'react';
import { API_URL } from '../contexts/AuthContext';
import { useAuth } from '../contexts/AuthContext';

const HomeView = () => {

    const [myrecipes, setMyRecipes] = useState([]);
    const [savedRecipes, setSavedRecipes] = useState([]);
    const [following, setFollowing] = useState([]);
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const { user } = useAuth();

    useEffect(() => {
        const fetchRecipes = async() => {
            const response = await fetch(`${API_URL}/recipes/user/${user.id}`, {
                headers: {
                    Authorization: `Bearer ${user.token}`,
                    "Content-Type": "application/json"
                }
            });

            if(!response.ok) {
                // Handle error
                console.error("Failed to fetch recipes");
                return;
            }   

            const recipedata = await response.json();
            console.log(recipedata)
            setMyRecipes(recipedata);
        };

        fetchRecipes();

        const fetchSavedRecipes = async () => {
            const response = await fetch(`${API_URL}/saved-recipes`, {
                headers: {
                    Authorization: `Bearer ${user.token}`,
                    "Content-Type": "application/json"
                }
            });

            if(!response.ok) {
                // Handle error
                console.error("Failed to fetch saved recipes");
                return;
            }

            const savedData = await response.json();
            setSavedRecipes(savedData);
        };

        fetchSavedRecipes();

    }, []);
 

  return (
    <div>homeview</div>
  )
}

export default HomeView
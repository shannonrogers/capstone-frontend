import React from "react";
import { useAuth, API_URL } from "../../contexts/AuthContext";
import "./UserProfilesCard.css";

const UserProfileCard = ({ user }) => {
  const { token } = useAuth();

  const handleFollow = async () => {
    if (!token) {
      console.error('You must be logged in to follow users.');
      return;
    }

    try {
      const response = await fetch(`${API_URL}/users/follow/${user.id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to follow user.');
      }

      console.log(`You followed ${user.first_name}!`);
    } catch (error) {
      console.error('Failed to follow user:', error);
    }
  };

  return (
    <div className="user-card">
      <h3>{user.first_name} {user.last_name}</h3>
      {user.recipes && user.recipes.length > 0 && (
        <div className="user-card-recipe">
          <strong>Featured Recipe:</strong>
          <p>{user.recipes[0].name}</p>
        </div>
      )}
      <button onClick={handleFollow}>Follow</button>
    </div>
  );
};

export default UserProfileCard;
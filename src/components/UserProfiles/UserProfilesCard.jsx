import { useState, useEffect } from "react";
import { useAuth, API_URL } from "../../contexts/AuthContext";
import "./UserProfilesCard.css";

const UserProfileCard = ({ user }) => {
  const { token } = useAuth();
  const [isFollowing, setIsFollowing] = useState(null);
  const [friends, setFriends] = useState([]);

  // Fetch follow status on mount
  useEffect(() => {
    const fetchStatus = async () => {
      if (!token) return;

      try {
        const response = await fetch(`${API_URL}/users/following`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
        });

        if (!response.ok) throw new Error('Failed to fetch follow status');

        const data = await response.json();
        const followList = Array.isArray(data) ? data : [];
        setFriends(followList);
        const isFollowing = followList.some(f => f.id === user.id)
        setIsFollowing(isFollowing);

      } catch (error) {
        console.error(error);
      }
    };

    fetchStatus();
  }, [user.id, token]);

  const handleFollow = async () => {
    if (!token) return;

    try {
      const response = await fetch(`${API_URL}/users/follow/${user.id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) throw new Error('Failed to follow user');

      setIsFollowing(true); // update state immediately
      console.log(`You followed ${user.first_name}!`);
    } catch (error) {
      console.error(error);
    }
  };

  const handleUnfollow = async () => {
    if (!token) return;

    try {
      const response = await fetch(`${API_URL}/users/unfollow/${user.id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) throw new Error('Failed to unfollow user');

      setIsFollowing(false); // update state immediately
      console.log(`You unfollowed ${user.first_name}!`);
    } catch (error) {
      console.error(error);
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
      <button onClick={isFollowing ? handleUnfollow : handleFollow} disabled={isFollowing === null}>
         {isFollowing === null
          ? 'Loading...'          // show loading while fetching
          : isFollowing
          ? 'Unfollow'
          : 'Follow'}
      </button>
    </div>
  );
};

export default UserProfileCard;
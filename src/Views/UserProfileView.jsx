import React, { useState, useEffect } from 'react';
import { API_URL, useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import '../components/styles/UserProfileView.css'
 // or your index.css if global

const UserProfileView = () => {
  const { token, user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [message, setMessage] = useState('Loading profile...');
  const [loading, setLoading] = useState(true);
  const [following, setFollowing] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await fetch(`${API_URL}/users/${user.id}/profile`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });
        if (!response.ok) throw new Error('Failed to fetch profile');
        const data = await response.json();
        setProfile(data);
        setMessage('');
      } catch (error) {
        console.error(error);
        setMessage('Error loading profile.');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [token]);

  useEffect(() => {
    const fetchFollowing = async () => {
      try {
        const response = await fetch(`${API_URL}/users/following`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });

        const data = await response.json();
        setFollowing(data);
      } catch (error) {
        console.error('Error fetching following list:', error);
      }
    };

    if (token) fetchFollowing();
  }, [token]);

  const handleChange = (e) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this profile?')) return;
    try {
      const response = await fetch(`${API_URL}/users`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      if (!response.ok) throw new Error('Failed to delete profile');
      setMessage('Profile deleted successfully.');
      setProfile(null);
      navigate('/');
    } catch (error) {
      console.error(error);
      setMessage('Error deleting profile.');
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(`${API_URL}/users/profile`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(profile),
      });
      const data = await response.json();
      if (response.ok) {
        setMessage('Profile updated successfully.');
        setProfile(data);
      } else {
        setMessage(data.error || 'Error updating profile.');
      }
    } catch (error) {
      console.error(error);
      setMessage('Error updating profile.');
    }
  };

  if (loading) return <p className="text-center muted">Loading...</p>;
  if (!profile) return <p className="text-center muted">No profile found</p>;

  return (
    <main className="profile-view">
      <div className="card">
        <h3 className="text-center">Your Profile</h3>

        <div className="button-group text-center">
          <button className="btn-secondary" onClick={() => setShowForm(!showForm)}>
            {showForm ? 'Hide Form' : 'Edit Profile'}
          </button>
          <button className="btn-accent" onClick={handleDelete}>
            Delete Profile
          </button>
        </div>

        {showForm && (
          <form className="profile-form" onSubmit={handleSave}>
            <input
              type="text"
              name="first_name"
              placeholder="First Name"
              value={profile.first_name}
              onChange={handleChange}
            />
            <input
              type="text"
              name="last_name"
              placeholder="Last Name"
              value={profile.last_name}
              onChange={handleChange}
            />
            <input
              type="email"
              name="email"
              placeholder="Email"
              value={profile.email}
              onChange={handleChange}
            />
            <input
              type="password"
              name="password"
              placeholder="Password"
              value={profile.password || ''}
              onChange={handleChange}
            />
            <button type="submit" className="btn-primary">
              Save
            </button>
          </form>
        )}

        {message && <p className="text-center muted">{message}</p>}

        <div className="following-list">
          <h4>Following</h4>
          {following.length > 0 ? (
            <ul>
              {following.map((f) => (
                <li key={f.id}>{f.username || `${f.first_name} ${f.last_name}`}</li>
              ))}
            </ul>
          ) : (
            <p className="muted">You’re not following anyone yet.</p>
          )}
        </div>
      </div>
    </main>
  );
};

export default UserProfileView;
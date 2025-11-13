import React, { useEffect, useState } from 'react';
import { API_URL, useAuth } from '../contexts/AuthContext';
import UserProfilesCard from '../components/UserProfiles/UserProfilesCard';
import '../components/styles/UsersProfiles.css'

const UsersProfiles = () => {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await fetch(`${API_URL}/users`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        });
        if (!response.ok) throw new Error('Failed to fetch users');
        const data = await response.json();
        setUsers(data);
      } catch (error) {
        console.error(error);
      }
    };
    fetchUsers();
  }, []);
  

  return (
    <main className="users-view">
      <section className="users-header text-center">
        <h2>Community Profiles</h2>
        <p className="muted">Explore and connect with other members</p>
      </section>

      <section className="users-list">
        {users.length === 0 ? (
          <p className="muted text-center">No users found.</p>
        ) : (
          <div className="users-grid">
            {users.map((user) => (
              <UserProfilesCard key={user.id} user={user} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
};

export default UsersProfiles;
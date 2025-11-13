import React, { useEffect, useState} from 'react'
import { API_URL, useAuth } from '../contexts/AuthContext';
import UserProfilesCard from '../components/UserProfiles/UserProfilesCard'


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

    <div className="users-profiles">
    <h3>Users Profiles</h3>
      {users.length === 0 ? (
        <p>No users found.</p>
      ) : (
        users.map((user) => <UserProfilesCard key={user.id} user={user} />)
      )}
    </div>
  )
}

export default UsersProfiles
import React, {useState, useEffect} from 'react'
import {API_URL, useAuth} from '../contexts/AuthContext'
import { useNavigate } from 'react-router-dom'

const UserProfileView = () => {
    const {token, user} = useAuth()
    const[profile, setProfile] = useState(null)
    const[message, setMessage] = useState('Loading profile...')
    const[loading, setLoading] = useState(true)
    const[following, setFollowing] = useState([])
    const[showForm, setShowForm] = useState(false)
    const navigate = useNavigate()

    useEffect(()=>{
        const fetchProfile = async()=>{
            try{
                const response = await fetch(`${API_URL}/users/${user.id}/profile`, {
                    method: 'GET',
                    headers: {
                      'Authorization': `Bearer ${token}`,
                      'Content-Type': 'application/json',
                    }})
                if (!response.ok) throw new Error('Failed to fetch profile')
                const data = await response.json()
                setProfile(data)
                setMessage('')
            } catch (error){
                console.error(error)
                setMessage('Error loading profile.')
            } finally {
                setLoading (false)
            }
        }
        fetchProfile()
    }, [token])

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
        setProfile({ ...profile, [e.target.name]: e.target.value })
    }

    const handleDelete = async () => {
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

    const handleSave =async (e) => {
        e.preventDefault()
        try {
            const response = await fetch(`${API_URL}/users/profile`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(profile),
            })
            const data = await response.json()
            if (response.ok) {
              setMessage('Profile updated successfully.')
              setProfile(data)
            } else {
              setMessage(data.error || 'Error updating profile.')
            }
          } catch (error) {
            console.error(error)
            setMessage('Error updating profile.')
          }     
    }
    if (loading) return <p>Loading...</p>
    if (!profile) return <p>No profile found</p>

  return (
    <div>
      <h3>Your Profile</h3>
      <button onClick={() => setShowForm(!showForm)}>
        {showForm ? 'Hide Form' : 'Edit Profile'}
      </button>
      <button onClick={handleDelete}>Delete Profile</button>
      {showForm && (
        <form onSubmit={handleSave}>
          <input
            type="text"
            name="first_name"
            placeholder='First Name'
          value={profile.first_name}
          onChange={handleChange}
        />
        <input
          type="text"
          name="last_name"
          placeholder='Last Name'
          value={profile.last_name}
          onChange={handleChange}
        />
        <input
          type="email"
          name="email"
          placeholder='Email'
          value={profile.email}
          onChange={handleChange}
        />
        <input
          type="password"
          name="password"
          placeholder='Password'
          value={profile.password}
          onChange={handleChange}
        />
        <button type="submit">Save</button>
      </form>
      )}
    {message && <p>{message}</p>}

    </div>
  )
}

export default UserProfileView
import React, { useState } from 'react'
import {API_URL} from '../contexts/AuthContext'
import { useNavigate } from 'react-router-dom'


const CreateAccountView = () => {

    const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    password: ''
    })
    const [message, setMessage] = useState('')
    const navigate = useNavigate()


    const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

    const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage('Creating account...')

    try {
        const response = await fetch(`${API_URL}/users/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
    })

    const data = await response.json()

    if (response.ok) {
        setMessage('Account created successfully!')
        setFormData({ first_name: '', last_name: '', email: '', password: '' })
        navigate('/home')
      } else {
        setMessage(data.error || 'Something went wrong.')
      }
    } catch (error) {
      console.error(error)
      setMessage('Error: please try again.')
    }
  }

  return (
    <div>
      <h3>Create an Account</h3>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          name="first_name"
          placeholder="First Name"
          value={formData.first_name}
          onChange={handleChange}
          required
        />
        <input
          type="text"
          name="last_name"
          placeholder="Last Name"
          value={formData.last_name}
          onChange={handleChange}
          required
        />
        <input
          type="email"
          name="email"
          placeholder="Email"
          value={formData.email}
          onChange={handleChange}
          required
        />
        <input
          type="password"
          name="password"
          placeholder="Password"
          value={formData.password}
          onChange={handleChange}
          required
        />
        <button type="submit">Create Account</button>
      </form>

      {message && <p>{message}</p>}
    </div>
  )
}

export default CreateAccountView
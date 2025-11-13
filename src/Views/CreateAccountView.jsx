import React, { useState } from 'react'
import {API_URL} from '../contexts/AuthContext'
import { useNavigate } from 'react-router-dom'
import '../components/styles/CreateAccountView.css'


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
        navigate('/')
      } else {
        setMessage(data.error || 'Something went wrong.')
      }
    } catch (error) {
      console.error(error)
      setMessage('Error: please try again.')
    }
  }

  return (
  <div className="register-view">
    <h3 className="register-title">Create an Account</h3>

    <form onSubmit={handleSubmit} className="register-form">
      <input
        type="text"
        name="first_name"
        placeholder="First Name"
        value={formData.first_name}
        onChange={handleChange}
        required
        className="form-input"
      />
      <input
        type="text"
        name="last_name"
        placeholder="Last Name"
        value={formData.last_name}
        onChange={handleChange}
        required
        className="form-input"
      />
      <input
        type="email"
        name="email"
        placeholder="Email"
        value={formData.email}
        onChange={handleChange}
        required
        className="form-input"
      />
      <input
        type="password"
        name="password"
        placeholder="Password"
        value={formData.password}
        onChange={handleChange}
        required
        className="form-input"
      />
      <button type="submit" className="submit-button">Create Account</button>
    </form>

    {message && <p className="form-message">{message}</p>}
  </div>
);
}

export default CreateAccountView;
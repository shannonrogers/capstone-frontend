import React, { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { Link, useNavigate } from 'react-router-dom'
import '../components/styles/loginview.css'

const LoginView = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const { login, } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage('Logging in...')

    const success = await login(email, password)

    if (success) {
      setMessage('Login successful!')
      navigate('/home')
    } else {
      setMessage('Invalid email or password')
    }
  }

 return (
  <div className="login-view">
    <h1 className="login-title">Welcome to What's Cookin!</h1>
    <h3 className="login-subtitle">Login</h3>

    <form onSubmit={handleSubmit} className="login-form">
      <input
        type="email"
        placeholder="email"
        name="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
        className="login-input email-input"
      />
      <input
        type="password"
        placeholder="password"
        name="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
        className="login-input password-input"
      />
      <button type="submit" className="login-button submit-button">
        Submit
      </button>

      <Link to="/register" className="register-link">
        <button type="button" className="login-button register-button">
          Create Account
        </button>
      </Link>
    </form>

    {message && <p className="login-message">{message}</p>}
  </div>
)

}

export default LoginView
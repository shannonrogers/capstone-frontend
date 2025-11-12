import React, { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { Link, useNavigate } from 'react-router-dom'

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
    <div>
      <h1>Welcome to What's Cookin!</h1>
      <h3>Login</h3>

      <form onSubmit={handleSubmit}>
        <input
          type="email"
          placeholder="email"
          name="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="password"
          name="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button type="submit">Submit</button>

        <Link to="/register">
          <button type="button">Create Account</button>
        </Link>
      </form>

      {message && <p>{message}</p>}
    </div>
  )
}

export default LoginView
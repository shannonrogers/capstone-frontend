import React from 'react'
import { NavLink } from 'react-router-dom'

const NavBar = () => {
  return (
    <div>
        <h1>What's Cookin'</h1>
        <ul>
            <NavLink to='/'>Login</NavLink> 
        </ul>
    </div>
  )
}

export default NavBar
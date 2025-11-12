import React from 'react'
import { NavLink } from 'react-router-dom'

const NavBar = () => {
  return (
    <div>
        <h4>What's Cookin'</h4>
        <ul>
            <NavLink to='/'>Login</NavLink> 
            <NavLink to='/home'>Home</NavLink>
            <NavLink to='/submit'>Submit a New Recipe</NavLink>
            <NavLink to='/search'>Search a recipe</NavLink>
        </ul>
    </div>
  )
}

export default NavBar
import React from 'react';
import { NavLink } from 'react-router-dom';
import './NavBar.css';


 // Adjust path to your logo image

const NavBar = () => {
  return (
    <nav className="navbar">
      <div className="navbar-left">
        <img src="/logo.png" alt="What's Cookin' Logo" className="navbar-logo-img" />
        <h4 className="navbar-logo-text">What’s Cookin’</h4>
      </div>

      <ul className="nav-links">
        <NavLink to="/" className="nav-link">Login</NavLink>
        <NavLink to="/home" className="nav-link">Home</NavLink>
        <NavLink to="/submit" className="nav-link">Submit a New Recipe</NavLink>
        <NavLink to="/search" className="nav-link">Search a Recipe</NavLink>
      </ul>
    </nav>
  );
};

export default NavBar;
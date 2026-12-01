import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCity } from '../context/CityContext';

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const { selectedCity, selectCity, cities } = useCity();
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/movies?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  const handleCityChange = (e) => {
    const cityId = Number(e.target.value);
    const matched = cities.find(c => c.id === cityId);
    selectCity(matched || null);
  };

  return (
    <nav className="navbar">
      <div className="nav-left">
        <Link to="/" className="logo">MovieBook</Link>
        <ul className="nav-links">
          <li className={location.pathname === '/' ? 'active' : ''}>
            <Link to="/">Home</Link>
          </li>
          <li className={location.pathname.startsWith('/movies') ? 'active' : ''}>
            <Link to="/movies">Movies</Link>
          </li>
          {user && (
            <li className={location.pathname === '/my-bookings' ? 'active' : ''}>
              <Link to="/my-bookings">My Bookings</Link>
            </li>
          )}
          {user && isAdmin() && (
            <li className={location.pathname.startsWith('/admin') ? 'active' : ''}>
              <Link to="/admin">Admin Dashboard</Link>
            </li>
          )}
        </ul>
      </div>

      <form className="search-bar-container" onSubmit={handleSearchSubmit}>
        <input
          type="text"
          placeholder="Search for movies, genres..."
          className="search-input"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </form>

      <div className="nav-right">
        {cities && cities.length > 0 && (
          <select 
            className="city-select" 
            value={selectedCity ? selectedCity.id : ''} 
            onChange={handleCityChange}
          >
            {cities.map(city => (
              <option key={city.id} value={city.id}>{city.name}</option>
            ))}
          </select>
        )}

        {user ? (
          <div className="user-profile-menu">
            <span className="user-name">Hi, {user.name.split(' ')[0]}</span>
            <button onClick={logout} className="logout-btn">Logout</button>
          </div>
        ) : (
          <>
            <Link to="/login" className="btn-secondary" style={{ padding: '0.4rem 1rem', fontSize: '0.9rem' }}>Login</Link>
            <Link to="/register" className="btn-primary" style={{ padding: '0.4rem 1rem', fontSize: '0.9rem' }}>Sign Up</Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;

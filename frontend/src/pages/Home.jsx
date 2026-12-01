import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import movieService from '../services/movieService';

const Home = () => {
  const [nowShowing, setNowShowing] = useState([]);
  const [upcoming, setUpcoming] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchMovies = async () => {
      try {
        const movies = await movieService.getAllMovies();
        setNowShowing(movies.filter(m => m.status === 'NOW_SHOWING'));
        setUpcoming(movies.filter(m => m.status === 'UPCOMING'));
      } catch (err) {
        console.error("Failed to load movies:", err);
        setError('Unable to fetch movies. Please check if the backend server is running.');
      } finally {
        setLoading(false);
      }
    };

    fetchMovies();
  }, []);

  if (loading) {
    return (
      <div className="spinner-container">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="hero-banner">
        <div className="hero-text">
          <h1>Experience Cinema Like Never Before</h1>
          <p>Book tickets for your favorite movies, explore modern theatres, and secure the best seats instantly.</p>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      {/* Now Showing Section */}
      <div style={{ marginBottom: '3rem' }}>
        <div className="section-header">
          <h2>Now Showing</h2>
          <Link to="/movies?tab=now-showing" style={{ color: '#f84464', fontSize: '0.9rem', fontWeight: '600' }}>Explore All</Link>
        </div>
        {nowShowing.length === 0 ? (
          <div className="empty-state">
            <p>No movies are currently showing. Log in as <strong>admin@moviebook.com</strong> to add some!</p>
          </div>
        ) : (
          <div className="movies-grid">
            {nowShowing.map(movie => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
          </div>
        )}
      </div>

      {/* Upcoming Section */}
      <div>
        <div className="section-header">
          <h2>Upcoming Releases</h2>
          <Link to="/movies?tab=upcoming" style={{ color: '#f84464', fontSize: '0.9rem', fontWeight: '600' }}>Explore All</Link>
        </div>
        {upcoming.length === 0 ? (
          <div className="empty-state">
            <p>No upcoming movies scheduled at the moment.</p>
          </div>
        ) : (
          <div className="movies-grid">
            {upcoming.map(movie => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// Reusable MovieCard Sub-component
export const MovieCard = ({ movie }) => {
  return (
    <div className="movie-card">
      <div className="movie-poster-container">
        <img 
          src={movie.posterUrl || 'https://images.unsplash.com/photo-1440404653325-ab127d49abc1?auto=format&fit=crop&w=400&q=80'} 
          alt={movie.title} 
          className="movie-poster" 
        />
        {movie.rating && (
          <div className="movie-rating-badge">
            <span className="rating-star">★</span> {movie.rating.toFixed(1)}/10
          </div>
        )}
      </div>
      <div className="movie-card-info">
        <h3 className="movie-card-title">{movie.title}</h3>
        <span className="movie-card-genre">{movie.genre || 'General'}</span>
        <span className="movie-card-lang">{movie.language || 'English'}</span>
      </div>
      <Link to={`/movies/${movie.id}`} className="movie-card-btn">
        Book Tickets
      </Link>
    </div>
  );
};

export default Home;

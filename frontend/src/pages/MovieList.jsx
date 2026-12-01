import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import movieService from '../services/movieService';
import { MovieCard } from './Home';

const MovieList = () => {
  const [searchParams] = useSearchParams();
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Tab State: 'NOW_SHOWING', 'UPCOMING'
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') === 'upcoming' ? 'UPCOMING' : 'NOW_SHOWING');
  
  // Filter states
  const [selectedLanguages, setSelectedLanguages] = useState([]);
  const [selectedGenres, setSelectedGenres] = useState([]);

  // Available filters extracted dynamically from movies or hardcoded for cinema app standard
  const languagesList = ['English', 'Hindi', 'Telugu', 'Tamil', 'Spanish', 'Japanese'];
  const genresList = ['Action', 'Comedy', 'Drama', 'Sci-Fi', 'Thriller', 'Horror', 'Romance', 'Animation'];

  useEffect(() => {
    const fetchMovies = async () => {
      setLoading(true);
      try {
        const query = searchParams.get('search') || '';
        // If there's a search query, fetch by query. Otherwise, fetch based on tab.
        const data = await movieService.getAllMovies(query, query ? '' : activeTab);
        setMovies(data);
      } catch (err) {
        console.error("Failed to load movies:", err);
        setError('Error fetching movies.');
      } finally {
        setLoading(false);
      }
    };

    fetchMovies();
  }, [searchParams, activeTab]);

  const handleLanguageChange = (lang) => {
    if (selectedLanguages.includes(lang)) {
      setSelectedLanguages(selectedLanguages.filter(l => l !== lang));
    } else {
      setSelectedLanguages([...selectedLanguages, lang]);
    }
  };

  const handleGenreChange = (genre) => {
    if (selectedGenres.includes(genre)) {
      setSelectedGenres(selectedGenres.filter(g => g !== genre));
    } else {
      setSelectedGenres([...selectedGenres, genre]);
    }
  };

  // Client-side filtering on top of query results to make interaction instantaneous
  const filteredMovies = movies.filter(movie => {
    // 1. Language filter
    if (selectedLanguages.length > 0) {
      if (!selectedLanguages.includes(movie.language)) {
        return false;
      }
    }
    // 2. Genre filter
    if (selectedGenres.length > 0) {
      if (!movie.genre || !selectedGenres.some(g => movie.genre.toLowerCase().includes(g.toLowerCase()))) {
        return false;
      }
    }
    return true;
  });

  const queryParamSearch = searchParams.get('search');

  return (
    <div>
      <div className="section-header">
        <h2>{queryParamSearch ? `Search Results for "${queryParamSearch}"` : 'Explore Movies'}</h2>
      </div>

      {!queryParamSearch && (
        <div className="tabs">
          <button 
            className={`tab-btn ${activeTab === 'NOW_SHOWING' ? 'active' : ''}`}
            onClick={() => setActiveTab('NOW_SHOWING')}
          >
            Now Showing
          </button>
          <button 
            className={`tab-btn ${activeTab === 'UPCOMING' ? 'active' : ''}`}
            onClick={() => setActiveTab('UPCOMING')}
          >
            Upcoming Releases
          </button>
        </div>
      )}

      {error && <div className="error-message">{error}</div>}

      <div className="movies-layout">
        {/* Sidebar Filters */}
        <aside className="filter-sidebar">
          <div className="filter-group">
            <h3>Languages</h3>
            <div className="filter-options">
              {languagesList.map(lang => (
                <label key={lang} className="filter-checkbox-label">
                  <input 
                    type="checkbox" 
                    checked={selectedLanguages.includes(lang)}
                    onChange={() => handleLanguageChange(lang)}
                  />
                  {lang}
                </label>
              ))}
            </div>
          </div>

          <div className="filter-group">
            <h3>Genres</h3>
            <div className="filter-options">
              {genresList.map(genre => (
                <label key={genre} className="filter-checkbox-label">
                  <input 
                    type="checkbox" 
                    checked={selectedGenres.includes(genre)}
                    onChange={() => handleGenreChange(genre)}
                  />
                  {genre}
                </label>
              ))}
            </div>
          </div>
        </aside>

        {/* Main Grid */}
        <main>
          {loading ? (
            <div className="spinner-container">
              <div className="spinner"></div>
            </div>
          ) : filteredMovies.length === 0 ? (
            <div className="empty-state">
              <p>No movies match your selected criteria.</p>
            </div>
          ) : (
            <div className="movies-grid">
              {filteredMovies.map(movie => (
                <MovieCard key={movie.id} movie={movie} />
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default MovieList;

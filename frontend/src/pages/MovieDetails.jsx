import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import movieService from '../services/movieService';
import showService from '../services/showService';
import { useCity } from '../context/CityContext';

const MovieDetails = () => {
  const { id } = useParams();
  const { selectedCity } = useCity();
  const navigate = useNavigate();

  const [movie, setMovie] = useState(null);
  const [shows, setShows] = useState([]);
  const [loadingMovie, setLoadingMovie] = useState(true);
  const [loadingShows, setLoadingShows] = useState(false);
  const [error, setError] = useState('');
  
  // Date selection states
  const [dates, setDates] = useState([]);
  const [selectedDate, setSelectedDate] = useState(null);

  // Generate date tabs on component mount
  useEffect(() => {
    const generateDates = () => {
      const datesList = [];
      const daysOfWeek = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
      
      for (let i = 0; i < 5; i++) {
        const tempDate = new Date();
        tempDate.setDate(tempDate.getDate() + i);
        
        datesList.push({
          dateStr: tempDate.toISOString().split('T')[0], // YYYY-MM-DD
          day: daysOfWeek[tempDate.getDay()],
          dateNum: tempDate.getDate()
        });
      }
      setDates(datesList);
      if (datesList.length > 0) {
        setSelectedDate(datesList[0]);
      }
    };
    
    generateDates();
  }, []);

  // Fetch movie details
  useEffect(() => {
    const fetchMovieDetails = async () => {
      setLoadingMovie(true);
      try {
        const data = await movieService.getMovieById(id);
        setMovie(data);
      } catch (err) {
        console.error("Error loading movie:", err);
        setError("Failed to load movie details.");
      } finally {
        setLoadingMovie(false);
      }
    };

    fetchMovieDetails();
  }, [id]);

  // Fetch shows when movie, city, or date changes
  useEffect(() => {
    const fetchShows = async () => {
      if (!selectedCity || !selectedDate) return;
      setLoadingShows(true);
      try {
        const data = await showService.getShowsByMovieAndCityAndDate(id, selectedCity.id, selectedDate.dateStr);
        setShows(data);
      } catch (err) {
        console.error("Error fetching shows:", err);
        setShows([]);
      } finally {
        setLoadingShows(false);
      }
    };

    fetchShows();
  }, [id, selectedCity, selectedDate]);

  // Group shows by Theatre
  const getGroupedShows = () => {
    const grouped = {};
    shows.forEach(show => {
      const theatre = show.screen.theatre;
      if (!grouped[theatre.id]) {
        grouped[theatre.id] = {
          theatre,
          showsList: []
        };
      }
      grouped[theatre.id].showsList.push(show);
    });
    // Sort shows by start time within each theatre
    Object.keys(grouped).forEach(theatreId => {
      grouped[theatreId].showsList.sort((a, b) => a.startTime.localeCompare(b.startTime));
    });
    return Object.values(grouped);
  };

  const handleShowClick = (showId) => {
    navigate(`/shows/${showId}`);
  };

  const formatShowTime = (timeStr) => {
    // Input format: HH:mm:ss or HH:mm, convert to 12 hour AM/PM format
    const parts = timeStr.split(':');
    let hours = parseInt(parts[0], 10);
    const minutes = parts[1];
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12; // hour '0' should be '12'
    return `${hours}:${minutes} ${ampm}`;
  };

  if (loadingMovie) {
    return (
      <div className="spinner-container">
        <div className="spinner"></div>
      </div>
    );
  }

  if (error || !movie) {
    return <div className="error-message">{error || "Movie not found"}</div>;
  }

  const groupedShows = getGroupedShows();

  return (
    <div>
      {/* Movie Details Hero Banner */}
      <div 
        className="movie-details-hero"
        style={{ backgroundImage: `url(${movie.posterUrl || 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1920&q=80'})` }}
      >
        <div className="movie-details-content">
          <img 
            src={movie.posterUrl || 'https://images.unsplash.com/photo-1440404653325-ab127d49abc1?auto=format&fit=crop&w=400&q=80'} 
            alt={movie.title} 
            className="movie-details-poster" 
          />
          <div className="movie-details-info">
            <h1>{movie.title}</h1>
            <div className="movie-meta-row">
              {movie.rating && (
                <div className="movie-meta-item">
                  <span className="rating-star">★</span> 
                  <strong>{movie.rating.toFixed(1)}/10</strong>
                </div>
              )}
              <div className="movie-meta-item">⏱ {movie.duration} mins</div>
              <div className="movie-meta-item">🏷 {movie.genre}</div>
              <div className="movie-meta-item">🗣 {movie.language}</div>
            </div>
            <p className="movie-desc">{movie.description}</p>
            {movie.trailerUrl && (
              <a 
                href={movie.trailerUrl} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="btn-secondary"
                style={{ width: 'fit-content', marginTop: '1rem', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
              >
                ▶ Watch Trailer
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Showtimes Listings Section */}
      <div className="showtimes-container">
        <div className="section-header">
          <h2>Select Date & Showtime in {selectedCity ? selectedCity.name : 'your City'}</h2>
        </div>

        {/* Dynamic Dates Bar */}
        <div className="date-selector">
          {dates.map(dateObj => (
            <button
              key={dateObj.dateStr}
              className={`date-tab ${selectedDate && selectedDate.dateStr === dateObj.dateStr ? 'active' : ''}`}
              onClick={() => setSelectedDate(dateObj)}
            >
              <span className="date-tab-day">{dateObj.day}</span>
              <span className="date-tab-num">{dateObj.dateNum}</span>
            </button>
          ))}
        </div>

        {/* Grouped Shows Grid */}
        {loadingShows ? (
          <div className="spinner-container" style={{ minHeight: '100px' }}>
            <div className="spinner" style={{ width: '30px', height: '30px' }}></div>
          </div>
        ) : groupedShows.length === 0 ? (
          <div className="empty-state">
            <p>No shows are available for {movie.title} in {selectedCity ? selectedCity.name : ''} on the selected date.</p>
          </div>
        ) : (
          <div className="theatres-list">
            {groupedShows.map(({ theatre, showsList }) => (
              <div key={theatre.id} className="theatre-card">
                <div className="theatre-info">
                  <h3 className="theatre-name">{theatre.name}</h3>
                  <p className="theatre-address">{theatre.address}</p>
                </div>
                <div className="showtimes-grid">
                  {showsList.map(show => (
                    <button
                      key={show.id}
                      className="showtime-button"
                      onClick={() => handleShowClick(show.id)}
                    >
                      {formatShowTime(show.startTime)}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MovieDetails;

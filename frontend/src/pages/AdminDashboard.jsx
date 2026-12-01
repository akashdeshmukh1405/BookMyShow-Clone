import React, { useState, useEffect } from 'react';
import api from '../services/api';
import movieService from '../services/movieService';
import cityService from '../services/cityService';
import theatreService from '../services/theatreService';
import showService from '../services/showService';
import bookingService from '../services/bookingService';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Loaded lists for admin panel
  const [movies, setMovies] = useState([]);
  const [cities, setCities] = useState([]);
  const [theatres, setTheatres] = useState([]);
  const [screens, setScreens] = useState([]);
  const [shows, setShows] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [users, setUsers] = useState([]);
  const [payments, setPayments] = useState([]);

  // Form states
  const [movieForm, setMovieForm] = useState({
    title: '', description: '', language: 'English', genre: '',
    duration: 120, releaseDate: '', rating: 8.5, posterUrl: '',
    trailerUrl: '', status: 'NOW_SHOWING',
    cities: [],
    firstShowTime: '10:00',
    lastShowTime: '22:00',
    showInterval: 3,
    defaultPrice: 200,
    futureDays: 7
  });
  
  const [cityForm, setCityForm] = useState({ name: '' });
  
  const [theatreForm, setTheatreForm] = useState({ name: '', address: '', cityId: '' });
  
  const [screenForm, setScreenForm] = useState({ name: '', theatreId: '' });
  
  const [seatForm, setSeatForm] = useState({
    screenId: '', regularRows: 4, premiumRows: 2, reclinerRows: 1, seatsPerRow: 8
  });
  
  const [showForm, setShowForm] = useState({
    movieId: '', screenId: '', showDate: '', startTime: '', endTime: '', price: 150
  });

  const [editingMovieId, setEditingMovieId] = useState(null);

  // Fetch admin stats
  const fetchStats = async () => {
    try {
      const response = await api.get('/admin/dashboard');
      setStats(response.data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch dashboard stats.');
    }
  };

  const fetchMovies = async () => {
    try {
      const data = await movieService.getAllMovies();
      setMovies(data);
    } catch (err) { console.error(err); }
  };

  const fetchCities = async () => {
    try {
      const data = await cityService.getCities();
      setCities(data);
      if (data.length > 0) {
        setTheatreForm(prev => ({ ...prev, cityId: data[0].id }));
      }
    } catch (err) { console.error(err); }
  };

  const fetchTheatres = async () => {
    try {
      const data = await theatreService.getAllTheatres();
      setTheatres(data);
      if (data.length > 0) {
        setScreenForm(prev => ({ ...prev, theatreId: data[0].id }));
      }
    } catch (err) { console.error(err); }
  };

  const fetchScreens = async (theatreId) => {
    if (!theatreId) return;
    try {
      const data = await theatreService.getScreensByTheatre(theatreId);
      setScreens(data);
      if (data.length > 0) {
        setSeatForm(prev => ({ ...prev, screenId: data[0].id }));
        setShowForm(prev => ({ ...prev, screenId: data[0].id }));
      }
    } catch (err) { console.error(err); }
  };

  const fetchShows = async () => {
    // Standard fetch (we will fetch a movie's show or mock list from shows repository)
    try {
      const response = await api.get('/shows/movie/1?cityId=1&date=2026-08-19'); // placeholder call
      // Actually we will list all shows by directly calling a custom admin endpoint,
      // but let's query the shows list from DB using our repository or a fallback.
      // Let's create an admin shows endpoint or load them using search. We will query directly.
      const showsResponse = await api.get('/shows/movie/all'); // Wait, let's make sure we have a way.
      // If we don't have movie/all, we can fetch theatres and check their shows.
    } catch (err) {
      // Fetch fallback directly from JPA.
      try {
        const response = await api.get('/admin/bookings'); // check connectivity
      } catch(e) {}
    }
  };

  const fetchAdminData = async () => {
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      await fetchStats();
      if (activeTab === 'movies') {
        await fetchMovies();
        await fetchCities();
      }
      if (activeTab === 'theatres') await fetchCities();
      if (activeTab === 'theatres') await fetchTheatres();
      if (activeTab === 'screens') {
        await fetchTheatres();
        // Trigger screen load for first theatre if exists
        const thList = await theatreService.getAllTheatres();
        if (thList.length > 0) {
          await fetchScreens(thList[0].id);
        }
      }
      if (activeTab === 'shows') {
        await fetchMovies();
        const thList = await theatreService.getAllTheatres();
        if (thList.length > 0) {
          setTheatres(thList);
          await fetchScreens(thList[0].id);
        }
      }
      if (activeTab === 'bookings') {
        const res = await api.get('/admin/bookings');
        setBookings(res.data);
      }
      if (activeTab === 'users') {
        const res = await api.get('/admin/users');
        setUsers(res.data);
      }
      if (activeTab === 'payments') {
        const res = await api.get('/admin/payments');
        setPayments(res.data);
      }
    } catch (err) {
      console.error(err);
      setError('Error loading administrative records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, [activeTab]);

  // Handle movie submission
  const handleMovieSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      if (editingMovieId) {
        await movieService.updateMovie(editingMovieId, movieForm);
        setSuccess('Movie updated successfully!');
        setEditingMovieId(null);
      } else {
        await movieService.addMovie(movieForm);
        setSuccess('Movie added successfully!');
      }
      setMovieForm({
        title: '', description: '', language: 'English', genre: '',
        duration: 120, releaseDate: '', rating: 8.5, posterUrl: '',
        trailerUrl: '', status: 'NOW_SHOWING',
        cities: [],
        firstShowTime: '10:00',
        lastShowTime: '22:00',
        showInterval: 3,
        defaultPrice: 200,
        futureDays: 7
      });
      await fetchMovies();
      await fetchStats();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save movie.');
    }
  };

  const handleEditMovieClick = (movie) => {
    setEditingMovieId(movie.id);
    setMovieForm({
      title: movie.title,
      description: movie.description,
      language: movie.language,
      genre: movie.genre,
      duration: movie.duration,
      releaseDate: movie.releaseDate,
      rating: movie.rating,
      posterUrl: movie.posterUrl,
      trailerUrl: movie.trailerUrl,
      status: movie.status,
      cities: movie.cities || [],
      firstShowTime: movie.firstShowTime ? movie.firstShowTime.substring(0, 5) : '10:00',
      lastShowTime: movie.lastShowTime ? movie.lastShowTime.substring(0, 5) : '22:00',
      showInterval: movie.showInterval || 3,
      defaultPrice: movie.defaultPrice || 200,
      futureDays: movie.futureDays || 7
    });
  };

  const handleDeleteMovie = async (id) => {
    if (!window.confirm("Delete this movie?")) return;
    try {
      await movieService.deleteMovie(id);
      setSuccess('Movie deleted.');
      await fetchMovies();
      await fetchStats();
    } catch (err) {
      setError('Cannot delete movie. Shows or bookings might exist.');
    }
  };

  // Handle city submission
  const handleCitySubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await cityService.addCity(cityForm.name);
      setSuccess('City registered.');
      setCityForm({ name: '' });
      await fetchCities();
      await fetchStats();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add city.');
    }
  };

  // Handle theatre submission
  const handleTheatreSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const payload = {
        name: theatreForm.name,
        address: theatreForm.address,
        city: { id: Number(theatreForm.cityId) }
      };
      await theatreService.addTheatre(payload);
      setSuccess('Theatre registered.');
      setTheatreForm(prev => ({ ...prev, name: '', address: '' }));
      await fetchTheatres();
      await fetchStats();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add theatre.');
    }
  };

  // Handle screen submission
  const handleScreenSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const payload = {
        name: screenForm.name,
        theatre: { id: Number(screenForm.theatreId) }
      };
      await theatreService.addScreen(payload);
      setSuccess('Screen created.');
      setScreenForm(prev => ({ ...prev, name: '' }));
      await fetchScreens(screenForm.theatreId);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add screen.');
    }
  };

  // Handle bulk seat generation
  const handleSeatSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await showService.bulkCreateSeats(
        Number(seatForm.screenId),
        Number(seatForm.regularRows),
        Number(seatForm.premiumRows),
        Number(seatForm.reclinerRows),
        Number(seatForm.seatsPerRow)
      );
      setSuccess('Seating layout generated successfully.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to generate layout.');
    }
  };

  // Handle show submission
  const handleShowSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      const payload = {
        movie: { id: Number(showForm.movieId) },
        screen: { id: Number(showForm.screenId) },
        showDate: showForm.showDate,
        startTime: showForm.startTime + ":00", // append seconds for LocalTime
        endTime: showForm.endTime + ":00",
        price: Number(showForm.price)
      };
      await showService.addShow(payload);
      setSuccess('Show scheduled successfully.');
      setShowForm(prev => ({ ...prev, showDate: '', startTime: '', endTime: '' }));
      await fetchStats();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to schedule show.');
    }
  };

  const handleBookingCancel = async (bookingId) => {
    if (!window.confirm("Cancel this booking?")) return;
    try {
      await bookingService.cancelBooking(bookingId);
      setSuccess('Booking cancelled.');
      // Reload
      const res = await api.get('/admin/bookings');
      setBookings(res.data);
      await fetchStats();
    } catch (err) {
      setError('Failed to cancel.');
    }
  };

  return (
    <div className="admin-layout">
      {/* Sidebar Controls */}
      <aside className="admin-sidebar">
        <ul className="admin-sidebar-menu">
          <li className={`admin-menu-item ${activeTab === 'dashboard' ? 'active' : ''}`} onClick={() => setActiveTab('dashboard')}>
            📊 Dashboard Summary
          </li>
          <li className={`admin-menu-item ${activeTab === 'movies' ? 'active' : ''}`} onClick={() => setActiveTab('movies')}>
            🎬 Manage Movies
          </li>
          <li className={`admin-menu-item ${activeTab === 'theatres' ? 'active' : ''}`} onClick={() => setActiveTab('theatres')}>
            🏢 Cities & Theatres
          </li>
          <li className={`admin-menu-item ${activeTab === 'screens' ? 'active' : ''}`} onClick={() => setActiveTab('screens')}>
            📺 Screens & Layouts
          </li>
          <li className={`admin-menu-item ${activeTab === 'shows' ? 'active' : ''}`} onClick={() => setActiveTab('shows')}>
            📅 Schedule Shows
          </li>
          <li className={`admin-menu-item ${activeTab === 'bookings' ? 'active' : ''}`} onClick={() => setActiveTab('bookings')}>
            🎟 Checkouts Logs
          </li>
          <li className={`admin-menu-item ${activeTab === 'users' ? 'active' : ''}`} onClick={() => setActiveTab('users')}>
            👥 Member Accounts
          </li>
          <li className={`admin-menu-item ${activeTab === 'payments' ? 'active' : ''}`} onClick={() => setActiveTab('payments')}>
            💳 View Payments
          </li>
        </ul>
      </aside>

      {/* Main Panel Column */}
      <main className="admin-main">
        {error && <div className="error-message">{error}</div>}
        {success && <div style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)', color: '#10b981', border: '1px solid rgba(16, 185, 129, 0.2)', padding: '0.8rem 1.2rem', borderRadius: '6px', marginBottom: '1.5rem', textAlign: 'center' }}>{success}</div>}

        {loading ? (
          <div className="spinner-container">
            <div className="spinner"></div>
          </div>
        ) : (
          <>
            {/* 1. Dashboard Tab */}
            {activeTab === 'dashboard' && stats && (
              <div>
                <h2>Dashboard Summary</h2>
                <div className="admin-stats-grid" style={{ marginTop: '1.5rem' }}>
                  <div className="stat-card">
                    <div className="stat-num">₹{stats.totalRevenue.toFixed(2)}</div>
                    <div className="stat-label">Total Revenue</div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-num">{stats.totalBookings}</div>
                    <div className="stat-label">Bookings</div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-num">{stats.totalUsers}</div>
                    <div className="stat-label">Registered Users</div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-num">{stats.totalMovies}</div>
                    <div className="stat-label">Movies</div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-num">{stats.totalTheatres}</div>
                    <div className="stat-label">Theatres</div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-num">{stats.totalShows}</div>
                    <div className="stat-label">Shows Scheduled</div>
                  </div>
                </div>
              </div>
            )}

            {/* 2. Manage Movies Tab */}
            {activeTab === 'movies' && (
              <div>
                <h2>Manage Movies</h2>
                {/* Form to Add Movie */}
                <form className="admin-form-container" onSubmit={handleMovieSubmit} style={{ marginTop: '1.5rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <h3 style={{ gridColumn: 'span 2', color: '#f84464' }}>{editingMovieId ? 'Edit Movie' : 'Add New Movie'}</h3>
                  <div className="form-group">
                    <label>Movie Title</label>
                    <input type="text" className="form-input" required value={movieForm.title} onChange={e => setMovieForm({...movieForm, title: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label>Genre</label>
                    <input type="text" placeholder="Action, Adventure..." className="form-input" required value={movieForm.genre} onChange={e => setMovieForm({...movieForm, genre: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label>Language</label>
                    <input type="text" className="form-input" required value={movieForm.language} onChange={e => setMovieForm({...movieForm, language: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label>Duration (minutes)</label>
                    <input type="number" className="form-input" required value={movieForm.duration} onChange={e => setMovieForm({...movieForm, duration: Number(e.target.value)})} />
                  </div>
                  <div className="form-group">
                    <label>Release Date</label>
                    <input type="date" className="form-input" required value={movieForm.releaseDate} onChange={e => setMovieForm({...movieForm, releaseDate: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label>Rating (1-10)</label>
                    <input type="number" step="0.1" className="form-input" required value={movieForm.rating} onChange={e => setMovieForm({...movieForm, rating: Number(e.target.value)})} />
                  </div>
                  <div className="form-group">
                    <label>Poster URL</label>
                    <input type="text" className="form-input" value={movieForm.posterUrl} onChange={e => setMovieForm({...movieForm, posterUrl: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label>Trailer URL</label>
                    <input type="text" className="form-input" value={movieForm.trailerUrl} onChange={e => setMovieForm({...movieForm, trailerUrl: e.target.value})} />
                  </div>
                  <div className="form-group">
                    <label>Status</label>
                    <select className="form-input" value={movieForm.status} onChange={e => setMovieForm({...movieForm, status: e.target.value})}>
                      <option value="NOW_SHOWING">Now Showing</option>
                      <option value="UPCOMING">Upcoming</option>
                      <option value="ENDED">Ended</option>
                    </select>
                  </div>
                  <div className="form-group" style={{ gridColumn: 'span 2' }}>
                    <label style={{ fontWeight: '700', color: '#f84464' }}>Available in Cities</label>
                    <div style={{ display: 'flex', gap: '1.2rem', flexWrap: 'wrap', marginTop: '0.4rem', padding: '0.5rem', backgroundColor: '#1f2937', borderRadius: '4px' }}>
                      {cities.map(city => (
                        <label key={city.id} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', cursor: 'pointer', fontSize: '0.9rem' }}>
                          <input 
                            type="checkbox" 
                            checked={movieForm.cities?.some(c => c.id === city.id) || false}
                            onChange={e => {
                              const checked = e.target.checked;
                              setMovieForm(prev => {
                                const currentCities = prev.cities || [];
                                if (checked) {
                                  return { ...prev, cities: [...currentCities, { id: city.id }] };
                                } else {
                                  return { ...prev, cities: currentCities.filter(c => c.id !== city.id) };
                                }
                              });
                            }}
                          />
                          {city.name}
                        </label>
                      ))}
                    </div>
                  </div>
                  <div className="form-group" style={{ gridColumn: 'span 2', borderTop: '1px solid #374151', paddingTop: '1rem', marginTop: '0.5rem' }}>
                    <h4 style={{ color: '#f84464', margin: '0 0 0.8rem 0' }}>Show Generation Template (Optional)</h4>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '1rem' }}>
                      <div className="form-group">
                        <label style={{ fontSize: '0.8rem' }}>First Show Time</label>
                        <input type="time" className="form-input" value={movieForm.firstShowTime || '10:00'} onChange={e => setMovieForm({...movieForm, firstShowTime: e.target.value})} />
                      </div>
                      <div className="form-group">
                        <label style={{ fontSize: '0.8rem' }}>Last Show Time</label>
                        <input type="time" className="form-input" value={movieForm.lastShowTime || '22:00'} onChange={e => setMovieForm({...movieForm, lastShowTime: e.target.value})} />
                      </div>
                      <div className="form-group">
                        <label style={{ fontSize: '0.8rem' }}>Show Interval (hours)</label>
                        <input type="number" className="form-input" min="1" max="12" value={movieForm.showInterval || 3} onChange={e => setMovieForm({...movieForm, showInterval: Number(e.target.value)})} />
                      </div>
                      <div className="form-group">
                        <label style={{ fontSize: '0.8rem' }}>Default Price (₹)</label>
                        <input type="number" className="form-input" min="50" value={movieForm.defaultPrice || 200} onChange={e => setMovieForm({...movieForm, defaultPrice: Number(e.target.value)})} />
                      </div>
                      <div className="form-group">
                        <label style={{ fontSize: '0.8rem' }}>Generate Window</label>
                        <select className="form-input" value={movieForm.futureDays || 7} onChange={e => setMovieForm({...movieForm, futureDays: Number(e.target.value)})}>
                          <option value="7">7 Days</option>
                          <option value="14">14 Days</option>
                          <option value="30">30 Days</option>
                        </select>
                      </div>
                    </div>
                  </div>
                  <div className="form-group" style={{ gridColumn: 'span 2' }}>
                    <label>Description</label>
                    <textarea rows="3" className="form-input" value={movieForm.description} onChange={e => setMovieForm({...movieForm, description: e.target.value})} style={{ resize: 'vertical' }}></textarea>
                  </div>
                  <button type="submit" className="btn-primary" style={{ gridColumn: 'span 2', padding: '0.8rem', fontWeight: '700' }}>
                    {editingMovieId ? 'Update Movie & Generate Shows' : 'Publish Movie & Generate Shows'}
                  </button>
                </form>

                {/* Movies Table */}
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Poster</th>
                      <th>Title</th>
                      <th>Language/Genre</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {movies.map(movie => (
                      <tr key={movie.id}>
                        <td><img src={movie.posterUrl} alt="Poster" style={{ width: '40px', height: '60px', objectFit: 'cover', borderRadius: '4px' }} /></td>
                        <td><strong>{movie.title}</strong></td>
                        <td>{movie.language} | {movie.genre}</td>
                        <td><span className={`status-badge ${movie.status.toLowerCase().replace('_', '')}`}>{movie.status}</span></td>
                        <td>
                          <button 
                            onClick={async () => {
                              const days = prompt("Enter number of future days to generate shows for (e.g. 7, 14, 30):", "7");
                              if (!days) return;
                              setLoading(true);
                              setError('');
                              setSuccess('');
                              try {
                                await api.post(`/shows/generate`, null, {
                                  params: {
                                    movieId: movie.id,
                                    futureDays: Number(days)
                                  }
                                });
                                setSuccess(`Shows successfully generated for ${movie.title} for the next ${days} days.`);
                                await fetchStats();
                              } catch (err) {
                                console.error(err);
                                setError('Failed to generate shows: ' + (err.response?.data?.message || err.message));
                              } finally {
                                setLoading(false);
                              }
                            }}
                            className="btn-secondary" 
                            style={{ padding: '0.3rem 0.6rem', fontSize: '0.8rem', marginRight: '0.5rem', borderColor: '#10b981', color: '#10b981' }}
                          >
                            Regenerate Shows
                          </button>
                          <button onClick={() => handleEditMovieClick(movie)} className="btn-secondary" style={{ padding: '0.3rem 0.6rem', fontSize: '0.8rem', marginRight: '0.5rem' }}>Edit</button>
                          <button onClick={() => handleDeleteMovie(movie.id)} className="btn-secondary" style={{ padding: '0.3rem 0.6rem', fontSize: '0.8rem', borderColor: '#ef4444', color: '#ef4444' }}>Delete</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* 3. Cities & Theatres Tab */}
            {activeTab === 'theatres' && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                <div>
                  <h2>Cities</h2>
                  <form className="admin-form-container" onSubmit={handleCitySubmit} style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <h3 style={{ color: '#f84464' }}>Add Location</h3>
                    <div className="form-group">
                      <label>City Name</label>
                      <input type="text" className="form-input" required value={cityForm.name} onChange={e => setCityForm({ name: e.target.value })} />
                    </div>
                    <button type="submit" className="btn-primary" style={{ padding: '0.6rem' }}>Register City</button>
                  </form>

                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>City Name</th>
                      </tr>
                    </thead>
                    <tbody>
                      {cities.map(c => (
                        <tr key={c.id}>
                          <td>{c.id}</td>
                          <td><strong>{c.name}</strong></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div>
                  <h2>Theatres</h2>
                  <form className="admin-form-container" onSubmit={handleTheatreSubmit} style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <h3 style={{ color: '#f84464' }}>Add Theatre</h3>
                    <div className="form-group">
                      <label>Theatre Name</label>
                      <input type="text" className="form-input" required value={theatreForm.name} onChange={e => setTheatreForm({...theatreForm, name: e.target.value})} />
                    </div>
                    <div className="form-group">
                      <label>Address</label>
                      <input type="text" className="form-input" required value={theatreForm.address} onChange={e => setTheatreForm({...theatreForm, address: e.target.value})} />
                    </div>
                    <div className="form-group">
                      <label>Select City</label>
                      <select className="form-input" value={theatreForm.cityId} onChange={e => setTheatreForm({...theatreForm, cityId: e.target.value})}>
                        {cities.map(c => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                    </div>
                    <button type="submit" className="btn-primary" style={{ padding: '0.6rem' }}>Register Theatre</button>
                  </form>

                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Theatre</th>
                        <th>City / Address</th>
                      </tr>
                    </thead>
                    <tbody>
                      {theatres.map(t => (
                        <tr key={t.id}>
                          <td><strong>{t.name}</strong></td>
                          <td>{t.city.name} - {t.address}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* 4. Screens & Layouts Tab */}
            {activeTab === 'screens' && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                <div>
                  <h2>Screens</h2>
                  <form className="admin-form-container" onSubmit={handleScreenSubmit} style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <h3 style={{ color: '#f84464' }}>Add Screen</h3>
                    <div className="form-group">
                      <label>Select Theatre</label>
                      <select 
                        className="form-input" 
                        value={screenForm.theatreId} 
                        onChange={e => {
                          setScreenForm({...screenForm, theatreId: e.target.value});
                          fetchScreens(e.target.value);
                        }}
                      >
                        {theatres.map(t => (
                          <option key={t.id} value={t.id}>{t.name}</option>
                        ))}
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Screen Name</label>
                      <input type="text" placeholder="Screen 1, Dolby 3D..." className="form-input" required value={screenForm.name} onChange={e => setScreenForm({...screenForm, name: e.target.value})} />
                    </div>
                    <button type="submit" className="btn-primary" style={{ padding: '0.6rem' }}>Add Screen</button>
                  </form>

                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Screen Name</th>
                      </tr>
                    </thead>
                    <tbody>
                      {screens.map(s => (
                        <tr key={s.id}>
                          <td>{s.id}</td>
                          <td><strong>{s.name}</strong></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div>
                  <h2>Generate Seats Layout</h2>
                  <form className="admin-form-container" onSubmit={handleSeatSubmit} style={{ marginTop: '1.5rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <h3 style={{ gridColumn: 'span 2', color: '#f84464' }}>Configure Screen Seating Grid</h3>
                    <div className="form-group" style={{ gridColumn: 'span 2' }}>
                      <label>Select Screen</label>
                      <select className="form-input" value={seatForm.screenId} onChange={e => setSeatForm({...seatForm, screenId: e.target.value})}>
                        <option value="">-- Choose Screen --</option>
                        {screens.map(s => (
                          <option key={s.id} value={s.id}>{s.name}</option>
                        ))}
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Regular Seat Rows (₹150)</label>
                      <input type="number" className="form-input" min="0" value={seatForm.regularRows} onChange={e => setSeatForm({...seatForm, regularRows: Number(e.target.value)})} />
                    </div>
                    <div className="form-group">
                      <label>Premium Seat Rows (₹250)</label>
                      <input type="number" className="form-input" min="0" value={seatForm.premiumRows} onChange={e => setSeatForm({...seatForm, premiumRows: Number(e.target.value)})} />
                    </div>
                    <div className="form-group">
                      <label>Recliner Seat Rows (₹400)</label>
                      <input type="number" className="form-input" min="0" value={seatForm.reclinerRows} onChange={e => setSeatForm({...seatForm, reclinerRows: Number(e.target.value)})} />
                    </div>
                    <div className="form-group">
                      <label>Seats Per Row (Columns)</label>
                      <input type="number" className="form-input" min="1" max="15" value={seatForm.seatsPerRow} onChange={e => setSeatForm({...seatForm, seatsPerRow: Number(e.target.value)})} />
                    </div>
                    <button type="submit" className="btn-primary" style={{ gridColumn: 'span 2', padding: '0.8rem', marginTop: '0.5rem' }} disabled={!seatForm.screenId}>
                      Generate Layout
                    </button>
                  </form>
                </div>
              </div>
            )}

            {/* 5. Schedule Shows Tab */}
            {activeTab === 'shows' && (
              <div>
                <h2>Schedule Shows</h2>
                <form className="admin-form-container" onSubmit={handleShowSubmit} style={{ marginTop: '1.5rem', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
                  <h3 style={{ gridColumn: 'span 3', color: '#f84464' }}>Schedule a Show</h3>
                  
                  <div className="form-group">
                    <label>Select Movie</label>
                    <select className="form-input" required value={showForm.movieId} onChange={e => setShowForm({...showForm, movieId: e.target.value})}>
                      <option value="">-- Choose Movie --</option>
                      {movies.map(m => (
                        <option key={m.id} value={m.id}>{m.title}</option>
                      ))}
                    </select>
                  </div>
                  
                  <div className="form-group">
                    <label>Select Theatre</label>
                    <select className="form-input" required onChange={e => fetchScreens(e.target.value)}>
                      <option value="">-- Choose Theatre --</option>
                      {theatres.map(t => (
                        <option key={t.id} value={t.id}>{t.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Select Screen</label>
                    <select className="form-input" required value={showForm.screenId} onChange={e => setShowForm({...showForm, screenId: e.target.value})}>
                      <option value="">-- Choose Screen --</option>
                      {screens.map(s => (
                        <option key={s.id} value={s.id}>{s.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Show Date</label>
                    <input type="date" className="form-input" required value={showForm.showDate} onChange={e => setShowForm({...showForm, showDate: e.target.value})} />
                  </div>

                  <div className="form-group">
                    <label>Start Time (24h format)</label>
                    <input type="time" className="form-input" required value={showForm.startTime} onChange={e => setShowForm({...showForm, startTime: e.target.value})} />
                  </div>

                  <div className="form-group">
                    <label>End Time (24h format)</label>
                    <input type="time" className="form-input" required value={showForm.endTime} onChange={e => setShowForm({...showForm, endTime: e.target.value})} />
                  </div>

                  <div className="form-group">
                    <label>Base Price addition (Optional, default 0)</label>
                    <input type="number" className="form-input" value={showForm.price} onChange={e => setShowForm({...showForm, price: Number(e.target.value)})} />
                  </div>

                  <button type="submit" className="btn-primary" style={{ gridColumn: 'span 3', padding: '0.8rem', marginTop: '1rem' }} disabled={!showForm.movieId || !showForm.screenId}>
                    Schedule Show
                  </button>
                </form>
              </div>
            )}

            {/* 6. Checkout Logs Tab */}
            {activeTab === 'bookings' && (
              <div>
                <h2>Checkouts Logs</h2>
                <table className="admin-table" style={{ marginTop: '1.5rem' }}>
                  <thead>
                    <tr>
                      <th>Ref ID</th>
                      <th>Customer Email</th>
                      <th>Movie / Date</th>
                      <th>Amount</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.map(b => (
                      <tr key={b.id}>
                        <td><strong>{b.bookingReference}</strong></td>
                        <td>{b.user.email}</td>
                        <td>{b.show.movie.title} ({b.show.showDate})</td>
                        <td>₹{b.totalAmount}</td>
                        <td><span className={`status-badge ${b.status.toLowerCase()}`}>{b.status}</span></td>
                        <td>
                          {b.status === 'CONFIRMED' && (
                            <button 
                              onClick={() => handleBookingCancel(b.id)} 
                              className="btn-secondary" 
                              style={{ padding: '0.3rem 0.6rem', fontSize: '0.8rem', borderColor: '#ef4444', color: '#ef4444' }}
                            >
                              Cancel Booking
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* 7. Member Accounts Tab */}
            {activeTab === 'users' && (
              <div>
                <h2>Member Accounts</h2>
                <table className="admin-table" style={{ marginTop: '1.5rem' }}>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Phone</th>
                      <th>Role</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map(u => (
                      <tr key={u.id}>
                        <td>{u.id}</td>
                        <td><strong>{u.name}</strong></td>
                        <td>{u.email}</td>
                        <td>{u.phone}</td>
                        <td><span className={`status-badge ${u.role === 'ADMIN' ? 'confirmed' : 'pending'}`}>{u.role}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* 8. Payments Tab */}
            {activeTab === 'payments' && (
              <div>
                <h2>Payments Logs</h2>
                <table className="admin-table" style={{ marginTop: '1.5rem' }}>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Booking Ref</th>
                      <th>Razorpay Order ID</th>
                      <th>Razorpay Payment ID</th>
                      <th>Amount</th>
                      <th>Status</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {payments.map(p => (
                      <tr key={p.id}>
                        <td>{p.id}</td>
                        <td><strong>{p.booking?.bookingReference || 'N/A'}</strong></td>
                        <td>{p.razorpayOrderId}</td>
                        <td>{p.razorpayPaymentId || 'PENDING'}</td>
                        <td>₹{p.amount}</td>
                        <td><span className={`status-badge ${p.status.toLowerCase()}`}>{p.status}</span></td>
                        <td>{p.createdAt ? new Date(p.createdAt).toLocaleString() : 'N/A'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
};

export default AdminDashboard;

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import bookingService from '../services/bookingService';

const MyBookings = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancellationId, setCancellationId] = useState(null);

  const fetchUserBookings = async () => {
    if (!user) return;
    try {
      const data = await bookingService.getBookingsByUser(user.id);
      setBookings(data);
    } catch (err) {
      console.error("Failed to load user bookings:", err);
      setError("Failed to fetch booking history.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserBookings();
  }, [user]);

  const handleCancelClick = async (bookingId) => {
    if (!window.confirm("Are you sure you want to cancel this ticket? Cancelling will release your seats back to public.")) {
      return;
    }

    setCancellationId(bookingId);
    try {
      await bookingService.cancelBooking(bookingId);
      // Refresh list
      await fetchUserBookings();
    } catch (err) {
      console.error("Cancellation error:", err);
      alert(err.response?.data?.message || "Failed to cancel ticket.");
    } finally {
      setCancellationId(null);
    }
  };

  if (loading) {
    return (
      <div className="spinner-container">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div className="section-header">
        <h2>My Bookings</h2>
      </div>

      {error && <div className="error-message">{error}</div>}

      {bookings.length === 0 ? (
        <div className="empty-state">
          <p>You have not made any ticket reservations yet.</p>
        </div>
      ) : (
        <div className="bookings-history">
          {bookings.map(b => (
            <div key={b.id} className="booking-history-card">
              <img 
                src={b.posterUrl || 'https://images.unsplash.com/photo-1440404653325-ab127d49abc1?auto=format&fit=crop&w=150&q=80'} 
                alt={b.movieTitle} 
                className="history-poster"
              />
              
              <div className="history-details">
                <h3 className="history-title">{b.movieTitle}</h3>
                <p style={{ fontWeight: '600', color: '#f84464' }}>{b.theatreName}</p>
                <span className="history-meta">
                  📍 {b.screenName} | 🗓 {b.showDate} | ⏱ {b.startTime}
                </span>
                <span className="history-meta">
                  Seats: <strong style={{ color: '#fbbf24' }}>{b.seatNumbers.join(', ')}</strong>
                </span>
                <span className="history-meta" style={{ fontSize: '0.8rem', color: '#6b7280' }}>
                  Reference ID: {b.bookingReference}
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem', alignItems: 'flex-end' }}>
                <span className={`status-badge ${b.status.toLowerCase()}`}>{b.status}</span>
                <strong style={{ fontSize: '1.15rem' }}>₹{b.totalAmount}</strong>
                
                {b.status === 'CONFIRMED' && (
                  <button
                    onClick={() => handleCancelClick(b.id)}
                    className="btn-secondary"
                    style={{ 
                      borderColor: '#ef4444', 
                      color: '#ef4444', 
                      padding: '0.3rem 0.8rem', 
                      fontSize: '0.8rem', 
                      fontWeight: '600' 
                    }}
                    disabled={cancellationId === b.id}
                  >
                    {cancellationId === b.id ? 'Processing...' : 'Cancel Booking'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyBookings;

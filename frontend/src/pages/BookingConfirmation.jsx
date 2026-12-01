import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import bookingService from '../services/bookingService';

const BookingConfirmation = () => {
  const { bookingId } = useParams();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchBookingDetails = async () => {
      try {
        const details = await bookingService.getBookingById(bookingId);
        setBooking(details);
      } catch (err) {
        console.error("Error loading confirmed booking:", err);
        setError("Could not load your ticket confirmation details.");
      } finally {
        setLoading(false);
      }
    };

    fetchBookingDetails();
  }, [bookingId]);

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="spinner-container">
        <div className="spinner"></div>
      </div>
    );
  }

  if (error || !booking) {
    return <div className="error-message">{error || "Ticket not found."}</div>;
  }

  return (
    <div className="confirmation-page">
      <div className="success-icon">✓</div>
      <h1 style={{ fontSize: '2rem', fontWeight: '800' }}>Booking Confirmed!</h1>
      <p style={{ color: '#9ca3af', marginTop: '0.3rem' }}>Your transaction was successful. Enjoy your movie!</p>

      {/* Ticket Design */}
      <div className="ticket-card">
        <div className="ticket-header">
          <h2>MOVIE TICKET ADMIT ONE</h2>
          <span style={{ fontSize: '0.8rem', letterSpacing: '2px', textTransform: 'uppercase' }}>MovieBook Digital Pass</span>
        </div>
        
        <div className="ticket-body">
          <h3 className="ticket-title">{booking.movieTitle}</h3>
          
          <div className="ticket-grid">
            <div>
              <span className="ticket-label">Theatre / Cinema</span>
              <p className="ticket-value">{booking.theatreName}</p>
            </div>
            <div>
              <span className="ticket-label">Screen No</span>
              <p className="ticket-value">{booking.screenName}</p>
            </div>
            <div>
              <span className="ticket-label">Date & Day</span>
              <p className="ticket-value">{booking.showDate}</p>
            </div>
            <div>
              <span className="ticket-label">Show Time</span>
              <p className="ticket-value">{booking.startTime}</p>
            </div>
            <div>
              <span className="ticket-label">Seats</span>
              <p className="ticket-value" style={{ color: '#f84464' }}>{booking.seatNumbers.join(', ')}</p>
            </div>
            <div>
              <span className="ticket-label">Ticket ID</span>
              <p className="ticket-value">{booking.bookingReference}</p>
            </div>
          </div>
        </div>

        <div className="ticket-footer">
          <span className="ticket-ref">Ref: MB-#{booking.id}</span>
          <span className="ticket-price">Paid: ₹{booking.totalAmount}</span>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
        <button onClick={handlePrint} className="btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          🖨 Download Ticket
        </button>
        <Link to="/my-bookings" className="btn-primary">
          View My Bookings
        </Link>
      </div>
    </div>
  );
};

export default BookingConfirmation;

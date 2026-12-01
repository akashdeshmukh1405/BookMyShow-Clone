import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import showService from '../services/showService';
import bookingService from '../services/bookingService';
import { useAuth } from '../context/AuthContext';

const SeatSelection = () => {
  const { showId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [show, setShow] = useState(null);
  const [seats, setSeats] = useState([]);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [bookingError, setBookingError] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);

  useEffect(() => {
    const fetchShowAndSeats = async () => {
      try {
        const showData = await showService.getShowById(showId);
        setShow(showData);
        
        const seatsData = await showService.getShowSeats(showId);
        setSeats(seatsData);
      } catch (err) {
        console.error("Error fetching seat layout:", err);
        setError("Failed to load show details or seating layout.");
      } finally {
        setLoading(false);
      }
    };

    fetchShowAndSeats();
  }, [showId]);

  // Group seats by row letter (e.g., 'A', 'B')
  const getGroupedSeats = () => {
    const rows = {};
    seats.forEach(seat => {
      const rowLabel = seat.seatNumber.charAt(0);
      if (!rows[rowLabel]) {
        rows[rowLabel] = [];
      }
      rows[rowLabel].push(seat);
    });

    // Sort rows alphabetically, and sort seats in each row numerically
    const sortedLabels = Object.keys(rows).sort();
    return sortedLabels.map(label => {
      const sortedSeats = rows[label].sort((a, b) => {
        const numA = parseInt(a.seatNumber.substring(1), 10);
        const numB = parseInt(b.seatNumber.substring(1), 10);
        return numA - numB;
      });
      return {
        rowLabel: label,
        seatsList: sortedSeats
      };
    });
  };

  const handleSeatClick = (seat) => {
    if (seat.booked) return;

    const isAlreadySelected = selectedSeats.some(s => s.id === seat.id);
    if (isAlreadySelected) {
      setSelectedSeats(selectedSeats.filter(s => s.id !== seat.id));
    } else {
      // Allow selecting up to 10 seats at a time
      if (selectedSeats.length >= 10) {
        setBookingError("You can select a maximum of 10 seats.");
        return;
      }
      setBookingError('');
      setSelectedSeats([...selectedSeats, seat]);
    }
  };

  const getSubtotal = () => {
    return selectedSeats.reduce((sum, seat) => sum + seat.price, 0);
  };

  const getConvenienceFee = () => {
    // ₹40 flat convenience fee per ticket
    return selectedSeats.length * 40;
  };

  const getTotalAmount = () => {
    return getSubtotal() + getConvenienceFee();
  };

  const handleProceedToPayment = async () => {
    if (selectedSeats.length === 0) {
      setBookingError("Please select at least one seat to proceed.");
      return;
    }

    if (!user) {
      // Redirect to login page and save redirect state
      navigate('/login', { state: { from: `/shows/${showId}` } });
      return;
    }

    setBookingLoading(true);
    setBookingError('');
    try {
      const seatIds = selectedSeats.map(s => s.id);
      // Create backend booking (returns booking reference)
      const booking = await bookingService.createBooking(showId, seatIds);
      // Navigate to checkout payment details screen
      navigate(`/booking/${booking.id}/payment`);
    } catch (err) {
      console.error("Booking error:", err);
      if (err.response && err.response.data && err.response.data.message) {
        setBookingError(err.response.data.message);
      } else {
        setBookingError("Double booking check failed or error occurred. Try different seats.");
      }
    } finally {
      setBookingLoading(false);
    }
  };

  const formatShowTime = (timeStr) => {
    if (!timeStr) return '';
    const parts = timeStr.split(':');
    let hours = parseInt(parts[0], 10);
    const minutes = parts[1];
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12;
    return `${hours}:${minutes} ${ampm}`;
  };

  if (loading) {
    return (
      <div className="spinner-container">
        <div className="spinner"></div>
      </div>
    );
  }

  if (error || !show) {
    return <div className="error-message">{error || "Show details could not be loaded."}</div>;
  }

  const groupedRows = getGroupedSeats();

  return (
    <div>
      {/* Movie/Show Details Header */}
      <div style={{
        backgroundColor: '#1f2129',
        padding: '1.5rem 5%',
        borderRadius: '8px',
        marginBottom: '2rem',
        border: '1px solid #374151'
      }}>
        <h2 style={{ fontSize: '1.4rem' }}>{show.movie.title}</h2>
        <p style={{ color: '#9ca3af', fontSize: '0.9rem', marginTop: '0.3rem' }}>
          {show.screen.theatre.name} | {show.screen.name} | {show.showDate} at {formatShowTime(show.startTime)}
        </p>
      </div>

      {bookingError && <div className="error-message">{bookingError}</div>}

      <div className="seat-selection-layout">
        {/* Seats Grid Column */}
        <div className="seat-grid-container">
          {/* Screen projection visual */}
          <div className="screen-indicator">
            <span className="screen-text">All eyes this way please! Screen</span>
          </div>

          <div className="seating-chart">
            {groupedRows.map(({ rowLabel, seatsList }) => (
              <div key={rowLabel} className="seat-row">
                <span className="row-label">{rowLabel}</span>
                <div className="seats-row-list">
                  {seatsList.map(seat => {
                    const isSelected = selectedSeats.some(s => s.id === seat.id);
                    let seatClass = 'available';
                    if (seat.booked) {
                      seatClass = 'booked';
                    } else if (isSelected) {
                      seatClass = 'selected';
                    }

                    return (
                      <button
                        key={seat.id}
                        className={`seat-box ${seatClass}`}
                        onClick={() => handleSeatClick(seat)}
                        disabled={seat.booked}
                        title={`${seat.seatNumber} (${seat.seatType} - ₹${seat.price})`}
                      >
                        {seat.seatNumber.substring(1)}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Legend keys */}
          <div className="seat-legend">
            <div className="legend-item">
              <div className="legend-dot available"></div>
              <span>Available</span>
            </div>
            <div className="legend-item">
              <div className="legend-dot selected"></div>
              <span>Selected</span>
            </div>
            <div className="legend-item">
              <div className="legend-dot booked"></div>
              <span>Sold</span>
            </div>
          </div>
        </div>

        {/* Checkout Summary Column */}
        <aside className="booking-summary-card">
          <h3>Booking Summary</h3>
          <div className="summary-details">
            <div className="summary-row">
              <span className="label-grey">Selected Seats</span>
              <strong style={{ color: '#fbbf24' }}>
                {selectedSeats.length > 0 ? selectedSeats.map(s => s.seatNumber).join(', ') : 'None'}
              </strong>
            </div>

            <div className="summary-row">
              <span className="label-grey">Ticket Quantity</span>
              <strong>{selectedSeats.length}</strong>
            </div>

            <div className="summary-row">
              <span className="label-grey">Base Ticket Price</span>
              <strong>₹{getSubtotal()}</strong>
            </div>

            <div className="summary-row">
              <span className="label-grey">Convenience Fee (₹40/tkt)</span>
              <strong>₹{getConvenienceFee()}</strong>
            </div>

            <div className="summary-row total">
              <span>Total Payable</span>
              <span>₹{getTotalAmount()}</span>
            </div>
          </div>

          <button
            onClick={handleProceedToPayment}
            className="btn-primary"
            style={{ width: '100%', padding: '0.8rem', fontSize: '1rem', marginTop: '1rem' }}
            disabled={selectedSeats.length === 0 || bookingLoading}
          >
            {bookingLoading ? 'Processing...' : 'Proceed to Payment'}
          </button>
        </aside>
      </div>
    </div>
  );
};

export default SeatSelection;

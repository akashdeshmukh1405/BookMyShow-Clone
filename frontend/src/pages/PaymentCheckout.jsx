import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import bookingService from '../services/bookingService';
import paymentService from '../services/paymentService';
import { useAuth } from '../context/AuthContext';

const PaymentCheckout = () => {
  const { bookingId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [paymentLoading, setPaymentLoading] = useState(false);
  
  // Sandbox mock modal visibility
  const [showSandboxModal, setShowSandboxModal] = useState(false);
  const [mockOrderData, setMockOrderData] = useState(null);

  useEffect(() => {
    const fetchBookingDetails = async () => {
      try {
        const details = await bookingService.getBookingById(bookingId);
        setBooking(details);
      } catch (err) {
        console.error("Error loading booking details:", err);
        setError("Could not load checkout information.");
      } finally {
        setLoading(false);
      }
    };

    fetchBookingDetails();
  }, [bookingId]);

  // Load Razorpay JS SDK dynamically
  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handlePayment = async () => {
    setPaymentLoading(true);
    setError('');
    try {
      // 1. Create order token on backend
      const orderData = await paymentService.createRazorpayOrder(bookingId);

      // 2. Detect Mock Sandbox mode
      if (orderData.orderId.startsWith('order_mock_')) {
        setMockOrderData(orderData);
        setShowSandboxModal(true);
        setPaymentLoading(false);
        return;
      }

      // 3. Live/Test Mode with actual Razorpay
      const isLoaded = await loadRazorpayScript();
      if (!isLoaded) {
        throw new Error("Failed to load Razorpay Payment Gateway. Check your internet connection.");
      }

      const options = {
        key: orderData.keyId,
        amount: orderData.amountInPaise,
        currency: orderData.currency,
        name: "MovieBook",
        description: `Booking ref: ${orderData.bookingReference}`,
        order_id: orderData.orderId,
        handler: async function (response) {
          try {
            setPaymentLoading(true);
            await paymentService.verifyPayment({
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
              bookingId: Number(bookingId)
            });
            navigate(`/booking-confirmation/${bookingId}`);
          } catch (err) {
            console.error("Signature verification error:", err);
            setError(err.response?.data?.message || "Payment verification failed. Seat released.");
          } finally {
            setPaymentLoading(false);
          }
        },
        prefill: {
          name: user.name,
          email: user.email,
          contact: user.phone,
        },
        theme: {
          color: "#f84464"
        },
        modal: {
          ondismiss: function() {
            setPaymentLoading(false);
          }
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.open();

    } catch (err) {
      console.error("Order initialization error:", err);
      setError(err.response?.data?.message || err.message || "Failed to initiate payment. Please try again.");
      setPaymentLoading(false);
    }
  };

  // Mock Sandbox Actions
  const handleSimulateMockSuccess = async () => {
    if (!mockOrderData) return;
    setPaymentLoading(true);
    setShowSandboxModal(false);
    try {
      const mockVerifyResponse = {
        razorpayOrderId: mockOrderData.orderId,
        razorpayPaymentId: 'pay_mock_' + Date.now(),
        razorpaySignature: 'signature_mock_dummy',
        bookingId: Number(bookingId)
      };
      await paymentService.verifyPayment(mockVerifyResponse);
      navigate(`/booking-confirmation/${bookingId}`);
    } catch (err) {
      console.error(err);
      setError("Mock verification failed.");
    } finally {
      setPaymentLoading(false);
    }
  };

  const handleSimulateMockFailure = async () => {
    setShowSandboxModal(false);
    setError("Mock Payment Cancelled/Failed. Pending seats released.");
    try {
      // Intentionally call verify with mismatching or cancel payload
      // Or we can just let bookingService release it. On cancellation, backend voids the seats.
      await bookingService.cancelBooking(bookingId);
    } catch (err) {
      console.error("Mock cancel error:", err);
    }
  };

  if (loading) {
    return (
      <div className="spinner-container">
        <div className="spinner"></div>
      </div>
    );
  }

  if (error || !booking) {
    return <div className="error-message">{error || "Booking not found"}</div>;
  }

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto', padding: '2rem 1rem' }}>
      <div style={{
        backgroundColor: '#1f2129',
        border: '1px solid #374151',
        borderRadius: '12px',
        padding: '2rem',
        boxShadow: '0 4px 6px -1px rgba(0,0,0,0.5)'
      }}>
        <h2 style={{ borderBottom: '1px solid #374151', paddingBottom: '1rem', color: '#f84464', fontSize: '1.6rem', fontWeight: '800' }}>
          Payment Checkout
        </h2>

        {error && <div className="error-message" style={{ marginTop: '1rem' }}>{error}</div>}

        <div style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem', fontSize: '0.95rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: '#9ca3af' }}>Movie</span>
            <strong>{booking.movieTitle}</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: '#9ca3af' }}>Theatre</span>
            <strong>{booking.theatreName}</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: '#9ca3af' }}>Screen</span>
            <strong>{booking.screenName}</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: '#9ca3af' }}>Show Time</span>
            <strong>{booking.showDate} | {booking.startTime}</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: '#9ca3af' }}>Seats Booked</span>
            <strong style={{ color: '#fbbf24' }}>{booking.seatNumbers.join(', ')}</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: '#9ca3af' }}>Booking Status</span>
            <span className={`status-badge ${booking.status.toLowerCase()}`}>{booking.status}</span>
          </div>

          <div style={{
            borderTop: '1px solid #374151',
            paddingTop: '1.2rem',
            marginTop: '0.5rem',
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: '1.2rem',
            fontWeight: '800'
          }}>
            <span>Total Payable Amount</span>
            <span style={{ color: '#f84464' }}>₹{booking.totalAmount}</span>
          </div>
        </div>

        <button
          onClick={handlePayment}
          disabled={paymentLoading || booking.status !== 'PENDING'}
          className="btn-primary"
          style={{ width: '100%', padding: '1rem', fontSize: '1.1rem', marginTop: '2rem', fontWeight: '700' }}
        >
          {paymentLoading ? 'Connecting Gateway...' : 'Pay Now'}
        </button>
      </div>

      {/* Sandbox mock modal popup */}
      {showSandboxModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.85)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000
        }}>
          <div style={{
            backgroundColor: '#1f2129',
            border: '2px solid #f84464',
            borderRadius: '12px',
            padding: '2.5rem',
            maxWidth: '450px',
            width: '90%',
            textAlign: 'center',
            boxShadow: '0 10px 25px rgba(248, 68, 100, 0.2)'
          }}>
            <h3 style={{ color: '#f84464', fontSize: '1.5rem', marginBottom: '1rem' }}>Razorpay Mock Sandbox</h3>
            <p style={{ color: '#9ca3af', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
              Your system's Razorpay credentials are currently set as placeholders. Simulate a transaction outcome below to test the database commits:
            </p>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <button 
                onClick={handleSimulateMockSuccess}
                className="btn-primary"
                style={{ backgroundColor: '#10b981', padding: '0.8rem' }}
              >
                Simulate Payment SUCCESS
              </button>
              <button 
                onClick={handleSimulateMockFailure}
                className="btn-secondary"
                style={{ borderColor: '#ef4444', color: '#ef4444', padding: '0.8rem' }}
              >
                Simulate Payment FAILURE (Cancel)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PaymentCheckout;

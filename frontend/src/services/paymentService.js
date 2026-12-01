import api from './api';

const paymentService = {
  createRazorpayOrder: async (bookingId) => {
    const response = await api.post('/payments/create-order', null, {
      params: { bookingId }
    });
    return response.data;
  },

  verifyPayment: async (paymentDetails) => {
    // paymentDetails: { razorpayOrderId, razorpayPaymentId, razorpaySignature, bookingId }
    const response = await api.post('/payments/verify', paymentDetails);
    return response.data;
  }
};

export default paymentService;

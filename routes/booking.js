const express = require('express');
const router = express.Router();
const { 
  getAvailableTables, 
  createBooking, 
  getUserBookings, 
  getAllBookings, 
  updateBookingStatus, 
  cancelBooking 
} = require('../controllers/booking');
const auth = require('../middleware/auth');

// Public routes
router.get('/available', getAvailableTables);

// Protected routes (require authentication)
router.post('/create', auth, createBooking);
router.get('/my-bookings', auth, getUserBookings);
router.put('/cancel/:bookingId', auth, cancelBooking);

// Admin routes (you can add admin middleware later)
router.get('/all', auth, getAllBookings);
router.put('/status/:bookingId', auth, updateBookingStatus);

module.exports = router;



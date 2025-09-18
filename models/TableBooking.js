const mongoose = require('mongoose');

const tableBookingSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  customerName: {
    type: String,
    required: true
  },
  customerEmail: {
    type: String,
    required: true
  },
  customerPhone: {
    type: String,
    required: true
  },
  bookingDate: {
    type: Date,
    required: true
  },
  timeSlot: {
    type: String,
    required: true,
    enum: ['6:00 PM', '6:30 PM', '7:00 PM', '7:30 PM', '8:00 PM', '8:30 PM', '9:00 PM']
  },
  partySize: {
    type: Number,
    required: true,
    min: 1,
    max: 20
  },
  tableNumber: {
    type: Number,
    required: true,
    min: 1,
    max: 15
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled', 'completed'],
    default: 'pending'
  },
  specialRequests: {
    type: String,
    default: ''
  },
  totalAmount: {
    type: Number,
    default: 0
  },
  groupId: {
    type: mongoose.Schema.Types.ObjectId,
    default: null
  }
}, {
  timestamps: true
});

// Index for efficient queries
tableBookingSchema.index({ bookingDate: 1, timeSlot: 1, tableNumber: 1 });
tableBookingSchema.index({ userId: 1, bookingDate: 1 });

module.exports = mongoose.model('TableBooking', tableBookingSchema);

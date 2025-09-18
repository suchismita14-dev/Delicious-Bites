const TableBooking = require('../models/TableBooking');
const User = require('../models/User');
const mongoose = require('mongoose');

// Get available tables for a specific date and time slot
const getAvailableTables = async (req, res) => {
  try {
    const { date, timeSlot } = req.query;

    if (!date || !timeSlot) {
      return res.status(400).json({ 
        success: false, 
        message: 'Date and time slot are required' 
      });
    }

    // Get all bookings for the specific date and time slot
    const bookings = await TableBooking.find({
      bookingDate: new Date(date),
      timeSlot: timeSlot,
      status: { $in: ['pending', 'confirmed'] }
    });

    // Get booked table numbers
    const bookedTables = bookings.map(booking => booking.tableNumber);
    
    // Generate available tables (1-15)
    const allTables = Array.from({ length: 15 }, (_, i) => i + 1);
    const availableTables = allTables.filter(table => !bookedTables.includes(table));

    // Calculate available seats (each table seats 4 people)
    const availableSeats = availableTables.length * 4;
    const totalSeats = 15 * 4; // 15 tables * 4 seats each
    const bookedSeats = bookedTables.length * 4;

    res.status(200).json({
      success: true,
      data: {
        availableTables,
        totalTables: 15,
        bookedTables: bookedTables.length,
        availableCount: availableTables.length,
        availableSeats: availableSeats,
        totalSeats: totalSeats,
        bookedSeats: bookedSeats
      }
    });
  } catch (error) {
    console.error('Error getting available tables:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Internal server error' 
    });
  }
};

// Create a new table booking
const createBooking = async (req, res) => {
  try {
    const { 
      customerName, 
      customerEmail, 
      customerPhone, 
      bookingDate, 
      timeSlot, 
      partySize, 
      specialRequests = '' 
    } = req.body;

    const userId = req.user.id;

    // Validate required fields
    if (!customerName || !customerEmail || !customerPhone || !bookingDate || !timeSlot || !partySize) {
      return res.status(400).json({ 
        success: false, 
        message: 'All required fields must be provided' 
      });
    }

    // Check if the date is in the future
    const bookingDateTime = new Date(bookingDate);
    const now = new Date();
    if (bookingDateTime <= now) {
      return res.status(400).json({ 
        success: false, 
        message: 'Booking date must be in the future' 
      });
    }

    // Get available tables for the requested date and time
    const bookings = await TableBooking.find({
      bookingDate: bookingDateTime,
      timeSlot: timeSlot,
      status: { $in: ['pending', 'confirmed'] }
    });

    const bookedTables = bookings.map(booking => booking.tableNumber);
    const allTables = Array.from({ length: 15 }, (_, i) => i + 1);
    const availableTables = allTables.filter(table => !bookedTables.includes(table));

    // Calculate how many tables are needed (each table seats 4 people)
    const tablesNeeded = Math.ceil(partySize / 4);

    if (availableTables.length < tablesNeeded) {
      return res.status(400).json({ 
        success: false, 
        message: `Not enough tables available. Need ${tablesNeeded} tables but only ${availableTables.length} available.` 
      });
    }

    // Assign the required number of tables
    const assignedTables = availableTables.slice(0, tablesNeeded);

    // Create bookings for each table needed
    const bookingPromises = assignedTables.map((tableNumber, index) => {
      return new TableBooking({
        userId,
        customerName: index === 0 ? customerName : `${customerName} (Table ${index + 1})`,
        customerEmail,
        customerPhone,
        bookingDate: bookingDateTime,
        timeSlot,
        partySize: index === 0 ? partySize : 0, // Only the first booking has the full party size
        tableNumber,
        specialRequests: index === 0 ? specialRequests : '',
        status: 'pending',
        groupId: new mongoose.Types.ObjectId() // Link all tables in the same group
      });
    });

    const createdBookings = await Promise.all(bookingPromises.map(booking => booking.save()));

    res.status(201).json({
      success: true,
      message: `Table booking created successfully for ${partySize} people using ${tablesNeeded} table(s)`,
      data: {
        bookingIds: createdBookings.map(b => b._id),
        tableNumbers: assignedTables,
        tablesUsed: tablesNeeded,
        bookingDate: createdBookings[0].bookingDate,
        timeSlot: createdBookings[0].timeSlot,
        partySize: partySize,
        status: createdBookings[0].status
      }
    });
  } catch (error) {
    console.error('Error creating booking:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Internal server error' 
    });
  }
};

// Get user's bookings
const getUserBookings = async (req, res) => {
  try {
    const userId = req.user.id;
    const { status } = req.query;

    let query = { userId };
    if (status) {
      query.status = status;
    }

    const bookings = await TableBooking.find(query)
      .sort({ bookingDate: 1, timeSlot: 1 })
      .select('-__v');

    res.status(200).json({
      success: true,
      data: bookings
    });
  } catch (error) {
    console.error('Error getting user bookings:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Internal server error' 
    });
  }
};

// Get all bookings (admin)
const getAllBookings = async (req, res) => {
  try {
    const { date, status } = req.query;
    
    let query = {};
    if (date) {
      query.bookingDate = new Date(date);
    }
    if (status) {
      query.status = status;
    }

    const bookings = await TableBooking.find(query)
      .populate('userId', 'username email')
      .sort({ bookingDate: 1, timeSlot: 1 })
      .select('-__v');

    res.status(200).json({
      success: true,
      data: bookings
    });
  } catch (error) {
    console.error('Error getting all bookings:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Internal server error' 
    });
  }
};

// Update booking status
const updateBookingStatus = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { status } = req.body;

    if (!['pending', 'confirmed', 'cancelled', 'completed'].includes(status)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid status' 
      });
    }

    const booking = await TableBooking.findByIdAndUpdate(
      bookingId,
      { status },
      { new: true }
    );

    if (!booking) {
      return res.status(404).json({ 
        success: false, 
        message: 'Booking not found' 
      });
    }

    res.status(200).json({
      success: true,
      message: 'Booking status updated successfully',
      data: booking
    });
  } catch (error) {
    console.error('Error updating booking status:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Internal server error' 
    });
  }
};

// Cancel booking
const cancelBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const userId = req.user.id;

    const booking = await TableBooking.findOneAndUpdate(
      { _id: bookingId, userId },
      { status: 'cancelled' },
      { new: true }
    );

    if (!booking) {
      return res.status(404).json({ 
        success: false, 
        message: 'Booking not found or unauthorized' 
      });
    }

    res.status(200).json({
      success: true,
      message: 'Booking cancelled successfully',
      data: booking
    });
  } catch (error) {
    console.error('Error cancelling booking:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Internal server error' 
    });
  }
};

module.exports = {
  getAvailableTables,
  createBooking,
  getUserBookings,
  getAllBookings,
  updateBookingStatus,
  cancelBooking
};

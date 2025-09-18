import React, { useEffect, useState } from 'react'
import "../styles/Dashboard.css";
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import axios from 'axios';
import { FaUtensils, FaImages, FaInfoCircle, FaSignOutAlt, FaCalendarAlt, FaUsers, FaClock, FaStar } from 'react-icons/fa';

const Dashboard = () => {
  const [ token, setToken ] = useState(JSON.parse(localStorage.getItem("auth")) || "");
  const [ data, setData ] = useState({});
  const [ currentTime, setCurrentTime ] = useState(new Date());
  const [ activeTab, setActiveTab ] = useState('home');
  const [ bookingData, setBookingData ] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    bookingDate: '',
    timeSlot: '6:00 PM',
    partySize: 2
  });
  const [ availableTables, setAvailableTables ] = useState({
    available: 60, // 15 tables * 4 seats each
    booked: 0,
    total: 60,
    availableSeats: 60,
    totalSeats: 60,
    bookedSeats: 0
  });
  const [ userBookings, setUserBookings ] = useState([]);
  const [ isLoading, setIsLoading ] = useState(false);
  const navigate = useNavigate();

  const fetchUserData = async () => {
    let axiosConfig = {
      headers: {
        'Authorization': `Bearer ${token}`
    }
    };

    try {
      const response = await axios.get("http://localhost:3000/api/v1/dashboard", axiosConfig);
      setData({ msg: response.data.msg, luckyNumber: response.data.secret });
    } catch (error) {
      toast.error(error.message);
    }
  }

  const fetchAvailableTables = async (date, timeSlot) => {
    try {
      const response = await axios.get(`http://localhost:3000/api/v1/booking/available?date=${date}&timeSlot=${timeSlot}`);
      if (response.data.success) {
        setAvailableTables({
          available: response.data.data.availableCount,
          booked: response.data.data.bookedTables,
          total: response.data.data.totalTables,
          availableSeats: response.data.data.availableSeats,
          totalSeats: response.data.data.totalSeats,
          bookedSeats: response.data.data.bookedSeats
        });
      }
    } catch (error) {
      console.error('Error fetching available tables:', error);
    }
  }

  const fetchUserBookings = async () => {
    try {
      const response = await axios.get("http://localhost:3000/api/v1/booking/my-bookings", {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.data.success) {
        setUserBookings(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching user bookings:', error);
    }
  }

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await axios.post("http://localhost:3000/api/v1/booking/create", bookingData, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.data.success) {
        toast.success('Table booked successfully!');
        setBookingData({
          customerName: '',
          customerEmail: '',
          customerPhone: '',
          bookingDate: '',
          timeSlot: '6:00 PM',
          partySize: 2
        });
        fetchUserBookings();
        fetchAvailableTables(bookingData.bookingDate, bookingData.timeSlot);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to book table');
    } finally {
      setIsLoading(false);
    }
  }

  const handleBookingChange = (e) => {
    const { name, value } = e.target;
    setBookingData(prev => ({
      ...prev,
      [name]: value
    }));

    // Check availability when date or time changes
    if (name === 'bookingDate' || name === 'timeSlot') {
      const newDate = name === 'bookingDate' ? value : bookingData.bookingDate;
      const newTimeSlot = name === 'timeSlot' ? value : bookingData.timeSlot;
      if (newDate && newTimeSlot) {
        fetchAvailableTables(newDate, newTimeSlot);
      }
    }
  }

  useEffect(() => {
    fetchUserData();
    fetchUserBookings();
    if(token === ""){
      navigate("/login");
      toast.warn("Please login first to access dashboard");
    }
    
    // Update time every second
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, [token]);

  const formatTime = (date) => {
    return date.toLocaleTimeString('en-US', { 
      hour12: true, 
      hour: '2-digit', 
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', { 
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const handleLogout = () => {
    localStorage.removeItem("auth");
    navigate("/login");
    toast.success("Logged out successfully");
  };

  const renderHomeContent = () => (
    <div className="dashboard-content">
      {/* Welcome Section */}
      <div className="welcome-section">
        <h1>Welcome to Delicious Bites Restaurant</h1>
        <p className="welcome-message">Hi {data.msg}! Experience the finest culinary delights with us.</p>
      </div>

      {/* Quick Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon"><FaUsers /></div>
          <div className="stat-content">
            <h3>My Reservations</h3>
            <div className="stat-value">{userBookings.length}</div>
            <p className="stat-status">Total bookings</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon"><FaCalendarAlt /></div>
          <div className="stat-content">
            <h3>Available Seats</h3>
            <div className="stat-value">{availableTables.availableSeats}</div>
            <p className="stat-status">Out of {availableTables.totalSeats} total</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon"><FaStar /></div>
          <div className="stat-content">
            <h3>Customer Rating</h3>
            <div className="stat-value">4.8</div>
            <p className="stat-status">Out of 5 stars</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon"><FaClock /></div>
          <div className="stat-content">
            <h3>Open Hours</h3>
            <div className="stat-value">11AM-11PM</div>
            <p className="stat-status">Daily service</p>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="main-content-grid">
        {/* Table Booking Section */}
        <div className="content-card table-booking">
          <div className="card-header">
            <h2>Book Your Table</h2>
            <div className="status-indicator">
              <span className="status-dot"></span>
              <span>Online</span>
            </div>
          </div>
          <form onSubmit={handleBookingSubmit} className="booking-form">
            <div className="form-group">
              <label>Customer Name</label>
              <input 
                type="text" 
                name="customerName"
                value={bookingData.customerName}
                onChange={handleBookingChange}
                className="form-input" 
                required 
              />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input 
                type="email" 
                name="customerEmail"
                value={bookingData.customerEmail}
                onChange={handleBookingChange}
                className="form-input" 
                required 
              />
            </div>
            <div className="form-group">
              <label>Phone</label>
              <input 
                type="tel" 
                name="customerPhone"
                value={bookingData.customerPhone}
                onChange={handleBookingChange}
                className="form-input" 
                required 
              />
            </div>
            <div className="form-group">
              <label>Date</label>
              <input 
                type="date" 
                name="bookingDate"
                value={bookingData.bookingDate}
                onChange={handleBookingChange}
                className="form-input" 
                min={new Date().toISOString().split('T')[0]}
                required 
              />
            </div>
            <div className="form-group">
              <label>Time</label>
              <select 
                name="timeSlot"
                value={bookingData.timeSlot}
                onChange={handleBookingChange}
                className="form-input"
                required
              >
                <option value="6:00 PM">6:00 PM</option>
                <option value="6:30 PM">6:30 PM</option>
                <option value="7:00 PM">7:00 PM</option>
                <option value="7:30 PM">7:30 PM</option>
                <option value="8:00 PM">8:00 PM</option>
                <option value="8:30 PM">8:30 PM</option>
                <option value="9:00 PM">9:00 PM</option>
              </select>
            </div>
            <div className="form-group">
              <label>Party Size</label>
              <select 
                name="partySize"
                value={bookingData.partySize}
                onChange={handleBookingChange}
                className="form-input"
                required
              >
                <option value={1}>1 Person</option>
                <option value={2}>2 People</option>
                <option value={3}>3 People</option>
                <option value={4}>4 People</option>
                <option value={5}>5 People (2 Tables)</option>
                <option value={6}>6 People (2 Tables)</option>
                <option value={7}>7 People (2 Tables)</option>
                <option value={8}>8 People (2 Tables)</option>
                <option value={9}>9 People (3 Tables)</option>
                <option value={10}>10 People (3 Tables)</option>
                <option value={12}>12 People (3 Tables)</option>
                <option value={16}>16 People (4 Tables)</option>
                <option value={20}>20 People (5 Tables)</option>
              </select>
            </div>
            {availableTables.availableSeats < bookingData.partySize && bookingData.bookingDate && bookingData.timeSlot && (
              <div className="no-tables-message">
                <p>❌ Not enough seats available. Need {bookingData.partySize} seats but only {availableTables.availableSeats} available.</p>
              </div>
            )}
            {bookingData.partySize > 4 && (
              <div className="tables-info">
                <p>ℹ️ For {bookingData.partySize} people, you'll need {Math.ceil(bookingData.partySize / 4)} table(s)</p>
              </div>
            )}
            <button 
              type="submit" 
              className="booking-btn"
              disabled={isLoading || availableTables.availableSeats < bookingData.partySize}
            >
              {isLoading ? 'Booking...' : `Reserve ${Math.ceil(bookingData.partySize / 4)} Table(s)`}
            </button>
          </form>
        </div>

        {/* Special Offers */}
        <div className="content-card special-offers">
          <div className="card-header">
            <h2>Today's Specials</h2>
          </div>
          <div className="offers-list">
            <div className="offer-item">
              <div className="offer-image">🍝</div>
              <div className="offer-content">
                <h4>Pasta Carbonara</h4>
                <p>Classic Italian pasta with creamy sauce</p>
                <span className="offer-price">₹599</span>
              </div>
            </div>
            <div className="offer-item">
              <div className="offer-image">🥩</div>
              <div className="offer-content">
                <h4>Grilled Salmon</h4>
                <p>Fresh Atlantic salmon with herbs</p>
                <span className="offer-price">₹799</span>
              </div>
            </div>
            <div className="offer-item">
              <div className="offer-image">🍰</div>
              <div className="offer-content">
                <h4>Chocolate Cake</h4>
                <p>Rich chocolate dessert</p>
                <span className="offer-price">₹299</span>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Reservations */}
        <div className="content-card recent-reservations">
          <div className="card-header">
            <h2>Recent Reservations</h2>
          </div>
          <div className="reservations-list">
            {userBookings.length === 0 ? (
              <div className="no-reservations">
                <p>No reservations yet. Book your first table!</p>
              </div>
            ) : (
              userBookings.slice(0, 3).map((booking, index) => (
                <div key={booking._id} className="reservation-item">
                  <div className="reservation-icon">
                    {booking.status === 'confirmed' ? '✅' : 
                     booking.status === 'pending' ? '⏰' : 
                     booking.status === 'cancelled' ? '❌' : '📅'}
                  </div>
                  <div className="reservation-content">
                    <p>Table {booking.tableNumber} for {booking.partySize} - {new Date(booking.bookingDate).toLocaleDateString()} {booking.timeSlot}</p>
                    <small className={`status-${booking.status}`}>{booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}</small>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="content-card quick-actions">
          <div className="card-header">
            <h2>Quick Actions</h2>
          </div>
          <div className="actions-grid">
            <button className="action-btn primary" onClick={() => setActiveTab('booking')}>
              <span className="btn-icon"><FaCalendarAlt /></span>
              <span>Book Table</span>
            </button>
            <button className="action-btn secondary" onClick={() => setActiveTab('gallery')}>
              <span className="btn-icon"><FaImages /></span>
              <span>View Gallery</span>
            </button>
            <button className="action-btn secondary" onClick={() => setActiveTab('about')}>
              <span className="btn-icon"><FaInfoCircle /></span>
              <span>About Us</span>
            </button>
            <button className="action-btn secondary">
              <span className="btn-icon">📞</span>
              <span>Contact</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  const renderGalleryContent = () => (
    <div className="gallery-content">
      <h2>Restaurant Gallery</h2>
      <div className="gallery-grid">
        <div className="gallery-item">
          <div className="gallery-placeholder">🍽️</div>
          <p>Main Dining Area</p>
        </div>
        <div className="gallery-item">
          <div className="gallery-placeholder">🍷</div>
          <p>Wine Bar</p>
        </div>
        <div className="gallery-item">
          <div className="gallery-placeholder">🌹</div>
          <p>Private Dining</p>
        </div>
        <div className="gallery-item">
          <div className="gallery-placeholder">🍰</div>
          <p>Dessert Station</p>
        </div>
        <div className="gallery-item">
          <div className="gallery-placeholder">👨‍🍳</div>
          <p>Open Kitchen</p>
        </div>
        <div className="gallery-item">
          <div className="gallery-placeholder">🌿</div>
          <p>Garden Terrace</p>
        </div>
      </div>
    </div>
  );

  const renderAboutContent = () => (
    <div className="about-content">
      <h2>About Delicious Bites</h2>
      <div className="about-sections">
        <div className="about-section">
          <h3>Our Story</h3>
          <p>Founded in 2015, Delicious Bites has been serving exceptional cuisine with a focus on fresh, locally-sourced ingredients. Our passion for culinary excellence has made us a beloved destination for food lovers.</p>
        </div>
        <div className="about-section">
          <h3>Our Mission</h3>
          <p>To provide an unforgettable dining experience through innovative dishes, exceptional service, and a warm, welcoming atmosphere that makes every guest feel special.</p>
        </div>
        <div className="about-section">
          <h3>Chef's Special</h3>
          <p>Our head chef brings 20 years of experience from Michelin-starred restaurants, creating unique flavor combinations that celebrate both tradition and innovation.</p>
        </div>
        <div className="about-section">
          <h3>Contact Information</h3>
          <div className="contact-info">
            <p><strong>Address:</strong> 123 Food Street, Culinary City, CC 12345</p>
            <p><strong>Phone:</strong> (555) 123-4567</p>
            <p><strong>Email:</strong> info@deliciousbites.com</p>
            <p><strong>Hours:</strong> 11:00 AM - 11:00 PM (Daily)</p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className='dashboard-main'>
      {/* Navigation Bar */}
      <nav className="navbar">
        <div className="navbar-brand">
          <FaUtensils className="brand-icon" />
          <span>Delicious Bites</span>
        </div>
        <div className="navbar-nav">
          <button 
            className={`nav-item ${activeTab === 'home' ? 'active' : ''}`}
            onClick={() => setActiveTab('home')}
          >
            <FaUtensils />
            <span>Home</span>
          </button>
          <button 
            className={`nav-item ${activeTab === 'gallery' ? 'active' : ''}`}
            onClick={() => setActiveTab('gallery')}
          >
            <FaImages />
            <span>Gallery</span>
          </button>
          <button 
            className={`nav-item ${activeTab === 'about' ? 'active' : ''}`}
            onClick={() => setActiveTab('about')}
          >
            <FaInfoCircle />
            <span>About Us</span>
          </button>
          <button className="nav-item logout" onClick={handleLogout}>
            <FaSignOutAlt />
            <span>Logout</span>
          </button>
        </div>
        <div className="navbar-time">
          <span className="time">{formatTime(currentTime)}</span>
          <span className="date">{formatDate(currentTime)}</span>
        </div>
      </nav>

      {/* Main Content */}
      {activeTab === 'home' && renderHomeContent()}
      {activeTab === 'gallery' && renderGalleryContent()}
      {activeTab === 'about' && renderAboutContent()}
    </div>
  )
}

export default Dashboard
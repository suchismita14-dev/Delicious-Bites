# Delicious-Bites - Modern Restaurant Management System

Welcome to Delicious-Bites, a comprehensive MERN stack restaurant management system that combines elegant design with powerful functionality. Our platform offers a seamless dining experience for customers and efficient management tools for restaurant owners.

## Overview

Delicious-Bites is a full-featured restaurant management application that handles everything from user authentication to table bookings. Built with modern web technologies, it provides an intuitive interface for both customers and administrators.

## Key Features

- **User Authentication**: Secure login and registration system using JWT
- **Table Booking System**: Easy-to-use interface for customers to book tables
- **Responsive Design**: Seamless experience across all devices
- **User Dashboard**: Personalized dashboard for managing bookings
- **Modern UI**: Clean and intuitive interface built with React

## Technologies Used

### Frontend
- React.js
- React Router DOM for navigation
- Modern CSS with responsive design
- Vite for fast development and building

### Backend
- Node.js
- Express.js framework
- MongoDB for database
- JWT for authentication
- Middleware for route protection

## Project Structure
```
├── client/                 # Frontend React application
│   ├── src/               
│   │   ├── assets/        # Images and static files
│   │   ├── pages/         # React components for each page
│   │   └── styles/        # CSS styling files
├── controllers/           # Backend route controllers
├── middleware/           # Authentication middleware
├── models/              # MongoDB schemas
└── routes/              # API routes
```

## Getting Started

1. Clone the repository:
```bash
git clone https://github.com/suchismita14-dev/Delicious-Bites.git
cd Delicious-Bites
```

2. Install backend dependencies:
```bash
npm install
```

3. Install frontend dependencies:
```bash
cd client
npm install
```

4. Set up environment variables:
Create a `.env` file in the root directory with:
```
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
```

5. Start the backend server:
```bash
npm start
```

6. Start the frontend development server:
```bash
cd client
npm run dev
```

## Usage

Visit `http://localhost:5173` in your browser to access the application. New users can register for an account or existing users can log in to:
- Browse restaurant information
- Make table reservations
- View and manage their bookings
- Update their profile

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

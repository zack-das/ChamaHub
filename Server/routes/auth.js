
const express = require('express');

const rateLimit = require('express-rate-limit');

const {
  register,
  login,
  getMe,
  logout
} = require('../controllers/auth');

const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// Limit repeated authentication attempts.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many attempts. Please try again later.'
  }
});

// Register
router.post('/register', authLimiter, register);

// Login
router.post('/login', authLimiter, login);

// Current logged-in user
router.get('/me', requireAuth, getMe);

// Logout
router.post('/logout', requireAuth, logout);

module.exports = router;

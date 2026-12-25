
require('dotenv').config();

const express = require('express');
const session = require('express-session');
const PgSession = require('connect-pg-simple')(session);
const cors = require('cors');
const helmet = require('helmet');

const pool = require('./config/db');
const authRoutes = require('./routes/auth');
const chamaRoutes = require('./routes/chamas');

const app = express();

if (process.env.NODE_ENV === 'production') {
  app.set('trust proxy', 1);
}

app.use(helmet());

app.use(cors({
  origin: process.env.CLIENT_ORIGIN,
  credentials: true
}));

app.use(express.json({ limit: '10kb' }));

app.use(session({
  name: 'chamahub.sid',

  store: new PgSession({
    pool,
    tableName: 'user_sessions',
    createTableIfMissing: true
  }),

  secret: process.env.SESSION_SECRET,

  resave: false,
  saveUninitialized: false,

  cookie: {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000
  }
}));

app.use('/api/auth', authRoutes);
app.use('/api/chamas', chamaRoutes);

app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'ChamaHub API is running.'
  });
});

// General error handler
app.use((error, req, res, next) => {
  console.error(error);

  res.status(500).json({
    success: false,
    message: 'Something went wrong on the server.'
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`ChamaHub API running on port ${PORT}`);
});

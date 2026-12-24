
const { z } = require('zod');

const pool = require('../config/db');

const {
  hashPassword,
  verifyPassword
} = require('../utils/password');

const { promisify } = require('node:util');

// Convert session callback methods into promises.
function sessionMethod(session, method) {
  return promisify(session[method].bind(session))();
}

// Registration validation
const registerSchema = z.object({
  name: z.string()
    .trim()
    .min(2, 'Name must have at least 2 characters.')
    .max(100),

  email: z.string()
    .trim()
    .email('Enter a valid email address.')
    .max(255),

  password: z.string()
    .min(12, 'Password must have at least 12 characters.')
    .max(128, 'Password is too long.')
});

// Login validation
const loginSchema = z.object({
  email: z.string()
    .trim()
    .email('Enter a valid email address.')
    .max(255),

  password: z.string()
    .min(1, 'Password is required.')
    .max(128)
});


// REGISTER
async function register(req, res, next) {
  try {
    const validation = registerSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: 'Invalid registration details.',
        errors: validation.error.issues.map(issue => ({
          field: issue.path.join('.'),
          message: issue.message
        }))
      });
    }

    const { name, email, password } = validation.data;

    const normalizedEmail = email.toLowerCase();

    // Check whether the email already exists.
    const existingUser = await pool.query(
      'SELECT id FROM users WHERE email = $1',
      [normalizedEmail]
    );

    if (existingUser.rows.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.'
      });
    }

    // Hash password using scrypt.
    const passwordHash = await hashPassword(password);

    // Create user.
    const result = await pool.query(
      `INSERT INTO users (name, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id, name, email, created_at`,
      [name, normalizedEmail, passwordHash]
    );

    const user = result.rows[0];

    // Create a fresh session after registration.
    await sessionMethod(req.session, 'regenerate');

    req.session.userId = user.id;

    await sessionMethod(req.session, 'save');

    return res.status(201).json({
      success: true,
      message: 'Account created successfully.',
      user
    });

  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.'
      });
    }

    next(error);
  }
}


// LOGIN
async function login(req, res, next) {
  try {
    const validation = loginSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: 'Invalid login details.'
      });
    }

    const { email, password } = validation.data;

    const normalizedEmail = email.toLowerCase();

    // Find user.
    const result = await pool.query(
      `SELECT id, name, email, password_hash
       FROM users
       WHERE email = $1`,
      [normalizedEmail]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    const user = result.rows[0];

    // Verify password.
    const passwordIsValid = await verifyPassword(
      user.password_hash,
      password
    );

    if (!passwordIsValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    // Prevent session fixation.
    await sessionMethod(req.session, 'regenerate');

    req.session.userId = user.id;

    await sessionMethod(req.session, 'save');

    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      user: {
        id: user.id,
        name: user.name,
        email: user.email
      }
    });

  } catch (error) {
    next(error);
  }
}


// GET CURRENT USER
async function getMe(req, res, next) {
  try {
    const result = await pool.query(
      `SELECT id, name, email, created_at
       FROM users
       WHERE id = $1`,
      [req.session.userId]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'User account not found.'
      });
    }

    return res.status(200).json({
      success: true,
      user: result.rows[0]
    });

  } catch (error) {
    next(error);
  }
}


// LOGOUT
async function logout(req, res, next) {
  try {
    await sessionMethod(req.session, 'destroy');

    res.clearCookie('chamahub.sid', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/'
    });

    return res.status(200).json({
      success: true,
      message: 'Logged out successfully.'
    });

  } catch (error) {
    next(error);
  }
}


module.exports = {
  register,
  login,
  getMe,
  logout
};

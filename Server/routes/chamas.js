const express = require('express');

const { requireAuth } = require('../middleware/auth');

const {
  create,
  list
} = require('../controllers/chamas');

const router = express.Router();

// All chama routes require a logged-in user.
router.use(requireAuth);

// Create a chama.
router.post('/', create);

// Get chamas belonging to the logged-in user.
router.get('/', list);

module.exports = router;

const express = require('express');
const router = express.Router();
const { registerUser, loginUser, loginAdmin, getMe, deleteMe, googleLogin } = require('../controllers/authController');
const { registerValidation, loginValidation } = require('../middleware/validationMiddleware');
const { protect } = require('../middleware/authMiddleware');
const { authLimiter } = require('../middleware/rateLimiter');

// Credential endpoints are rate limited to blunt password guessing.
// @route   POST /api/auth/register
router.post('/register', authLimiter, registerValidation, registerUser);

// @route   POST /api/auth/login
router.post('/login', authLimiter, loginValidation, loginUser);

// "Sign in with Google" (website and Android app)
// @route   POST /api/auth/google
router.post('/google', authLimiter, googleLogin);

// @route   POST /api/auth/admin/login
router.post('/admin/login', authLimiter, loginValidation, loginAdmin);

// Lets a client verify a token stored in localStorage is still valid.
// @route   GET /api/auth/me
router.get('/me', protect, getMe);

// Customer deletes their own account (password required)
// @route   DELETE /api/auth/me
router.delete('/me', authLimiter, protect, deleteMe);

module.exports = router;

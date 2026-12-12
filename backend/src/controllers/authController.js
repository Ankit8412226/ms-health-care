const jwt = require('jsonwebtoken');
const User = require('../models/User');
const env = require('../config/env');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { OAuth2Client } = require('google-auth-library');

const googleClient = new OAuth2Client();

const generateToken = (id) =>
  jwt.sign({ id }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });

/** Shape a user document for a response. Never includes the password hash. */
const authPayload = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
  hasPassword: Boolean(user.password),
  token: generateToken(user._id),
});

/**
 * @desc    Register a new user
 * @route   POST /api/auth/register
 * @access  Public
 */
const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body;

  // SECURITY: `role` is deliberately NOT read from the request body.
  //
  // This endpoint used to do `role: role || 'user'`, and the validator
  // explicitly permitted `role: 'admin'`. That meant anyone on the internet
  // could POST to /api/auth/register with {"role":"admin"} and receive an
  // administrator token — granting full product CRUD, every customer's address
  // and phone number, all orders, and every uploaded prescription.
  //
  // New accounts are always ordinary users. Promote an administrator
  // deliberately and out of band, never from an unauthenticated public request.
  const normalisedEmail = String(email).toLowerCase().trim();

  const userExists = await User.findOne({ email: normalisedEmail }).select('_id').lean();
  if (userExists) {
    throw ApiError.conflict('An account with this email already exists');
  }

  const user = await User.create({
    name,
    email: normalisedEmail,
    password,
    phone,
    role: 'user',
  });

  return res.status(201).json({ success: true, data: authPayload(user) });
});

/**
 * @desc    Authenticate a user and issue a token
 * @route   POST /api/auth/login
 * @access  Public
 */
const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: String(email).toLowerCase().trim() });

  // One message covers both "no such account" and "wrong password", so the
  // response cannot be used to enumerate which emails are registered.
  if (!user || !(await user.matchPassword(password))) {
    throw ApiError.unauthorized('Invalid email or password');
  }

  return res.status(200).json({ success: true, data: authPayload(user) });
});

/**
 * @desc    Authenticate an administrator
 * @route   POST /api/auth/admin/login
 * @access  Public
 */
const loginAdmin = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: String(email).toLowerCase().trim() });

  if (!user || !(await user.matchPassword(password))) {
    throw ApiError.unauthorized('Invalid email or password');
  }

  // The role is checked only after the password verifies. The previous order
  // returned a distinct 403 for a non-admin account before checking the
  // password at all, which confirmed to an attacker that the email exists.
  if (user.role !== 'admin') {
    throw ApiError.forbidden('Access denied: this account does not have administrator privileges');
  }

  return res.status(200).json({ success: true, data: authPayload(user) });
});

/**
 * @desc    Return the signed-in user, so a client can validate a stored token
 * @route   GET /api/auth/me
 * @access  Private
 */
/**
 * @desc    Delete the signed-in customer's account (needs the password again).
 *          Removes the login and saved addresses. Orders and prescriptions stay
 *          as pharmacy records but are no longer linked to a login.
 *          Required by the App Store / Play Store for apps with sign-up.
 * @route   DELETE /api/auth/me
 * @access  Private
 */
const deleteMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) throw ApiError.notFound('Account not found');
  if (user.role === 'admin') throw ApiError.forbidden('Admin accounts cannot be deleted from the app');
  if (user.password) {
    if (!req.body?.password || !(await user.matchPassword(req.body.password))) {
      throw ApiError.unauthorized('Incorrect password');
    }
  } else if (req.body?.confirm !== 'DELETE') {
    // Google-only account: no password to check, so ask for typed confirmation.
    throw ApiError.badRequest('Type DELETE to confirm');
  }

  const Address = require('../models/Address');
  await Address.deleteMany({ user: user._id });
  await User.deleteOne({ _id: user._id });

  return res.status(200).json({ success: true, message: 'Your account has been deleted' });
});

/**
 * @desc    Sign in (or sign up) with a Google ID token
 * @route   POST /api/auth/google
 * @access  Public
 *
 * The client (website button or Android app) gets an ID token from Google and
 * sends it here. We verify its signature, expiry and audience with Google's
 * library, so the email in it is trustworthy. An existing account with the
 * same verified email is linked to the Google account.
 */
const googleLogin = asyncHandler(async (req, res) => {
  if (!env.googleClientIds.length) {
    throw new ApiError(503, 'Google sign-in is not available right now');
  }
  const idToken = req.body?.idToken;
  if (typeof idToken !== 'string' || idToken.length < 20 || idToken.length > 5000) {
    throw ApiError.badRequest('Missing Google sign-in token');
  }

  let payload;
  try {
    const ticket = await googleClient.verifyIdToken({ idToken, audience: env.googleClientIds });
    payload = ticket.getPayload();
  } catch {
    throw ApiError.unauthorized('Google sign-in failed. Please try again.');
  }
  if (!payload?.sub || !payload.email || payload.email_verified !== true) {
    throw ApiError.unauthorized('Your Google account email is not verified');
  }

  const email = payload.email.toLowerCase().trim();
  let user = await User.findOne({ $or: [{ googleId: payload.sub }, { email }] });

  if (user) {
    // Admin accounts must keep using the password login.
    if (user.role === 'admin') {
      throw ApiError.forbidden('Please sign in with your email and password');
    }
    if (!user.googleId) {
      user.googleId = payload.sub;
      await user.save();
    }
    return res.status(200).json({ success: true, data: authPayload(user) });
  }

  const name = String(payload.name || email.split('@')[0]).trim().slice(0, 80);
  user = await User.create({ name, email, googleId: payload.sub, role: 'user' });
  return res.status(201).json({ success: true, data: { ...authPayload(user), isNew: true } });
});

const getMe = asyncHandler(async (req, res) =>
  res.status(200).json({
    success: true,
    data: {
      _id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      phone: req.user.phone,
      role: req.user.role,
    },
  })
);

module.exports = {
  registerUser,
  loginUser,
  loginAdmin,
  getMe,
  deleteMe,
  googleLogin,
};

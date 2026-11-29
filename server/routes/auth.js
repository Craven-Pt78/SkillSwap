const router = require('express').Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const httpError = require('../utils/httpError');
const { requireAuth } = require('../middleware/auth');
const { signAccessToken, signRefreshToken, hashToken } = require('../utils/tokens');

async function startSession(user) {
  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);
  await User.updateOne({ _id: user._id }, { refreshTokenHash: hashToken(refreshToken) });
  return {
    accessToken,
    refreshToken,
    user: { _id: user._id, name: user.name, email: user.email, role: user.role },
  };
}

router.post('/register', async (req, res) => {
  const { name, email, password } = req.body || {};
  if ([name, email, password].some((v) => typeof v !== 'string' || !v.trim())) {
    throw httpError(400, 'Name, email and password are required');
  }
  if (password.length < 8 || Buffer.byteLength(password) > 72) {
    throw httpError(400, 'Password must be 8 to 72 characters');
  }
  if (await User.exists({ email: email.trim().toLowerCase() })) {
    throw httpError(409, 'Email is already registered');
  }

  const passwordHash = await bcrypt.hash(password, 10);
  // role is never taken from the request, so nobody can register as admin
  const user = await User.create({ name, email, passwordHash });
  res.status(201).json(await startSession(user));
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  // type check also blocks injection such as { "email": { "$ne": null } }
  if (typeof email !== 'string' || typeof password !== 'string') {
    throw httpError(400, 'Email and password are required');
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+passwordHash');
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw httpError(401, 'Wrong email or password');
  }
  res.json(await startSession(user));
});

// Exchange a valid refresh token for a new pair (token rotation)
router.post('/refresh', async (req, res) => {
  const { refreshToken } = req.body || {};
  if (typeof refreshToken !== 'string') throw httpError(401, 'Refresh token missing');

  let payload;
  try {
    payload = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);
  } catch {
    throw httpError(401, 'Refresh token expired or invalid');
  }

  const user = await User.findById(payload.sub);
  if (!user) throw httpError(401, 'Account no longer exists');

  const accessToken = signAccessToken(user);
  const newRefreshToken = signRefreshToken(user);

  // Succeeds only if the old token is still the current one
  const result = await User.updateOne(
    { _id: user._id, refreshTokenHash: hashToken(refreshToken) },
    { refreshTokenHash: hashToken(newRefreshToken) }
  );
  if (result.modifiedCount !== 1) throw httpError(401, 'Refresh token already used');

  res.json({
    accessToken,
    refreshToken: newRefreshToken,
    user: { _id: user._id, name: user.name, email: user.email, role: user.role },
  });
});

router.post('/logout', requireAuth, async (req, res) => {
  await User.updateOne({ _id: req.user._id }, { refreshTokenHash: null });
  res.json({ message: 'Logged out' });
});

module.exports = router;

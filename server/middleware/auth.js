const jwt = require('jsonwebtoken');
const User = require('../models/User');
const httpError = require('../utils/httpError');

// Checks the "Authorization: Bearer <token>" header
async function requireAuth(req, res, next) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) throw httpError(401, 'Please log in');

  let payload;
  try {
    payload = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
  } catch {
    throw httpError(401, 'Session expired or invalid');
  }

  // Read the user from the database so deleted users lose access immediately
  const user = await User.findById(payload.sub);
  if (!user) throw httpError(401, 'Account no longer exists');

  req.user = user;
  next();
}

// RBAC: allow only the listed roles
function requireRole(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) throw httpError(403, 'You do not have permission');
    next();
  };
}

module.exports = { requireAuth, requireRole };

const crypto = require('crypto');
const jwt = require('jsonwebtoken');

function signAccessToken(user) {
  return jwt.sign(
    { sub: user._id.toString(), role: user.role },
    process.env.ACCESS_TOKEN_SECRET,
    { expiresIn: process.env.ACCESS_TOKEN_EXPIRES || '15m' }
  );
}

function signRefreshToken(user) {
  // jwtid makes every refresh token unique, even if issued in the same second
  return jwt.sign({ sub: user._id.toString() }, process.env.REFRESH_TOKEN_SECRET, {
    expiresIn: process.env.REFRESH_TOKEN_EXPIRES || '7d',
    jwtid: crypto.randomUUID(),
  });
}

// SHA-256 (not bcrypt) because bcrypt only reads the first 72 bytes of its input
// and a JWT is longer than that
function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

module.exports = { signAccessToken, signRefreshToken, hashToken };

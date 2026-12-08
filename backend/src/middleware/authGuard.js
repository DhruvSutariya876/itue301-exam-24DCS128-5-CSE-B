const jwt = require('jsonwebtoken');

module.exports = function authGuard(req, res, next) {
  const authorization = req.get('Authorization') || '';
  const match = authorization.match(/^Bearer\s+(.+)$/i);
  if (!match) {
    return res.status(401).json({ success: false, message: 'Authentication required' });
  }
  if (!process.env.JWT_SECRET) {
    return next(new Error('JWT_SECRET is not configured'));
  }

  try {
    const payload = jwt.verify(match[1], process.env.JWT_SECRET);
    if (!payload.id || !payload.role) {
      return res.status(401).json({ success: false, message: 'Invalid or expired token' });
    }
    req.user = { id: payload.id, role: payload.role };
    return next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, message: 'Invalid or expired token' });
    }
    return next(error);
  }
};

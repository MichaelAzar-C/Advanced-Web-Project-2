const jwt = require('jsonwebtoken');
const User = require('../models/user.model');

// Authentication: is there a valid JWT in the cookie?
exports.requireAuth = async (req, res, next) => {
  const token = req.cookies.token;
  if (!token) return res.redirect('/login');

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    res.clearCookie('token');
    return res.redirect('/login');
  }

  // load the user so a deleted account loses access immediately
  const user = await User.findById(payload.userId).select('-password');
  if (!user) {
    res.clearCookie('token');
    return res.redirect('/login');
  }

  // don't let the browser cache protected pages (back button after logout)
  res.set('Cache-Control', 'no-store');

  req.user = user;
  res.locals.user = user;
  next();
};

// Authorization: does the logged in user have one of the allowed roles?
exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).render('error', {
        title: 'Forbidden',
        message: 'You are not allowed to access this page.',
      });
    }
    next();
  };
};

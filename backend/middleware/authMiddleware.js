const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { isVirtualMode, readDB } = require('../utils/virtualStore');

const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401);
    return next(new Error('Not authorized, no token provided'));
  }

  try {
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    let user = null;
    if (isVirtualMode()) {
      const db = readDB();
      const found = db.users.find((u) => u._id === decoded.id);
      if (found) {
        const { password, ...safeUser } = found;
        user = safeUser;
      }
    } else {
      user = await User.findById(decoded.id).select('-password');
    }

    if (!user) {
      res.status(401);
      return next(new Error('Not authorized, user not found'));
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(401);
    return next(new Error('Not authorized, invalid token'));
  }
};

module.exports = { protect };

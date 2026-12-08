const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { isVirtualMode, genId, readDB, writeDB } = require('../utils/virtualStore');

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

const formatUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
});

// @desc    Register new user
// @route   POST /api/auth/register
const registerUser = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      res.status(400);
      throw new Error('Please provide name, email, and password');
    }

    if (password.length < 6) {
      res.status(400);
      throw new Error('Password must be at least 6 characters');
    }

    const cleanEmail = email.toLowerCase().trim();

    if (isVirtualMode()) {
      const db = readDB();
      if (db.users.some((u) => u.email === cleanEmail)) {
        res.status(400);
        throw new Error('User already exists with this email');
      }
      const hashedPassword = await bcrypt.hash(password, 10);
      const user = {
        _id: genId(),
        name: name.trim(),
        email: cleanEmail,
        password: hashedPassword,
        role: role || 'Developer',
        createdAt: new Date().toISOString(),
      };
      db.users.push(user);
      writeDB(db);

      return res.status(201).json({
        user: formatUser(user),
        token: generateToken(user._id),
      });
    }

    const userExists = await User.findOne({ email: cleanEmail });
    if (userExists) {
      res.status(400);
      throw new Error('User already exists with this email');
    }

    const user = await User.create({
      name,
      email: cleanEmail,
      password,
      role: role || 'Developer',
    });

    res.status(201).json({
      user: formatUser(user),
      token: generateToken(user._id),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Login user
// @route   POST /api/auth/login
const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400);
      throw new Error('Please provide email and password');
    }

    const cleanEmail = email.toLowerCase().trim();

    if (isVirtualMode()) {
      const db = readDB();
      const user = db.users.find((u) => u.email === cleanEmail);
      if (!user || !(await bcrypt.compare(password, user.password))) {
        res.status(401);
        throw new Error('Invalid email or password');
      }
      return res.json({
        user: formatUser(user),
        token: generateToken(user._id),
      });
    }

    const user = await User.findOne({ email: cleanEmail });
    if (!user || !(await user.matchPassword(password))) {
      res.status(401);
      throw new Error('Invalid email or password');
    }

    res.json({
      user: formatUser(user),
      token: generateToken(user._id),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current logged-in user
// @route   GET /api/auth/me
const getMe = async (req, res) => {
  res.json({ user: formatUser(req.user) });
};

// @desc    Update current user profile
// @route   PUT /api/auth/profile
const updateProfile = async (req, res, next) => {
  try {
    const { name, email, role } = req.body;

    if (isVirtualMode()) {
      const db = readDB();
      const idx = db.users.findIndex((u) => u._id === req.user._id);
      if (idx === -1) {
        res.status(404);
        throw new Error('User not found');
      }
      const current = db.users[idx];
      if (email && email.toLowerCase().trim() !== current.email) {
        const cleanEmail = email.toLowerCase().trim();
        if (db.users.some((u) => u.email === cleanEmail && u._id !== current._id)) {
          res.status(400);
          throw new Error('Email is already in use');
        }
        current.email = cleanEmail;
      }
      if (name) current.name = name.trim();
      if (role) current.role = role.trim();
      writeDB(db);
      return res.json({ user: formatUser(current) });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    if (email && email.toLowerCase() !== user.email) {
      const taken = await User.findOne({ email: email.toLowerCase() });
      if (taken) {
        res.status(400);
        throw new Error('Email is already in use');
      }
      user.email = email.toLowerCase();
    }

    if (name) user.name = name.trim();
    if (role) user.role = role.trim();

    const updated = await user.save();
    res.json({ user: formatUser(updated) });
  } catch (error) {
    next(error);
  }
};

// @desc    Change current user password
// @route   PUT /api/auth/password
const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      res.status(400);
      throw new Error('Please provide current and new password');
    }

    if (newPassword.length < 6) {
      res.status(400);
      throw new Error('New password must be at least 6 characters');
    }

    if (isVirtualMode()) {
      const db = readDB();
      const user = db.users.find((u) => u._id === req.user._id);
      if (!user || !(await bcrypt.compare(currentPassword, user.password))) {
        res.status(401);
        throw new Error('Current password is incorrect');
      }
      user.password = await bcrypt.hash(newPassword, 10);
      writeDB(db);
      return res.json({ message: 'Password updated successfully' });
    }

    const user = await User.findById(req.user._id);
    if (!user || !(await user.matchPassword(currentPassword))) {
      res.status(401);
      throw new Error('Current password is incorrect');
    }

    user.password = newPassword;
    await user.save();

    res.json({ message: 'Password updated successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerUser,
  loginUser,
  getMe,
  updateProfile,
  changePassword,
};

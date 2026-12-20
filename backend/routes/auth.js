const express = require('express');
const User = require('../models/userModel');
const { signToken } = require('../middleware/auth');

const router = express.Router();
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

router.post('/signup', async (req, res, next) => {
  try {
    const { name, email, password } = req.body || {};
    if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 60) {
      return res.status(400).json({ error: 'Name must be between 2 and 60 characters.' });
    }
    if (typeof email !== 'string' || !emailRegex.test(email.trim())) {
      return res.status(400).json({ error: 'Enter a valid email address.' });
    }
    if (typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }

    if (await User.findByEmail(email.trim())) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const user = await User.create({ name: name.trim(), email: email.trim(), password });
    const token = signToken({ sub: user.id, email: user.email, name: user.name });
    return res.status(201).json({ token, user });
  } catch (error) {
    if (error && error.code === 11000) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }
    return next(error);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const user = await User.verifyCredentials(email.trim(), password);
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = signToken({ sub: user.id, email: user.email, name: user.name });
    return res.status(200).json({ token, user });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;

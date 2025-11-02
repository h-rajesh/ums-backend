const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { sendResetEmail } = require('../utils/mailer');

exports.register = async (req, res) => {
  const { name, email, password } = req.body;
  if(!name || !email || !password) return res.status(400).json({ msg: 'All fields required' });
  try {
    const existing = await User.findOne({ email });
    if(existing) return res.status(400).json({ msg: 'Email already registered' });

    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(password, salt);

    const user = new User({ name, email, password: hashed });
    await user.save();
    res.status(201).json({ msg: 'User created' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.login = async (req, res) => {
  const { email, password } = req.body;
  if(!email||!password) return res.status(400).json({ msg: 'Missing fields' });
  try {
    const user = await User.findOne({ email });
    if(!user) return res.status(400).json({ msg: 'Invalid credentials' });
    const isMatch = await bcrypt.compare(password, user.password);
    if(!isMatch) return res.status(400).json({ msg: 'Invalid credentials' });

    const payload = { id: user._id, role: user.role };
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
    res.json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role }});
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.requestReset = async (req, res) => {
  const { email } = req.body;
  if(!email) return res.status(400).json({ msg: 'Email required' });
  const user = await User.findOne({ email });
  if(!user) return res.status(400).json({ msg: 'No user with that email' });

  const token = crypto.randomBytes(32).toString('hex');
  user.resetToken = token;
  user.resetExpires = Date.now() + 3600000;
  await user.save();

  const resetLink = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password.html?token=${token}&id=${user._id}`;
  try {
    await sendResetEmail(user.email, resetLink);
    res.json({ msg: 'Password reset email sent' });
  } catch (err) {
    res.status(500).json({ msg: 'Failed to send email', error: err.message });
  }
};

exports.resetPassword = async (req, res) => {
  const { id, token, newPassword } = req.body;
  if(!id || !token || !newPassword) return res.status(400).json({ msg: 'Missing fields' });
  const user = await User.findOne({ _id: id, resetToken: token, resetExpires: { $gt: Date.now() } });
  if(!user) return res.status(400).json({ msg: 'Invalid or expired token' });

  const salt = await bcrypt.genSalt(10);
  user.password = await bcrypt.hash(newPassword, salt);
  user.resetToken = undefined;
  user.resetExpires = undefined;
  await user.save();
  res.json({ msg: 'Password has been reset' });
};

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/user.model');
const sendEmail = require('../utils/sendEmail');

const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ error: 'Missing fields' });

    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ error: 'Email already used' });

    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(password, salt);

    const user = await User.create({ name, email, password: hashed });

    // send welcome email to user and copy to superadmin
    const html = `<h3>AutoCare Service Center</h3>
      <p>Your account has been created successfully!</p>
      <p><strong>Welcome, ${user.name}</strong></p>`;
    const superAdmin = process.env.SUPERADMIN_EMAIL;
    const recipients = [user.email];
    if (superAdmin) recipients.push(superAdmin);

    const info = await sendEmail({ to: recipients.join(','), subject: 'Welcome to AutoCare', html });

    res.status(201).json({ message: 'User registered', userId: user._id, emailPreview: info.preview });
  } catch (err) {
    next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Missing fields' });
    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ error: 'Invalid credentials' });

    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

    res.json({ message: 'Login success', token });
  } catch (err) {
    next(err);
  }
};

module.exports = { register, login };
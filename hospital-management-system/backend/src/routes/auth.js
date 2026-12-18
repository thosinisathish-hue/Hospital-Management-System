const express = require('express');
const bcrypt = require('bcryptjs');
const { queryGet, executeRun } = require('../config/db');
const { signToken, requireAuth } = require('../middleware/auth');

const router = express.Router();

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ALLOWED_GENDERS = new Set(['Male', 'Female', 'Other', 'Prefer not to say']);

router.post('/register', (req, res) => {
  try {
    const {
      full_name,
      email,
      phone,
      dob,
      gender,
      address,
      password,
      confirm_password,
    } = req.body || {};

    const cleanName = String(full_name || '').trim();
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanPhone = String(phone || '').trim();
    const cleanDob = String(dob || '').trim();
    const cleanGender = String(gender || '').trim();
    const cleanAddress = String(address || '').trim();
    const rawPassword = String(password || '');
    const rawConfirm = String(confirm_password || '');

    if (!cleanName || cleanName.length < 2) {
      return res.status(400).json({ error: 'Full name must be at least 2 characters.' });
    }
    if (!EMAIL_REGEX.test(cleanEmail)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (!cleanPhone || cleanPhone.length < 7) {
      return res.status(400).json({ error: 'Please enter a valid phone number.' });
    }
    if (!cleanDob) {
      return res.status(400).json({ error: 'Date of birth is required.' });
    }
    if (!ALLOWED_GENDERS.has(cleanGender)) {
      return res.status(400).json({ error: 'Please select a valid gender.' });
    }
    if (!cleanAddress || cleanAddress.length < 5) {
      return res.status(400).json({ error: 'Please enter your residential address.' });
    }
    if (rawPassword.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
    }
    if (rawPassword !== rawConfirm) {
      return res.status(400).json({ error: 'Passwords do not match.' });
    }

    const existingUser = queryGet('SELECT id FROM users WHERE email = ?', [cleanEmail]);
    if (existingUser) {
      return res.status(409).json({ error: 'An account with this email address already exists.' });
    }

    const passwordHash = bcrypt.hashSync(rawPassword, 10);
    const userResult = executeRun(
      'INSERT INTO users (email, password_hash, role, full_name) VALUES (?, ?, ?, ?)',
      [cleanEmail, passwordHash, 'patient', cleanName]
    );
    const userId = Number(userResult.lastInsertRowid);

    const patientResult = executeRun(
      `INSERT INTO patients (user_id, full_name, email, phone, dob, gender, address)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [userId, cleanName, cleanEmail, cleanPhone, cleanDob, cleanGender, cleanAddress]
    );
    const patientId = Number(patientResult.lastInsertRowid);

    const token = signToken({
      id: userId,
      patientId,
      email: cleanEmail,
      role: 'patient',
      full_name: cleanName,
    });

    return res.status(201).json({
      message: 'Registration successful.',
      token,
      user: {
        id: userId,
        patientId,
        email: cleanEmail,
        role: 'patient',
        full_name: cleanName,
        phone: cleanPhone,
        dob: cleanDob,
        gender: cleanGender,
        address: cleanAddress,
      },
    });
  } catch (err) {
    console.error('Register error:', err);
    return res.status(500).json({ error: 'Unable to complete registration. Please try again.' });
  }
});

router.post('/login', (req, res) => {
  try {
    const { email, password, role } = req.body || {};
    const cleanEmail = String(email || '').trim().toLowerCase();
    const rawPassword = String(password || '');

    if (!EMAIL_REGEX.test(cleanEmail) || !rawPassword) {
      return res.status(400).json({ error: 'Please provide both a valid email and password.' });
    }

    const user = queryGet('SELECT * FROM users WHERE email = ?', [cleanEmail]);
    if (!user || !bcrypt.compareSync(rawPassword, user.password_hash)) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    if (role && user.role !== role) {
      return res.status(403).json({
        error:
          role === 'admin'
            ? 'This account does not have administrator privileges.'
            : 'Please sign in via the Admin Portal for administrator accounts.',
      });
    }

    let patient = null;
    if (user.role === 'patient') {
      patient = queryGet('SELECT * FROM patients WHERE user_id = ?', [user.id]);
    }

    const token = signToken({
      id: user.id,
      patientId: patient ? patient.id : null,
      email: user.email,
      role: user.role,
      full_name: user.full_name,
    });

    return res.json({
      message: 'Login successful.',
      token,
      user: {
        id: user.id,
        patientId: patient ? patient.id : null,
        email: user.email,
        role: user.role,
        full_name: patient ? patient.full_name : user.full_name,
        phone: patient ? patient.phone : null,
        dob: patient ? patient.dob : null,
        gender: patient ? patient.gender : null,
        address: patient ? patient.address : null,
      },
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ error: 'Unable to log in. Please try again.' });
  }
});

router.get('/me', requireAuth, (req, res) => {
  try {
    const user = queryGet(
      'SELECT id, email, role, full_name, created_at FROM users WHERE id = ?',
      [req.user.id]
    );
    if (!user) {
      return res.status(404).json({ error: 'User account not found.' });
    }

    let patient = null;
    if (user.role === 'patient') {
      patient = queryGet('SELECT * FROM patients WHERE user_id = ?', [user.id]);
    }

    return res.json({
      user: {
        id: user.id,
        patientId: patient ? patient.id : null,
        email: user.email,
        role: user.role,
        full_name: patient ? patient.full_name : user.full_name,
        phone: patient ? patient.phone : null,
        dob: patient ? patient.dob : null,
        gender: patient ? patient.gender : null,
        address: patient ? patient.address : null,
      },
    });
  } catch (err) {
    console.error('Me error:', err);
    return res.status(500).json({ error: 'Unable to fetch user profile.' });
  }
});

module.exports = router;

const express = require('express');
const bcrypt = require('bcryptjs');
const { queryAll, queryGet, executeRun } = require('../config/db');
const { requireAuth, requireAdmin, requirePatient } = require('../middleware/auth');

const router = express.Router();
const ALLOWED_GENDERS = new Set(['Male', 'Female', 'Other', 'Prefer not to say']);

router.get('/', requireAuth, requireAdmin, (req, res) => {
  try {
    const patients = queryAll(`
      SELECT p.id, p.user_id, p.full_name, p.email, p.phone, p.dob, p.gender, p.address, p.created_at,
             COUNT(a.id) AS total_appointments
      FROM patients p
      LEFT JOIN appointments a ON a.patient_id = p.id
      GROUP BY p.id
      ORDER BY p.id DESC
    `);
    return res.json({ patients });
  } catch (err) {
    console.error('List patients error:', err);
    return res.status(500).json({ error: 'Unable to load patients list.' });
  }
});

router.get('/profile', requireAuth, requirePatient, (req, res) => {
  try {
    const patient = queryGet('SELECT * FROM patients WHERE user_id = ?', [req.user.id]);
    if (!patient) {
      return res.status(404).json({ error: 'Patient profile not found.' });
    }
    return res.json({ patient });
  } catch (err) {
    console.error('Get profile error:', err);
    return res.status(500).json({ error: 'Unable to load patient profile.' });
  }
});

router.put('/profile', requireAuth, requirePatient, (req, res) => {
  try {
    const patient = queryGet('SELECT * FROM patients WHERE user_id = ?', [req.user.id]);
    if (!patient) {
      return res.status(404).json({ error: 'Patient profile not found.' });
    }

    const { full_name, phone, dob, gender, address } = req.body || {};
    const cleanName = String(full_name || '').trim();
    const cleanPhone = String(phone || '').trim();
    const cleanDob = String(dob || '').trim();
    const cleanGender = String(gender || '').trim();
    const cleanAddress = String(address || '').trim();

    if (!cleanName || cleanName.length < 2) {
      return res.status(400).json({ error: 'Full name must be at least 2 characters.' });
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
      return res.status(400).json({ error: 'Please enter a valid residential address.' });
    }

    executeRun(
      `UPDATE patients
       SET full_name = ?, phone = ?, dob = ?, gender = ?, address = ?, updated_at = datetime('now')
       WHERE id = ?`,
      [cleanName, cleanPhone, cleanDob, cleanGender, cleanAddress, patient.id]
    );
    executeRun('UPDATE users SET full_name = ? WHERE id = ?', [cleanName, req.user.id]);

    const updated = queryGet('SELECT * FROM patients WHERE id = ?', [patient.id]);
    return res.json({ message: 'Profile updated successfully.', patient: updated });
  } catch (err) {
    console.error('Update profile error:', err);
    return res.status(500).json({ error: 'Unable to update profile.' });
  }
});

router.put('/password', requireAuth, requirePatient, (req, res) => {
  try {
    const { current_password, new_password, confirm_password } = req.body || {};
    const current = String(current_password || '');
    const nextPass = String(new_password || '');
    const confirm = String(confirm_password || '');

    if (!current || !nextPass || !confirm) {
      return res.status(400).json({ error: 'All password fields are required.' });
    }
    if (nextPass.length < 6) {
      return res.status(400).json({ error: 'New password must be at least 6 characters.' });
    }
    if (nextPass !== confirm) {
      return res.status(400).json({ error: 'New passwords do not match.' });
    }

    const user = queryGet('SELECT id, password_hash FROM users WHERE id = ?', [req.user.id]);
    if (!user || !bcrypt.compareSync(current, user.password_hash)) {
      return res.status(401).json({ error: 'Current password is incorrect.' });
    }

    const newHash = bcrypt.hashSync(nextPass, 10);
    executeRun('UPDATE users SET password_hash = ? WHERE id = ?', [newHash, req.user.id]);
    return res.json({ message: 'Password updated successfully.' });
  } catch (err) {
    console.error('Update password error:', err);
    return res.status(500).json({ error: 'Unable to update password.' });
  }
});

module.exports = router;

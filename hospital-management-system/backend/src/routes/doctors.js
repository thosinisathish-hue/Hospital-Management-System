const express = require('express');
const { queryAll, queryGet, executeRun } = require('../config/db');
const { requireAuth, requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.get('/', (req, res) => {
  try {
    const search = String(req.query.search || '').trim().toLowerCase();
    const specialization = String(req.query.specialization || '').trim();

    let sql = 'SELECT * FROM doctors WHERE 1=1';
    const params = [];

    if (search) {
      sql += ' AND (LOWER(name) LIKE ? OR LOWER(specialization) LIKE ? OR LOWER(department) LIKE ? OR LOWER(qualification) LIKE ?)';
      const likeTerm = `%${search}%`;
      params.push(likeTerm, likeTerm, likeTerm, likeTerm);
    }

    if (specialization && specialization !== 'All') {
      sql += ' AND specialization = ?';
      params.push(specialization);
    }

    sql += ' ORDER BY id ASC';
    const doctors = queryAll(sql, params);
    const specializations = queryAll('SELECT DISTINCT specialization FROM doctors ORDER BY specialization ASC').map(
      (r) => r.specialization
    );

    return res.json({ doctors, specializations });
  } catch (err) {
    console.error('Get doctors error:', err);
    return res.status(500).json({ error: 'Unable to load doctors directory.' });
  }
});

router.get('/:id', (req, res) => {
  try {
    const doctor = queryGet('SELECT * FROM doctors WHERE id = ?', [Number(req.params.id)]);
    if (!doctor) {
      return res.status(404).json({ error: 'Doctor not found.' });
    }
    return res.json({ doctor });
  } catch (err) {
    console.error('Get doctor error:', err);
    return res.status(500).json({ error: 'Unable to load doctor details.' });
  }
});

router.post('/', requireAuth, requireAdmin, (req, res) => {
  try {
    const {
      name,
      specialization,
      department,
      qualification,
      experience_years,
      availability,
      consultation_fee,
      consultation_details,
      image_url,
    } = req.body || {};

    if (!name || !specialization || !qualification || !availability) {
      return res.status(400).json({
        error: 'Name, specialization, qualification, and availability are required.',
      });
    }

    const expYears = Number(experience_years);
    const fee = Number(consultation_fee || 120);
    if (Number.isNaN(expYears) || expYears < 0) {
      return res.status(400).json({ error: 'Experience years must be a valid number.' });
    }

    const cleanImage = String(image_url || '').trim() || '/images/doctors/doc-1.svg';
    const result = executeRun(
      `INSERT INTO doctors (name, specialization, department, qualification, experience_years, availability, consultation_fee, consultation_details, image_url)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        String(name).trim(),
        String(specialization).trim(),
        String(department || specialization).trim(),
        String(qualification).trim(),
        expYears,
        String(availability).trim(),
        Number.isNaN(fee) ? 120 : fee,
        String(consultation_details || 'General outpatient specialist consultation.').trim(),
        cleanImage,
      ]
    );

    const doctor = queryGet('SELECT * FROM doctors WHERE id = ?', [Number(result.lastInsertRowid)]);
    return res.status(201).json({ message: 'Doctor added successfully.', doctor });
  } catch (err) {
    console.error('Create doctor error:', err);
    return res.status(500).json({ error: 'Unable to add doctor.' });
  }
});

router.put('/:id', requireAuth, requireAdmin, (req, res) => {
  try {
    const doctorId = Number(req.params.id);
    const existing = queryGet('SELECT * FROM doctors WHERE id = ?', [doctorId]);
    if (!existing) {
      return res.status(404).json({ error: 'Doctor not found.' });
    }

    const {
      name,
      specialization,
      department,
      qualification,
      experience_years,
      availability,
      consultation_fee,
      consultation_details,
      image_url,
    } = req.body || {};

    if (!name || !specialization || !qualification || !availability) {
      return res.status(400).json({
        error: 'Name, specialization, qualification, and availability are required.',
      });
    }

    const expYears = Number(experience_years);
    const fee = Number(consultation_fee ?? existing.consultation_fee);

    executeRun(
      `UPDATE doctors
       SET name = ?, specialization = ?, department = ?, qualification = ?, experience_years = ?,
           availability = ?, consultation_fee = ?, consultation_details = ?, image_url = ?
       WHERE id = ?`,
      [
        String(name).trim(),
        String(specialization).trim(),
        String(department || specialization).trim(),
        String(qualification).trim(),
        Number.isNaN(expYears) ? existing.experience_years : expYears,
        String(availability).trim(),
        Number.isNaN(fee) ? existing.consultation_fee : fee,
        String(consultation_details || existing.consultation_details).trim(),
        String(image_url || existing.image_url).trim(),
        doctorId,
      ]
    );

    const doctor = queryGet('SELECT * FROM doctors WHERE id = ?', [doctorId]);
    return res.json({ message: 'Doctor updated successfully.', doctor });
  } catch (err) {
    console.error('Update doctor error:', err);
    return res.status(500).json({ error: 'Unable to update doctor.' });
  }
});

router.delete('/:id', requireAuth, requireAdmin, (req, res) => {
  try {
    const doctorId = Number(req.params.id);
    const existing = queryGet('SELECT id FROM doctors WHERE id = ?', [doctorId]);
    if (!existing) {
      return res.status(404).json({ error: 'Doctor not found.' });
    }

    executeRun('DELETE FROM doctors WHERE id = ?', [doctorId]);
    return res.json({ message: 'Doctor deleted successfully.' });
  } catch (err) {
    console.error('Delete doctor error:', err);
    return res.status(500).json({ error: 'Unable to delete doctor.' });
  }
});

module.exports = router;

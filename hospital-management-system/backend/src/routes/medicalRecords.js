const express = require('express');
const { queryAll, queryGet, executeRun } = require('../config/db');
const { requireAuth, requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.get('/', requireAuth, (req, res) => {
  try {
    const baseQuery = `
      SELECT m.*, d.name AS doctor_name, d.specialization AS doctor_specialization,
             d.qualification AS doctor_qualification, p.full_name AS patient_name
      FROM medical_records m
      JOIN doctors d ON m.doctor_id = d.id
      JOIN patients p ON m.patient_id = p.id
    `;

    if (req.user.role === 'admin') {
      const records = queryAll(`${baseQuery} ORDER BY m.record_date DESC, m.id DESC`);
      return res.json({ records });
    }

    const patient = queryGet('SELECT id FROM patients WHERE user_id = ?', [req.user.id]);
    if (!patient) {
      return res.status(404).json({ error: 'Patient profile not found.' });
    }

    const records = queryAll(
      `${baseQuery} WHERE m.patient_id = ? ORDER BY m.record_date DESC, m.id DESC`,
      [patient.id]
    );
    return res.json({ records });
  } catch (err) {
    console.error('Medical records error:', err);
    return res.status(500).json({ error: 'Unable to load medical records.' });
  }
});

router.post('/', requireAuth, requireAdmin, (req, res) => {
  try {
    const { patient_id, doctor_id, record_date, diagnosis, prescription, notes } = req.body || {};
    if (!patient_id || !doctor_id || !record_date || !diagnosis || !prescription) {
      return res.status(400).json({ error: 'Patient, doctor, date, diagnosis, and prescription are required.' });
    }

    const result = executeRun(
      `INSERT INTO medical_records (patient_id, doctor_id, record_date, diagnosis, prescription, notes)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        Number(patient_id),
        Number(doctor_id),
        String(record_date).trim(),
        String(diagnosis).trim(),
        String(prescription).trim(),
        String(notes || '').trim(),
      ]
    );

    const record = queryGet(
      `SELECT m.*, d.name AS doctor_name, d.specialization AS doctor_specialization
       FROM medical_records m
       JOIN doctors d ON m.doctor_id = d.id
       WHERE m.id = ?`,
      [Number(result.lastInsertRowid)]
    );

    return res.status(201).json({ message: 'Demo medical record added.', record });
  } catch (err) {
    console.error('Create medical record error:', err);
    return res.status(500).json({ error: 'Unable to create medical record.' });
  }
});

module.exports = router;

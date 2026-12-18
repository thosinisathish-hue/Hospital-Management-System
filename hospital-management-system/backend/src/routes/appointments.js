const express = require('express');
const crypto = require('crypto');
const { queryAll, queryGet, executeRun } = require('../config/db');
const { requireAuth, requireAdmin, requirePatient } = require('../middleware/auth');

const router = express.Router();

const ALLOWED_STATUSES = new Set(['Pending', 'Confirmed', 'Completed', 'Cancelled']);

function generateAppointmentCode() {
  const year = new Date().getFullYear();
  const suffix = crypto.randomInt(1000, 9999);
  const code = `APT-${year}-${suffix}`;
  const exists = queryGet('SELECT id FROM appointments WHERE appointment_code = ?', [code]);
  return exists ? generateAppointmentCode() : code;
}

router.get('/stats', requireAuth, (req, res) => {
  try {
    if (req.user.role === 'admin') {
      const totalPatients = queryGet('SELECT COUNT(*) AS count FROM patients').count;
      const totalDoctors = queryGet('SELECT COUNT(*) AS count FROM doctors').count;
      const totalAppointments = queryGet('SELECT COUNT(*) AS count FROM appointments').count;
      const pendingAppointments = queryGet(
        "SELECT COUNT(*) AS count FROM appointments WHERE status IN ('Pending', 'Confirmed')"
      ).count;
      const completedAppointments = queryGet(
        "SELECT COUNT(*) AS count FROM appointments WHERE status = 'Completed'"
      ).count;

      return res.json({
        stats: {
          totalPatients,
          totalDoctors,
          totalAppointments,
          pendingAppointments,
          completedAppointments,
        },
      });
    }

    const patient = queryGet('SELECT id FROM patients WHERE user_id = ?', [req.user.id]);
    if (!patient) {
      return res.status(404).json({ error: 'Patient profile not found.' });
    }

    const total = queryGet(
      'SELECT COUNT(*) AS count FROM appointments WHERE patient_id = ?',
      [patient.id]
    ).count;
    const upcoming = queryGet(
      "SELECT COUNT(*) AS count FROM appointments WHERE patient_id = ? AND status IN ('Pending', 'Confirmed')",
      [patient.id]
    ).count;
    const completed = queryGet(
      "SELECT COUNT(*) AS count FROM appointments WHERE patient_id = ? AND status = 'Completed'",
      [patient.id]
    ).count;
    const cancelled = queryGet(
      "SELECT COUNT(*) AS count FROM appointments WHERE patient_id = ? AND status = 'Cancelled'",
      [patient.id]
    ).count;

    return res.json({
      stats: { total, upcoming, completed, cancelled },
    });
  } catch (err) {
    console.error('Appointment stats error:', err);
    return res.status(500).json({ error: 'Unable to load appointment statistics.' });
  }
});

router.get('/', requireAuth, (req, res) => {
  try {
    const baseSelect = `
      SELECT a.*, d.name AS doctor_name, d.specialization AS doctor_specialization,
             d.qualification AS doctor_qualification, d.consultation_fee,
             p.email AS patient_email
      FROM appointments a
      JOIN doctors d ON a.doctor_id = d.id
      JOIN patients p ON a.patient_id = p.id
    `;

    if (req.user.role === 'admin') {
      const appointments = queryAll(`${baseSelect} ORDER BY a.appointment_date DESC, a.id DESC`);
      return res.json({ appointments });
    }

    const patient = queryGet('SELECT id FROM patients WHERE user_id = ?', [req.user.id]);
    if (!patient) {
      return res.status(404).json({ error: 'Patient profile not found.' });
    }

    const appointments = queryAll(
      `${baseSelect} WHERE a.patient_id = ? ORDER BY a.appointment_date DESC, a.id DESC`,
      [patient.id]
    );
    return res.json({ appointments });
  } catch (err) {
    console.error('List appointments error:', err);
    return res.status(500).json({ error: 'Unable to load appointments.' });
  }
});

router.post('/', requireAuth, requirePatient, (req, res) => {
  try {
    const patient = queryGet('SELECT * FROM patients WHERE user_id = ?', [req.user.id]);
    if (!patient) {
      return res.status(404).json({ error: 'Patient profile not found.' });
    }

    const {
      doctor_id,
      department,
      appointment_date,
      appointment_time,
      patient_name,
      patient_phone,
      reason,
    } = req.body || {};

    const docId = Number(doctor_id);
    const doctor = queryGet('SELECT * FROM doctors WHERE id = ?', [docId]);
    if (!doctor) {
      return res.status(400).json({ error: 'Please select a valid doctor.' });
    }

    const cleanDate = String(appointment_date || '').trim();
    const cleanTime = String(appointment_time || '').trim();
    const cleanReason = String(reason || '').trim();
    const cleanPatientName = String(patient_name || patient.full_name).trim();
    const cleanPatientPhone = String(patient_phone || patient.phone).trim();
    const cleanDepartment = String(department || doctor.department).trim();

    if (!cleanDate || !cleanTime) {
      return res.status(400).json({ error: 'Please choose an appointment date and time slot.' });
    }
    if (!cleanPatientName || !cleanPatientPhone) {
      return res.status(400).json({ error: 'Patient name and phone number are required.' });
    }
    if (!cleanReason || cleanReason.length < 5) {
      return res.status(400).json({ error: 'Please enter a brief reason for your visit (at least 5 characters).' });
    }

    const code = generateAppointmentCode();
    const result = executeRun(
      `INSERT INTO appointments
        (appointment_code, patient_id, doctor_id, department, appointment_date, appointment_time, patient_name, patient_phone, reason, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending')`,
      [
        code,
        patient.id,
        doctor.id,
        cleanDepartment,
        cleanDate,
        cleanTime,
        cleanPatientName,
        cleanPatientPhone,
        cleanReason,
      ]
    );

    const appointment = queryGet(
      `SELECT a.*, d.name AS doctor_name, d.specialization AS doctor_specialization, d.qualification AS doctor_qualification
       FROM appointments a
       JOIN doctors d ON a.doctor_id = d.id
       WHERE a.id = ?`,
      [Number(result.lastInsertRowid)]
    );

    return res.status(201).json({
      message: 'Appointment booked successfully.',
      appointment,
    });
  } catch (err) {
    console.error('Create appointment error:', err);
    return res.status(500).json({ error: 'Unable to book appointment. Please try again.' });
  }
});

router.patch('/:id/cancel', requireAuth, requirePatient, (req, res) => {
  try {
    const patient = queryGet('SELECT id FROM patients WHERE user_id = ?', [req.user.id]);
    if (!patient) {
      return res.status(404).json({ error: 'Patient profile not found.' });
    }

    const aptId = Number(req.params.id);
    const appointment = queryGet('SELECT * FROM appointments WHERE id = ? AND patient_id = ?', [
      aptId,
      patient.id,
    ]);

    if (!appointment) {
      return res.status(404).json({ error: 'Appointment not found.' });
    }
    if (appointment.status === 'Completed') {
      return res.status(400).json({ error: 'Completed appointments cannot be cancelled.' });
    }
    if (appointment.status === 'Cancelled') {
      return res.status(400).json({ error: 'This appointment is already cancelled.' });
    }

    executeRun(
      "UPDATE appointments SET status = 'Cancelled', updated_at = datetime('now') WHERE id = ?",
      [aptId]
    );

    const updated = queryGet(
      `SELECT a.*, d.name AS doctor_name, d.specialization AS doctor_specialization
       FROM appointments a
       JOIN doctors d ON a.doctor_id = d.id
       WHERE a.id = ?`,
      [aptId]
    );

    return res.json({ message: 'Appointment cancelled successfully.', appointment: updated });
  } catch (err) {
    console.error('Cancel appointment error:', err);
    return res.status(500).json({ error: 'Unable to cancel appointment.' });
  }
});

router.patch('/:id/status', requireAuth, requireAdmin, (req, res) => {
  try {
    const aptId = Number(req.params.id);
    const { status } = req.body || {};

    if (!ALLOWED_STATUSES.has(status)) {
      return res.status(400).json({ error: 'Invalid appointment status.' });
    }

    const existing = queryGet('SELECT id FROM appointments WHERE id = ?', [aptId]);
    if (!existing) {
      return res.status(404).json({ error: 'Appointment not found.' });
    }

    executeRun(
      "UPDATE appointments SET status = ?, updated_at = datetime('now') WHERE id = ?",
      [status, aptId]
    );

    const updated = queryGet(
      `SELECT a.*, d.name AS doctor_name, d.specialization AS doctor_specialization
       FROM appointments a
       JOIN doctors d ON a.doctor_id = d.id
       WHERE a.id = ?`,
      [aptId]
    );

    return res.json({ message: 'Appointment status updated.', appointment: updated });
  } catch (err) {
    console.error('Update status error:', err);
    return res.status(500).json({ error: 'Unable to update appointment status.' });
  }
});

module.exports = router;

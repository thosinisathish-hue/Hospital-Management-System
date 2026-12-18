const express = require('express');
const crypto = require('crypto');

const router = express.Router();
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

router.post('/', (req, res) => {
  const { name, email, phone, subject, message } = req.body || {};
  const cleanName = String(name || '').trim();
  const cleanEmail = String(email || '').trim();
  const cleanSubject = String(subject || '').trim();
  const cleanMessage = String(message || '').trim();

  if (!cleanName || cleanName.length < 2) {
    return res.status(400).json({ error: 'Please enter your full name.' });
  }
  if (!EMAIL_REGEX.test(cleanEmail)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  if (!cleanSubject || cleanSubject.length < 3) {
    return res.status(400).json({ error: 'Please enter a subject.' });
  }
  if (!cleanMessage || cleanMessage.length < 10) {
    return res.status(400).json({ error: 'Message must be at least 10 characters long.' });
  }

  const referenceId = `INQ-${crypto.randomInt(10000, 99999)}`;
  return res.status(201).json({
    message: 'Thank you for contacting MediCare Hospital. Our demo support desk has logged your inquiry.',
    referenceId,
    submittedAt: new Date().toISOString(),
    contact: {
      name: cleanName,
      email: cleanEmail,
      phone: String(phone || '').trim(),
      subject: cleanSubject,
    },
  });
});

module.exports = router;

require('dotenv').config();
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const { db, dbPath, queryGet, executeRun } = require('../config/db');

function initDatabase() {
  const schemaPath = path.resolve(__dirname, '../../../database/schema.sql');
  const schemaSql = fs.readFileSync(schemaPath, 'utf8');
  db.exec(schemaSql);

  const doctorCount = queryGet('SELECT COUNT(*) AS count FROM doctors');
  if (doctorCount.count === 0) {
    const sampleDoctors = [
      {
        name: 'Dr. Elena Vance',
        specialization: 'Cardiology',
        department: 'Cardiology',
        qualification: 'MD, FACC',
        experience_years: 14,
        availability: 'Mon - Fri, 09:00 AM - 04:00 PM',
        consultation_fee: 150,
        consultation_details: 'Preventive cardiac screening, ECG interpretation, hypertension management, and heart failure follow-up.',
        image_url: '/images/doctors/doc-1.svg',
      },
      {
        name: 'Dr. Marcus Chen',
        specialization: 'Neurology',
        department: 'Neurology',
        qualification: 'MD, PhD',
        experience_years: 11,
        availability: 'Mon - Thu, 10:00 AM - 05:00 PM',
        consultation_fee: 165,
        consultation_details: 'Migraine care, peripheral neuropathy evaluation, seizure management, and cognitive wellness consultations.',
        image_url: '/images/doctors/doc-2.svg',
      },
      {
        name: 'Dr. Priya Nair',
        specialization: 'Pediatrics',
        department: 'Pediatrics',
        qualification: 'MD, FAAP',
        experience_years: 9,
        availability: 'Tue - Sat, 08:30 AM - 03:30 PM',
        consultation_fee: 110,
        consultation_details: 'Childhood wellness exams, developmental milestones, routine immunizations, and acute pediatric care.',
        image_url: '/images/doctors/doc-3.svg',
      },
      {
        name: 'Dr. Julian Brooks',
        specialization: 'Orthopedics',
        department: 'Orthopedics',
        qualification: 'MS Ortho, FAAOS',
        experience_years: 16,
        availability: 'Mon - Fri, 09:30 AM - 04:30 PM',
        consultation_fee: 145,
        consultation_details: 'Sports injury assessment, joint pain rehabilitation, fracture follow-up, and spine ergonomics.',
        image_url: '/images/doctors/doc-4.svg',
      },
      {
        name: 'Dr. Sofia Morales',
        specialization: 'Dermatology',
        department: 'Dermatology',
        qualification: 'MD, FAAD',
        experience_years: 8,
        availability: 'Mon, Wed, Fri, 10:00 AM - 06:00 PM',
        consultation_fee: 130,
        consultation_details: 'Eczema and acne treatment plans, mole mapping, allergic skin testing, and clinical dermatology.',
        image_url: '/images/doctors/doc-5.svg',
      },
      {
        name: "Dr. Liam O'Connor",
        specialization: 'General Medicine',
        department: 'General Medicine',
        qualification: 'MBBS, MD',
        experience_years: 12,
        availability: 'Mon - Sat, 08:00 AM - 02:00 PM',
        consultation_fee: 95,
        consultation_details: 'Annual preventive checkups, chronic metabolic care, respiratory infections, and primary referrals.',
        image_url: '/images/doctors/doc-6.svg',
      },
      {
        name: 'Dr. Hannah Kim',
        specialization: 'Ophthalmology',
        department: 'Ophthalmology',
        qualification: 'MD, FACS',
        experience_years: 10,
        availability: 'Tue - Fri, 09:00 AM - 04:00 PM',
        consultation_fee: 135,
        consultation_details: 'Comprehensive eye exams, glaucoma screening, dry eye management, and retinal health checks.',
        image_url: '/images/doctors/doc-7.svg',
      },
      {
        name: 'Dr. David Patel',
        specialization: 'Gynecology',
        department: 'Gynecology',
        qualification: 'MD, FACOG',
        experience_years: 13,
        availability: 'Mon - Fri, 10:00 AM - 05:00 PM',
        consultation_fee: 140,
        consultation_details: 'Routine wellness screenings, prenatal guidance, hormonal care, and preventive reproductive health.',
        image_url: '/images/doctors/doc-8.svg',
      },
    ];

    const insertDoc = db.prepare(`
      INSERT INTO doctors (name, specialization, department, qualification, experience_years, availability, consultation_fee, consultation_details, image_url)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const d of sampleDoctors) {
      insertDoc.run(
        d.name,
        d.specialization,
        d.department,
        d.qualification,
        d.experience_years,
        d.availability,
        d.consultation_fee,
        d.consultation_details,
        d.image_url
      );
    }
  }

  const adminUser = queryGet('SELECT id FROM users WHERE email = ?', ['admin@medicare-demo.example']);
  if (!adminUser) {
    const adminHash = bcrypt.hashSync('Admin@123', 10);
    executeRun(
      'INSERT INTO users (email, password_hash, role, full_name) VALUES (?, ?, ?, ?)',
      ['admin@medicare-demo.example', adminHash, 'admin', 'MediCare Administrator']
    );
  }

  let demoPatientUser = queryGet('SELECT id FROM users WHERE email = ?', ['patient@medicare-demo.example']);
  if (!demoPatientUser) {
    const patientHash = bcrypt.hashSync('Patient@123', 10);
    const userRes = executeRun(
      'INSERT INTO users (email, password_hash, role, full_name) VALUES (?, ?, ?, ?)',
      ['patient@medicare-demo.example', patientHash, 'patient', 'Sarah Jenkins']
    );
    const userId = userRes.lastInsertRowid;

    const patientRes = executeRun(
      `INSERT INTO patients (user_id, full_name, email, phone, dob, gender, address)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        'Sarah Jenkins',
        'patient@medicare-demo.example',
        '+1 (555) 390-4412',
        '1992-05-14',
        'Female',
        '418 Maple Oak Lane, Springfield',
      ]
    );
    const patientId = patientRes.lastInsertRowid;

    const sampleAppointments = [
      {
        code: 'APT-2026-1001',
        doctor_id: 1,
        department: 'Cardiology',
        date: '2026-12-15',
        time: '10:00 AM',
        reason: 'Annual preventive heart checkup and blood pressure review',
        status: 'Confirmed',
      },
      {
        code: 'APT-2026-1002',
        doctor_id: 5,
        department: 'Dermatology',
        date: '2026-12-20',
        time: '02:30 PM',
        reason: 'Seasonal skin dryness consultation',
        status: 'Pending',
      },
      {
        code: 'APT-2026-0914',
        doctor_id: 6,
        department: 'General Medicine',
        date: '2026-11-12',
        time: '09:30 AM',
        reason: 'Routine physical exam and wellness blood panel review',
        status: 'Completed',
      },
      {
        code: 'APT-2026-0842',
        doctor_id: 4,
        department: 'Orthopedics',
        date: '2026-10-25',
        time: '11:00 AM',
        reason: 'Mild knee soreness after jogging (rescheduled)',
        status: 'Cancelled',
      },
    ];

    const insertApt = db.prepare(`
      INSERT INTO appointments (appointment_code, patient_id, doctor_id, department, appointment_date, appointment_time, patient_name, patient_phone, reason, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const apt of sampleAppointments) {
      insertApt.run(
        apt.code,
        patientId,
        apt.doctor_id,
        apt.department,
        apt.date,
        apt.time,
        'Sarah Jenkins',
        '+1 (555) 390-4412',
        apt.reason,
        apt.status
      );
    }

    const sampleRecords = [
      {
        doctor_id: 6,
        record_date: '2026-11-12',
        diagnosis: 'Annual Preventive Wellness Exam — Normal Findings (Demo Record)',
        prescription: 'Vitamin D3 1000 IU once daily with breakfast; maintain balanced hydration.',
        notes: 'Vital signs stable (BP 118/76 mmHg, HR 72 bpm). Follow up in 12 months for routine checkup.',
      },
      {
        doctor_id: 1,
        record_date: '2026-08-19',
        diagnosis: 'Baseline Cardiac Screening & ECG — Sinus Rhythm (Demo Record)',
        prescription: 'No medication required. Continue 150 mins/week moderate aerobic exercise.',
        notes: 'Resting 12-lead ECG normal. Lipid profile within healthy reference ranges.',
      },
      {
        doctor_id: 5,
        record_date: '2026-06-03',
        diagnosis: 'Mild Seasonal Contact Dermatitis (Demo Record)',
        prescription: 'Fragrance-free ceramide emollient twice daily; gentle non-soap cleanser.',
        notes: 'Patch irritation resolved significantly over 2 weeks. Avoid scented laundry detergents.',
      },
    ];

    const insertRecord = db.prepare(`
      INSERT INTO medical_records (patient_id, doctor_id, record_date, diagnosis, prescription, notes)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    for (const rec of sampleRecords) {
      insertRecord.run(
        patientId,
        rec.doctor_id,
        rec.record_date,
        rec.diagnosis,
        rec.prescription,
        rec.notes
      );
    }
  }

  return dbPath;
}

if (require.main === module) {
  const initializedPath = initDatabase();
  console.log(`Database initialized successfully at: ${initializedPath}`);
}

module.exports = { initDatabase };

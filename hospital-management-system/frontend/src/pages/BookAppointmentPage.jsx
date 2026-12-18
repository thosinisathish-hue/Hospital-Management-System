import { useEffect, useState, useMemo, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CalendarPlus, CheckCircle2, ArrowRight } from 'lucide-react';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';
import AlertMessage from '../components/AlertMessage';
import StatusBadge from '../components/StatusBadge';

const TIME_SLOTS = [
  '09:00 AM',
  '09:30 AM',
  '10:00 AM',
  '10:30 AM',
  '11:30 AM',
  '02:00 PM',
  '02:30 PM',
  '03:30 PM',
  '04:30 PM',
];

export default function BookAppointmentPage() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const preselectedDoctorId = searchParams.get('doctorId') || '';

  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [department, setDepartment] = useState('All');
  const [doctorId, setDoctorId] = useState(preselectedDoctorId);
  const [date, setDate] = useState(() => {
    const tomorrow = new Date(Date.now() + 86400000);
    return tomorrow.toISOString().split('T')[0];
  });
  const [timeSlot, setTimeSlot] = useState('10:00 AM');
  const [patientName, setPatientName] = useState('');
  const [patientPhone, setPatientPhone] = useState('');
  const [reason, setReason] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedAppointment, setConfirmedAppointment] = useState(null);
  const alertRef = useRef(null);

  useEffect(() => {
    if (error && alertRef.current) {
      alertRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [error]);

  useEffect(() => {
    if (user && user.role === 'patient') {
      setPatientName((prev) => prev || user.full_name || '');
      setPatientPhone((prev) => prev || user.phone || '');
    }
  }, [user]);

  useEffect(() => {
    let active = true;
    apiRequest('/doctors')
      .then((data) => {
        if (!active) return;
        const list = data.doctors || [];
        setDoctors(list);
        if (preselectedDoctorId) {
          const found = list.find((d) => String(d.id) === String(preselectedDoctorId));
          if (found) {
            setDoctorId(String(found.id));
            setDepartment(found.department);
          }
        }
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoadingDoctors(false);
      });
    return () => {
      active = false;
    };
  }, [preselectedDoctorId]);

  const departments = useMemo(() => {
    const set = new Set(doctors.map((d) => d.department));
    return ['All', ...Array.from(set)];
  }, [doctors]);

  const filteredDoctors = useMemo(() => {
    if (department === 'All') return doctors;
    return doctors.filter((d) => d.department === department);
  }, [doctors, department]);

  const selectedDoctor = useMemo(
    () => doctors.find((d) => String(d.id) === String(doctorId)) || null,
    [doctors, doctorId]
  );

  const handleDepartmentChange = (e) => {
    const nextDept = e.target.value;
    setDepartment(nextDept);
    if (selectedDoctor && nextDept !== 'All' && selectedDoctor.department !== nextDept) {
      setDoctorId('');
    }
  };

  const handleDoctorChange = (e) => {
    const nextId = e.target.value;
    setDoctorId(nextId);
    const found = doctors.find((d) => String(d.id) === nextId);
    if (found) {
      setDepartment(found.department);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!user || user.role !== 'patient') {
      setError('Please sign in with a patient account before confirming your appointment.');
      return;
    }
    if (!doctorId) {
      setError('Please select a doctor.');
      return;
    }
    if (!date || !timeSlot) {
      setError('Please choose both an appointment date and time slot.');
      return;
    }
    if (!patientName.trim() || !patientPhone.trim()) {
      setError('Please enter patient full name and contact phone number.');
      return;
    }
    if (reason.trim().length < 5) {
      setError('Please describe the reason for your visit (at least 5 characters).');
      return;
    }

    setSubmitting(true);
    try {
      const data = await apiRequest('/appointments', {
        method: 'POST',
        body: JSON.stringify({
          doctor_id: Number(doctorId),
          department: selectedDoctor?.department || department,
          appointment_date: date,
          appointment_time: timeSlot,
          patient_name: patientName.trim(),
          patient_phone: patientPhone.trim(),
          reason: reason.trim(),
        }),
      });
      setConfirmedAppointment(data.appointment);
      setReason('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <section className="page-banner">
        <div className="container">
          <h1>Book an Appointment</h1>
          <p>Select your preferred department, specialist, date, and clinic time slot.</p>
        </div>
      </section>

      <section className="page-section">
        <div className="container">
          {!user && (
            <div className="alert alert-info" role="status">
              <div style={{ flex: 1 }}>
                <strong>Sign in required to confirm booking:</strong> You can browse departments and time slots below, then{' '}
                <Link to="/login" state={{ from: '/book-appointment' }}>log in</Link> or{' '}
                <Link to="/register">register as a patient</Link> to save your appointment.
              </div>
            </div>
          )}

          {user?.role === 'admin' && (
            <AlertMessage
              type="info"
              message="You are currently signed in as Administrator. Appointments can be booked using a patient account."
            />
          )}

          {confirmedAppointment ? (
            <div className="card form-card" style={{ borderColor: '#99f6e4' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                <CheckCircle2 size={32} style={{ color: '#0D9488' }} aria-hidden="true" />
                <div>
                  <h2 style={{ margin: 0, color: '#0A2A52' }}>Appointment Confirmed!</h2>
                  <p style={{ margin: 0, color: '#475569' }}>
                    Your visit has been saved in the MediCare database.
                  </p>
                </div>
              </div>

              <div
                style={{
                  background: '#F0FDFA',
                  border: '1px solid #99F6E4',
                  borderRadius: '10px',
                  padding: '1rem',
                  marginBottom: '1.25rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '0.5rem',
                }}
              >
                <div>
                  <div style={{ fontSize: '0.82rem', color: '#0F766E', fontWeight: 700 }}>
                    UNIQUE APPOINTMENT ID
                  </div>
                  <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#0A2A52' }}>
                    {confirmedAppointment.appointment_code}
                  </div>
                </div>
                <StatusBadge status={confirmedAppointment.status} />
              </div>

              <dl className="detail-list" style={{ marginBottom: '1.5rem' }}>
                <div className="detail-row">
                  <dt>Doctor</dt>
                  <dd>{confirmedAppointment.doctor_name}</dd>
                </div>
                <div className="detail-row">
                  <dt>Department</dt>
                  <dd>{confirmedAppointment.department}</dd>
                </div>
                <div className="detail-row">
                  <dt>Appointment Date</dt>
                  <dd>{confirmedAppointment.appointment_date}</dd>
                </div>
                <div className="detail-row">
                  <dt>Appointment Time</dt>
                  <dd>{confirmedAppointment.appointment_time}</dd>
                </div>
                <div className="detail-row">
                  <dt>Patient</dt>
                  <dd>{confirmedAppointment.patient_name}</dd>
                </div>
                <div className="detail-row">
                  <dt>Reason for Visit</dt>
                  <dd>{confirmedAppointment.reason}</dd>
                </div>
              </dl>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.8rem' }}>
                <Link to="/appointments" className="btn btn-primary">
                  View My Appointments
                  <ArrowRight size={17} aria-hidden="true" />
                </Link>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setConfirmedAppointment(null)}
                >
                  Book Another Appointment
                </button>
              </div>
            </div>
          ) : (
            <div className="card form-card">
              <h2 style={{ margin: '0 0 1.25rem', color: '#0A2A52' }}>Appointment Details</h2>
              <div ref={alertRef}>
                <AlertMessage type="error" message={error} />
              </div>

              {loadingDoctors ? (
                <div className="spinner-box" role="status">
                  <div className="spinner" aria-hidden="true" />
                  <span>Loading doctors and schedules...</span>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate>
                  <div className="form-grid">
                    <div className="form-group">
                      <label htmlFor="apt-dept">Department</label>
                      <select
                        id="apt-dept"
                        name="department"
                        className="form-control"
                        value={department}
                        onChange={handleDepartmentChange}
                      >
                        {departments.map((dept) => (
                          <option key={dept} value={dept}>
                            {dept === 'All' ? 'All Departments' : dept}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="form-group">
                      <label htmlFor="apt-doctor">
                        Select Doctor <span className="required-mark" aria-hidden="true">*</span>
                      </label>
                      <select
                        id="apt-doctor"
                        name="doctor_id"
                        className="form-control"
                        required
                        value={doctorId}
                        onChange={handleDoctorChange}
                      >
                        <option value="">Choose a doctor</option>
                        {filteredDoctors.map((doc) => (
                          <option key={doc.id} value={doc.id}>
                            {doc.name} — {doc.specialization} (${Number(doc.consultation_fee).toFixed(0)})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {selectedDoctor && (
                    <div className="alert alert-info" style={{ marginBottom: '1.15rem' }}>
                      <div>
                        <strong>{selectedDoctor.name}</strong> ({selectedDoctor.qualification}) —{' '}
                        {selectedDoctor.availability}. Consultation fee: ${Number(selectedDoctor.consultation_fee).toFixed(0)}.
                      </div>
                    </div>
                  )}

                  <div className="form-group">
                    <label htmlFor="apt-date">
                      Appointment Date <span className="required-mark" aria-hidden="true">*</span>
                    </label>
                    <input
                      id="apt-date"
                      name="appointment_date"
                      type="date"
                      className="form-control"
                      min={new Date().toISOString().split('T')[0]}
                      required
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                    />
                  </div>

                  <fieldset className="form-group" style={{ border: 'none', padding: 0 }}>
                    <legend style={{ fontWeight: 600, fontSize: '0.92rem', color: '#0A2A52', marginBottom: '0.5rem' }}>
                      Available Time Slot <span className="required-mark" aria-hidden="true">*</span>
                    </legend>
                    <div className="slots-grid">
                      {TIME_SLOTS.map((slot) => (
                        <button
                          key={slot}
                          type="button"
                          className={`slot-btn ${timeSlot === slot ? 'is-selected' : ''}`}
                          aria-pressed={timeSlot === slot}
                          onClick={() => setTimeSlot(slot)}
                        >
                          {slot}
                        </button>
                      ))}
                    </div>
                  </fieldset>

                  <div className="form-grid">
                    <div className="form-group">
                      <label htmlFor="apt-patient-name">
                        Patient Full Name <span className="required-mark" aria-hidden="true">*</span>
                      </label>
                      <input
                        id="apt-patient-name"
                        name="patient_name"
                        type="text"
                        className="form-control"
                        autoComplete="name"
                        required
                        value={patientName}
                        onChange={(e) => setPatientName(e.target.value)}
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="apt-patient-phone">
                        Contact Phone <span className="required-mark" aria-hidden="true">*</span>
                      </label>
                      <input
                        id="apt-patient-phone"
                        name="patient_phone"
                        type="tel"
                        className="form-control"
                        autoComplete="tel"
                        required
                        value={patientPhone}
                        onChange={(e) => setPatientPhone(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label htmlFor="apt-reason">
                      Reason for Visit <span className="required-mark" aria-hidden="true">*</span>
                    </label>
                    <textarea
                      id="apt-reason"
                      name="reason"
                      className="form-control"
                      rows={3}
                      placeholder="Describe symptoms, follow-up purpose, or consultation request..."
                      required
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                    />
                  </div>

                  <button
                    type="submit"
                    className="btn btn-primary btn-lg"
                    style={{ width: '100%' }}
                    disabled={submitting || user?.role === 'admin'}
                  >
                    <CalendarPlus size={19} aria-hidden="true" />
                    {submitting ? 'Confirming Appointment...' : 'Confirm Appointment'}
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

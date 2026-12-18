import { useEffect, useState, useCallback } from 'react';
import {
  Users,
  Stethoscope,
  Calendar,
  Clock,
  CheckCircle2,
  Plus,
  Pencil,
  Trash2,
  ShieldCheck,
  Eye,
  EyeOff,
} from 'lucide-react';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';
import AlertMessage from '../components/AlertMessage';
import StatusBadge from '../components/StatusBadge';
import ModalDialog from '../components/ConfirmDialog';

const EMPTY_DOCTOR_FORM = {
  name: '',
  specialization: '',
  department: '',
  qualification: '',
  experience_years: '5',
  availability: 'Mon - Fri, 09:00 AM - 04:00 PM',
  consultation_fee: '130',
  consultation_details: '',
  image_url: '/images/doctors/doc-1.svg',
};

export default function AdminDashboardPage() {
  const { user, login, logout } = useAuth();

  // Admin Login Form
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  // Dashboard Data
  const [activeTab, setActiveTab] = useState('appointments');
  const [stats, setStats] = useState({
    totalPatients: 0,
    totalDoctors: 0,
    totalAppointments: 0,
    pendingAppointments: 0,
    completedAppointments: 0,
  });
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loadingData, setLoadingData] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  // Doctor Modal State
  const [doctorModalOpen, setDoctorModalOpen] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState(null);
  const [doctorForm, setDoctorForm] = useState(EMPTY_DOCTOR_FORM);
  const [savingDoctor, setSavingDoctor] = useState(false);
  const [deleteDoctorTarget, setDeleteDoctorTarget] = useState(null);

  const loadAdminData = useCallback(async () => {
    setLoadingData(true);
    try {
      const [statsRes, aptsRes, docsRes, ptsRes] = await Promise.all([
        apiRequest('/appointments/stats'),
        apiRequest('/appointments'),
        apiRequest('/doctors'),
        apiRequest('/patients'),
      ]);
      setStats(statsRes.stats || {});
      setAppointments(aptsRes.appointments || []);
      setDoctors(docsRes.doctors || []);
      setPatients(ptsRes.patients || []);
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (user?.role === 'admin') {
      loadAdminData();
    }
  }, [user, loadAdminData]);

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      await login({ email: adminEmail.trim(), password: adminPassword, role: 'admin' });
    } catch (err) {
      setLoginError(err.message);
    } finally {
      setLoggingIn(false);
    }
  };

  const handleStatusChange = async (aptId, newStatus) => {
    setFeedback({ type: '', message: '' });
    try {
      await apiRequest(`/appointments/${aptId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: newStatus }),
      });
      setFeedback({ type: 'success', message: `Appointment status updated to ${newStatus}.` });
      await loadAdminData();
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    }
  };

  const openAddDoctor = () => {
    setEditingDoctor(null);
    setDoctorForm(EMPTY_DOCTOR_FORM);
    setDoctorModalOpen(true);
  };

  const openEditDoctor = (doc) => {
    setEditingDoctor(doc);
    setDoctorForm({
      name: doc.name,
      specialization: doc.specialization,
      department: doc.department,
      qualification: doc.qualification,
      experience_years: String(doc.experience_years),
      availability: doc.availability,
      consultation_fee: String(doc.consultation_fee),
      consultation_details: doc.consultation_details,
      image_url: doc.image_url,
    });
    setDoctorModalOpen(true);
  };

  const handleSaveDoctor = async (e) => {
    e.preventDefault();
    setSavingDoctor(true);
    setFeedback({ type: '', message: '' });

    try {
      if (editingDoctor) {
        await apiRequest(`/doctors/${editingDoctor.id}`, {
          method: 'PUT',
          body: JSON.stringify(doctorForm),
        });
        setFeedback({ type: 'success', message: `${doctorForm.name} updated successfully.` });
      } else {
        await apiRequest('/doctors', {
          method: 'POST',
          body: JSON.stringify(doctorForm),
        });
        setFeedback({ type: 'success', message: `${doctorForm.name} added to directory.` });
      }
      setDoctorModalOpen(false);
      await loadAdminData();
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    } finally {
      setSavingDoctor(false);
    }
  };

  const handleDeleteDoctor = async () => {
    if (!deleteDoctorTarget) return;
    setFeedback({ type: '', message: '' });
    try {
      await apiRequest(`/doctors/${deleteDoctorTarget.id}`, { method: 'DELETE' });
      setFeedback({ type: 'success', message: `${deleteDoctorTarget.name} removed from directory.` });
      setDeleteDoctorTarget(null);
      await loadAdminData();
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    }
  };

  if (!user || user.role !== 'admin') {
    return (
      <div>
        <section className="page-banner">
          <div className="container">
            <h1>Administrator Portal</h1>
            <p>Sign in with administrator credentials to manage doctors, patients, and appointments.</p>
          </div>
        </section>

        <section className="page-section">
          <div className="container">
            <div className="card form-card-narrow">
              {user && user.role !== 'admin' && (
                <div className="alert alert-info">
                  <div>
                    You are currently logged in as a patient ({user.email}).{' '}
                    <button type="button" className="btn btn-outline btn-sm" onClick={logout} style={{ marginTop: '0.5rem' }}>
                      Sign out to switch to Admin
                    </button>
                  </div>
                </div>
              )}

              <h2 style={{ margin: '0 0 1rem', color: '#0A2A52', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <ShieldCheck size={24} style={{ color: '#0B63CE' }} aria-hidden="true" />
                Admin Login
              </h2>

              <AlertMessage type="error" message={loginError} />

              <form onSubmit={handleAdminLogin} noValidate>
                <div className="form-group">
                  <label htmlFor="admin-email">Admin Email</label>
                  <input
                    id="admin-email"
                    type="email"
                    className="form-control"
                    autoComplete="username"
                    required
                    value={adminEmail}
                    onChange={(e) => setAdminEmail(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="admin-password">Password</label>
                  <div className="password-wrap">
                    <input
                      id="admin-password"
                      type={showPass ? 'text' : 'password'}
                      className="form-control"
                      autoComplete="current-password"
                      required
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value)}
                    />
                    <button
                      type="button"
                      className="password-toggle"
                      aria-pressed={showPass}
                      aria-label={showPass ? 'Hide password' : 'Show password'}
                      onClick={() => setShowPass((v) => !v)}
                    >
                      {showPass ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary btn-lg"
                  style={{ width: '100%' }}
                  disabled={loggingIn}
                >
                  {loggingIn ? 'Authenticating...' : 'Sign In to Admin Dashboard'}
                </button>
              </form>

              <div className="demo-box">
                <strong style={{ display: 'block', color: '#0A2A52', marginBottom: '0.35rem' }}>
                  Demo Admin Account (For Testing)
                </strong>
                <div>Email: <code>admin@medicare-demo.example</code></div>
                <div>Password: <code>Admin@123</code></div>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  style={{ marginTop: '0.65rem' }}
                  onClick={() => {
                    setAdminEmail('admin@medicare-demo.example');
                    setAdminPassword('Admin@123');
                    setLoginError('');
                  }}
                >
                  Fill Demo Admin Credentials
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  }

  const statItems = [
    { label: 'Total Patients', value: stats.totalPatients, Icon: Users, color: '#0B63CE', bg: '#E6F0FA' },
    { label: 'Total Doctors', value: stats.totalDoctors, Icon: Stethoscope, color: '#0284C7', bg: '#E0F2FE' },
    { label: 'Total Appointments', value: stats.totalAppointments, Icon: Calendar, color: '#0A2A52', bg: '#E2E8F0' },
    { label: 'Pending / Active', value: stats.pendingAppointments, Icon: Clock, color: '#B45309', bg: '#FFFBEB' },
    { label: 'Completed Visits', value: stats.completedAppointments, Icon: CheckCircle2, color: '#0D9488', bg: '#F0FDFA' },
  ];

  return (
    <div>
      <section className="page-banner">
        <div className="container">
          <h1>Admin Dashboard</h1>
          <p>Hospital operations overview: manage appointments, medical staff, and registered patients.</p>
        </div>
      </section>

      <section className="page-section">
        <div className="container">
          <AlertMessage type={feedback.type || 'info'} message={feedback.message} />

          {/* 5 KPI Cards */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '1rem',
              marginBottom: '2rem',
            }}
          >
            {statItems.map(({ label, value, Icon, color, bg }) => (
              <div key={label} className="card stat-card">
                <div>
                  <div className="stat-value">{value}</div>
                  <div className="stat-label">{label}</div>
                </div>
                <div className="icon-box" style={{ marginBottom: 0, background: bg, color }}>
                  <Icon size={22} aria-hidden="true" />
                </div>
              </div>
            ))}
          </div>

          <div className="tabs-bar" role="tablist" aria-label="Admin management sections">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'appointments'}
              className={`tab-btn ${activeTab === 'appointments' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('appointments')}
            >
              <Calendar size={17} aria-hidden="true" />
              Manage Appointments ({appointments.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'doctors'}
              className={`tab-btn ${activeTab === 'doctors' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('doctors')}
            >
              <Stethoscope size={17} aria-hidden="true" />
              Manage Doctors ({doctors.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'patients'}
              className={`tab-btn ${activeTab === 'patients' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('patients')}
            >
              <Users size={17} aria-hidden="true" />
              Manage Patients ({patients.length})
            </button>
          </div>

          {loadingData ? (
            <div className="spinner-box" role="status">
              <div className="spinner" aria-hidden="true" />
              <span>Loading hospital data...</span>
            </div>
          ) : (
            <>
              {activeTab === 'appointments' && (
                <div tabIndex={0} role="region" aria-labelledby="admin-apt-caption" className="table-wrapper">
                  <table className="data-table">
                    <caption id="admin-apt-caption" className="visually-hidden">
                      All hospital appointments
                    </caption>
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Patient</th>
                        <th>Doctor</th>
                        <th>Date &amp; Time</th>
                        <th>Status</th>
                        <th>Update Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {appointments.map((apt) => (
                        <tr key={apt.id}>
                          <th scope="row">{apt.appointment_code}</th>
                          <td data-label="Patient">
                            <div><strong>{apt.patient_name}</strong></div>
                            <div style={{ fontSize: '0.82rem', color: '#64748b' }}>{apt.patient_phone}</div>
                          </td>
                          <td data-label="Doctor">
                            <div>{apt.doctor_name}</div>
                            <div style={{ fontSize: '0.82rem', color: '#64748b' }}>{apt.department}</div>
                          </td>
                          <td data-label="Date & Time">
                            <div>{apt.appointment_date}</div>
                            <div style={{ fontSize: '0.82rem', color: '#64748b' }}>{apt.appointment_time}</div>
                          </td>
                          <td data-label="Status">
                            <StatusBadge status={apt.status} />
                          </td>
                          <td data-label="Update Status">
                            <label htmlFor={`status-${apt.id}`} className="visually-hidden">
                              Status for {apt.appointment_code}
                            </label>
                            <select
                              id={`status-${apt.id}`}
                              className="form-control"
                              style={{ minHeight: '38px', padding: '0.35rem 0.6rem', fontSize: '0.88rem' }}
                              value={apt.status}
                              onChange={(e) => handleStatusChange(apt.id, e.target.value)}
                            >
                              <option value="Pending">Pending</option>
                              <option value="Confirmed">Confirmed</option>
                              <option value="Completed">Completed</option>
                              <option value="Cancelled">Cancelled</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {activeTab === 'doctors' && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1rem' }}>
                    <button type="button" className="btn btn-primary" onClick={openAddDoctor}>
                      <Plus size={18} aria-hidden="true" />
                      Add New Doctor
                    </button>
                  </div>

                  <div tabIndex={0} role="region" aria-labelledby="admin-doc-caption" className="table-wrapper">
                    <table className="data-table">
                      <caption id="admin-doc-caption" className="visually-hidden">
                        Doctors roster management
                      </caption>
                      <thead>
                        <tr>
                          <th>Doctor</th>
                          <th>Specialization</th>
                          <th>Qualification</th>
                          <th>Experience</th>
                          <th>Availability</th>
                          <th>Fee</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {doctors.map((doc) => (
                          <tr key={doc.id}>
                            <th scope="row">{doc.name}</th>
                            <td data-label="Specialization">{doc.specialization}</td>
                            <td data-label="Qualification">{doc.qualification}</td>
                            <td data-label="Experience">{doc.experience_years} yrs</td>
                            <td data-label="Availability">{doc.availability}</td>
                            <td data-label="Fee">${Number(doc.consultation_fee).toFixed(0)}</td>
                            <td data-label="Actions">
                              <div style={{ display: 'flex', gap: '0.5rem' }}>
                                <button
                                  type="button"
                                  className="btn btn-outline btn-sm"
                                  onClick={() => openEditDoctor(doc)}
                                >
                                  <Pencil size={14} aria-hidden="true" />
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-danger-outline btn-sm"
                                  onClick={() => setDeleteDoctorTarget(doc)}
                                >
                                  <Trash2 size={14} aria-hidden="true" />
                                  Delete
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === 'patients' && (
                <div tabIndex={0} role="region" aria-labelledby="admin-pat-caption" className="table-wrapper">
                  <table className="data-table">
                    <caption id="admin-pat-caption" className="visually-hidden">
                      Registered patients list
                    </caption>
                    <thead>
                      <tr>
                        <th>Patient Name</th>
                        <th>Email</th>
                        <th>Phone</th>
                        <th>DOB</th>
                        <th>Gender</th>
                        <th>Appointments</th>
                      </tr>
                    </thead>
                    <tbody>
                      {patients.map((p) => (
                        <tr key={p.id}>
                          <th scope="row">{p.full_name}</th>
                          <td data-label="Email">{p.email}</td>
                          <td data-label="Phone">{p.phone}</td>
                          <td data-label="DOB">{p.dob}</td>
                          <td data-label="Gender">{p.gender}</td>
                          <td data-label="Appointments">{p.total_appointments}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* Add / Edit Doctor Dialog */}
      <ModalDialog
        open={doctorModalOpen}
        title={editingDoctor ? `Edit ${editingDoctor.name}` : 'Add New Doctor'}
        onClose={() => setDoctorModalOpen(false)}
      >
        <form onSubmit={handleSaveDoctor}>
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="doc-name">Doctor Name *</label>
              <input
                id="doc-name"
                type="text"
                className="form-control"
                required
                value={doctorForm.name}
                onChange={(e) => setDoctorForm({ ...doctorForm, name: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label htmlFor="doc-spec">Specialization *</label>
              <input
                id="doc-spec"
                type="text"
                className="form-control"
                required
                value={doctorForm.specialization}
                onChange={(e) =>
                  setDoctorForm({
                    ...doctorForm,
                    specialization: e.target.value,
                    department: e.target.value,
                  })
                }
              />
            </div>
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="doc-qual">Qualification *</label>
              <input
                id="doc-qual"
                type="text"
                className="form-control"
                placeholder="e.g., MD, FACC"
                required
                value={doctorForm.qualification}
                onChange={(e) => setDoctorForm({ ...doctorForm, qualification: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label htmlFor="doc-exp">Experience (Years) *</label>
              <input
                id="doc-exp"
                type="number"
                min="0"
                className="form-control"
                required
                value={doctorForm.experience_years}
                onChange={(e) => setDoctorForm({ ...doctorForm, experience_years: e.target.value })}
              />
            </div>
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="doc-avail">Availability *</label>
              <input
                id="doc-avail"
                type="text"
                className="form-control"
                required
                value={doctorForm.availability}
                onChange={(e) => setDoctorForm({ ...doctorForm, availability: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label htmlFor="doc-fee">Consultation Fee ($)</label>
              <input
                id="doc-fee"
                type="number"
                min="0"
                className="form-control"
                value={doctorForm.consultation_fee}
                onChange={(e) => setDoctorForm({ ...doctorForm, consultation_fee: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="doc-img">Avatar Portrait</label>
            <select
              id="doc-img"
              className="form-control"
              value={doctorForm.image_url}
              onChange={(e) => setDoctorForm({ ...doctorForm, image_url: e.target.value })}
            >
              {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                <option key={n} value={`/images/doctors/doc-${n}.svg`}>
                  Doctor Portrait #{n}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="doc-details">Consultation Details</label>
            <textarea
              id="doc-details"
              className="form-control"
              rows={2}
              value={doctorForm.consultation_details}
              onChange={(e) => setDoctorForm({ ...doctorForm, consultation_details: e.target.value })}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
            <button type="button" className="btn btn-outline" onClick={() => setDoctorModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={savingDoctor}>
              {savingDoctor ? 'Saving...' : editingDoctor ? 'Update Doctor' : 'Add Doctor'}
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* Delete Confirmation Dialog */}
      <ModalDialog
        open={Boolean(deleteDoctorTarget)}
        title="Delete Doctor?"
        onClose={() => setDeleteDoctorTarget(null)}
        footer={
          <>
            <button type="button" className="btn btn-outline" autoFocus onClick={() => setDeleteDoctorTarget(null)}>
              Cancel
            </button>
            <button type="button" className="btn btn-danger" onClick={handleDeleteDoctor}>
              Delete Doctor
            </button>
          </>
        }
      >
        {deleteDoctorTarget && (
          <p style={{ margin: 0, color: '#334155' }}>
            Are you sure you want to remove <strong>{deleteDoctorTarget.name}</strong> from the doctors directory?
          </p>
        )}
      </ModalDialog>
    </div>
  );
}

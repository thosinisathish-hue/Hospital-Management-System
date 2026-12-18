import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  CalendarCheck2,
  CheckCircle2,
  XCircle,
  CalendarPlus,
  UserCog,
  FileText,
  ClipboardList,
} from 'lucide-react';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import AlertMessage from '../components/AlertMessage';

export default function PatientDashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ total: 0, upcoming: 0, completed: 0, cancelled: 0 });
  const [recentAppointments, setRecentAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([apiRequest('/appointments/stats'), apiRequest('/appointments')])
      .then(([statsData, listData]) => {
        if (!active) return;
        setStats(statsData.stats || { total: 0, upcoming: 0, completed: 0, cancelled: 0 });
        setRecentAppointments((listData.appointments || []).slice(0, 5));
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const statCards = [
    { label: 'Total Appointments', value: stats.total, Icon: Calendar, color: '#0B63CE', bg: '#E6F0FA' },
    { label: 'Upcoming Appointments', value: stats.upcoming, Icon: CalendarCheck2, color: '#0284C7', bg: '#E0F2FE' },
    { label: 'Completed Appointments', value: stats.completed, Icon: CheckCircle2, color: '#0D9488', bg: '#F0FDFA' },
    { label: 'Cancelled Appointments', value: stats.cancelled, Icon: XCircle, color: '#DC2626', bg: '#FEF2F2' },
  ];

  return (
    <div>
      <section className="page-banner">
        <div className="container">
          <h1>Welcome, {user?.full_name || 'Patient'}</h1>
          <p>Manage your hospital visits, view medical records, and keep your profile updated.</p>
        </div>
      </section>

      <section className="page-section">
        <div className="container">
          <AlertMessage type="error" message={error} />

          {loading ? (
            <div className="spinner-box" role="status">
              <div className="spinner" aria-hidden="true" />
              <span>Loading your dashboard...</span>
            </div>
          ) : (
            <>
              {/* Stats Grid */}
              <div className="grid-4" style={{ marginBottom: '2rem' }}>
                {statCards.map(({ label, value, Icon, color, bg }) => (
                  <div key={label} className="card stat-card">
                    <div>
                      <div className="stat-value">{value}</div>
                      <div className="stat-label">{label}</div>
                    </div>
                    <div
                      className="icon-box"
                      style={{ marginBottom: 0, background: bg, color }}
                    >
                      <Icon size={24} aria-hidden="true" />
                    </div>
                  </div>
                ))}
              </div>

              {/* Quick Actions */}
              <div className="card" style={{ marginBottom: '2rem' }}>
                <h2 style={{ margin: '0 0 1rem', fontSize: '1.15rem', color: '#0A2A52' }}>
                  Quick Actions
                </h2>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.8rem' }}>
                  <Link to="/book-appointment" className="btn btn-primary">
                    <CalendarPlus size={18} aria-hidden="true" />
                    Book New Appointment
                  </Link>
                  <Link to="/appointments" className="btn btn-secondary">
                    <ClipboardList size={18} aria-hidden="true" />
                    My Appointments
                  </Link>
                  <Link to="/medical-records" className="btn btn-outline">
                    <FileText size={18} aria-hidden="true" />
                    Medical Records
                  </Link>
                  <Link to="/profile" className="btn btn-outline">
                    <UserCog size={18} aria-hidden="true" />
                    View &amp; Edit Profile
                  </Link>
                </div>
              </div>

              {/* Recent Appointments */}
              <div className="card">
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '1rem',
                    marginBottom: '1rem',
                    flexWrap: 'wrap',
                  }}
                >
                  <h2 style={{ margin: 0, fontSize: '1.15rem', color: '#0A2A52' }}>
                    Recent Appointments
                  </h2>
                  <Link to="/appointments" className="btn btn-outline btn-sm">
                    View All Appointments
                  </Link>
                </div>

                {recentAppointments.length === 0 ? (
                  <p style={{ margin: 0, color: '#475569' }}>
                    You have no appointments yet.{' '}
                    <Link to="/book-appointment">Book your first appointment</Link>.
                  </p>
                ) : (
                  <div
                    tabIndex={0}
                    role="region"
                    aria-labelledby="recent-apts-caption"
                    className="table-wrapper"
                  >
                    <table className="data-table">
                      <caption id="recent-apts-caption" className="visually-hidden">
                        Recent patient appointments
                      </caption>
                      <thead>
                        <tr>
                          <th>Appointment ID</th>
                          <th>Doctor</th>
                          <th>Department</th>
                          <th>Date</th>
                          <th>Time</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {recentAppointments.map((apt) => (
                          <tr key={apt.id}>
                            <th scope="row">{apt.appointment_code}</th>
                            <td data-label="Doctor">{apt.doctor_name}</td>
                            <td data-label="Department">{apt.department}</td>
                            <td data-label="Date">{apt.appointment_date}</td>
                            <td data-label="Time">{apt.appointment_time}</td>
                            <td data-label="Status">
                              <StatusBadge status={apt.status} />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}

import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Eye, XCircle, CalendarPlus } from 'lucide-react';
import { apiRequest } from '../api/client';
import StatusBadge from '../components/StatusBadge';
import AlertMessage from '../components/AlertMessage';
import ModalDialog from '../components/ConfirmDialog';

export default function MyAppointmentsPage() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const [detailTarget, setDetailTarget] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const loadAppointments = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiRequest('/appointments');
      setAppointments(data.appointments || []);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAppointments();
  }, [loadAppointments]);

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    setError('');
    setSuccess('');
    try {
      const data = await apiRequest(`/appointments/${cancelTarget.id}/cancel`, {
        method: 'PATCH',
      });
      setAppointments((prev) =>
        prev.map((a) => (a.id === cancelTarget.id ? { ...a, status: data.appointment.status } : a))
      );
      setSuccess(`Appointment ${cancelTarget.appointment_code} has been cancelled.`);
      setCancelTarget(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setCancelling(false);
    }
  };

  const filtered =
    statusFilter === 'All'
      ? appointments
      : appointments.filter((a) => a.status === statusFilter);

  return (
    <div>
      <section className="page-banner">
        <div className="container">
          <h1>My Appointments</h1>
          <p>Track your upcoming visits, inspect consultation details, or cancel appointments.</p>
        </div>
      </section>

      <section className="page-section">
        <div className="container">
          <div className="filter-toolbar">
            <div className="chips-row" role="group" aria-label="Filter appointments by status">
              {['All', 'Pending', 'Confirmed', 'Completed', 'Cancelled'].map((status) => (
                <button
                  key={status}
                  type="button"
                  className={`chip-btn ${statusFilter === status ? 'is-active' : ''}`}
                  aria-pressed={statusFilter === status}
                  onClick={() => setStatusFilter(status)}
                >
                  {status}
                </button>
              ))}
            </div>

            <Link to="/book-appointment" className="btn btn-primary">
              <CalendarPlus size={18} aria-hidden="true" />
              Book New Appointment
            </Link>
          </div>

          <AlertMessage type="error" message={error} />
          <AlertMessage type="success" message={success} />

          {loading ? (
            <div className="spinner-box" role="status">
              <div className="spinner" aria-hidden="true" />
              <span>Loading your appointments...</span>
            </div>
          ) : filtered.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '2.5rem' }}>
              <h2 style={{ margin: '0 0 0.5rem', color: '#0A2A52' }}>No Appointments Found</h2>
              <p style={{ margin: '0 0 1.25rem', color: '#475569' }}>
                {statusFilter === 'All'
                  ? 'You have not booked any appointments yet.'
                  : `You have no ${statusFilter.toLowerCase()} appointments.`}
              </p>
              <Link to="/book-appointment" className="btn btn-primary">
                Book an Appointment
              </Link>
            </div>
          ) : (
            <div
              tabIndex={0}
              role="region"
              aria-labelledby="my-appointments-caption"
              className="table-wrapper"
            >
              <table className="data-table">
                <caption id="my-appointments-caption" className="visually-hidden">
                  Patient appointments list
                </caption>
                <thead>
                  <tr>
                    <th>Appointment ID</th>
                    <th>Doctor Name</th>
                    <th>Department</th>
                    <th>Date</th>
                    <th>Time</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((apt) => (
                    <tr key={apt.id}>
                      <th scope="row">{apt.appointment_code}</th>
                      <td data-label="Doctor Name">{apt.doctor_name}</td>
                      <td data-label="Department">{apt.department}</td>
                      <td data-label="Date">{apt.appointment_date}</td>
                      <td data-label="Time">{apt.appointment_time}</td>
                      <td data-label="Status">
                        <StatusBadge status={apt.status} />
                      </td>
                      <td data-label="Actions">
                        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => setDetailTarget(apt)}
                          >
                            <Eye size={15} aria-hidden="true" />
                            Details
                          </button>
                          {(apt.status === 'Pending' || apt.status === 'Confirmed') && (
                            <button
                              type="button"
                              className="btn btn-danger-outline btn-sm"
                              onClick={() => setCancelTarget(apt)}
                            >
                              <XCircle size={15} aria-hidden="true" />
                              Cancel
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      <ModalDialog
        open={Boolean(detailTarget)}
        title={detailTarget ? `Appointment ${detailTarget.appointment_code}` : 'Appointment Details'}
        onClose={() => setDetailTarget(null)}
        footer={
          <button type="button" className="btn btn-primary" onClick={() => setDetailTarget(null)}>
            Close
          </button>
        }
      >
        {detailTarget && (
          <dl className="detail-list">
            <div className="detail-row">
              <dt>Appointment ID</dt>
              <dd>{detailTarget.appointment_code}</dd>
            </div>
            <div className="detail-row">
              <dt>Status</dt>
              <dd><StatusBadge status={detailTarget.status} /></dd>
            </div>
            <div className="detail-row">
              <dt>Doctor</dt>
              <dd>{detailTarget.doctor_name}</dd>
            </div>
            <div className="detail-row">
              <dt>Specialization</dt>
              <dd>{detailTarget.doctor_specialization}</dd>
            </div>
            <div className="detail-row">
              <dt>Date</dt>
              <dd>{detailTarget.appointment_date}</dd>
            </div>
            <div className="detail-row">
              <dt>Time</dt>
              <dd>{detailTarget.appointment_time}</dd>
            </div>
            <div className="detail-row">
              <dt>Patient</dt>
              <dd>{detailTarget.patient_name}</dd>
            </div>
            <div className="detail-row">
              <dt>Phone</dt>
              <dd>{detailTarget.patient_phone}</dd>
            </div>
            <div className="detail-row">
              <dt>Reason</dt>
              <dd style={{ maxWidth: '30ch' }}>{detailTarget.reason}</dd>
            </div>
          </dl>
        )}
      </ModalDialog>

      <ModalDialog
        open={Boolean(cancelTarget)}
        title="Cancel Appointment?"
        onClose={() => setCancelTarget(null)}
        footer={
          <>
            <button
              type="button"
              className="btn btn-outline"
              autoFocus
              onClick={() => setCancelTarget(null)}
            >
              Keep Appointment
            </button>
            <button
              type="button"
              className="btn btn-danger"
              disabled={cancelling}
              onClick={handleConfirmCancel}
            >
              {cancelling ? 'Cancelling...' : 'Confirm Cancellation'}
            </button>
          </>
        }
      >
        {cancelTarget && (
          <p style={{ margin: 0, color: '#334155' }}>
            Are you sure you want to cancel appointment{' '}
            <strong>{cancelTarget.appointment_code}</strong> with{' '}
            <strong>{cancelTarget.doctor_name}</strong> on{' '}
            <strong>{cancelTarget.appointment_date}</strong> at{' '}
            <strong>{cancelTarget.appointment_time}</strong>?
          </p>
        )}
      </ModalDialog>
    </div>
  );
}

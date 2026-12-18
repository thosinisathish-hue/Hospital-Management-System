import { useEffect, useState } from 'react';
import { FileText, Stethoscope, Pill, Calendar, Eye } from 'lucide-react';
import { apiRequest } from '../api/client';
import AlertMessage from '../components/AlertMessage';
import ModalDialog from '../components/ConfirmDialog';

export default function MedicalRecordsPage() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedRecord, setSelectedRecord] = useState(null);

  useEffect(() => {
    let active = true;
    apiRequest('/medical-records')
      .then((data) => {
        if (active) setRecords(data.records || []);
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

  return (
    <div>
      <section className="page-banner">
        <div className="container">
          <h1>Medical Records</h1>
          <p>Review your consultation summaries, diagnoses, and prescription notes.</p>
        </div>
      </section>

      <section className="page-section">
        <div className="container">
          <AlertMessage
            type="info"
            message="Demonstration Notice: All medical records displayed in this module are fictional demo entries for educational demonstration only."
          />
          <AlertMessage type="error" message={error} />

          {loading ? (
            <div className="spinner-box" role="status">
              <div className="spinner" aria-hidden="true" />
              <span>Loading medical records...</span>
            </div>
          ) : records.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '2.5rem' }}>
              <FileText size={38} style={{ color: '#0B63CE', margin: '0 auto 0.75rem' }} aria-hidden="true" />
              <h2 style={{ margin: '0 0 0.45rem', color: '#0A2A52' }}>No Medical Records Yet</h2>
              <p style={{ margin: 0, color: '#475569' }}>
                Demo medical records appear here after completed consultations or when signed in with the demo patient account.
              </p>
            </div>
          ) : (
            <div className="grid-2">
              {records.map((rec) => (
                <article key={rec.id} className="card card-hover">
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      gap: '1rem',
                      marginBottom: '0.85rem',
                    }}
                  >
                    <div>
                      <span className="status-badge status-confirmed" style={{ marginBottom: '0.5rem' }}>
                        <Calendar size={13} aria-hidden="true" />
                        {rec.record_date}
                      </span>
                      <h2 style={{ margin: 0, fontSize: '1.12rem', color: '#0A2A52' }}>
                        {rec.diagnosis}
                      </h2>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gap: '0.6rem', fontSize: '0.92rem', color: '#334155', marginBottom: '1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                      <Stethoscope size={17} style={{ color: '#0B63CE', flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
                      <span>
                        <strong>Attending Doctor:</strong> {rec.doctor_name} ({rec.doctor_specialization})
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                      <Pill size={17} style={{ color: '#0D9488', flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
                      <span>
                        <strong>Prescription:</strong> {rec.prescription}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => setSelectedRecord(rec)}
                  >
                    <Eye size={15} aria-hidden="true" />
                    View Full Record
                  </button>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <ModalDialog
        open={Boolean(selectedRecord)}
        title="Demo Medical Record Summary"
        onClose={() => setSelectedRecord(null)}
        footer={
          <button type="button" className="btn btn-primary" onClick={() => setSelectedRecord(null)}>
            Close
          </button>
        }
      >
        {selectedRecord && (
          <dl className="detail-list">
            <div className="detail-row">
              <dt>Record Date</dt>
              <dd>{selectedRecord.record_date}</dd>
            </div>
            <div className="detail-row">
              <dt>Doctor</dt>
              <dd>{selectedRecord.doctor_name}</dd>
            </div>
            <div className="detail-row">
              <dt>Department</dt>
              <dd>{selectedRecord.doctor_specialization}</dd>
            </div>
            <div className="detail-row">
              <dt>Diagnosis</dt>
              <dd style={{ maxWidth: '30ch' }}>{selectedRecord.diagnosis}</dd>
            </div>
            <div className="detail-row">
              <dt>Prescription</dt>
              <dd style={{ maxWidth: '30ch' }}>{selectedRecord.prescription}</dd>
            </div>
            <div className="detail-row">
              <dt>Clinical Notes</dt>
              <dd style={{ maxWidth: '30ch' }}>{selectedRecord.notes || 'None recorded'}</dd>
            </div>
          </dl>
        )}
      </ModalDialog>
    </div>
  );
}

import { useState } from 'react';
import { MapPin, Phone, Mail, Clock, Send } from 'lucide-react';
import { apiRequest } from '../api/client';
import AlertMessage from '../components/AlertMessage';

export default function ContactPage() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successInfo, setSuccessInfo] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessInfo(null);

    if (!form.name.trim() || !form.email.trim() || !form.subject.trim() || form.message.trim().length < 10) {
      setError('Please fill out your name, email, subject, and a message of at least 10 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const data = await apiRequest('/contact', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      setSuccessInfo(data);
      setForm({ name: '', email: '', phone: '', subject: '', message: '' });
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
          <h1>Contact &amp; Help</h1>
          <p>Reach our patient support desk, inspect visiting hours, or find our hospital campus.</p>
        </div>
      </section>

      <section className="page-section">
        <div className="container">
          <div className="grid-2" style={{ alignItems: 'start', marginBottom: '2rem' }}>
            <div style={{ display: 'grid', gap: '1.25rem' }}>
              <div className="card">
                <h2 style={{ margin: '0 0 1rem', color: '#0A2A52' }}>Hospital Contact Details</h2>
                <div style={{ display: 'grid', gap: '1rem' }}>
                  <div style={{ display: 'flex', gap: '0.8rem', alignItems: 'flex-start' }}>
                    <div className="icon-box" style={{ marginBottom: 0 }}>
                      <MapPin size={22} aria-hidden="true" />
                    </div>
                    <div>
                      <strong style={{ display: 'block', color: '#0A2A52' }}>Hospital Address</strong>
                      <span style={{ color: '#475569' }}>742 Beacon Medical Plaza, Springfield</span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '0.8rem', alignItems: 'flex-start' }}>
                    <div className="icon-box" style={{ marginBottom: 0 }}>
                      <Phone size={22} aria-hidden="true" />
                    </div>
                    <div>
                      <strong style={{ display: 'block', color: '#0A2A52' }}>Phone Number</strong>
                      <span style={{ color: '#475569' }}>+1 (555) 234-8900 (Demo)</span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '0.8rem', alignItems: 'flex-start' }}>
                    <div className="icon-box" style={{ marginBottom: 0 }}>
                      <Mail size={22} aria-hidden="true" />
                    </div>
                    <div>
                      <strong style={{ display: 'block', color: '#0A2A52' }}>Email Address</strong>
                      <span style={{ color: '#475569' }}>care@medicare-demo.example</span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '0.8rem', alignItems: 'flex-start' }}>
                    <div className="icon-box" style={{ marginBottom: 0 }}>
                      <Clock size={22} aria-hidden="true" />
                    </div>
                    <div>
                      <strong style={{ display: 'block', color: '#0A2A52' }}>Working Hours</strong>
                      <span style={{ color: '#475569', display: 'block' }}>Outpatient Clinics: Mon–Sat, 8:00 AM – 8:00 PM</span>
                      <span style={{ color: '#475569', display: 'block' }}>Emergency Department: Open 24/7</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Google Maps Placeholder */}
              <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <div
                  style={{
                    background: 'linear-gradient(135deg, #e6f0fa 0%, #cfe4fa 100%)',
                    padding: '2rem',
                    textAlign: 'center',
                    borderBottom: '1px solid #d7e3f1',
                  }}
                >
                  <MapPin size={40} style={{ color: '#0B63CE', margin: '0 auto 0.65rem' }} aria-hidden="true" />
                  <h3 style={{ margin: '0 0 0.35rem', color: '#0A2A52' }}>
                    MediCare Campus Map (Google Maps Placeholder)
                  </h3>
                  <p style={{ margin: '0 0 1rem', color: '#334155', fontSize: '0.92rem' }}>
                    742 Beacon Medical Plaza, Springfield — Main Visitor Entrance &amp; Patient Drop-Off Bay
                  </p>
                  <span className="status-badge status-confirmed">
                    Parking &amp; Wheelchair Access Available
                  </span>
                </div>
              </div>
            </div>

            <div className="card">
              <h2 style={{ margin: '0 0 0.4rem', color: '#0A2A52' }}>Send Us a Message</h2>
              <p style={{ margin: '0 0 1.25rem', color: '#475569', fontSize: '0.94rem' }}>
                Have a question about appointments, departments, or portal access? Write to us below.
              </p>

              <AlertMessage type="error" message={error} />
              {successInfo && (
                <AlertMessage
                  type="success"
                  message={`${successInfo.message} Reference ID: ${successInfo.referenceId}`}
                />
              )}

              <form onSubmit={handleSubmit} noValidate>
                <div className="form-grid">
                  <div className="form-group">
                    <label htmlFor="contact-name">
                      Full Name <span className="required-mark" aria-hidden="true">*</span>
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      className="form-control"
                      autoComplete="name"
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="contact-email">
                      Email Address <span className="required-mark" aria-hidden="true">*</span>
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      className="form-control"
                      autoComplete="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-grid">
                  <div className="form-group">
                    <label htmlFor="contact-phone">Phone Number</label>
                    <input
                      id="contact-phone"
                      type="tel"
                      className="form-control"
                      autoComplete="tel"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="contact-subject">
                      Subject <span className="required-mark" aria-hidden="true">*</span>
                    </label>
                    <input
                      id="contact-subject"
                      type="text"
                      className="form-control"
                      required
                      value={form.subject}
                      onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="contact-message">
                    Message <span className="required-mark" aria-hidden="true">*</span>
                  </label>
                  <textarea
                    id="contact-message"
                    className="form-control"
                    rows={4}
                    required
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                  />
                </div>

                <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
                  <Send size={18} aria-hidden="true" />
                  {submitting ? 'Sending Message...' : 'Send Message'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

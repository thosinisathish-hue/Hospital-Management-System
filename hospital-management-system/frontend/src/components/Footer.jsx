import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, ShieldAlert } from 'lucide-react';
import { MediCareLogo } from './Navbar';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem', marginBottom: '0.85rem' }}>
              <MediCareLogo light />
              <div>
                <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#ffffff' }}>
                  MediCare Hospital
                </div>
                <div style={{ fontSize: '0.78rem', color: '#93c5fd', fontWeight: 600 }}>
                  Compassionate Care. Modern Medicine.
                </div>
              </div>
            </div>
            <p style={{ margin: 0, fontSize: '0.92rem', color: '#bfdbfe', maxWidth: '34ch' }}>
              Providing patient-centered primary and specialty healthcare services through streamlined digital scheduling and coordinated clinical support.
            </p>
            <div className="footer-disclaimer">
              <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                <ShieldAlert size={15} aria-hidden="true" />
                Demo Application Notice:
              </strong>{' '}
              Uses JWT authentication, bcrypt hashing, and SQLite with fictional demonstration data only. No real patient or clinical records are stored.
            </div>
          </div>

          <div>
            <h2 className="footer-heading">Patient Portal</h2>
            <ul className="footer-links">
              <li><Link to="/register">Patient Registration</Link></li>
              <li><Link to="/login">Patient Login</Link></li>
              <li><Link to="/appointments">My Appointments</Link></li>
              <li><Link to="/medical-records">Medical Records</Link></li>
              <li><Link to="/profile">My Profile</Link></li>
            </ul>
          </div>

          <div>
            <h2 className="footer-heading">Quick Links</h2>
            <ul className="footer-links">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/doctors">Doctors Directory</Link></li>
              <li><Link to="/book-appointment">Book Appointment</Link></li>
              <li><Link to="/dashboard">Patient Dashboard</Link></li>
              <li><Link to="/contact">Contact & Help</Link></li>
            </ul>
          </div>

          <div>
            <h2 className="footer-heading">Contact Information</h2>
            <ul className="footer-links" style={{ gap: '0.8rem' }}>
              <li style={{ display: 'flex', alignItems: 'flex-start', gap: '0.55rem' }}>
                <MapPin size={17} style={{ flexShrink: 0, marginTop: '3px', color: '#93c5fd' }} aria-hidden="true" />
                <span>742 Beacon Medical Plaza, Springfield</span>
              </li>
              <li style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                <Phone size={17} style={{ flexShrink: 0, color: '#93c5fd' }} aria-hidden="true" />
                <span>+1 (555) 234-8900 (Demo)</span>
              </li>
              <li style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                <Mail size={17} style={{ flexShrink: 0, color: '#93c5fd' }} aria-hidden="true" />
                <a href="mailto:care@medicare-demo.example">care@medicare-demo.example</a>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} MediCare Hospital Management System. Demo Project.</span>
          <span><Link to="/admin" style={{ color: '#bfdbfe' }}>Administrator Portal</Link></span>
        </div>
      </div>
    </footer>
  );
}

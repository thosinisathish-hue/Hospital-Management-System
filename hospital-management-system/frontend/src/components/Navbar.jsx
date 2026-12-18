import { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import {
  Phone,
  Clock,
  MapPin,
  Menu,
  X,
  LogOut,
  ShieldCheck,
  LayoutDashboard,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function MediCareLogo({ light = false }) {
  return (
    <svg
      width="38"
      height="38"
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
    >
      <rect
        width="40"
        height="40"
        rx="10"
        fill={light ? '#ffffff' : '#0B63CE'}
      />
      <path
        d="M20 9C13.9 9 9 13.9 9 20C9 26.1 13.9 31 20 31C26.1 31 31 26.1 31 20C31 13.9 26.1 9 20 9Z"
        fill={light ? '#E6F0FA' : '#257BE6'}
      />
      <path
        d="M20 13V27M13 20H27"
        stroke={light ? '#0B63CE' : '#ffffff'}
        strokeWidth="3.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/');
  };

  const navItems = [
    { to: '/', label: 'Home', end: true },
    { to: '/doctors', label: 'Doctors' },
    { to: '/book-appointment', label: 'Book Appointment' },
    ...(user?.role === 'patient'
      ? [
          { to: '/dashboard', label: 'Dashboard' },
          { to: '/appointments', label: 'My Appointments' },
          { to: '/medical-records', label: 'Records' },
          { to: '/profile', label: 'Profile' },
        ]
      : []),
    ...(user?.role === 'admin' ? [{ to: '/admin', label: 'Admin Portal' }] : []),
    { to: '/contact', label: 'Contact & Help' },
  ];

  const getNavClass = ({ isActive }) => `nav-link${isActive ? ' active' : ''}`;

  return (
    <header className="site-header">
      <div className="top-info-bar">
        <div className="container top-info-inner">
          <div className="top-info-items">
            <span className="top-info-item">
              <MapPin size={14} aria-hidden="true" />
              742 Beacon Medical Plaza, Springfield
            </span>
            <span className="top-info-item">
              <Phone size={14} aria-hidden="true" />
              +1 (555) 234-8900 (Demo)
            </span>
          </div>
          <span className="top-info-item">
            <Clock size={14} aria-hidden="true" />
            24/7 Emergency | OPD: Mon–Sat 8:00 AM – 8:00 PM
          </span>
        </div>
      </div>

      <div className="container navbar-inner">
        <Link to="/" className="brand-link" onClick={() => setMenuOpen(false)}>
          <MediCareLogo />
          <span>
            MediCare
            <span className="brand-sub">Hospital Management System</span>
          </span>
        </Link>

        <nav className="nav-desktop" aria-label="Primary navigation">
          <ul className="nav-links-list">
            {navItems.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  className={getNavClass}
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="nav-actions">
          {!user ? (
            <>
              <Link to="/login" className="btn btn-outline btn-sm">
                Patient Login
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Register
              </Link>
              <Link
                to="/admin"
                className="btn btn-secondary btn-sm"
                title="Administrator Portal"
              >
                <ShieldCheck size={16} aria-hidden="true" />
                Admin
              </Link>
            </>
          ) : (
            <>
              <Link
                to={user.role === 'admin' ? '/admin' : '/dashboard'}
                className="btn btn-secondary btn-sm"
              >
                <LayoutDashboard size={16} aria-hidden="true" />
                {user.full_name.split(' ')[0]}
              </Link>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={handleLogout}
              >
                <LogOut size={16} aria-hidden="true" />
                Logout
              </button>
            </>
          )}

          <button
            type="button"
            className="mobile-menu-btn"
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
            <span>Menu</span>
          </button>
        </div>
      </div>

      <nav
        id="mobile-navigation"
        aria-label="Mobile navigation"
        className={`mobile-drawer ${menuOpen ? 'is-open' : ''}`}
      >
        <ul className="mobile-nav-list">
          {navItems.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.end}
                className={getNavClass}
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
              </NavLink>
            </li>
          ))}
          {!user && (
            <>
              <li>
                <NavLink
                  to="/login"
                  className={getNavClass}
                  onClick={() => setMenuOpen(false)}
                >
                  Patient Login
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/register"
                  className={getNavClass}
                  onClick={() => setMenuOpen(false)}
                >
                  Patient Registration
                </NavLink>
              </li>
              <li>
                <NavLink
                  to="/admin"
                  className={getNavClass}
                  onClick={() => setMenuOpen(false)}
                >
                  Admin Dashboard
                </NavLink>
              </li>
            </>
          )}
        </ul>
      </nav>
    </header>
  );
}

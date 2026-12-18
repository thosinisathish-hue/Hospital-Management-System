import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarPlus,
  HeartPulse,
  Brain,
  Baby,
  Bone,
  Sparkles,
  Stethoscope,
  ShieldCheck,
  Clock,
  Award,
  Phone,
  MapPin,
  Mail,
  ArrowRight,
  Users,
} from 'lucide-react';
import { apiRequest } from '../api/client';
import DoctorCard from '../components/DoctorCard';

const SERVICES = [
  {
    title: 'Cardiology & Heart Care',
    desc: 'Preventive heart screenings, ECG diagnostics, hypertension clinics, and cardiac rehabilitation.',
    Icon: HeartPulse,
  },
  {
    title: 'Neurology & Brain Health',
    desc: 'Comprehensive evaluation for migraines, nerve disorders, memory care, and stroke follow-up.',
    Icon: Brain,
  },
  {
    title: 'Pediatrics & Family Care',
    desc: 'Gentle wellness checkups, immunizations, and developmental support for infants and teens.',
    Icon: Baby,
  },
  {
    title: 'Orthopedics & Mobility',
    desc: 'Joint health, sports injury care, fracture clinics, and physical therapy coordination.',
    Icon: Bone,
  },
  {
    title: 'Dermatology Clinic',
    desc: 'Evidence-based care for skin allergies, eczema, acne, and preventive mole screenings.',
    Icon: Sparkles,
  },
  {
    title: 'General Medicine & Diagnostics',
    desc: 'Primary consultations, annual physicals, lab coordination, and chronic condition support.',
    Icon: Stethoscope,
  },
];

const WHY_CHOOSE = [
  {
    title: 'Board-Certified Specialists',
    desc: 'Experienced physicians across 8 medical departments collaborating under one roof.',
    Icon: Award,
  },
  {
    title: 'Instant Digital Scheduling',
    desc: 'Book appointments online in seconds, track visit status, and manage visits from any device.',
    Icon: Clock,
  },
  {
    title: 'Unified Patient Portal',
    desc: 'Access appointment IDs, consultation notes, and demo medical records in one secure place.',
    Icon: ShieldCheck,
  },
  {
    title: 'Patient-First Hospitality',
    desc: 'Transparent consultation fees, clear guidance, and warm support from intake to recovery.',
    Icon: Users,
  },
];

export default function HomePage() {
  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);

  useEffect(() => {
    let active = true;
    apiRequest('/doctors')
      .then((data) => {
        if (active) setDoctors((data.doctors || []).slice(0, 4));
      })
      .catch(() => {
        if (active) setDoctors([]);
      })
      .finally(() => {
        if (active) setLoadingDoctors(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      {/* Welcome & Hero */}
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <span className="hero-badge">
              <ShieldCheck size={16} aria-hidden="true" />
              Trusted Digital Healthcare Portal
            </span>
            <h1 className="hero-title">
              Compassionate Care at <span>MediCare Hospital</span>
            </h1>
            <p className="hero-desc">
              Welcome to MediCare Hospital Management System. Connect with experienced medical specialists, book clinic appointments online, and manage your health records seamlessly from one modern portal.
            </p>
            <div className="hero-actions">
              <Link to="/book-appointment" className="btn btn-primary btn-lg">
                <CalendarPlus size={20} aria-hidden="true" />
                Book Appointment
              </Link>
              <Link to="/doctors" className="btn btn-outline btn-lg">
                Browse Doctors Directory
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
            </div>

            <div className="hero-metrics">
              <div className="hero-metric">
                <strong>8+</strong>
                <span>Specialist Departments</span>
              </div>
              <div className="hero-metric">
                <strong>24/7</strong>
                <span>Emergency Assistance</span>
              </div>
              <div className="hero-metric">
                <strong>100%</strong>
                <span>Online Appointment Tracking</span>
              </div>
            </div>
          </div>

          <div className="hero-panel">
            <h2 style={{ margin: '0 0 0.4rem', fontSize: '1.35rem', fontWeight: 800 }}>
              Quick Patient Access
            </h2>
            <p style={{ margin: 0, color: '#dbeafe', fontSize: '0.94rem' }}>
              Everything you need for a smooth hospital visit, organized for patients and staff.
            </p>

            <div className="hero-panel-stack">
              <div className="hero-panel-card">
                <span className="hero-panel-icon">
                  <CalendarPlus size={20} aria-hidden="true" />
                </span>
                <div>
                  <strong style={{ display: 'block', marginBottom: '0.15rem' }}>
                    Fast Appointment Booking
                  </strong>
                  <span style={{ fontSize: '0.88rem', color: '#dbeafe' }}>
                    Choose your department, specialist, date, and preferred time slot with instant confirmation ID.
                  </span>
                </div>
              </div>

              <div className="hero-panel-card">
                <span className="hero-panel-icon">
                  <Stethoscope size={20} aria-hidden="true" />
                </span>
                <div>
                  <strong style={{ display: 'block', marginBottom: '0.15rem' }}>
                    Verified Specialist Directory
                  </strong>
                  <span style={{ fontSize: '0.88rem', color: '#dbeafe' }}>
                    Compare doctor qualifications, years of experience, and weekly OPD schedules.
                  </span>
                </div>
              </div>

              <div className="hero-panel-card">
                <span className="hero-panel-icon">
                  <HeartPulse size={20} aria-hidden="true" />
                </span>
                <div>
                  <strong style={{ display: 'block', marginBottom: '0.15rem' }}>
                    Patient &amp; Admin Portals
                  </strong>
                  <span style={{ fontSize: '0.88rem', color: '#dbeafe' }}>
                    Dedicated dashboards for patients to review medical history and admins to coordinate care.
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Hospital Introduction */}
      <section className="section">
        <div className="container grid-2" style={{ alignItems: 'center' }}>
          <div>
            <span className="section-eyebrow">About MediCare Hospital</span>
            <h2 className="section-title">Modern Clinical Excellence Built Around Every Patient</h2>
            <p style={{ color: '#475569', marginBottom: '1rem' }}>
              MediCare Hospital combines multidisciplinary medical expertise with an intuitive digital experience. Whether you are scheduling a preventive annual physical, consulting a cardiologist, or reviewing past prescriptions, our integrated system keeps every detail clear and accessible.
            </p>
            <p style={{ color: '#475569', marginBottom: '1.5rem' }}>
              From transparent clinic timings to instant appointment status updates, we remove administrative friction so you can focus on what matters most — your health and recovery.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
              <Link to="/register" className="btn btn-primary">
                Create Patient Account
              </Link>
              <Link to="/contact" className="btn btn-outline">
                Visit &amp; Contact Info
              </Link>
            </div>
          </div>

          <div className="card" style={{ background: 'linear-gradient(145deg, #f3f8fe 0%, #ffffff 100%)', padding: '2rem' }}>
            <h3 style={{ margin: '0 0 1rem', color: '#0A2A52', fontSize: '1.25rem' }}>
              Hospital Highlights
            </h3>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '0.9rem' }}>
              <li style={{ display: 'flex', alignItems: 'flex-start', gap: '0.7rem' }}>
                <ShieldCheck size={20} style={{ color: '#0B63CE', flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
                <span><strong>Secure Patient Accounts:</strong> Encrypted credentials and private access to your own appointments and records.</span>
              </li>
              <li style={{ display: 'flex', alignItems: 'flex-start', gap: '0.7rem' }}>
                <Clock size={20} style={{ color: '#0B63CE', flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
                <span><strong>Flexible OPD Timings:</strong> Morning and afternoon consultation slots Monday through Saturday.</span>
              </li>
              <li style={{ display: 'flex', alignItems: 'flex-start', gap: '0.7rem' }}>
                <HeartPulse size={20} style={{ color: '#0B63CE', flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
                <span><strong>Coordinated Departments:</strong> Cardiology, Neurology, Pediatrics, Orthopedics, Dermatology, Ophthalmology, Gynecology, and General Medicine.</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Our Services */}
      <section className="section section-alt">
        <div className="container">
          <div className="section-header">
            <span className="section-eyebrow">Our Services</span>
            <h2 className="section-title">Comprehensive Medical Specialties</h2>
            <p className="section-subtitle">
              Specialized outpatient clinics and preventive care tailored for individuals and families.
            </p>
          </div>

          <div className="grid-3">
            {SERVICES.map(({ title, desc, Icon }) => (
              <article key={title} className="card card-hover">
                <div className="icon-box">
                  <Icon size={24} aria-hidden="true" />
                </div>
                <h3 style={{ margin: '0 0 0.45rem', color: '#0A2A52', fontSize: '1.12rem' }}>
                  {title}
                </h3>
                <p style={{ margin: 0, color: '#475569', fontSize: '0.94rem' }}>{desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Available Doctors */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <span className="section-eyebrow">Available Doctors</span>
            <h2 className="section-title">Meet Our Medical Specialists</h2>
            <p className="section-subtitle">
              Experienced physicians dedicated to personalized, evidence-based healthcare.
            </p>
          </div>

          {loadingDoctors ? (
            <div className="spinner-box" role="status">
              <div className="spinner" aria-hidden="true" />
              <span>Loading available doctors...</span>
            </div>
          ) : (
            <div className="grid-4">
              {doctors.map((doctor) => (
                <DoctorCard key={doctor.id} doctor={doctor} />
              ))}
            </div>
          )}

          <div style={{ textAlign: 'center', marginTop: '2rem' }}>
            <Link to="/doctors" className="btn btn-secondary btn-lg">
              View All Doctors &amp; Filter by Specialty
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Why Choose Our Hospital */}
      <section className="section section-alt">
        <div className="container">
          <div className="section-header">
            <span className="section-eyebrow">Why Choose MediCare</span>
            <h2 className="section-title">Designed for Clarity, Safety &amp; Trust</h2>
            <p className="section-subtitle">
              Every detail of our hospital workflow puts patient comfort and clinical reliability first.
            </p>
          </div>

          <div className="grid-4">
            {WHY_CHOOSE.map(({ title, desc, Icon }) => (
              <article key={title} className="card">
                <div className="icon-box">
                  <Icon size={24} aria-hidden="true" />
                </div>
                <h3 style={{ margin: '0 0 0.4rem', color: '#0A2A52', fontSize: '1.05rem' }}>
                  {title}
                </h3>
                <p style={{ margin: 0, color: '#475569', fontSize: '0.92rem' }}>{desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Information & CTA */}
      <section className="section">
        <div className="container">
          <div
            className="card"
            style={{
              background: 'linear-gradient(125deg, #0A2A52 0%, #0B63CE 100%)',
              color: '#ffffff',
              padding: '2.5rem',
            }}
          >
            <div className="grid-2" style={{ alignItems: 'center' }}>
              <div>
                <h2 style={{ margin: '0 0 0.65rem', fontSize: 'clamp(1.5rem, 3vw, 2rem)' }}>
                  Need to Schedule a Visit or Ask a Question?
                </h2>
                <p style={{ margin: '0 0 1.5rem', color: '#dbeafe' }}>
                  Book your outpatient consultation online in under a minute or reach out to our Springfield care desk.
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem' }}>
                  <Link
                    to="/book-appointment"
                    className="btn btn-lg"
                    style={{ background: '#ffffff', color: '#0B63CE' }}
                  >
                    <CalendarPlus size={19} aria-hidden="true" />
                    Book Appointment Now
                  </Link>
                  <Link
                    to="/contact"
                    className="btn btn-lg"
                    style={{
                      background: 'rgba(255,255,255,0.14)',
                      color: '#ffffff',
                      borderColor: 'rgba(255,255,255,0.35)',
                    }}
                  >
                    Contact &amp; Help
                  </Link>
                </div>
              </div>

              <div
                style={{
                  background: 'rgba(255,255,255,0.12)',
                  border: '1px solid rgba(255,255,255,0.2)',
                  borderRadius: '14px',
                  padding: '1.5rem',
                  display: 'grid',
                  gap: '0.9rem',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem' }}>
                  <MapPin size={20} aria-hidden="true" />
                  <span>742 Beacon Medical Plaza, Springfield</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem' }}>
                  <Phone size={20} aria-hidden="true" />
                  <span>+1 (555) 234-8900 (Demo)</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem' }}>
                  <Mail size={20} aria-hidden="true" />
                  <span>care@medicare-demo.example</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem' }}>
                  <Clock size={20} aria-hidden="true" />
                  <span>OPD: Mon–Sat 8:00 AM – 8:00 PM | Emergency: 24/7</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

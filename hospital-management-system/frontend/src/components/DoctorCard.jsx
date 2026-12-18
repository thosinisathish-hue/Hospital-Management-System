import { Link } from 'react-router-dom';
import { Award, BriefcaseMedical, Clock, CalendarPlus } from 'lucide-react';

export default function DoctorCard({ doctor, showBookButton = true }) {
  return (
    <article className="card card-hover doctor-card">
      <div className="doctor-card-top">
        <img
          src={doctor.image_url || '/images/doctors/doc-1.svg'}
          alt={doctor.name}
          className="doctor-avatar"
          width="78"
          height="78"
        />
        <div>
          <h3 className="doctor-name">{doctor.name}</h3>
          <span className="doctor-spec">{doctor.specialization}</span>
        </div>
      </div>

      <div className="doctor-card-body">
        <div className="doctor-meta">
          <div className="doctor-meta-row">
            <Award size={16} style={{ color: '#0B63CE', flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
            <span><strong>Qualification:</strong> {doctor.qualification}</span>
          </div>
          <div className="doctor-meta-row">
            <BriefcaseMedical size={16} style={{ color: '#0B63CE', flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
            <span><strong>Experience:</strong> {doctor.experience_years} Years</span>
          </div>
          <div className="doctor-meta-row">
            <Clock size={16} style={{ color: '#0B63CE', flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
            <span><strong>Availability:</strong> {doctor.availability}</span>
          </div>
        </div>

        <p style={{ margin: '0.25rem 0 0', fontSize: '0.88rem', color: '#475569' }}>
          {doctor.consultation_details}
        </p>

        {showBookButton && (
          <div className="doctor-card-footer">
            <span style={{ fontWeight: 700, color: '#0A2A52', fontSize: '0.92rem' }}>
              Fee: ${Number(doctor.consultation_fee || 120).toFixed(0)}
            </span>
            <Link
              to={`/book-appointment?doctorId=${doctor.id}`}
              className="btn btn-primary btn-sm"
            >
              <CalendarPlus size={15} aria-hidden="true" />
              Book Appointment
            </Link>
          </div>
        )}
      </div>
    </article>
  );
}

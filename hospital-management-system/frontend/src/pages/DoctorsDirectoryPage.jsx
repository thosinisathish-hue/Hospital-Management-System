import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { apiRequest } from '../api/client';
import DoctorCard from '../components/DoctorCard';
import AlertMessage from '../components/AlertMessage';

export default function DoctorsDirectoryPage() {
  const [doctors, setDoctors] = useState([]);
  const [specializations, setSpecializations] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedSpec, setSelectedSpec] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);

    const params = new URLSearchParams();
    if (search.trim()) params.set('search', search.trim());
    if (selectedSpec !== 'All') params.set('specialization', selectedSpec);

    apiRequest(`/doctors?${params.toString()}`)
      .then((data) => {
        if (!active) return;
        setDoctors(data.doctors || []);
        if (data.specializations?.length) {
          setSpecializations(data.specializations);
        }
        setError('');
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
  }, [search, selectedSpec]);

  return (
    <div>
      <section className="page-banner">
        <div className="container">
          <h1>Doctors Directory</h1>
          <p>Find qualified MediCare specialists by name, department, or clinical expertise.</p>
        </div>
      </section>

      <section className="page-section">
        <div className="container">
          <search>
            <div className="filter-toolbar">
              <div className="search-box">
                <Search size={18} className="search-box-icon" aria-hidden="true" />
                <label htmlFor="doctor-search" className="visually-hidden">
                  Search doctors by name or specialization
                </label>
                <input
                  id="doctor-search"
                  type="search"
                  className="form-control"
                  placeholder="Search doctor name, specialty, qualification..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <div className="chips-row" role="group" aria-label="Filter by specialization">
                {['All', ...specializations].map((spec) => (
                  <button
                    key={spec}
                    type="button"
                    className={`chip-btn ${selectedSpec === spec ? 'is-active' : ''}`}
                    aria-pressed={selectedSpec === spec}
                    onClick={() => setSelectedSpec(spec)}
                  >
                    {spec}
                  </button>
                ))}
              </div>
            </div>
          </search>

          <AlertMessage type="error" message={error} />

          {loading ? (
            <div className="spinner-box" role="status">
              <div className="spinner" aria-hidden="true" />
              <span>Loading specialists...</span>
            </div>
          ) : doctors.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '2.5rem' }}>
              <h2 style={{ margin: '0 0 0.5rem', color: '#0A2A52' }}>No Matching Doctors Found</h2>
              <p style={{ margin: '0 0 1rem', color: '#475569' }}>
                Try clearing your search filter or choosing another specialization.
              </p>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setSearch('');
                  setSelectedSpec('All');
                }}
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid-3">
              {doctors.map((doctor) => (
                <DoctorCard key={doctor.id} doctor={doctor} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Save, KeyRound, Eye, EyeOff } from 'lucide-react';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';
import AlertMessage from '../components/AlertMessage';

export default function MyProfilePage() {
  const { refreshUser } = useAuth();

  const [profile, setProfile] = useState({
    full_name: '',
    email: '',
    phone: '',
    dob: '',
    gender: 'Female',
    address: '',
  });
  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState('');
  const [profileSuccess, setProfileSuccess] = useState('');

  const [passwords, setPasswords] = useState({
    current_password: '',
    new_password: '',
    confirm_password: '',
  });
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [savingPass, setSavingPass] = useState(false);
  const [passError, setPassError] = useState('');
  const [passSuccess, setPassSuccess] = useState('');

  useEffect(() => {
    let active = true;
    apiRequest('/patients/profile')
      .then((data) => {
        if (!active || !data.patient) return;
        setProfile({
          full_name: data.patient.full_name || '',
          email: data.patient.email || '',
          phone: data.patient.phone || '',
          dob: data.patient.dob || '',
          gender: data.patient.gender || 'Female',
          address: data.patient.address || '',
        });
      })
      .catch((err) => {
        if (active) setProfileError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileError('');
    setProfileSuccess('');

    if (profile.full_name.trim().length < 2 || profile.phone.trim().length < 7 || !profile.dob || profile.address.trim().length < 5) {
      setProfileError('Please fill out all required profile fields accurately.');
      return;
    }

    setSavingProfile(true);
    try {
      const data = await apiRequest('/patients/profile', {
        method: 'PUT',
        body: JSON.stringify({
          full_name: profile.full_name.trim(),
          phone: profile.phone.trim(),
          dob: profile.dob,
          gender: profile.gender,
          address: profile.address.trim(),
        }),
      });
      setProfileSuccess(data.message || 'Profile updated successfully.');
      await refreshUser();
    } catch (err) {
      setProfileError(err.message);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    setPassError('');
    setPassSuccess('');

    if (!passwords.current_password || !passwords.new_password || !passwords.confirm_password) {
      setPassError('Please complete all password fields.');
      return;
    }
    if (passwords.new_password.length < 6) {
      setPassError('New password must be at least 6 characters.');
      return;
    }
    if (passwords.new_password !== passwords.confirm_password) {
      setPassError('New password and confirmation do not match.');
      return;
    }

    setSavingPass(true);
    try {
      const data = await apiRequest('/patients/password', {
        method: 'PUT',
        body: JSON.stringify(passwords),
      });
      setPassSuccess(data.message || 'Password updated successfully.');
      setPasswords({ current_password: '', new_password: '', confirm_password: '' });
    } catch (err) {
      setPassError(err.message);
    } finally {
      setSavingPass(false);
    }
  };

  return (
    <div>
      <section className="page-banner">
        <div className="container">
          <h1>My Profile</h1>
          <p>View and update your personal details and account password.</p>
        </div>
      </section>

      <section className="page-section">
        <div className="container">
          {loading ? (
            <div className="spinner-box" role="status">
              <div className="spinner" aria-hidden="true" />
              <span>Loading your profile...</span>
            </div>
          ) : (
            <div className="grid-2" style={{ alignItems: 'start' }}>
              <div className="card">
                <h2 style={{ margin: '0 0 1.15rem', color: '#0A2A52' }}>Personal Information</h2>
                <AlertMessage type="error" message={profileError} />
                <AlertMessage type="success" message={profileSuccess} />

                <form onSubmit={handleSaveProfile} noValidate>
                  <div className="form-group">
                    <label htmlFor="prof-name">
                      Full Name <span className="required-mark" aria-hidden="true">*</span>
                    </label>
                    <input
                      id="prof-name"
                      type="text"
                      className="form-control"
                      autoComplete="name"
                      required
                      value={profile.full_name}
                      onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="prof-email">Email Address</label>
                    <input
                      id="prof-email"
                      type="email"
                      className="form-control"
                      value={profile.email}
                      disabled
                      style={{ background: '#f1f5f9', cursor: 'not-allowed' }}
                    />
                    <span className="field-hint">Email address is your login identifier and cannot be changed.</span>
                  </div>

                  <div className="form-grid">
                    <div className="form-group">
                      <label htmlFor="prof-phone">
                        Phone Number <span className="required-mark" aria-hidden="true">*</span>
                      </label>
                      <input
                        id="prof-phone"
                        type="tel"
                        className="form-control"
                        autoComplete="tel"
                        required
                        value={profile.phone}
                        onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="prof-dob">
                        Date of Birth <span className="required-mark" aria-hidden="true">*</span>
                      </label>
                      <input
                        id="prof-dob"
                        type="date"
                        className="form-control"
                        autoComplete="bday"
                        required
                        value={profile.dob}
                        onChange={(e) => setProfile({ ...profile, dob: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label htmlFor="prof-gender">
                      Gender <span className="required-mark" aria-hidden="true">*</span>
                    </label>
                    <select
                      id="prof-gender"
                      className="form-control"
                      value={profile.gender}
                      onChange={(e) => setProfile({ ...profile, gender: e.target.value })}
                    >
                      <option value="Female">Female</option>
                      <option value="Male">Male</option>
                      <option value="Other">Other</option>
                      <option value="Prefer not to say">Prefer not to say</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label htmlFor="prof-address">
                      Address <span className="required-mark" aria-hidden="true">*</span>
                    </label>
                    <textarea
                      id="prof-address"
                      className="form-control"
                      autoComplete="street-address"
                      rows={2}
                      required
                      value={profile.address}
                      onChange={(e) => setProfile({ ...profile, address: e.target.value })}
                    />
                  </div>

                  <button type="submit" className="btn btn-primary" disabled={savingProfile}>
                    <Save size={18} aria-hidden="true" />
                    {savingProfile ? 'Saving Changes...' : 'Save Changes'}
                  </button>
                </form>
              </div>

              <div className="card">
                <h2 style={{ margin: '0 0 1.15rem', color: '#0A2A52' }}>Update Password</h2>
                <AlertMessage type="error" message={passError} />
                <AlertMessage type="success" message={passSuccess} />

                <form onSubmit={handleUpdatePassword} noValidate>
                  <div className="form-group">
                    <label htmlFor="cur-pass">
                      Current Password <span className="required-mark" aria-hidden="true">*</span>
                    </label>
                    <div className="password-wrap">
                      <input
                        id="cur-pass"
                        type={showCurrent ? 'text' : 'password'}
                        className="form-control"
                        autoComplete="current-password"
                        required
                        value={passwords.current_password}
                        onChange={(e) => setPasswords({ ...passwords, current_password: e.target.value })}
                      />
                      <button
                        type="button"
                        className="password-toggle"
                        aria-pressed={showCurrent}
                        aria-label={showCurrent ? 'Hide current password' : 'Show current password'}
                        onClick={() => setShowCurrent((v) => !v)}
                      >
                        {showCurrent ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
                      </button>
                    </div>
                  </div>

                  <div className="form-group">
                    <label htmlFor="new-pass">
                      New Password <span className="required-mark" aria-hidden="true">*</span>
                    </label>
                    <div className="password-wrap">
                      <input
                        id="new-pass"
                        type={showNew ? 'text' : 'password'}
                        className="form-control"
                        autoComplete="new-password"
                        minLength={6}
                        required
                        value={passwords.new_password}
                        onChange={(e) => setPasswords({ ...passwords, new_password: e.target.value })}
                      />
                      <button
                        type="button"
                        className="password-toggle"
                        aria-pressed={showNew}
                        aria-label={showNew ? 'Hide new password' : 'Show new password'}
                        onClick={() => setShowNew((v) => !v)}
                      >
                        {showNew ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
                      </button>
                    </div>
                    <span className="field-hint">At least 6 characters.</span>
                  </div>

                  <div className="form-group">
                    <label htmlFor="conf-new-pass">
                      Confirm New Password <span className="required-mark" aria-hidden="true">*</span>
                    </label>
                    <input
                      id="conf-new-pass"
                      type="password"
                      className="form-control"
                      autoComplete="new-password"
                      required
                      value={passwords.confirm_password}
                      onChange={(e) => setPasswords({ ...passwords, confirm_password: e.target.value })}
                    />
                  </div>

                  <button type="submit" className="btn btn-secondary" disabled={savingPass}>
                    <KeyRound size={18} aria-hidden="true" />
                    {savingPass ? 'Updating Password...' : 'Update Password'}
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

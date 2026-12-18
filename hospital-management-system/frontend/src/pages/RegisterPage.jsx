import { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import AlertMessage from '../components/AlertMessage';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const formRef = useRef(null);

  const [form, setForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    dob: '',
    gender: '',
    address: '',
    password: '',
    confirm_password: '',
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const validateField = (name, value, currentForm = form) => {
    const val = String(value || '').trim();
    switch (name) {
      case 'full_name':
        if (val.length < 2) return 'Full name must be at least 2 characters.';
        return '';
      case 'email':
        if (!EMAIL_REGEX.test(val)) return 'Please enter a valid email address.';
        return '';
      case 'phone':
        if (val.length < 7) return 'Please enter a valid phone number.';
        return '';
      case 'dob':
        if (!val) return 'Date of birth is required.';
        return '';
      case 'gender':
        if (!val) return 'Please select your gender.';
        return '';
      case 'address':
        if (val.length < 5) return 'Please enter your complete residential address.';
        return '';
      case 'password':
        if (String(value || '').length < 6) return 'Password must be at least 6 characters.';
        return '';
      case 'confirm_password':
        if (value !== currentForm.password) return 'Passwords do not match.';
        return '';
      default:
        return '';
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    const nextForm = { ...form, [name]: value };
    setForm(nextForm);
    setServerError('');

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: validateField(name, value, nextForm) }));
    }
    if (name === 'password' && errors.confirm_password) {
      setErrors((prev) => ({
        ...prev,
        confirm_password: validateField('confirm_password', nextForm.confirm_password, nextForm),
      }));
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    if (!value && !errors[name]) return;
    setErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    const nextErrors = {};
    Object.keys(form).forEach((key) => {
      const msg = validateField(key, form[key]);
      if (msg) nextErrors[key] = msg;
    });

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      const firstInvalidKey = Object.keys(nextErrors)[0];
      const el = formRef.current?.querySelector(`[name="${firstInvalidKey}"]`);
      el?.focus();
      return;
    }

    setSubmitting(true);
    try {
      await register(form);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setServerError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <section className="page-banner">
        <div className="container">
          <h1>Patient Registration</h1>
          <p>Create your MediCare patient account to book appointments and access your portal.</p>
        </div>
      </section>

      <section className="page-section">
        <div className="container">
          <div className="card form-card">
            <h2 style={{ margin: '0 0 0.35rem', color: '#0A2A52' }}>Create Your Patient Account</h2>
            <p style={{ margin: '0 0 1.5rem', color: '#475569', fontSize: '0.94rem' }}>
              Already registered? <Link to="/login">Sign in to Patient Portal</Link>
            </p>

            <AlertMessage type="error" message={serverError} />

            <form ref={formRef} onSubmit={handleSubmit} noValidate>
              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="reg-name">
                    Full Name <span className="required-mark" aria-hidden="true">*</span>
                  </label>
                  <input
                    id="reg-name"
                    name="full_name"
                    type="text"
                    className="form-control"
                    autoComplete="name"
                    required
                    value={form.full_name}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    aria-invalid={Boolean(errors.full_name)}
                    aria-describedby={errors.full_name ? 'err-full_name' : undefined}
                  />
                  {errors.full_name && <span id="err-full_name" className="field-error">{errors.full_name}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="reg-email">
                    Email Address <span className="required-mark" aria-hidden="true">*</span>
                  </label>
                  <input
                    id="reg-email"
                    name="email"
                    type="email"
                    className="form-control"
                    autoComplete="email"
                    autoCapitalize="none"
                    spellCheck={false}
                    required
                    value={form.email}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'err-email' : undefined}
                  />
                  {errors.email && <span id="err-email" className="field-error">{errors.email}</span>}
                </div>
              </div>

              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="reg-phone">
                    Phone Number <span className="required-mark" aria-hidden="true">*</span>
                  </label>
                  <input
                    id="reg-phone"
                    name="phone"
                    type="tel"
                    className="form-control"
                    autoComplete="tel"
                    placeholder="+1 (555) 123-4567"
                    required
                    value={form.phone}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    aria-invalid={Boolean(errors.phone)}
                    aria-describedby={errors.phone ? 'err-phone' : undefined}
                  />
                  {errors.phone && <span id="err-phone" className="field-error">{errors.phone}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="reg-dob">
                    Date of Birth <span className="required-mark" aria-hidden="true">*</span>
                  </label>
                  <input
                    id="reg-dob"
                    name="dob"
                    type="date"
                    className="form-control"
                    autoComplete="bday"
                    max={new Date().toISOString().split('T')[0]}
                    required
                    value={form.dob}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    aria-invalid={Boolean(errors.dob)}
                    aria-describedby={errors.dob ? 'err-dob' : undefined}
                  />
                  {errors.dob && <span id="err-dob" className="field-error">{errors.dob}</span>}
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="reg-gender">
                  Gender <span className="required-mark" aria-hidden="true">*</span>
                </label>
                <select
                  id="reg-gender"
                  name="gender"
                  className="form-control"
                  required
                  value={form.gender}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  aria-invalid={Boolean(errors.gender)}
                  aria-describedby={errors.gender ? 'err-gender' : undefined}
                >
                  <option value="">Select gender</option>
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Other">Other</option>
                  <option value="Prefer not to say">Prefer not to say</option>
                </select>
                {errors.gender && <span id="err-gender" className="field-error">{errors.gender}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="reg-address">
                  Residential Address <span className="required-mark" aria-hidden="true">*</span>
                </label>
                <textarea
                  id="reg-address"
                  name="address"
                  className="form-control"
                  autoComplete="street-address"
                  rows={2}
                  required
                  value={form.address}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  aria-invalid={Boolean(errors.address)}
                  aria-describedby={errors.address ? 'err-address' : undefined}
                />
                {errors.address && <span id="err-address" className="field-error">{errors.address}</span>}
              </div>

              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="reg-password">
                    Password <span className="required-mark" aria-hidden="true">*</span>
                  </label>
                  <div className="password-wrap">
                    <input
                      id="reg-password"
                      name="password"
                      type={showPass ? 'text' : 'password'}
                      className="form-control"
                      autoComplete="new-password"
                      minLength={6}
                      required
                      value={form.password}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      aria-invalid={Boolean(errors.password)}
                      aria-describedby="reg-pass-hint"
                    />
                    <button
                      type="button"
                      className="password-toggle"
                      aria-pressed={showPass}
                      aria-label={showPass ? 'Hide password' : 'Show password'}
                      onClick={() => setShowPass((v) => !v)}
                    >
                      {showPass ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
                    </button>
                  </div>
                  <span id="reg-pass-hint" className="field-hint">Minimum 6 characters.</span>
                  {errors.password && <span className="field-error">{errors.password}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="reg-confirm">
                    Confirm Password <span className="required-mark" aria-hidden="true">*</span>
                  </label>
                  <div className="password-wrap">
                    <input
                      id="reg-confirm"
                      name="confirm_password"
                      type={showConfirm ? 'text' : 'password'}
                      className="form-control"
                      autoComplete="new-password"
                      required
                      value={form.confirm_password}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      aria-invalid={Boolean(errors.confirm_password)}
                      aria-describedby={errors.confirm_password ? 'err-confirm' : undefined}
                    />
                    <button
                      type="button"
                      className="password-toggle"
                      aria-pressed={showConfirm}
                      aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                      onClick={() => setShowConfirm((v) => !v)}
                    >
                      {showConfirm ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
                    </button>
                  </div>
                  {errors.confirm_password && (
                    <span id="err-confirm" className="field-error">{errors.confirm_password}</span>
                  )}
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-lg"
                style={{ width: '100%', marginTop: '0.5rem' }}
                disabled={submitting}
              >
                <UserPlus size={19} aria-hidden="true" />
                {submitting ? 'Creating Account...' : 'Register Patient Account'}
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}

import { useState, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import AlertMessage from '../components/AlertMessage';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const formRef = useRef(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const redirectTo = location.state?.from || '/dashboard';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter both your email address and password.');
      formRef.current?.querySelector('input')?.focus();
      return;
    }

    setSubmitting(true);
    try {
      await login({ email: email.trim(), password, role: 'patient' });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemoPatient = () => {
    setEmail('patient@medicare-demo.example');
    setPassword('Patient@123');
    setError('');
  };

  return (
    <div>
      <section className="page-banner">
        <div className="container">
          <h1>Patient Login</h1>
          <p>Sign in to view your appointments, medical records, and profile.</p>
        </div>
      </section>

      <section className="page-section">
        <div className="container">
          <div className="card form-card-narrow">
            <h2 style={{ margin: '0 0 0.35rem', color: '#0A2A52' }}>Welcome Back</h2>
            <p style={{ margin: '0 0 1.4rem', color: '#475569', fontSize: '0.94rem' }}>
              New patient? <Link to="/register">Register for an account</Link>
            </p>

            <AlertMessage type="error" message={error} />

            <form ref={formRef} onSubmit={handleSubmit} noValidate>
              <div className="form-group">
                <label htmlFor="login-email">
                  Email Address <span className="required-mark" aria-hidden="true">*</span>
                </label>
                <input
                  id="login-email"
                  name="email"
                  type="email"
                  className="form-control"
                  autoComplete="username"
                  autoCapitalize="none"
                  spellCheck={false}
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError('');
                  }}
                />
              </div>

              <div className="form-group">
                <label htmlFor="login-password">
                  Password <span className="required-mark" aria-hidden="true">*</span>
                </label>
                <div className="password-wrap">
                  <input
                    id="login-password"
                    name="password"
                    type={showPass ? 'text' : 'password'}
                    className="form-control"
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setError('');
                    }}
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
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-lg"
                style={{ width: '100%' }}
                disabled={submitting}
              >
                <LogIn size={19} aria-hidden="true" />
                {submitting ? 'Signing In...' : 'Login to Patient Dashboard'}
              </button>
            </form>

            <div className="demo-box">
              <strong style={{ display: 'block', color: '#0A2A52', marginBottom: '0.35rem' }}>
                Demo Patient Account (For Testing)
              </strong>
              <div>Email: <code>patient@medicare-demo.example</code></div>
              <div>Password: <code>Patient@123</code></div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                style={{ marginTop: '0.65rem' }}
                onClick={fillDemoPatient}
              >
                Fill Demo Patient Credentials
              </button>
            </div>

            <p style={{ margin: '1.15rem 0 0', textAlign: 'center', fontSize: '0.9rem', color: '#475569' }}>
              Hospital Administrator? <Link to="/admin">Go to Admin Login</Link>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

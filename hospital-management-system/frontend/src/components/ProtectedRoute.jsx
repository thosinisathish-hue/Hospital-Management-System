import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, role = 'patient' }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="spinner-box" role="status" aria-live="polite">
        <div className="spinner" aria-hidden="true" />
        <span>Verifying session...</span>
      </div>
    );
  }

  if (!user) {
    return (
      <Navigate
        to={role === 'admin' ? '/admin' : '/login'}
        state={{ from: location.pathname + location.search }}
        replace
      />
    );
  }

  if (role && user.role !== role) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} replace />;
  }

  return children;
}

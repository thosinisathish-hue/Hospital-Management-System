import { AlertCircle, CheckCircle2, Info } from 'lucide-react';

export default function AlertMessage({ type = 'info', message }) {
  if (!message) return null;

  const icons = {
    error: AlertCircle,
    success: CheckCircle2,
    info: Info,
  };
  const Icon = icons[type] || Info;

  return (
    <div
      className={`alert alert-${type}`}
      role={type === 'error' ? 'alert' : 'status'}
      aria-live="polite"
    >
      <Icon size={19} style={{ flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}

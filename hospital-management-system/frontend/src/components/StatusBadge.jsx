import { CheckCircle2, Clock, XCircle, CalendarCheck2 } from 'lucide-react';

export default function StatusBadge({ status }) {
  const map = {
    Pending: { className: 'status-pending', Icon: Clock },
    Confirmed: { className: 'status-confirmed', Icon: CalendarCheck2 },
    Completed: { className: 'status-completed', Icon: CheckCircle2 },
    Cancelled: { className: 'status-cancelled', Icon: XCircle },
  };

  const cfg = map[status] || map.Pending;
  const Icon = cfg.Icon;

  return (
    <span className={`status-badge ${cfg.className}`}>
      <Icon size={13} aria-hidden="true" />
      {status}
    </span>
  );
}

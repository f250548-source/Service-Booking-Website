const statusStyles = {
  pending: 'bg-status-pending/20 text-status-pending border-status-pending/40',
  confirmed: 'bg-status-confirmed/20 text-status-confirmed border-status-confirmed/40',
  completed: 'bg-status-completed/20 text-status-completed border-status-completed/40',
  cancelled: 'bg-status-cancelled/20 text-status-cancelled border-status-cancelled/40',
};

export default function StatusPill({ status = 'pending', className = '' }) {
  const normalized = status?.toLowerCase() || 'pending';
  const styles = statusStyles[normalized] || statusStyles.pending;

  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-sm font-medium capitalize ${styles} ${className}`}
    >
      {normalized}
    </span>
  );
}

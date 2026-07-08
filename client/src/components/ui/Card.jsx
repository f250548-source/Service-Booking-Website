export default function Card({ className = '', children, ...props }) {
  return (
    <div
      className={`bg-noir-surface border border-noir-border rounded-lg shadow-lg shadow-black/40 p-6 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function KpiCard({ label, value, className = '' }) {
  return (
    <Card className={className}>
      <p className="text-xs font-medium text-gold-light uppercase tracking-wider">{label}</p>
      <p className="mt-2 text-3xl font-bold text-electric">{value}</p>
    </Card>
  );
}

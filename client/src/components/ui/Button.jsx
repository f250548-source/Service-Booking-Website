const variants = {
  primary:
    'bg-gradient-to-r from-gold to-gold-light text-noir-bg font-semibold hover:brightness-110 transition',
  electric:
    'bg-electric text-noir-bg font-semibold hover:brightness-110 transition',
  ghost:
    'border border-gold text-gold-light bg-transparent hover:bg-gold/10 transition',
  danger:
    'border border-status-cancelled/40 text-status-cancelled bg-status-cancelled/10 hover:bg-status-cancelled/20 transition',
};

const sizes = {
  sm: 'px-3 py-1.5 text-xs rounded-md',
  md: 'px-4 py-2 text-sm rounded-lg',
  lg: 'px-6 py-3 text-sm rounded-lg',
  xl: 'px-6 py-4 text-xs rounded-xl uppercase tracking-widest',
};

export default function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...props
}) {
  return (
    <button
      className={`inline-flex items-center justify-center font-body disabled:cursor-not-allowed disabled:opacity-50 active:scale-[0.98] ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

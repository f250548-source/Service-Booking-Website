const fieldClass =
  'w-full bg-noir-surfaceAlt border border-noir-border text-text-primary rounded-md px-4 py-3 text-sm font-body placeholder:text-text-secondary outline-none transition focus:border-gold focus:ring-1 focus:ring-gold hover:border-noir-border/80 disabled:cursor-not-allowed disabled:opacity-50';

export function Label({ htmlFor, className = '', children }) {
  return (
    <label
      htmlFor={htmlFor}
      className={`mb-1.5 block text-xs font-medium uppercase tracking-widest text-text-secondary ${className}`}
    >
      {children}
    </label>
  );
}

export default function Input({ className = '', ...props }) {
  return <input className={`${fieldClass} ${className}`} {...props} />;
}

export function Select({ className = '', children, ...props }) {
  return (
    <select className={`${fieldClass} ${className}`} {...props}>
      {children}
    </select>
  );
}

export function Textarea({ className = '', ...props }) {
  return <textarea className={`${fieldClass} resize-none ${className}`} {...props} />;
}

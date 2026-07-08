import { useEffect, useState } from 'react';

export default function NavBar({ pathname, onNavigate }) {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [userRole, setUserRole] = useState('customer');

  useEffect(() => {
    setToken(localStorage.getItem('token'));
    try {
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      setUserRole(user.role || 'customer');
    } catch {
      setUserRole('customer');
    }
  }, [pathname]);

  const isLoggedIn = !!token;
  const isManager = userRole === 'admin' || userRole === 'manager';

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUserRole('customer');
    onNavigate('/login');
  };

  const navLinkClass = (path) => {
    const isActive = pathname === path;
    return `relative px-3 py-2 text-xs font-semibold uppercase tracking-widest transition-colors cursor-pointer ${
      isActive
        ? 'text-gold-light border-b-2 border-gold'
        : 'text-text-secondary hover:text-gold-light border-b-2 border-transparent'
    }`;
  };

  const NavLink = ({ href, children }) => (
    <a
      href={href}
      onClick={(e) => {
        e.preventDefault();
        onNavigate(href);
      }}
      className={navLinkClass(href)}
    >
      {children}
    </a>
  );

  return (
    <nav className="sticky top-0 z-50 bg-noir-bg border-b border-noir-border backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="flex items-center gap-2 transition-opacity hover:opacity-80"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-r from-gold to-gold-light">
            <svg className="h-4 w-4 text-noir-bg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <span className="font-heading text-sm font-semibold text-gold-light">BookingSystem</span>
        </button>

        <div className="flex items-center gap-4">
          {isLoggedIn ? (
            <>
              <NavLink href="/dashboard">Dashboard</NavLink>
              <NavLink href="/book">Book</NavLink>
              {isManager && (
                <>
                  <NavLink href="/dashboard/services">Services</NavLink>
                  <NavLink href="/dashboard/staff">Staff</NavLink>
                </>
              )}
              <button
                type="button"
                onClick={handleLogout}
                className="px-3 py-2 text-xs font-semibold uppercase tracking-widest text-text-secondary transition-colors hover:text-gold-light"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink href="/login">Login</NavLink>
              <NavLink href="/register">Register</NavLink>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export function TabNav({ tabs, activePath, onNavigate, className = '' }) {
  return (
    <div className={`mb-8 flex gap-2 border-b border-noir-border ${className}`}>
      {tabs.map(({ href, label }) => {
        const isActive = activePath === href;
        return (
          <button
            key={href}
            type="button"
            onClick={() => onNavigate(href)}
            className={`px-4 py-3 text-sm font-semibold uppercase tracking-wider transition-all border-b-2 -mb-px ${
              isActive
                ? 'border-gold text-gold-light'
                : 'border-transparent text-text-secondary hover:text-gold-light'
            }`}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}

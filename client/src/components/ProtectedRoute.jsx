import { useEffect, useState } from 'react';
import Button from './ui/Button';

export default function ProtectedRoute({ children, allowedRoles = [] }) {
  const [authorized, setAuthorized] = useState(false);
  const [accessDenied, setAccessDenied] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');

    if (!token) {
      window.location.href = '/login';
      return;
    }

    if (allowedRoles.length > 0) {
      try {
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        const userRole = user.role;

        if (!allowedRoles.includes(userRole)) {
          setAccessDenied(true);
          return;
        }
      } catch {
        setAccessDenied(true);
        return;
      }
    }

    setAuthorized(true);
  }, [allowedRoles]);

  if (accessDenied) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-noir-bg px-4">
        <div className="animate-slide-up max-w-md text-center">
          <div className="mx-auto mb-6 flex h-32 w-32 items-center justify-center rounded-full bg-status-cancelled/10 border border-status-cancelled/30">
            <svg
              className="h-16 w-16 text-status-cancelled"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
              />
            </svg>
          </div>
          <h1 className="text-3xl font-heading font-bold">Access Denied</h1>
          <p className="mt-3 text-text-secondary">
            You don't have permission to access this page. Please contact your administrator if you believe this is an error.
          </p>
          <Button
            onClick={() => (window.location.href = '/')}
            className="mt-8"
          >
            Go Back Home
          </Button>
        </div>
      </div>
    );
  }

  if (!authorized) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-noir-bg">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-noir-border border-t-gold" />
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      {children}
    </div>
  );
}

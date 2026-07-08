import { useEffect, useState } from 'react';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import BookAppointment from './pages/BookAppointment';
import ProtectedRoute from './components/ProtectedRoute';
import NavBar from './components/ui/NavBar';
import Button from './components/ui/Button';
import Card from './components/ui/Card';

function LandingPage({ onNavigate }) {
  const isLoggedIn = !!localStorage.getItem('token');

  return (
    <div className="relative overflow-hidden w-full bg-noir-bg">
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <div className="absolute -left-32 top-0 h-[500px] w-[500px] rounded-full bg-gold/5 blur-[140px] animate-pulse duration-[8000ms]" />
        <div className="absolute -right-32 top-1/4 h-[400px] w-[400px] rounded-full bg-electric/5 blur-[120px] animate-pulse duration-[6000ms]" />
      </div>

      <section className="relative z-10 px-4 pt-24 pb-16 sm:pt-32 sm:pb-24 lg:pt-40">
        <div className="mx-auto max-w-4xl text-center">
          <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-4 py-1.5 text-[10px] font-semibold uppercase tracking-widest text-gold-light transition-colors duration-300 hover:bg-gold/20">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold-light opacity-75" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-gold-light" />
            </span>
            Modern booking, simplified
          </div>

          <h1 className="text-4xl font-heading font-bold tracking-tight sm:text-6xl lg:text-7xl leading-[1.1]">
            Book appointments with{' '}
            <span className="text-electric">confidence</span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-sm sm:text-base leading-relaxed text-text-secondary font-body tracking-wide">
            A polished, intuitive platform to schedule services, manage your calendar, and stay
            organized — built for speed and designed for absolute execution.
          </p>

          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row px-4">
            {isLoggedIn ? (
              <>
                <Button size="xl" onClick={() => onNavigate('/dashboard')}>
                  Go to Dashboard
                </Button>
                <Button variant="ghost" size="xl" onClick={() => onNavigate('/book')}>
                  Book Now
                </Button>
              </>
            ) : (
              <>
                <Button size="xl" onClick={() => onNavigate('/register')}>
                  Get Started Free
                </Button>
                <Button variant="ghost" size="xl" onClick={() => onNavigate('/login')}>
                  Sign In
                </Button>
              </>
            )}
          </div>
        </div>
      </section>

      <section className="relative z-10 border-t border-noir-border bg-noir-surface/50 px-4 py-20">
        <div className="mx-auto grid max-w-5xl gap-6 sm:grid-cols-3">
          {[
            {
              title: 'Easy Scheduling',
              desc: 'Pick a service, choose your slot, and confirm in seconds.',
              icon: (
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              ),
            },
            {
              title: 'Smart Dashboard',
              desc: 'View upcoming appointments and manage cancellations effortlessly.',
              icon: (
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              ),
            },
            {
              title: 'Secure Access',
              desc: 'JWT-powered sessions keep your account safe and always ready.',
              icon: (
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              ),
            },
          ].map((feature) => (
            <Card
              key={feature.title}
              className="group transition-all duration-200 hover:-translate-y-1 hover:border-gold/40 p-8"
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-r from-gold to-gold-light text-noir-bg group-hover:brightness-110 transition-all duration-200">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  {feature.icon}
                </svg>
              </div>
              <h3 className="text-sm font-heading font-semibold uppercase tracking-wider">{feature.title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-text-secondary group-hover:text-text-primary transition-colors duration-200">{feature.desc}</p>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}

export default function App() {
  const [pathname, setPathname] = useState(window.location.pathname);

  const handleNavigate = (path) => {
    setPathname(path);
    window.history.pushState({}, '', path);
  };

  useEffect(() => {
    const onPopState = () => setPathname(window.location.pathname);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const renderRoute = () => {
    switch (pathname) {
      case '/':
        return <LandingPage onNavigate={handleNavigate} />;
      case '/login':
        return <Login onNavigate={handleNavigate} />;
      case '/register':
        return <Register onNavigate={handleNavigate} />;
      case '/dashboard':
      case '/dashboard/services':
      case '/dashboard/staff':
        return (
          <ProtectedRoute>
            <Dashboard onNavigate={handleNavigate} />
          </ProtectedRoute>
        );
      case '/book':
        return (
          <ProtectedRoute>
            <BookAppointment onNavigate={handleNavigate} />
          </ProtectedRoute>
        );
      default:
        return <LandingPage onNavigate={handleNavigate} />;
    }
  };

  return (
    <div className="min-h-screen bg-noir-bg font-body text-text-primary">
      <NavBar pathname={pathname} onNavigate={handleNavigate} />
      <main>{renderRoute()}</main>
    </div>
  );
}

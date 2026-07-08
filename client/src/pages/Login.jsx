import { useState } from 'react';
import axios from 'axios';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Input, { Label } from '../components/ui/Input';

const API_URL = 'http://localhost:5000';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [shake, setShake] = useState(false);

  const triggerShake = () => {
    setShake(true);
    setTimeout(() => setShake(false), 500);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await axios.post(`${API_URL}/api/auth/login`, { email, password });

      if (res.data.success) {
        localStorage.setItem('token', res.data.token);
        localStorage.setItem('user', JSON.stringify(res.data.data));
        window.location.href = '/dashboard';
        return;
      }

      setError(res.data.message || 'Login failed. Please try again.');
      triggerShake();
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong. Please try again.');
      triggerShake();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-[calc(100vh-4rem)] items-center justify-center overflow-hidden bg-noir-bg px-4 py-12">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-24 top-20 h-72 w-72 rounded-full bg-gold/5 blur-3xl" />
        <div className="absolute -right-16 bottom-16 h-80 w-80 rounded-full bg-electric/5 blur-3xl" />
      </div>

      <div className="relative grid w-full max-w-5xl overflow-hidden rounded-3xl border border-noir-border bg-noir-surface shadow-2xl shadow-black/60 lg:grid-cols-2">
        <div className="hidden flex-col justify-between border-r border-noir-border bg-noir-surfaceAlt p-10 lg:flex">
          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold/10 px-4 py-1.5 text-[10px] font-semibold uppercase tracking-widest text-gold-light">
              <span className="h-1.5 w-1.5 rounded-full bg-gold animate-pulse" />
              Booking System
            </div>
            <h1 className="text-4xl font-heading font-bold tracking-tight leading-[1.15]">
              Welcome back to your schedule
            </h1>
            <p className="mt-4 max-w-sm text-xs font-medium tracking-wide leading-relaxed text-text-secondary">
              Manage appointments, book services, and stay on top of your day — all in one polished workspace.
            </p>
          </div>

          <div className="space-y-3 text-xs font-semibold uppercase tracking-wider text-text-secondary">
            <p className="flex items-center gap-2.5">
              <span className="flex h-5 w-5 items-center justify-center rounded-lg border border-noir-border bg-noir-bg text-gold text-[10px]">✓</span>
              Secure JWT session handling
            </p>
            <p className="flex items-center gap-2.5">
              <span className="flex h-5 w-5 items-center justify-center rounded-lg border border-noir-border bg-noir-bg text-gold text-[10px]">✓</span>
              Real-time booking management
            </p>
          </div>
        </div>

        <Card className="rounded-none border-0 shadow-none p-8 sm:p-10">
          <div className="mb-8">
            <h2 className="text-2xl font-heading font-bold tracking-tight">Sign in</h2>
            <p className="mt-1 text-xs font-medium tracking-wide text-text-secondary">
              Enter your credentials to access your dashboard.
            </p>
          </div>

          {error && (
            <div
              className={`mb-6 rounded-xl border border-status-cancelled/40 bg-status-cancelled/10 px-4 py-3 text-xs font-semibold uppercase tracking-wider text-status-cancelled ${shake ? 'animate-shake' : ''}`}
              role="alert"
            >
              ✕ {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <Label htmlFor="email">Email address</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="you@example.com"
              />
            </div>

            <div>
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                  className="pr-24"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-xs font-semibold uppercase tracking-wider text-gold-light transition-colors hover:bg-gold/10 cursor-pointer"
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            <Button type="submit" disabled={loading} size="xl" className="w-full mt-2">
              {loading ? (
                <span className="inline-flex items-center justify-center gap-2">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-noir-bg/30 border-t-noir-bg" />
                  Authenticating Session...
                </span>
              ) : (
                'Sign in'
              )}
            </Button>
          </form>

          <p className="mt-8 text-center text-xs font-medium tracking-wide text-text-secondary">
            Don&apos;t have an account?{' '}
            <a
              href="/register"
              className="font-semibold text-gold-light transition-colors hover:text-gold"
            >
              Create one
            </a>
          </p>
        </Card>
      </div>
    </div>
  );
}

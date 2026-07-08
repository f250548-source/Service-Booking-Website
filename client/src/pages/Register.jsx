import { useState } from 'react';
import axios from 'axios';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Input, { Label } from '../components/ui/Input';

const API_URL = 'http://localhost:5000';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [shake, setShake] = useState(false);

  const triggerShake = () => {
    setShake(true);
    setTimeout(() => setShake(false), 500);
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const res = await axios.post(`${API_URL}/api/auth/register`, { name, email, password });

      if (res.data.success) {
        setSuccess(res.data.message || 'Account created successfully! Redirecting to login...');
        setTimeout(() => {
          window.location.href = '/login';
        }, 1500);
        return;
      }

      setError(res.data.message || 'Registration failed. Please try again.');
      triggerShake();
    } catch (err) {
      if (!err.response) {
        setError('We are having trouble communicating with the server. Please verify your internet connection.');
      } else {
        setError(err.response?.data?.message || 'Registration failed. Please try again.');
      }
      triggerShake();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-[calc(100vh-4rem)] items-center justify-center overflow-hidden bg-noir-bg px-4 py-12">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -right-24 top-16 h-72 w-72 rounded-full bg-gold/5 blur-3xl" />
        <div className="absolute -left-20 bottom-20 h-80 w-80 rounded-full bg-electric/5 blur-3xl" />
      </div>

      <Card className="relative w-full max-w-lg overflow-hidden p-0">
        <div className="border-b border-noir-border bg-noir-surfaceAlt p-8">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-gold-light">
            <span className="h-1.5 w-1.5 rounded-full bg-gold-light animate-pulse" />
            Get started
          </div>
          <h1 className="text-3xl font-heading font-bold tracking-tight leading-[1.15]">
            Create your account
          </h1>
          <p className="mt-3 text-sm font-medium tracking-wide text-text-secondary">
            Join thousands of users who book smarter. Set up your client terminal today.
          </p>
        </div>

        <div className="p-8">
          {error && (
            <div
              className={`mb-6 rounded-xl border border-status-cancelled/40 bg-status-cancelled/10 px-4 py-3 text-xs font-semibold uppercase tracking-wider text-status-cancelled ${shake ? 'animate-shake' : ''}`}
              role="alert"
            >
              ✕ {error}
            </div>
          )}

          {success && (
            <div className="mb-6 rounded-xl border border-gold/40 bg-gold/10 px-4 py-3 text-xs font-semibold uppercase tracking-wider text-gold-light" role="status">
              ✓ {success}
            </div>
          )}

          <form onSubmit={handleRegister} className="space-y-5">
            <div>
              <Label htmlFor="name">Full name</Label>
              <Input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="Jane Doe"
              />
            </div>

            <div>
              <Label htmlFor="email">Email address</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="jane@example.com"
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
                  className="pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary hover:text-gold-light transition-colors"
                >
                  {showPassword ? (
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  ) : (
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            <Button type="submit" disabled={loading} size="xl" className="w-full">
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="h-4 w-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth={4} />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Creating account...
                </span>
              ) : (
                'Create account'
              )}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm font-medium text-text-secondary">
              Already registered?{' '}
              <a href="/login" className="font-semibold text-gold-light hover:text-gold transition-colors duration-150 underline decoration-gold/40 underline-offset-4">
                Sign in instead
              </a>
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}

import React, { useState } from 'react';
import axios from 'axios';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    axios.post('http://localhost:5000/api/auth/login', { email, password })
      .then(res => {
        if (res.data.success) {
          localStorage.setItem('token', res.data.token);
          localStorage.setItem('user', JSON.stringify(res.data.data));
          window.location.href = '/dashboard';
        }
      })
      .catch(err => {
        setError(err.response?.data?.message || "Something went wrong.");
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  return (
    <div className="relative min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 w-full overflow-hidden bg-neutral-950">
      
      {/* --- WARM SOLAR BACKGROUND AMBIENCE --- */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[500px] w-[500px] rounded-full bg-amber-500/[0.03] blur-[150px] animate-pulse duration-[8000ms]" />
      </div>

      {/* --- MATTE CARBON GLASS PANEL --- */}
      <div className="relative z-10 w-full max-w-md rounded-2xl border border-neutral-800 bg-neutral-900/50 p-8 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.7)] backdrop-blur-xl transition-all duration-300 hover:border-amber-500/20">
        
        {/* Header Content */}
        <div className="mb-8">
          <h2 className="text-2xl font-black tracking-tight text-white uppercase">
            Account Sign-In
          </h2>
          <p className="mt-1 text-xs font-medium tracking-wide text-neutral-400">
            Access your secure scheduling terminal
          </p>
        </div>

        {/* Error Notification */}
        {error && (
          <div className="mb-6 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-xs font-semibold uppercase tracking-wider text-red-400">
            <div className="flex items-center gap-2">
              <span>✕</span>
              <span>{error}</span>
            </div>
          </div>
        )}

        {/* Input Fields */}
        <form onSubmit={handleLogin} className="space-y-5">
          
          <div className="space-y-1.5">
            <label className="text-[10px] font-black uppercase tracking-widest text-neutral-500 px-0.5">
              Email Address
            </label>
            <input 
              type="email" 
              placeholder="name@domain.com" 
              value={email} 
              onChange={e => setEmail(e.target.value)} 
              required 
              className="w-full rounded-xl border border-neutral-800 bg-neutral-950 px-4 py-3.5 text-sm text-neutral-200 placeholder-neutral-700 outline-none transition-all duration-200 focus:border-amber-500/40 focus:ring-4 focus:ring-amber-500/5"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-black uppercase tracking-widest text-neutral-500 px-0.5">
              Secure Password
            </label>
            <input 
              type="password" 
              placeholder="••••••••" 
              value={password} 
              onChange={e => setPassword(e.target.value)} 
              required 
              className="w-full rounded-xl border border-neutral-800 bg-neutral-950 px-4 py-3.5 text-sm text-neutral-200 placeholder-neutral-700 outline-none transition-all duration-200 focus:border-amber-500/40 focus:ring-4 focus:ring-amber-500/5"
            />
          </div>

          {/* --- HIGH CONTRAST SOLAR AMBER CTA BUTTON --- */}
          <button 
            type="submit" 
            disabled={isLoading}
            className="w-full mt-2 flex items-center justify-center rounded-xl bg-amber-500 py-3.5 text-xs font-black uppercase tracking-widest text-black shadow-lg shadow-amber-950/20 hover:bg-amber-400 transition-all duration-200 active:scale-[0.98] disabled:opacity-40 cursor-pointer"
          >
            {isLoading ? (
              <span className="flex items-center gap-2 text-black">
                <svg className="h-4 w-4 animate-spin text-black" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Processing...
              </span>
            ) : (
              "Secure Authorization"
            )}
          </button>
        </form>

        {/* Footer Link */}
        <p className="mt-6 text-center text-xs text-neutral-500 font-medium tracking-wide">
          Need a profile?{' '}
          <a href="/register" className="font-bold text-amber-500 hover:text-amber-400 transition-colors duration-150">
            Register Client
          </a>
        </p>

      </div>
    </div>
  );
}

export default Login;
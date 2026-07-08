import { useEffect, useState } from 'react';
import axios from 'axios';
import FeedbackForm from '../components/FeedbackForm';
import FeedbackHub from '../components/FeedbackHub';

const API_URL = 'http://localhost:5000';

const authHeaders = () => ({
  headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
});

const maskError = (error) => {
  const errorMessage = error?.response?.data?.message || error?.message || error?.toString() || '';
  const lowerMessage = errorMessage.toLowerCase();

  if (lowerMessage.includes('account with this email') ||
      lowerMessage.includes('email already exists') ||
      (lowerMessage.includes('already exists') && lowerMessage.includes('email'))) {
    return 'An account with this email already exists. Please use a different email address.';
  }

  if (lowerMessage.includes('duplicate') || 
      lowerMessage.includes('e11000') || 
      lowerMessage.includes('conflict') ||
      lowerMessage.includes('already booked')) {
    return 'This time slot has just been reserved by someone else. Please pick an alternative time.';
  }

  if (lowerMessage.includes('not found') || lowerMessage.includes('404')) {
    return 'The requested resource was not found. Please refresh and try again.';
  }

  if (lowerMessage.includes('network error') || 
      lowerMessage.includes('network') ||
      lowerMessage.includes('fetch') ||
      lowerMessage.includes('connection') ||
      lowerMessage.includes('econnrefused')) {
    return 'We are having trouble communicating with the server. Please verify your internet connection.';
  }

  if (lowerMessage.includes('jwt') || 
      lowerMessage.includes('expired') || 
      lowerMessage.includes('token') ||
      lowerMessage.includes('unauthorized') ||
      lowerMessage.includes('invalid token')) {
    return 'Your session has safely closed. Please quickly log back in.';
  }

  if (lowerMessage.includes('validation') || 
      lowerMessage.includes('required') ||
      lowerMessage.includes('invalid')) {
    return 'Please check your input and try again.';
  }

  return errorMessage || 'An unexpected error occurred. Please try again.';
};

function getUserInfo() {
  try {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    return {
      name: user.name || user.email?.split('@')[0] || 'there',
      role: user.role || 'customer',
      email: user.email || ''
    };
  } catch {
    return { name: 'there', role: 'customer', email: '' };
  }
}

function formatBookingDate(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

// =========================================================================
// LUXURY THEME UI COMPONENTS
// =========================================================================

function StatusBadge({ status }) {
  const styles = {
    pending: 'bg-yellow-400/10 text-yellow-400 border-yellow-400/20',
    confirmed: 'bg-emerald-400/10 text-emerald-400 border-emerald-400/20',
    cancelled: 'bg-red-400/10 text-red-400 border-red-400/20',
    completed: 'bg-sky-400/10 text-sky-400 border-sky-400/20',
  };

  return (
    <span className={`inline-flex rounded-md border px-2.5 py-0.5 text-[11px] font-black uppercase tracking-wider ${styles[status] || styles.pending}`}>
      {status || 'pending'}
    </span>
  );
}

function AccessDenied() {
  return (
    <div className="rounded-2xl border border-red-500/30 bg-zinc-900/40 backdrop-blur-md px-6 py-12 text-center">
      <svg className="mx-auto mb-4 h-16 w-16 text-red-400/80" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
      </svg>
      <h3 className="text-xl font-black text-red-400 uppercase tracking-tight">Access Denied</h3>
      <p className="mt-2 text-sm text-zinc-400">You don't have permission to access this feature.</p>
    </div>
  );
}

// =========================================================================
// FUNCTIONAL SUB-HUBS (SERVICES & STAFF)
// =========================================================================

function StaffOnboardingHub({ onStaffCreated }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('employee');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const res = await axios.post(
        `${API_URL}/api/auth/create-staff`,
        { name, email, password, role },
        authHeaders()
      );

      if (res.data.success) {
        setSuccess('Staff account created successfully!');
        setName('');
        setEmail('');
        setPassword('');
        if (onStaffCreated) onStaffCreated();
        setTimeout(() => setSuccess(''), 3000);
      }
    } catch (err) {
      setError(maskError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-2xl border border-amber-500/20 bg-zinc-950 p-6 shadow-2xl">
      <div className="mb-6">
        <h2 className="text-xl font-black uppercase tracking-tight text-amber-400">Staff Onboarding Hub</h2>
        <p className="mt-1 text-sm text-zinc-400">Create new manager and employee accounts</p>
      </div>

      {error && (
        <div className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-400">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-4 rounded-xl bg-yellow-400 px-4 py-3 text-sm font-bold text-black">
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-black uppercase tracking-widest text-zinc-400">
            Full name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            placeholder="John Smith"
            className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm text-white placeholder-zinc-600 outline-none transition-all focus:border-yellow-400"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-black uppercase tracking-widest text-zinc-400">
            Email address
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="john@company.com"
            className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm text-white placeholder-zinc-600 outline-none transition-all focus:border-yellow-400"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-black uppercase tracking-widest text-zinc-400">
            Temporary password
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            placeholder="••••••••"
            className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm text-white placeholder-zinc-600 outline-none transition-all focus:border-yellow-400"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-black uppercase tracking-widest text-zinc-400">
            Role
          </label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm text-white outline-none transition-all focus:border-yellow-400"
          >
            <option value="employee">Employee</option>
            <option value="manager">Manager</option>
          </select>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-yellow-400 px-6 py-3 text-sm font-black uppercase tracking-widest text-black shadow-lg transition-all hover:bg-yellow-300 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? 'Creating account...' : 'Create staff account'}
        </button>
      </form>
    </div>
  );
}

function ServiceBuilderHub({ onServiceUpdated }) {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    duration: '',
    price: ''
  });

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/services`);
      setServices(Array.isArray(res.data?.data) ? res.data.data : []);
    } catch (err) {
      setError(maskError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      if (editingService) {
        await axios.put(
          `${API_URL}/api/services/${editingService._id}`,
          formData,
          authHeaders()
        );
        setSuccess('Service updated successfully!');
      } else {
        await axios.post(
          `${API_URL}/api/services`,
          formData,
          authHeaders()
        );
        setSuccess('Service created successfully!');
      }

      setFormData({ name: '', description: '', duration: '', price: '' });
      setEditingService(null);
      setShowForm(false);
      fetchServices();
      if (onServiceUpdated) onServiceUpdated();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(maskError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (service) => {
    setEditingService(service);
    setFormData({
      name: service.name,
      description: service.description || '',
      duration: service.duration || '',
      price: service.price || ''
    });
    setShowForm(true);
  };

  const handleDelete = async (serviceId) => {
    if (!confirm('Are you sure you want to delete this service?')) return;

    try {
      await axios.delete(`${API_URL}/api/services/${serviceId}`, authHeaders());
      setSuccess('Service deleted successfully!');
      fetchServices();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(maskError(err));
    }
  };

  const handleCancel = () => {
    setFormData({ name: '', description: '', duration: '', price: '' });
    setEditingService(null);
    setShowForm(false);
  };

  return (
    <div className="rounded-2xl border border-amber-500/20 bg-zinc-950 p-6 shadow-2xl">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-black uppercase tracking-tight text-amber-400">Service Builder Hub</h2>
          <p className="mt-1 text-sm text-zinc-400">Create and manage your service offerings</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="rounded-xl bg-yellow-400 px-4 py-2 text-sm font-black uppercase tracking-widest text-black transition-all hover:bg-yellow-300 active:scale-95"
        >
          {showForm ? 'Cancel' : '+ New Service'}
        </button>
      </div>

      {error && (
        <div className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-400">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-4 rounded-xl bg-yellow-400 px-4 py-3 text-sm font-bold text-black">
          {success}
        </div>
      )}

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-6 rounded-xl border border-zinc-800 bg-zinc-900 p-6">
          <h3 className="mb-4 text-lg font-bold text-white">
            {editingService ? 'Edit Service' : 'Create New Service'}
          </h3>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-black uppercase tracking-widest text-zinc-400">
                Service name
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
                placeholder="Haircut"
                className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm text-white placeholder-zinc-600 outline-none focus:border-yellow-400"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-black uppercase tracking-widest text-zinc-400">
                Duration (minutes)
              </label>
              <input
                type="number"
                value={formData.duration}
                onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                required
                placeholder="30"
                className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm text-white placeholder-zinc-600 outline-none focus:border-yellow-400"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-black uppercase tracking-widest text-zinc-400">
                Price ($)
              </label>
              <input
                type="number"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                required
                placeholder="50"
                className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm text-white placeholder-zinc-600 outline-none focus:border-yellow-400"
              />
            </div>

            <div className="md:col-span-2">
              <label className="mb-1.5 block text-xs font-black uppercase tracking-widest text-zinc-400">
                Description
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describe your service..."
                rows={3}
                className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm text-white placeholder-zinc-600 outline-none focus:border-yellow-400 resize-none"
              />
            </div>
          </div>

          <div className="mt-4 flex gap-2">
            <button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-yellow-400 px-6 py-3 text-sm font-black uppercase tracking-widest text-black transition-all hover:bg-yellow-300 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? 'Saving...' : (editingService ? 'Update Service' : 'Create Service')}
            </button>
            <button
              type="button"
              onClick={handleCancel}
              className="rounded-xl border border-zinc-700 bg-zinc-950 px-6 py-3 text-sm font-black uppercase tracking-widest text-zinc-400 transition-all hover:bg-zinc-800 active:scale-95"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="animate-pulse rounded-xl border border-zinc-800 bg-zinc-900 p-6 shadow-sm">
              <div className="mb-3 h-5 w-1/3 rounded-lg bg-zinc-800" />
              <div className="h-3 w-1/2 rounded bg-zinc-800/60" />
            </div>
          ))}
        </div>
      ) : services.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-800 bg-zinc-900/50 px-6 py-12 text-center text-zinc-500">
          No services found. Create your first service to get started.
        </div>
      ) : (
        <div className="space-y-3">
          {services.map((service) => (
            <div
              key={service._id}
              className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 shadow-sm hover:border-amber-500/30 transition-all"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <h3 className="font-bold text-white">{service.name}</h3>
                  {service.description && (
                    <p className="mt-1 text-sm text-zinc-400">{service.description}</p>
                  )}
                  <div className="mt-2 flex gap-4 text-sm text-amber-400/80">
                    {service.duration && <span>{service.duration} min</span>}
                    {service.price && <span>${service.price}</span>}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleEdit(service)}
                    className="rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-300 transition-all hover:bg-zinc-700 active:scale-95"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(service._id)}
                    className="rounded-lg border border-red-900/30 bg-red-950/20 px-3 py-1.5 text-xs font-medium text-red-400 transition-all hover:bg-red-900/30 active:scale-95"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// =========================================================================
// BOOKING CARDS (CUSTOMER & STAFF)
// =========================================================================

function CustomerBookingCard({ booking, onCancelRequest, fadingOut }) {
  const serviceName = booking.serviceId?.name || 'Service';

  return (
    <div
      className={`rounded-xl border border-zinc-800 bg-zinc-900/50 p-6 shadow-xl backdrop-blur-sm transition-all ${
        fadingOut ? 'opacity-40 pointer-events-none' : 'hover:border-amber-500/20 hover:-translate-y-0.5'
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-black uppercase text-white">{serviceName}</h3>
          <p className="mt-1 text-sm text-zinc-400">
            {formatBookingDate(booking.date)} at {booking.startTime}
          </p>
        </div>
        <StatusBadge status={booking.status} />
      </div>

      {booking.serviceId?.price != null && (
        <p className="mt-4 text-sm font-semibold text-amber-400">
          ${booking.serviceId.price}
          {booking.serviceId.duration && (
            <span className="text-zinc-500 font-normal"> · {booking.serviceId.duration} min</span>
          )}
        </p>
      )}

      <button
        type="button"
        onClick={() => onCancelRequest(booking)}
        disabled={fadingOut || booking.status === 'cancelled' || booking.status === 'completed'}
        className="mt-5 rounded-lg border border-red-500/20 bg-red-950/20 px-4 py-2 text-sm font-medium text-red-400 transition-all hover:bg-red-900/30 active:scale-95 disabled:cursor-not-allowed disabled:opacity-30"
      >
        Cancel Appointment
      </button>
    </div>
  );
}

function StaffBookingCard({ booking, onUpdateStatus }) {
  const serviceName = booking.serviceId?.name || 'Service';

  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6 shadow-xl backdrop-blur-sm hover:border-amber-500/20 hover:-translate-y-0.5 transition-all">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-black uppercase text-white">{serviceName}</h3>
          <p className="mt-1 text-sm text-amber-400/80 font-medium">
            {booking.customerName} ({booking.customerEmail})
          </p>
          <p className="mt-1 text-sm text-zinc-400">
            {formatBookingDate(booking.date)} at {booking.startTime}
          </p>
        </div>
        <StatusBadge status={booking.status} />
      </div>

      {booking.serviceId?.price != null && (
        <p className="mt-4 text-sm font-semibold text-amber-400">
          ${booking.serviceId.price}
          {booking.serviceId.duration && (
            <span className="text-zinc-500 font-normal"> · {booking.serviceId.duration} min</span>
          )}
        </p>
      )}

      <div className="mt-5 flex gap-2">
        {booking.status === 'pending' && (
          <>
            <button
              onClick={() => onUpdateStatus(booking._id, 'confirmed')}
              className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-bold text-white transition-all hover:bg-emerald-600 active:scale-95"
            >
              Confirm
            </button>
            <button
              onClick={() => onUpdateStatus(booking._id, 'cancelled')}
              className="rounded-lg border border-red-500/30 bg-red-950/40 px-4 py-2 text-sm font-medium text-red-400 transition-all hover:bg-red-900/40 active:scale-95"
            >
              Cancel
            </button>
          </>
        )}
        {booking.status === 'confirmed' && (
          <button
            onClick={() => onUpdateStatus(booking._id, 'completed')}
            className="rounded-lg bg-sky-500 px-4 py-2 text-sm font-bold text-white transition-all hover:bg-sky-600 active:scale-95"
          >
            Mark Complete
          </button>
        )}
      </div>
    </div>
  );
}


export default function Dashboard({ onNavigate }) {
  const { name, role } = getUserInfo();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [fadingIds, setFadingIds] = useState(new Set());
  const [staff, setStaff] = useState([]);
  const [loadingStaff, setLoadingStaff] = useState(false);

  const currentPath = window.location.pathname;
  const isManager = role === 'admin' || role === 'manager';
  const isEmployee = role === 'employee';
  const isCustomer = role === 'customer';

  const isServicesView = currentPath === '/dashboard/services';
  const isStaffView = currentPath === '/dashboard/staff';
  const isMainDashboard = currentPath === '/dashboard';

  useEffect(() => {
    fetchBookings();
    if (isStaffView && isManager) {
      setLoadingStaff(true);
      fetchStaff();
    }
  }, [currentPath]);

  const fetchBookings = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/bookings`, authHeaders());
      setBookings(Array.isArray(res.data?.data) ? res.data.data : []);
    } catch (err) {
      setError(maskError(err));
    } finally {
      setLoading(false);
    }
  };

  const fetchStaff = async () => {
    try {
      const res = await axios.get(`${API_URL}/api/auth/users`, authHeaders());
      setStaff(Array.isArray(res.data?.data) ? res.data.data : []);
    } catch (err) {
      setError(maskError(err));
    } finally {
      setLoadingStaff(false);
    }
  };

  const handleCancelRequest = (booking) => {
    setFadingIds(prev => new Set(prev).add(booking._id));
    
    setTimeout(async () => {
      try {
        await axios.put(
          `${API_URL}/api/bookings/${booking._id}`,
          { status: 'cancelled' },
          authHeaders()
        );
        setBookings(prev => prev.map(b => 
          b._id === booking._id ? { ...b, status: 'cancelled' } : b
        ));
        setFadingIds(prev => {
          const next = new Set(prev);
          next.delete(booking._id);
          return next;
        });
      } catch (err) {
        setError(maskError(err));
        setFadingIds(prev => {
          const next = new Set(prev);
          next.delete(booking._id);
          return next;
        });
      }
    }, 450);
  };

  const handleUpdateStatus = async (bookingId, newStatus) => {
    try {
      await axios.put(
        `${API_URL}/api/bookings/${bookingId}`,
        { status: newStatus },
        authHeaders()
      );
      setBookings(prev => prev.map(b => 
        b._id === bookingId ? { ...b, status: newStatus } : b
      ));
      setSuccess(`Booking ${newStatus} successfully`);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(maskError(err));
    }
  };

  const customerBookings = bookings.filter(b => 
    b.customerEmail === getUserInfo().email
  );

  const pendingBookings = bookings.filter(b => b.status === 'pending');
  const confirmedBookings = bookings.filter(b => b.status === 'confirmed');
  const totalRevenue = bookings
    .filter(b => b.status === 'completed' || b.status === 'confirmed')
    .reduce((sum, b) => sum + (b.serviceId?.price || 0), 0);

  return (
    <div className="min-h-screen bg-black text-white font-sans selection:bg-yellow-400 selection:text-black px-4 py-10">
      <div className="mx-auto max-w-6xl">
        
        {/* HEADER */}
        <div className="mb-10">
          <p className="mb-2 text-sm font-bold tracking-widest uppercase text-amber-400">
            System Dashboard
          </p>
          <h1 className="text-4xl font-black tracking-tight uppercase italic">
            Welcome back, {name}<span className="text-yellow-400">.</span>
          </h1>
          <p className="mt-3 text-zinc-400 max-w-xl">
            {isManager ? 'Manage your enterprise operational pipeline, system staff tokens, and product structures.' : 
             isEmployee ? 'View and update live customer appointment logs.' : 
             'Review, modify, and monitor your personalized scheduled services.'}
          </p>
        </div>

        {/* COMPREHENSIVE MANAGER HEADER SUB-ROUTER TAB NAVIGATION */}
        {isManager && (
          <div className="mb-8 flex gap-2 border-b border-zinc-800">
            <button
              onClick={() => onNavigate('/dashboard')}
              className={`px-4 py-3 text-sm font-bold uppercase tracking-wider transition-all border-b-2 -mb-0.5 ${
                isMainDashboard ? 'border-yellow-400 text-yellow-400' : 'border-transparent text-zinc-500 hover:text-white'
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => onNavigate('/dashboard/services')}
              className={`px-4 py-3 text-sm font-bold uppercase tracking-wider transition-all border-b-2 -mb-0.5 ${
                isServicesView ? 'border-yellow-400 text-yellow-400' : 'border-transparent text-zinc-500 hover:text-white'
              }`}
            >
              Services
            </button>
            <button
              onClick={() => onNavigate('/dashboard/staff')}
              className={`px-4 py-3 text-sm font-bold uppercase tracking-wider transition-all border-b-2 -mb-0.5 ${
                isStaffView ? 'border-yellow-400 text-yellow-400' : 'border-transparent text-zinc-500 hover:text-white'
              }`}
            >
              Staff
            </button>
          </div>
        )}

        {/* FEEDBACK PROMPTS */}
        {error && (
          <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-400">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-6 rounded-xl bg-yellow-400 px-4 py-3 text-sm font-bold text-black shadow-lg">
            {success}
          </div>
        )}

        {/* DYNAMIC VIEW CONTAINER RENDERING BY ROLES */}
        {isManager ? (
          <div>
            {isMainDashboard && (
              <>
                {/* SYSTEM ANALYTICS COMPONENT GRID */}
                <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-4 mb-8">
                  <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6 shadow-xl backdrop-blur-sm">
                    <p className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Total Bookings</p>
                    <p className="mt-2 text-3xl font-black text-white">{bookings.length}</p>
                  </div>
                  <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6 shadow-xl backdrop-blur-sm">
                    <p className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Pending Tasks</p>
                    <p className="mt-2 text-3xl font-black text-yellow-400">{pendingBookings.length}</p>
                  </div>
                  <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6 shadow-xl backdrop-blur-sm">
                    <p className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Confirmed Slots</p>
                    <p className="mt-2 text-3xl font-black text-emerald-400">{confirmedBookings.length}</p>
                  </div>
                  <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6 shadow-xl backdrop-blur-sm">
                    <p className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Gross Ledger Balance</p>
                    <p className="mt-2 text-3xl font-black text-amber-400">${totalRevenue}</p>
                  </div>
                </div>

                <FeedbackHub />

                {/* GLOBAL ACTION FEED */}
                <div className="space-y-4">
                  <h2 className="text-xs font-black uppercase tracking-widest text-zinc-500">Live Operations Feed</h2>
                  {loading ? (
                    <div className="space-y-4">
                      {Array.from({ length: 3 }).map((_, i) => (
                        <div key={i} className="animate-pulse rounded-xl border border-zinc-800 bg-zinc-900/40 p-6">
                          <div className="mb-3 h-5 w-1/3 rounded bg-zinc-800" />
                          <div className="h-3 w-1/2 rounded bg-zinc-800/50" />
                        </div>
                      ))}
                    </div>
                  ) : bookings.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-zinc-800 bg-zinc-900/20 px-6 py-12 text-center text-zinc-500">
                      No system bookings discovered.
                    </div>
                  ) : (
                    <div className="grid gap-4 md:grid-cols-2">
                      {bookings.map((booking) => (
                        <StaffBookingCard
                          key={booking._id}
                          booking={booking}
                          onUpdateStatus={handleUpdateStatus}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}

            {isStaffView && <StaffOnboardingHub onStaffCreated={fetchStaff} />}
            {isServicesView && <ServiceBuilderHub onServiceUpdated={fetchBookings} />}
          </div>
        ) : isEmployee ? (
          <div className="space-y-4">
            <h2 className="text-xs font-black uppercase tracking-widest text-zinc-500">Live Operations Feed</h2>
            {loading ? (
              <div className="space-y-4">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="animate-pulse rounded-xl border border-zinc-800 bg-zinc-900/40 p-6">
                    <div className="mb-3 h-5 w-1/3 rounded bg-zinc-800" />
                    <div className="h-3 w-1/2 rounded bg-zinc-800/50" />
                  </div>
                ))}
              </div>
            ) : bookings.length === 0 ? (
              <div className="rounded-xl border border-dashed border-zinc-800 bg-zinc-900/20 px-6 py-12 text-center text-zinc-500">
                No active operational entries discovered.
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {bookings.map((booking) => (
                  <StaffBookingCard
                    key={booking._id}
                    booking={booking}
                    onUpdateStatus={handleUpdateStatus}
                  />
                ))}
              </div>
            )}
          </div>
        ) : isCustomer ? (
          <div className="space-y-4">
            <FeedbackForm />

            <h2 className="text-xs font-black uppercase tracking-widest text-zinc-500">Your Scheduled Sessions</h2>
            {loading ? (
              <div className="space-y-4">
                {Array.from({ length: 2 }).map((_, i) => (
                  <div key={i} className="animate-pulse rounded-xl border border-zinc-800 bg-zinc-900/40 p-6">
                    <div className="mb-3 h-5 w-1/3 rounded bg-zinc-800" />
                    <div className="h-3 w-1/2 rounded bg-zinc-800/50" />
                  </div>
                ))}
              </div>
            ) : customerBookings.length === 0 ? (
              <div className="rounded-xl border border-dashed border-zinc-800 bg-zinc-900/20 px-6 py-12 text-center text-zinc-500">
                You haven't reserved any time slots yet.
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {customerBookings.map((booking) => (
                  <CustomerBookingCard
                    key={booking._id}
                    booking={booking}
                    onCancelRequest={handleCancelRequest}
                    fadingOut={fadingIds.has(booking._id)}
                  />
                ))}
              </div>
            )}
          </div>
        ) : (
          <AccessDenied />
        )}

      </div>
    </div>
  );
}
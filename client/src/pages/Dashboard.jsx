import { useEffect, useState } from 'react';
import axios from 'axios';
import Button from '../components/ui/Button';
import Card, { KpiCard } from '../components/ui/Card';
import StatusPill from '../components/ui/StatusPill';
import Input, { Label, Select, Textarea } from '../components/ui/Input';
import { TabNav } from '../components/ui/NavBar';

const API_URL = 'http://localhost:5000';

const authHeaders = () => ({
  headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
});

const maskError = (error) => {
  const errorMessage = error?.response?.data?.message || error?.message || error?.toString() || '';
  const lowerMessage = errorMessage.toLowerCase();

  if (lowerMessage.includes('duplicate') ||
      lowerMessage.includes('e11000') ||
      lowerMessage.includes('conflict') ||
      lowerMessage.includes('already exists') ||
      lowerMessage.includes('already booked')) {
    return 'This time slot has just been reserved by someone else. Please pick an alternative time.';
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

  if (lowerMessage.includes('status') && lowerMessage.includes('invalid')) {
    return 'Invalid booking status. Please check your request.';
  }

  if (lowerMessage.includes('not found')) {
    return 'The requested resource was not found.';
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

function AccessDenied() {
  return (
    <Card className="px-6 py-12 text-center">
      <svg className="mx-auto mb-4 h-16 w-16 text-status-cancelled/80" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
      </svg>
      <h3 className="text-xl font-heading font-bold uppercase tracking-tight">Access Denied</h3>
      <p className="mt-2 text-sm text-text-secondary">You don't have permission to access this feature.</p>
    </Card>
  );
}

function StaffOnboardingHub({ onStaffCreated, staffList }) {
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
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <div className="mb-6">
          <h2 className="text-xl font-heading font-bold">Staff Onboarding Hub</h2>
          <p className="mt-1 text-sm text-text-secondary">Create new manager and employee accounts</p>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-status-cancelled/40 bg-status-cancelled/10 px-4 py-3 text-sm font-medium text-status-cancelled">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-4 rounded-xl border border-gold/40 bg-gold/10 px-4 py-3 text-sm font-semibold text-gold-light">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label>Full name</Label>
            <Input type="text" value={name} onChange={(e) => setName(e.target.value)} required placeholder="John Smith" />
          </div>
          <div>
            <Label>Email address</Label>
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="john@company.com" />
          </div>
          <div>
            <Label>Temporary password</Label>
            <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="••••••••" />
          </div>
          <div>
            <Label>Role</Label>
            <Select value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="employee">Employee</option>
              <option value="manager">Manager</option>
            </Select>
          </div>
          <Button type="submit" disabled={loading} className="w-full">
            {loading ? 'Creating account...' : 'Create staff account'}
          </Button>
        </form>
      </Card>

      <Card>
        <div className="mb-6">
          <h2 className="text-xl font-heading font-bold">Staff Directory</h2>
          <p className="mt-1 text-sm text-text-secondary">Current team members</p>
        </div>

        {staffList && staffList.length > 0 ? (
          <div className="space-y-3">
            {staffList.map((staffMember) => (
              <div
                key={staffMember._id}
                className="rounded-lg border border-noir-border bg-noir-surfaceAlt p-4 hover:border-gold/30 transition-all duration-200"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-text-primary">{staffMember.name}</h3>
                    <p className="text-sm text-text-secondary">{staffMember.email}</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold uppercase border ${
                    staffMember.role === 'admin'
                      ? 'bg-gold/20 text-gold-light border-gold/30'
                      : staffMember.role === 'manager'
                      ? 'bg-status-pending/20 text-status-pending border-status-pending/40'
                      : 'bg-noir-border/30 text-text-secondary border-noir-border'
                  }`}>
                    {staffMember.role}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-lg border border-dashed border-noir-border bg-noir-surfaceAlt/50 px-6 py-12 text-center text-text-secondary">
            No staff members found.
          </div>
        )}
      </Card>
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
  const [formData, setFormData] = useState({ name: '', description: '', duration: '', price: '' });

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
        await axios.put(`${API_URL}/api/services/${editingService._id}`, formData, authHeaders());
        setSuccess('Service updated successfully!');
      } else {
        await axios.post(`${API_URL}/api/services`, formData, authHeaders());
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
      setSuccess('Service deleted successfully.');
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
    <Card>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-heading font-bold">Service Builder Hub</h2>
          <p className="mt-1 text-sm text-text-secondary">Create and manage your service offerings</p>
        </div>
        <Button size="sm" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : '+ New Service'}
        </Button>
      </div>

      {error && (
        <div className="mb-4 rounded-xl border border-status-cancelled/40 bg-status-cancelled/10 px-4 py-3 text-sm font-medium text-status-cancelled">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-4 rounded-xl border border-gold/40 bg-gold/10 px-4 py-3 text-sm font-semibold text-gold-light">
          {success}
        </div>
      )}

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-6 rounded-lg border border-noir-border bg-noir-surfaceAlt p-6">
          <h3 className="mb-4 text-lg font-heading font-semibold text-text-primary">
            {editingService ? 'Edit Service' : 'Create New Service'}
          </h3>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <Label>Service name</Label>
              <Input type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required placeholder="Haircut" />
            </div>
            <div>
              <Label>Duration (minutes)</Label>
              <Input type="number" value={formData.duration} onChange={(e) => setFormData({ ...formData, duration: e.target.value })} required placeholder="30" />
            </div>
            <div>
              <Label>Price ($)</Label>
              <Input type="number" value={formData.price} onChange={(e) => setFormData({ ...formData, price: e.target.value })} required placeholder="50" />
            </div>
            <div className="md:col-span-2">
              <Label>Description</Label>
              <Textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} placeholder="Describe your service..." rows={3} />
            </div>
          </div>
          <div className="mt-4 flex gap-2">
            <Button type="submit" disabled={loading}>
              {loading ? 'Saving...' : (editingService ? 'Update Service' : 'Create Service')}
            </Button>
            <Button type="button" variant="ghost" onClick={handleCancel}>Cancel</Button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="animate-pulse rounded-lg border border-noir-border bg-noir-surfaceAlt p-6">
              <div className="mb-3 h-5 w-1/3 rounded-lg bg-noir-border" />
              <div className="h-3 w-1/2 rounded bg-noir-border/60" />
            </div>
          ))}
        </div>
      ) : services.length === 0 ? (
        <div className="rounded-lg border border-dashed border-noir-border bg-noir-surfaceAlt/50 px-6 py-12 text-center text-text-secondary">
          No services found. Create your first service to get started.
        </div>
      ) : (
        <div className="space-y-3">
          {services.map((service) => (
            <div key={service._id} className="rounded-lg border border-noir-border bg-noir-surfaceAlt/60 p-4 hover:border-gold/30 transition-all">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <h3 className="font-semibold text-text-primary">{service.name}</h3>
                  {service.description && <p className="mt-1 text-sm text-text-secondary">{service.description}</p>}
                  <div className="mt-2 flex gap-4 text-sm text-gold-light/80">
                    {service.duration && <span>{service.duration} min</span>}
                    {service.price && <span>${service.price}</span>}
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button variant="ghost" size="sm" onClick={() => handleEdit(service)}>Edit</Button>
                  <Button variant="danger" size="sm" onClick={() => handleDelete(String(service._id))}>Delete</Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}

function CustomerBookingCard({ booking, onCancelRequest, fadingOut }) {
  const serviceName = booking.serviceId?.name || 'Service';

  return (
    <Card
      className={`p-8 transition-all ${
        fadingOut ? 'opacity-40 pointer-events-none' : 'hover:border-gold/20 hover:-translate-y-0.5'
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-heading font-semibold text-text-primary">{serviceName}</h3>
          <p className="mt-1 text-sm text-text-secondary">
            {formatBookingDate(booking.date)} at {booking.startTime}
          </p>
        </div>
        <StatusPill status={booking.status} />
      </div>

      {booking.serviceId?.price != null && (
        <p className="mt-4 text-sm font-semibold text-gold-light">
          ${booking.serviceId.price}
          {booking.serviceId.duration && (
            <span className="text-text-secondary font-normal"> · {booking.serviceId.duration} min</span>
          )}
        </p>
      )}

      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => onCancelRequest(booking)}
        disabled={fadingOut || booking.status === 'cancelled' || booking.status === 'completed'}
        className="mt-5"
      >
        Cancel Appointment
      </Button>
    </Card>
  );
}

function StaffBookingCard({ booking, onUpdateStatus }) {
  const serviceName = booking.serviceId?.name || 'Service';

  return (
    <Card className="p-4 hover:border-gold/20 transition-all">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-semibold text-text-primary truncate">{serviceName}</h3>
            <StatusPill status={booking.status} className="text-xs px-2 py-0.5" />
          </div>
          <p className="mt-1 text-xs text-gold-light/80 font-medium truncate">
            {booking.customerName} ({booking.customerEmail})
          </p>
          <p className="mt-0.5 text-xs text-text-secondary">
            {formatBookingDate(booking.date)} at {booking.startTime}
            {booking.serviceId?.price != null && (
              <span className="text-gold-light"> · ${booking.serviceId.price}</span>
            )}
          </p>
        </div>
      </div>

      <div className="mt-3 flex gap-2">
        {booking.status === 'pending' && (
          <>
            <Button variant="electric" size="sm" onClick={() => onUpdateStatus(booking._id, 'confirmed')}>
              Confirm
            </Button>
            <Button variant="ghost" size="sm" onClick={() => onUpdateStatus(booking._id, 'cancelled')}>
              Cancel
            </Button>
          </>
        )}
        {booking.status === 'confirmed' && (
          <Button variant="ghost" size="sm" onClick={() => onUpdateStatus(booking._id, 'completed')}>
            Mark Complete
          </Button>
        )}
      </div>
    </Card>
  );
}

function BookingSkeleton({ count = 3, dense = false }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className={`animate-pulse rounded-lg border border-noir-border bg-noir-surfaceAlt ${dense ? 'p-4' : 'p-6'}`}>
          <div className="mb-2 h-4 w-1/3 rounded bg-noir-border" />
          <div className="h-3 w-1/2 rounded bg-noir-border/50" />
        </div>
      ))}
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
    }
  };

  const handleCancelRequest = (booking) => {
    setFadingIds(prev => new Set(prev).add(booking._id));

    setTimeout(async () => {
      try {
        await axios.put(`${API_URL}/api/bookings/${booking._id}`, { status: 'cancelled' }, authHeaders());
        setBookings(prev => prev.map(b => b._id === booking._id ? { ...b, status: 'cancelled' } : b));
        setFadingIds(prev => { const next = new Set(prev); next.delete(booking._id); return next; });
      } catch (err) {
        setError(maskError(err));
        setFadingIds(prev => { const next = new Set(prev); next.delete(booking._id); return next; });
      }
    }, 450);
  };

  const handleUpdateStatus = async (bookingId, newStatus) => {
    try {
      await axios.put(`${API_URL}/api/bookings/${bookingId}`, { status: newStatus }, authHeaders());
      setBookings(prev => prev.map(b => b._id === bookingId ? { ...b, status: newStatus } : b));
      setSuccess(`Booking ${newStatus} successfully`);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(maskError(err));
    }
  };

  const customerBookings = bookings.filter(b => b.customerEmail === getUserInfo().email);
  const pendingBookings = bookings.filter(b => b.status === 'pending');
  const confirmedBookings = bookings.filter(b => b.status === 'confirmed');
  const totalRevenue = bookings
    .filter(b => b.status === 'completed' || b.status === 'confirmed')
    .reduce((sum, b) => sum + (b.serviceId?.price || 0), 0);

  const managerTabs = [
    { href: '/dashboard', label: 'Overview' },
    { href: '/dashboard/services', label: 'Services' },
    { href: '/dashboard/staff', label: 'Staff' },
  ];

  return (
    <div className={`min-h-screen bg-noir-bg px-4 ${isCustomer ? 'py-12 sm:py-16' : 'py-8'}`}>
      <div className="mx-auto max-w-6xl">
        <div className={isCustomer ? 'mb-12' : 'mb-8'}>
          <p className="mb-2 text-sm font-semibold tracking-widest uppercase text-gold">
            System Dashboard
          </p>
          <h1 className={`font-heading font-bold tracking-tight ${isCustomer ? 'text-4xl sm:text-5xl' : 'text-3xl sm:text-4xl'}`}>
            Welcome back, {name}<span className="text-electric">.</span>
          </h1>
          <p className="mt-3 text-text-secondary max-w-xl">
            {isManager ? 'Manage your enterprise operational pipeline, system staff tokens, and product structures.' :
             isEmployee ? 'View and update live customer appointment logs.' :
             'Review, modify, and monitor your personalized scheduled services.'}
          </p>
        </div>

        {isManager && (
          <TabNav tabs={managerTabs} activePath={currentPath} onNavigate={onNavigate} />
        )}

        {error && (
          <div className="mb-6 rounded-xl border border-status-cancelled/40 bg-status-cancelled/10 px-4 py-3 text-sm font-medium text-status-cancelled">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-6 rounded-xl border border-gold/40 bg-gold/10 px-4 py-3 text-sm font-semibold text-gold-light">
            {success}
          </div>
        )}

        {isManager ? (
          <div>
            {isMainDashboard && (
              <>
                <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-4 mb-8">
                  <KpiCard label="Total Bookings" value={bookings.length} />
                  <KpiCard label="Pending Tasks" value={pendingBookings.length} />
                  <KpiCard label="Confirmed Slots" value={confirmedBookings.length} />
                  <KpiCard label="Gross Ledger Balance" value={`$${totalRevenue}`} />
                </div>

                <div className="space-y-3">
                  <h2 className="text-xs font-semibold uppercase tracking-widest text-text-secondary">Live Operations Feed</h2>
                  {loading ? (
                    <BookingSkeleton count={3} dense />
                  ) : bookings.length === 0 ? (
                    <div className="rounded-lg border border-dashed border-noir-border bg-noir-surfaceAlt/50 px-6 py-12 text-center text-text-secondary">
                      No system bookings discovered.
                    </div>
                  ) : (
                    <div className="grid gap-3 md:grid-cols-2">
                      {bookings.map((booking) => (
                        <StaffBookingCard key={booking._id} booking={booking} onUpdateStatus={handleUpdateStatus} />
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}

            {isStaffView && <StaffOnboardingHub onStaffCreated={fetchStaff} staffList={staff} />}
            {isServicesView && <ServiceBuilderHub onServiceUpdated={fetchBookings} />}
          </div>
        ) : isEmployee ? (
          <div className="space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-text-secondary">Live Operations Feed</h2>
            {loading ? (
              <BookingSkeleton count={3} dense />
            ) : bookings.length === 0 ? (
              <div className="rounded-lg border border-dashed border-noir-border bg-noir-surfaceAlt/50 px-6 py-12 text-center text-text-secondary">
                No active operational entries discovered.
              </div>
            ) : (
              <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                {bookings.map((booking) => (
                  <StaffBookingCard key={booking._id} booking={booking} onUpdateStatus={handleUpdateStatus} />
                ))}
              </div>
            )}
          </div>
        ) : isCustomer ? (
          <div className="space-y-6">
            <h2 className="text-sm font-heading font-semibold uppercase tracking-widest text-gold-light">Your Scheduled Sessions</h2>
            {loading ? (
              <BookingSkeleton count={2} />
            ) : customerBookings.length === 0 ? (
              <Card className="border-dashed px-6 py-16 text-center text-text-secondary">
                You haven't reserved any time slots yet.
              </Card>
            ) : (
              <div className="grid gap-6 md:grid-cols-2">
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

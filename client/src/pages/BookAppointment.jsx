import { useEffect, useState } from 'react';
import axios from 'axios';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Input, { Label } from '../components/ui/Input';

const API_URL = 'http://localhost:5000';

const authHeaders = () => {
  const token = localStorage.getItem('token');
  return token ? { headers: { Authorization: `Bearer ${token}` } } : {};
};

const maskError = (error) => {
  const errorMessage = error?.response?.data?.message || error?.message || error?.toString() || '';
  const lowerMessage = errorMessage.toLowerCase();
  const requestUrl = (error?.config?.url || '').toLowerCase();
  const isBookingRequest = requestUrl.includes('/bookings');

  if (isBookingRequest && (
      lowerMessage.includes('duplicate') ||
      lowerMessage.includes('e11000') ||
      lowerMessage.includes('conflict') ||
      lowerMessage.includes('already booked'))) {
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

  return errorMessage || 'An unexpected error occurred. Please try again.';
};

function ServiceSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          className="animate-pulse rounded-lg border border-noir-border bg-noir-surfaceAlt p-8 shadow-sm"
        >
          <div className="mb-4 h-5 w-2/3 rounded-lg bg-noir-border" />
          <div className="mb-2 h-3 w-full rounded bg-noir-border/60" />
          <div className="mb-4 h-3 w-4/5 rounded bg-noir-border/60" />
          <div className="flex justify-between">
            <div className="h-4 w-16 rounded bg-noir-border" />
            <div className="h-4 w-12 rounded bg-noir-border" />
          </div>
        </div>
      ))}
    </div>
  );
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  const localDate = new Date(dateStr.replace(/-/g, '/'));
  return localDate.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export default function BookAppointment() {
  const [services, setServices] = useState([]);
  const [loadingServices, setLoadingServices] = useState(true);
  const [serviceId, setServiceId] = useState('');
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const selectedService = services.find((s) => s._id === serviceId);

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const res = await axios.get(`${API_URL}/api/services`);
        const data = res.data?.data;
        setServices(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(maskError(err));
      } finally {
        setLoadingServices(false);
      }
    };

    fetchServices();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const token = localStorage.getItem('token');
    if (!token) {
      setError('Please log in before booking an appointment.');
      return;
    }

    if (!serviceId) {
      setError('Please select a service to continue.');
      return;
    }

    setSubmitting(true);

    try {
      const storedUser = JSON.parse(localStorage.getItem('user') || '{}');

      await axios.post(
        `${API_URL}/api/bookings`,
        {
          serviceId,
          date,
          startTime,
          customerName: storedUser.name || storedUser.email?.split('@')[0] || 'Guest',
          customerEmail: storedUser.email || '',
        },
        authHeaders()
      );

      setSuccess('Your appointment has been booked successfully!');
      setServiceId('');
      setDate('');
      setStartTime('');

      setTimeout(() => {
        window.location.href = '/dashboard';
      }, 1800);
    } catch (err) {
      setError(maskError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const minDate = new Date().toISOString().split('T')[0];

  const timeSlots = [
    '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
    '12:00', '12:30', '13:00', '13:30', '14:00', '14:30',
    '15:00', '15:30', '16:00', '16:30', '17:00'
  ];

  return (
    <div className="min-h-screen bg-noir-bg px-4 py-12 sm:py-16">
      <div className="mx-auto max-w-5xl">
        <div className="mb-12">
          <p className="mb-2 text-sm font-semibold tracking-widest text-gold uppercase">
            Reservations
          </p>
          <h1 className="text-4xl sm:text-5xl font-heading font-bold tracking-tight">
            Schedule your next visit<span className="text-electric">.</span>
          </h1>
          <p className="mt-4 max-w-2xl text-text-secondary leading-relaxed">
            Choose a service, pick your preferred date and time, and confirm your session in just a few clicks.
          </p>
        </div>

        <div className="mb-12 flex gap-2 sm:gap-4">
          {['Select Service', 'Date & Time', 'Confirm'].map((step, i) => {
            const isServiceSelected = serviceId !== '';
            const isDateTimeSelected = date !== '' && startTime !== '';
            const isCompleted = success !== '';

            const isStepActive =
              (i === 0) ||
              (i === 1 && isServiceSelected) ||
              (i === 2 && isDateTimeSelected);

            return (
              <div key={step} className="flex flex-1 items-center gap-2">
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-all duration-200 ${
                    isCompleted || (i === 0 && isServiceSelected) || (i === 1 && isDateTimeSelected)
                      ? 'bg-gradient-to-r from-gold to-gold-light text-noir-bg'
                      : isStepActive
                        ? 'bg-transparent border-2 border-gold text-gold-light ring-4 ring-gold/10'
                        : 'border-2 border-noir-border bg-noir-surfaceAlt text-text-secondary'
                  }`}
                >
                  {i + 1}
                </div>
                <span className={`hidden text-xs font-semibold uppercase tracking-wider sm:inline ${isStepActive ? 'text-text-primary' : 'text-text-secondary'}`}>
                  {step}
                </span>
                {i < 2 && <div className="hidden h-px flex-1 bg-noir-border sm:block" />}
              </div>
            );
          })}
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-status-cancelled/40 bg-status-cancelled/10 px-4 py-3 text-sm font-medium text-status-cancelled shadow-sm">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-6 rounded-xl border border-gold/40 bg-gold/10 px-4 py-3 text-sm font-semibold text-gold-light shadow-lg">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-10">
          <Card className="p-8 sm:p-10">
            <h2 className="mb-1 text-lg font-heading font-semibold">1. Choose a service</h2>
            <p className="mb-8 text-sm text-text-secondary">Select from our premium offerings</p>

            {loadingServices ? (
              <ServiceSkeleton />
            ) : services.length === 0 ? (
              <div className="rounded-lg border border-dashed border-noir-border bg-noir-surfaceAlt/50 px-6 py-12 text-center text-text-secondary">
                No services available at the moment.
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {services.map((service) => {
                  const isActive = serviceId === service._id;
                  return (
                    <button
                      key={service._id}
                      type="button"
                      onClick={() => setServiceId(service._id)}
                      className={`group relative rounded-lg border p-8 text-left transition-all duration-200 active:scale-[0.98] ${
                        isActive
                          ? 'border-gold bg-noir-surfaceAlt shadow-xl ring-1 ring-gold/30'
                          : 'border-noir-border bg-noir-surfaceAlt/40 hover:border-gold/30'
                      }`}
                    >
                      <h3 className="font-heading font-semibold text-text-primary transition-colors group-hover:text-gold-light">
                        {service.name}
                      </h3>
                      {service.description && (
                        <p className="mt-2 line-clamp-2 text-xs text-text-secondary">
                          {service.description}
                        </p>
                      )}
                      <div className="mt-4 flex items-center justify-between">
                        {service.price != null && (
                          <span className="text-lg font-bold text-gold-light">
                            ${service.price}
                          </span>
                        )}
                        {service.duration && (
                          <span className="text-xs font-medium text-text-secondary">
                            {service.duration} min
                          </span>
                        )}
                      </div>
                      {isActive && (
                        <div className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-r from-gold to-gold-light text-noir-bg">
                          <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={4}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </Card>

          <Card
            className={`p-8 sm:p-10 transition-all duration-200 ${
              serviceId ? '' : 'opacity-30 pointer-events-none'
            }`}
          >
            <h2 className="mb-1 text-lg font-heading font-semibold">2. Select date & time</h2>
            <p className="mb-8 text-sm text-text-secondary">Pick your preferred appointment window</p>

            <div className="grid gap-8 md:grid-cols-2">
              <div>
                <Label htmlFor="date">Date Selection</Label>
                <Input
                  id="date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  min={minDate}
                  required
                />
                {date && (
                  <p className="mt-2 text-xs font-semibold text-gold-light/80">
                    {formatDate(date)}
                  </p>
                )}
              </div>

              <div>
                <Label>Available Slots</Label>
                <div className="grid grid-cols-3 gap-2">
                  {timeSlots.map((time) => {
                    const isActive = startTime === time;
                    return (
                      <button
                        key={time}
                        type="button"
                        onClick={() => setStartTime(time)}
                        disabled={!date}
                        className={`rounded-md border px-3 py-2 text-xs font-semibold transition-all active:scale-95 ${
                          isActive
                            ? 'border-gold bg-gradient-to-r from-gold to-gold-light text-noir-bg shadow-lg'
                            : 'border-noir-border bg-noir-surfaceAlt text-text-primary hover:border-gold/40 disabled:opacity-20 disabled:cursor-not-allowed'
                        }`}
                      >
                        {time}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </Card>

          <Card
            className={`p-8 sm:p-10 transition-all duration-200 ${
              serviceId && date && startTime ? '' : 'opacity-30 pointer-events-none'
            }`}
          >
            <h2 className="mb-1 text-lg font-heading font-semibold">3. Confirm booking</h2>
            <p className="mb-8 text-sm text-text-secondary">Review final itinerary parameters</p>

            {selectedService && (
              <div className="mb-8 rounded-lg border border-noir-border bg-noir-surfaceAlt p-8">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-heading font-semibold text-text-primary">{selectedService.name}</h3>
                    <p className="mt-1 text-sm text-gold-light font-medium">
                      {formatDate(date)} at {startTime}
                    </p>
                    {selectedService.description && (
                      <p className="mt-2 text-xs text-text-secondary max-w-xl">{selectedService.description}</p>
                    )}
                  </div>
                  {selectedService.price != null && (
                    <div className="sm:text-right">
                      <p className="text-3xl font-bold text-electric">${selectedService.price}</p>
                      {selectedService.duration && (
                        <p className="text-xs text-text-secondary font-medium mt-0.5">{selectedService.duration} min session</p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}

            <Button
              type="submit"
              disabled={submitting || !serviceId || !date || !startTime}
              size="xl"
              className="w-full"
            >
              {submitting ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="h-4 w-4 animate-spin text-noir-bg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth={4} />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Processing Request...
                </span>
              ) : (
                'Secure Appointment Slot'
              )}
            </Button>
          </Card>
        </form>
      </div>
    </div>
  );
}

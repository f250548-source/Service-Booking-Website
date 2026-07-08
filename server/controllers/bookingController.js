import { appendFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import BusinessHours from '../models/BusinessHours.js';
import Booking from '../models/Booking.js';
import Service from '../models/Service.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DEBUG_LOG = join(__dirname, '..', '..', 'debug-46e419.log');
const agentLog = (payload) => {
  try {
    appendFileSync(DEBUG_LOG, `${JSON.stringify({ sessionId: '46e419', timestamp: Date.now(), ...payload })}\n`);
  } catch (_) { /* ignore */ }
};

export const createBooking = async (req, res, next) => {
  try {
    const { serviceId, customerName, customerEmail, date, startTime, status } = req.body;

    if (!serviceId || !customerName || !customerEmail || !date || !startTime) {
      return res.status(400).json({
        data: null,
        message: "Input all required fields",
        success: false
      });
    }

    const newBooking = await Booking.create({
      serviceId,
      customerName,
      customerEmail,
      date,
      startTime,
      status: status || 'pending',
      user: req.user?._id,
    });

    return res.status(200).json({
      data: newBooking,
      message: "Booking created successfully",
      success: true
    });
  } catch (error) {
    next(error);
  }
};

export const getBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find().populate('serviceId');
    const plainBookings = bookings.map(booking => booking.toObject());
    return res.status(200).json({ data: plainBookings, success: true, message: null });
  } catch (error) {
    next(error);
  }
};

export const getBookingsToday = async (req, res, next) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const bookings = await Booking.find({ 
      date: { $gte: today, $lt: tomorrow } 
    }).populate('serviceId');

    return res.status(200).json({ data: bookings, success: true, message: null });
  } catch (error) {
    next(error);
  }
};

export const getBookingById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const booking = await Booking.findById(id).populate('serviceId');
    
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found',
        data: null
      });
    }
    
    res.status(200).json({
      success: true,
      data: booking
    });
  } catch (error) {
    next(error);
  }
};

export const updateBooking = async (req, res, next) => {
  try {
    const { id } = req.params;

    // #region agent log
    agentLog({
      location: 'bookingController.js:updateBooking:entry',
      message: 'PUT booking requested',
      data: {
        id,
        bodyKeys: Object.keys(req.body || {}),
        serviceIdType: req.body?.serviceId == null ? 'absent' : typeof req.body.serviceId,
        serviceIdIsObject: typeof req.body?.serviceId === 'object',
      },
      hypothesisId: 'H3',
      runId: 'pre-fix',
    });
    // #endregion

    // Whitelist only mutable fields — never pass req.body directly; populated serviceId objects fail ObjectId validation
    const allowedUpdates = ['status', 'notes'];
    const updates = {};

    for (const key of allowedUpdates) {
      if (req.body[key] !== undefined) {
        updates[key] = req.body[key];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ success: false, message: 'No valid fields to update.' });
    }

    if (updates.status && !['pending', 'confirmed', 'cancelled', 'completed'].includes(updates.status)) {
      return res.status(400).json({ success: false, message: 'Invalid booking status.' });
    }

    // #region agent log
    agentLog({
      location: 'bookingController.js:updateBooking:updates',
      message: 'Whitelisted updates for Mongoose',
      data: { updates },
      hypothesisId: 'H4',
      runId: 'pre-fix',
    });
    // #endregion

    const booking = await Booking.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true }
    ).populate('serviceId');

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    // #region agent log
    agentLog({
      location: 'bookingController.js:updateBooking:success',
      message: 'Booking updated',
      data: { bookingId: id, status: booking.status },
      hypothesisId: 'H5',
      runId: 'pre-fix',
    });
    // #endregion

    return res.status(200).json({ success: true, data: booking });
  } catch (error) {
    console.error('Booking update validation error:', error);

    // #region agent log
    agentLog({
      location: 'bookingController.js:updateBooking:error',
      message: 'Update failed',
      data: {
        errorName: error?.name,
        errorMessage: error?.message,
        fieldErrors: error.errors
          ? Object.fromEntries(Object.entries(error.errors).map(([k, v]) => [k, v.message]))
          : null,
      },
      hypothesisId: 'H5',
      runId: 'pre-fix',
    });
    // #endregion

    const isDevelopment = process.env.NODE_ENV !== 'production';
    const errorMessage = isDevelopment && error.errors
      ? Object.values(error.errors).map((e) => e.message).join(', ')
      : 'Server format mismatch: Please check your input and try again.';

    return res.status(400).json({ success: false, message: errorMessage });
  }
};


const timeToMinutes = (timeString) => {
  const [hours, minutes] = timeString.split(':').map(Number);
  return (hours * 60) + minutes;
};

const minutesToTime = (totalMinutes) => {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
};

export const getAvailableSlots = async (req, res, next) => {
  try {
    const { date, serviceId } = req.query; 

    if (!date || !serviceId) {
      return res.status(400).json({ success: false, message: "Date and serviceId are required query parameters" });
    }

    const service = await Service.findById(serviceId);
    if (!service) {
      return res.status(404).json({ success: false, message: "Service not found" });
    }
    const duration = service.duration;

    const daysOfWeek = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const parsedDate = new Date(date);
    const dayName = daysOfWeek[parsedDate.getDay()]; 
    const schedule = await BusinessHours.findOne({ day: dayName });

    if (!schedule || !schedule.isOpen) {
      return res.status(200).json({ success: true, data: [], message: "Shop is closed on this day" });
    }

    const startMinutes = timeToMinutes(schedule.openTime); 
    const endMinutes = timeToMinutes(schedule.closeTime);
   
    const existingBookings = await Booking.find({ date: date }).populate('serviceId');

    const blockedIntervals = existingBookings.map(booking => {
      const start = timeToMinutes(booking.startTime);
      const bookingDuration = booking.serviceId.duration; 
      const end = start + bookingDuration;
      return { start, end };
    });

    const availableSlots = [];

    for (let current = startMinutes; current + duration <= endMinutes; current += duration) {
      const slotStart = current;
      const slotEnd = current + duration;

      const isCollision = blockedIntervals.some(blocked => {
        return slotStart < blocked.end && slotEnd > blocked.start;
      });

      if (!isCollision) {
        availableSlots.push(minutesToTime(slotStart));
      }
    }

    return res.status(200).json({
      success: true,
      data: availableSlots
    });

  } catch (error) {
    next(error);
  }
};
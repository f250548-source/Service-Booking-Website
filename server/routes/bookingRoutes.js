import express from 'express';
import { 
  createBooking, 
  getBookings, 
  getBookingsToday, 
  getBookingById, 
  getAvailableSlots,
  updateBooking
} from '../controllers/bookingController.js';
import { protect } from '../middleware/authMiddleware.js'; 
const router = express.Router();

router.get('/available-slots', getAvailableSlots);

router.route('/')
  .post(protect, createBooking)         
  .get(protect, getBookings);   

router.get('/today', protect, getBookingsToday);

router.route('/:id')
  .get(protect, getBookingById)
  .put(protect, updateBooking); 

export default router;
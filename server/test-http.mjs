import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import User from './models/User.js';
import Service from './models/Service.js';
import Booking from './models/Booking.js';
import { deleteService } from './controllers/serviceController.js';
import { updateBooking } from './controllers/bookingController.js';
import { protect } from './middleware/authMiddleware.js';

const mongoURI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/BookingSystem';
await mongoose.connect(mongoURI);

const app = express();
app.use(express.json());

const makeRes = () => {
  const res = {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      JSON.stringify(payload);
      return this;
    },
  };
  return res;
};

const user = await User.findOne({ role: { $in: ['admin', 'manager'] } });
const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);
const authReq = (method, url, body = {}) => ({
  method,
  url,
  headers: { authorization: `Bearer ${token}` },
  body,
  params: {},
  user,
});

// --- Bug 1: delete service ---
const svc = await Service.create({ name: 'HttpDel_' + Date.now(), duration: 30, price: 10 });
const delReq = authReq('DELETE', `/api/services/${svc._id}`);
delReq.params.id = svc._id.toString();
const delRes = makeRes();
await deleteService(delReq, delRes, () => {});
console.log('DELETE service', delRes.statusCode, delRes.body);

// --- Bug 2: status update with full populated booking body ---
const serviceRef = (await Service.findOne())._id;
const booking = await Booking.create({
  serviceId: serviceRef,
  customerName: 'Test User',
  customerEmail: 'testuser@example.com',
  date: new Date(),
  startTime: '11:00',
  status: 'pending',
});
const populated = await Booking.findById(booking._id).populate('serviceId');
const spreadBody = JSON.parse(JSON.stringify({ ...populated.toObject(), status: 'confirmed' }));

const updReq = authReq('PUT', `/api/bookings/${booking._id}`);
updReq.params.id = booking._id.toString();
updReq.body = spreadBody;
const updRes = makeRes();
await updateBooking(updReq, updRes, () => {});
console.log('PUT spread booking', updRes.statusCode, updRes.body?.message || updRes.body?.data?.status);

updReq.body = { status: 'completed' };
const updRes2 = makeRes();
await updateBooking(updReq, updRes2, () => {});
console.log('PUT status only', updRes2.statusCode, updRes2.body?.data?.status);

await Booking.findByIdAndDelete(booking._id);
await mongoose.disconnect();
console.log('done');

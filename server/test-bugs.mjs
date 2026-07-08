import 'dotenv/config';
import mongoose from 'mongoose';
import Booking from './models/Booking.js';
import Service from './models/Service.js';

const mongoURI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/BookingSystem';
await mongoose.connect(mongoURI);

const svc = await Service.findOne();
const booking = await Booking.create({
  serviceId: svc._id,
  customerName: 'T',
  customerEmail: 't@test.com',
  date: new Date(),
  startTime: '10:00',
  status: 'pending',
});

const populated = await Booking.findById(booking._id).populate('serviceId');
const fullBody = JSON.parse(JSON.stringify({ ...populated.toObject(), status: 'confirmed' }));
console.log('serviceId type', typeof fullBody.serviceId);

try {
  await Booking.findByIdAndUpdate(booking._id, fullBody, { new: true, runValidators: true });
  console.log('OLD direct req.body: success');
} catch (e) {
  console.log('OLD direct req.body: error', e.name, e.message);
  if (e.errors) {
    console.log('field errors:', Object.fromEntries(Object.entries(e.errors).map(([k, v]) => [k, v.message])));
  }
}

try {
  await Booking.findByIdAndUpdate(booking._id, { $set: fullBody }, { new: true, runValidators: true });
  console.log('$set full body: success');
} catch (e) {
  console.log('$set full body: error', e.name, e.message);
}

// Test delete response with returning raw doc vs connection
const testSvc = await Service.create({ name: 'TestDel2_' + Date.now(), duration: 30, price: 10 });
const deleted = await Service.findByIdAndDelete(testSvc._id);
try {
  JSON.stringify(deleted);
  console.log('deleted doc serializes ok');
} catch (e) {
  console.log('deleted doc serialize error:', e.message);
}

try {
  JSON.stringify(mongoose.connection);
  console.log('connection serializes ok');
} catch (e) {
  console.log('connection serialize error:', e.message);
}

await Booking.findByIdAndDelete(booking._id);
await mongoose.disconnect();

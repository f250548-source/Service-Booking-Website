import mongoose from 'mongoose';

const dayHoursSchema = new mongoose.Schema({
  day: {
    type: String,
    enum: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'],
    required: true,
    unique: true
  },
  isOpen: { type: Boolean, default: true },
  openTime: { type: String, default: "09:00" }, 
  closeTime: { type: String, default: "17:00" } 
});

const BusinessHours = mongoose.model('BusinessHours', dayHoursSchema);
export default BusinessHours;
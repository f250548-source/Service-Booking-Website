import mongoose from 'mongoose'

const bookingSchema=mongoose.Schema({
    serviceId:{type:mongoose.Schema.Types.ObjectId,
        ref:'Service',
        required:true
    },
    customerName:{type:String,required:true,trim:true},
    customerEmail:{type:String,required:true,trim:true},
    date: { type: Date, required: true },       
    startTime: { type: String, required: true },  
    status: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled', 'completed'],
    default: 'pending'
  }
}, { timestamps: true });

const Booking=mongoose.model('Booking',bookingSchema);
export default Booking;
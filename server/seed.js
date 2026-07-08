import mongoose from 'mongoose';
import dotenv from 'dotenv';
import BusinessHours from './models/BusinessHours.js';

dotenv.config();

const defaultHours = [
  { day: 'monday', isOpen: true, openTime: '09:00', closeTime: '17:00' },
  { day: 'tuesday', isOpen: true, openTime: '09:00', closeTime: '17:00' },
  { day: 'wednesday', isOpen: true, openTime: '09:00', closeTime: '17:00' },
  { day: 'thursday', isOpen: true, openTime: '09:00', closeTime: '17:00' },
  { day: 'friday', isOpen: true, openTime: '09:00', closeTime: '17:00' },
  { day: 'saturday', isOpen: false, openTime: '00:00', closeTime: '00:00' }, 
  { day: 'sunday', isOpen: false, openTime: '00:00', closeTime: '00:00' }  
];

const insertInitialData = async () => {
  try {
  await mongoose.connect(process.env.MONGO_URI);
    console.log('Database connected for setup...');

    await BusinessHours.deleteMany();

    await BusinessHours.insertMany(defaultHours);
    console.log('Successfully added default business hours!');

    process.exit(0);
  } catch (error) {
    console.error('Setup failed:', error);
    process.exit(1);
  }
};

insertInitialData();
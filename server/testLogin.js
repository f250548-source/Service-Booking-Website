import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from './models/User.js';

const testLogin = async () => {
  try {
    const mongoURI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/BookingSystem';
    await mongoose.connect(mongoURI);
    console.log('✅ Connected to MongoDB');

    const testEmail = 'admin@bookingsystem.com';
    const testPassword = 'admin123';

    console.log(`\n🔐 Testing login for: ${testEmail}`);
    
    const user = await User.findOne({ email: testEmail });
    
    if (!user) {
      console.log('❌ User not found');
      process.exit(1);
    }

    console.log('✅ User found');
    console.log(`Role: ${user.role}`);
    console.log(`Stored password hash: ${user.password.substring(0, 30)}...`);

    // Test password comparison
    const isMatch = await bcrypt.compare(testPassword, user.password);
    console.log(`\n🔍 Password comparison result: ${isMatch}`);

    if (isMatch) {
      console.log('✅ Password is CORRECT - Login should work!');
    } else {
      console.log('❌ Password is INCORRECT - This is the problem');
      
      // Let's try to hash the password again to see what we get
      const salt = await bcrypt.genSalt(10);
      const newHash = await bcrypt.hash(testPassword, salt);
      console.log(`\n🔧 New hash would be: ${newHash}`);
      console.log(`Current hash is:  ${user.password}`);
    }

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
};

testLogin();
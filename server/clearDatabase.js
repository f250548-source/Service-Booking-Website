import 'dotenv/config';
import mongoose from 'mongoose';

const mongoURI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/BookingSystem';

const clearDatabase = async () => {
  try {
    console.log('🔄 Connecting to MongoDB...');
    await mongoose.connect(mongoURI);
    console.log('✅ Connected to MongoDB');

    console.log('\n🗑️  Clearing all collections...');
    
    // Get all collections
    const collections = await mongoose.connection.db.listCollections().toArray();
    
    if (collections.length === 0) {
      console.log('📭 Database is already empty.');
    } else {
      for (const collection of collections) {
        const collectionName = collection.name;
        await mongoose.connection.db.collection(collectionName).deleteMany({});
        console.log(`  ✓ Cleared ${collectionName}`);
      }
    }

    console.log('\n✅ Database cleared successfully!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
    
    console.log('\n🌱 Now run: node seedAdmin.js to create the admin account');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error clearing database:', error);
    process.exit(1);
  }
};

clearDatabase();
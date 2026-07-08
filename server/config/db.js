import mongoose from 'mongoose'

const connectDB=async()=>{
    try{
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to database successfully");
    }
    catch(error){
        console.log("Connection Failed",error)
        process.exit(1);
    }
}

export default connectDB;
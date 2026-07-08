import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'

const userSchema =mongoose.Schema({
    name:{
        type:String,
        required:true,
        trim:true
    },
    password:{
        type:String,
        required:true,
        trim:true
    },
    email:{
        type:String,
        required:true,
        unique:true,
        trim:true
    },
    role:{
        type:String,
        enum:['customer','admin','manager','employee'],
        default:'customer',
        required:true
    }
},{timestamps:true})

userSchema.pre('save',async function(next){
    try{
    if(!this.isModified('password'))return next();

    const salt=await bcrypt.genSalt(10);
    this.password=await bcrypt.hash(this.password,salt);
    next();}
    catch(error){
        next(error);
    }
})

userSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

const User=mongoose.model('User',userSchema);

export default User;
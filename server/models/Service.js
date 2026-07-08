import mongoose from 'mongoose'

const serviceSchema=new mongoose.Schema({
    name:{type: String ,required:true,trim:true,unique:true},
    description:{type:String ,required:false},
    duration:{type:Number,required:true},
    price:{type:Number,required:true},
    isActive:{type:Boolean,default:true}
},{timestamps:true})

const Service=mongoose.model('Service',serviceSchema);
export default Service;
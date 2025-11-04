const mongoose=require('mongoose');
const serviceSchema=new mongoose.Schema({
    userId:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true},
    vehicleModel:{type:String,required:true},
    serviceType:{type:String,enum:['basic','premium','full'],required:true},
    bookingDate:{type:Date,required:true},
    const:{type:Number,required:true},
    status:{type:String,enum:['booked','completed'],default:'booked'},
    createdAt:{type:Date,default:Date.now}
});
module.exports=mongoose.model('Service',serviceSchema);
const jwt=require('jsonwebtoken');
const User=require('../models/user.model');
const auth=async(req,res,next)=>{
    try{
        const header=req.headers.authorization;
if(!header||!header.startsWith('Bearer')) return 
res.status(401).json({error:'Unauthorized'});
const token=header.split(' ')[1];
const payload=jwt.verify(token,process.env.JWT_SECRET);
const user=awaitUser.findById(payload.id).select('-password');
if(!user) returnres.status(401).json({error:'Invalid token user'});
req.user=user;
next();

    }catch(err){
        return res.status(401).json({error:'Invalid/Expired token'});
    }
};
module.exports=auth;
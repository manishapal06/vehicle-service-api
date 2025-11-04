const express=require('express');
const authRoutes=require('./routes/auth.routes');
const serviceRoutes=require('./routes/service.routes');
const app=express();
app.use(express.json());
app.use('/api/auth',authRoutes);
app.use('/api/service',serviceRoutes);
app.use((err,req,res,next)=>{
    console.error(err);
    res.status(err.status||500).json({error:err.message||'Server error'});
});
module.exports=app;
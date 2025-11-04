const express=require('express');
const router=express.Router();
const auth=require('../middlewares/auth.middleware');
const{bookService,completeService,getReport}=require('../controllers/service.controller');
router.post('/book',auth,bookService);
router.patch('/complete/:id',auth,completeService);
router.get('/report',auth,getReport);
module.exports=router;
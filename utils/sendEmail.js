const nodemailer=require('nodemailer');
async function createTransporter(){
    if(process.env.ETHEREAL_USER && process.env.ETHEREAL_PASS){
        return nodemailer.createTransport({
            host:'smtp.ethereal.email',
            port:587,
            auth:{
                user:process.env.ETHEREAL_USER,
                pass:process.env.ETHEREAL_PASS
                
            }
        });
    }
    if(process.env.GMAIL_USER && process.env.GMAIL_PASS){
        return nodemailer.createTransport({
            service:'gmail',
            auth:{
                user:process.env.GMAIL_USER,
                pass:process.env.GMAIL_PASS
            }
        });
    }
    const testAccount=await
    nodemailer.createTestAccount();
    process.env.ETHEREAL_USER=testAccount.user;
    process.env.ETHEREAL_PASS=testAccount.pass;
    return nodemailer.createTransport({
        host:'smtp.ethereal.email',
        port:587,
        auth:testAccount
    });
}
async function sendEmail({to,subject,html}){
    const Transporter=await
    createTransporter();
    const from=process.env.GMAIL_USER||process.env.ETHEREAL_USER||'no-reply@example.com';
    const info=await
    Transporter.sendMail({from,to,subject,html});
    return{
        messageId:info.messageId,
        preview:
        nodemailer.getTestMessageUrl(info)||null
    };
}
module.exports=sendEmail;
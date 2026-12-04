import {createApp} from './src/app.js';
import {startNotifications} from './src/notifications.js';
import {logger} from './src/logger.js';
const {app,db}=createApp();
export default app;
if(!process.env.VERCEL){
 const stopNotifications=startNotifications(db);
 const server=app.listen(Number(process.env.PORT||3000),'0.0.0.0',()=>logger.info({event:'server_started',port:Number(process.env.PORT||3000)}));
 function close(){stopNotifications();server.close(()=>{db.close();process.exit(0);});}
 process.on('SIGINT',close);process.on('SIGTERM',close);
}

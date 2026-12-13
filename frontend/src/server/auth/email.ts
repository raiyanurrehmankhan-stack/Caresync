import 'server-only';
import { configuration } from '../config/environment';
import { DomainError } from '../shared/errors';
export interface EmailSender { send(to:string,subject:string,body:string):Promise<void> }
export const emailSender:EmailSender={async send(to,subject,body){
 const env=configuration();
 const response=await fetch('https://api.resend.com/emails',{method:'POST',headers:{
  Authorization:`Bearer ${env.MAIL_API_KEY}`,'Content-Type':'application/json'},
  body:JSON.stringify({from:env.MAIL_FROM,to:[to],subject,text:body}),signal:AbortSignal.timeout(10000)});
 if(!response.ok)throw new DomainError('EMAIL_UNAVAILABLE',503,'Email delivery is unavailable. Try again later.');
}};

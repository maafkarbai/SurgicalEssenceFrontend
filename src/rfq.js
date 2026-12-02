import {z} from 'zod';
import {validateBuyerRequirements} from './buyer-requirements.js';
const text=(max)=>z.string().trim().max(max);
export const buyerTypes=['Distributor','Importer / wholesaler','OEM / private-label brand','Procurement manager','Sourcing company','Other business'];
const schema=z.object({
 name:text(120).min(2,'Enter your full name.'),company:text(180).min(2,'Enter your company name.'),
 email:text(254).email('Enter a valid business email.'),country:text(100).min(2,'Enter your country.'),
 buyerType:z.enum(buyerTypes,{error:'Select your buyer type.'}),products:text(5000).default(''),quantities:text(1000).default(''),
 oem:text(3000).default(''),message:text(8000).default(''),website:text(0).default(''),
 intent:z.enum(['quote','distributor','catalogue','documentation','oem','contact']).optional(),
 territory:text(300).optional(),purchasing:text(1000).optional(),interests:text(1000).optional(),
 // The shared requirements validator canonicalises every row before this schema.
 bulkRequirements:z.array(z.unknown()).max(100).optional(),
 requestId:z.uuid().optional(),items:z.array(z.object({code:z.string().min(1).max(100).regex(/^[A-Za-z0-9][A-Za-z0-9._-]*$/,'Invalid reference.'),quantity:z.number().int().min(1).max(1000000).nullable()})).max(50).default([])
}).superRefine((v,ctx)=>{if(!v.products && !v.items.length&&!v.bulkRequirements?.length) ctx.addIssue({code:'custom',path:['products'],message:'Enter product names or reference numbers, add an instrument to your quote list, or confirm a requirements CSV.'});});
export function validateRfq(body) {
 let items=[];
 try { items=typeof body.items==='string'?JSON.parse(body.items||'[]'):(body.items||[]); } catch { return {errors:{items:'Your quote list could not be read. Review the list and try again.'}}; }
 let bulkRequirements;
 if(body.bulkRequirements!==undefined){
  const parsed=validateBuyerRequirements(body.bulkRequirements);
  if(parsed.errors.length){const issue=parsed.errors[0];return {errors:{bulkRequirements:`${issue.row?'Row '+issue.row+': ':''}${issue.message}`}};}
  if(body.bulkConfirmed!=='yes')return {errors:{bulkRequirements:'Review and confirm your CSV requirements before sending the enquiry.'}};
  bulkRequirements=parsed.rows;
 }
 const result=schema.safeParse({...body,items,...(bulkRequirements?{bulkRequirements}:{})});
 if(!result.success) return {errors:Object.fromEntries(result.error.issues.map(i=>[i.path[0],i.message]))};
 if(new Set(result.data.items.map(i=>i.code)).size!==result.data.items.length) return {errors:{items:'Remove duplicate instruments from your quote list.'}};
 return {data:result.data};
}

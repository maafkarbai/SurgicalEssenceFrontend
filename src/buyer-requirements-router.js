import express from 'express';
import multer from 'multer';
import {rateLimit} from 'express-rate-limit';
import {BUYER_CSV_LIMITS,parseBuyerRequirementsCsv,validateBuyerRequirements,buyerRequirementsTemplate} from './buyer-requirements.js';

// Buyer requirements are independent of the private catalogue importer. Uploaded
// bytes live only in the bounded request buffer; nothing is staged to disk/DB.
export function createBuyerRequirementsRouter({render,csrfValid,originAllowed,limit=10}){
 const router=express.Router();
 router.use((req,res,next)=>{res.set({'Cache-Control':'no-store','X-Robots-Tag':'noindex, follow'});next();});
 const page=(req,res,view,data={},status=200)=>render(req,res,view,{noindex:true,label:'Bulk requirements',title:'Upload Instrument Requirements CSV | Surgical Essence',description:'Prepare and review a buyer requirements CSV before submitting a business quotation enquiry.',csvErrors:[],limits:BUYER_CSV_LIMITS,previewRows:[],uploadName:'',...data},status);
 const expired=(req,res)=>page(req,res,'buyer-requirements-upload',{csvErrors:[{row:0,column:'form',message:'Your form session expired. Reload this page and try again.'}]},403);
 const guard=(req,res,next)=>csrfValid(req)?next():expired(req,res);
 const uploadLimit=rateLimit({windowMs:15*60000,limit,standardHeaders:'draft-8',legacyHeaders:false,handler:(req,res)=>page(req,res,'buyer-requirements-upload',{csvErrors:[{row:0,column:'file',message:'Too many uploads. Please wait 15 minutes before trying again.'}]},429)});
 const upload=multer({storage:multer.memoryStorage(),limits:{fileSize:BUYER_CSV_LIMITS.maxBytes,files:1,fields:2,fieldSize:512,parts:3}}).single('requirements');
 router.get('/',(req,res)=>page(req,res,'buyer-requirements-upload'));
 router.get('/template.csv',(req,res)=>res.attachment('surgical-essence-requirements.csv').type('text/csv; charset=utf-8').send(buyerRequirementsTemplate()));
 router.post('/preview',uploadLimit,(req,res,next)=>originAllowed(req)?next():expired(req,res),(req,res)=>{
  upload(req,res,error=>{
   if(error){const tooLarge=error.code==='LIMIT_FILE_SIZE'||error.code==='LIMIT_FIELD_VALUE';return page(req,res,'buyer-requirements-upload',{csvErrors:[{row:0,column:'file',message:tooLarge?'The upload exceeds the 64 KiB file or form-field limit.':'Upload one CSV file using the requirements field, with no additional files.'}]},tooLarge?413:422);}
   if(!csrfValid(req))return expired(req,res);
   if(!req.file||!/^.{1,120}\.csv$/i.test(req.file.originalname))return page(req,res,'buyer-requirements-upload',{csvErrors:[{row:0,column:'file',message:'Choose one .csv file saved as UTF-8. Excel workbooks and PDFs are not supported here.'}]},422);
   const parsed=parseBuyerRequirementsCsv(req.file.buffer);
   if(parsed.errors.length)return page(req,res,'buyer-requirements-upload',{csvErrors:parsed.errors},422);
   return page(req,res,'buyer-requirements-preview',{previewRows:parsed.rows,uploadName:req.file.originalname});
  });
 });
 router.post('/use',guard,(req,res)=>{
  const parsed=validateBuyerRequirements(req.body?.bulkRequirements);
  if(parsed.errors.length||req.body?.confirmRequirements!=='yes')return page(req,res,'buyer-requirements-upload',{csvErrors:parsed.errors.length?parsed.errors:[{row:0,column:'confirmation',message:'Review the preview and explicitly confirm that you want to use these rows.'}]},422);
  return render(req,res,'rfq',{noindex:true,bulkRows:parsed.rows,values:{bulkRequirements:JSON.stringify(parsed.rows),bulkConfirmed:'yes'}});
 });
 return router;
}

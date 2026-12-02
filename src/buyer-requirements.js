import {parse} from 'csv-parse/sync';

export const BUYER_CSV_LIMITS=Object.freeze({maxBytes:65536,maxRows:100,maxReference:100,maxName:200,maxNotes:500,maxQuantity:1000000});
const headers=new Set(['reference','product_name','quantity','notes']);
const fields=['reference','name','quantity','notes'];
const forbiddenSingleLine=/[\u0000-\u001f\u007f-\u009f\u2028\u2029]/u;
const forbiddenNotes=/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f]/u;
const error=(row,column,message)=>({row,column,message});
const failed=(row,column,message)=>({rows:[],errors:[error(row,column,message)]});
const blank=value=>typeof value==='string'&&!value.trim();

// Values stay literal buyer text. This module neither resolves catalogue records nor executes formulas.
function validateRows(value,sourceRows=[]){
 if(!Array.isArray(value))return failed(0,'file','Requirements must be a JSON array of rows.');
 const rows=[],errors=[],references=new Set();let nonempty=0;
 for(let index=0;index<value.length;index++){
  const rowNumber=sourceRows[index]||index+1,input=value[index];
  if(!input||typeof input!=='object'||Array.isArray(input)||!fields.every(key=>Object.hasOwn(input,key))||Object.keys(input).some(key=>!fields.includes(key))){errors.push(error(rowNumber,'row','Each row must contain only reference, name, quantity and notes.'));if(errors.length>=BUYER_CSV_LIMITS.maxRows)break;continue;}
  if(['reference','name','notes'].every(key=>blank(input[key]))&&input.quantity===null)continue;
  // Count every nonempty input, including invalid rows, to keep error processing bounded.
  if(++nonempty>BUYER_CSV_LIMITS.maxRows){errors.push(error(rowNumber,'row-limit','Use at most 100 non-empty requirement rows.'));break;}
  let valid=true;
  for(const [key,max] of [['reference',BUYER_CSV_LIMITS.maxReference],['name',BUYER_CSV_LIMITS.maxName],['notes',BUYER_CSV_LIMITS.maxNotes]]){
   const field=input[key];
   if(typeof field!=='string'){errors.push(error(rowNumber,key,'Use plain text for this field.'));valid=false;continue;}
   if(field.length>max){errors.push(error(rowNumber,key,`Use at most ${max} characters.`));valid=false;}
   if(!field.isWellFormed()||(key==='notes'?forbiddenNotes:forbiddenSingleLine).test(field)){errors.push(error(rowNumber,key,key==='notes'?'Remove unsupported control characters from the notes.':'Use a single line without tabs or control characters.'));valid=false;}
  }
  if(typeof input.reference==='string'&&typeof input.name==='string'&&blank(input.reference)&&blank(input.name)){errors.push(error(rowNumber,'reference','Enter a reference or product name for this row.'));valid=false;}
  if(input.quantity!==null&&(!Number.isSafeInteger(input.quantity)||input.quantity<1||input.quantity>BUYER_CSV_LIMITS.maxQuantity)){errors.push(error(rowNumber,'quantity','Use a whole-number quantity from 1 to 1000000, or leave it blank.'));valid=false;}
  if(typeof input.reference==='string'&&!blank(input.reference)){
   const key=input.reference.trim().toLowerCase();
   if(references.has(key)){errors.push(error(rowNumber,'reference','This reference already appears in another row. Keep each reference on one row.'));valid=false;}
   references.add(key);
  }
  if(valid)rows.push({reference:input.reference,name:input.name,quantity:input.quantity,notes:input.notes});
  // A malformed direct array must not generate an unbounded error list.
  if(errors.length>=BUYER_CSV_LIMITS.maxRows)break;
 }
 if(errors.length)return {rows:[],errors};
 if(!rows.length)return failed(0,'file','Add at least one requirement row with a reference or product name.');
 if(Buffer.byteLength(JSON.stringify(rows),'utf8')>BUYER_CSV_LIMITS.maxBytes)return failed(0,'file','The structured requirements exceed 64 KiB. Use fewer rows or shorter notes.');
 return {rows,errors:[]};
}

/** Validate untrusted canonical rows at preview, confirmation and final acceptance. */
export function validateBuyerRequirements(value){
 if(typeof value==='string'){
  if(Buffer.byteLength(value,'utf8')>BUYER_CSV_LIMITS.maxBytes)return failed(0,'file','The structured requirements exceed 64 KiB. Use fewer rows or shorter notes.');
  try{value=JSON.parse(value);}catch{return failed(0,'file','The requirements could not be read. Upload the CSV again.');}
 }
 if(Array.isArray(value)){
  try{if(Buffer.byteLength(JSON.stringify(value),'utf8')>BUYER_CSV_LIMITS.maxBytes)return failed(0,'file','The structured requirements exceed 64 KiB. Use fewer rows or shorter notes.');}
  catch{return failed(0,'file','The requirements could not be read. Upload the CSV again.');}
 }
 return validateRows(value);
}

/** Decode only strict UTF-8; never let the CSV reader auto-detect a UTF-16 spreadsheet. */
export function parseBuyerRequirementsCsv(buffer){
 if(!Buffer.isBuffer(buffer))return failed(0,'file','Choose a UTF-8 CSV file.');
 if(buffer.length>BUYER_CSV_LIMITS.maxBytes)return failed(0,'file','The CSV file must be at most 64 KiB.');
 let text;
 try{text=new TextDecoder('utf-8',{fatal:true}).decode(buffer);}catch{return failed(0,'file','Save the CSV file as UTF-8 and upload it again.');}
 if(forbiddenNotes.test(text))return failed(0,'file','The file contains unsupported binary or control characters. Save it as UTF-8 CSV.');
 let records;
 try{records=parse(text,{skip_empty_lines:true,relax_column_count:false,max_record_size:BUYER_CSV_LIMITS.maxBytes,info:true});}
 catch{return failed(0,'file','The CSV has malformed quotes or inconsistent columns. Use the template and check every row.');}
 if(!records.length)return failed(1,'header','Add a header row and at least one requirement row.');
 const names=records[0].record.map(name=>name.trim().toLowerCase()),seen=new Set(),errors=[];
 for(const name of names){if(!headers.has(name))errors.push(error(1,'header','Use only reference, product_name, quantity and notes headers.'));else if(seen.has(name))errors.push(error(1,'header','Each CSV header may appear only once.'));seen.add(name);}
 if(!seen.has('quantity'))errors.push(error(1,'quantity','Include a quantity column, even when quantities are blank.'));
 if(!seen.has('reference')&&!seen.has('product_name'))errors.push(error(1,'header','Include a reference or product_name column.'));
 if(errors.length)return {rows:[],errors};
 const canonical=[],sourceRows=[];
 for(let index=1;index<records.length;index++){
  const record=records[index].record,rowNumber=records[index].info.lines;
  if(record.every(blank))continue;
  if(canonical.length>=BUYER_CSV_LIMITS.maxRows)return failed(rowNumber,'row-limit','Use at most 100 non-empty requirement rows.');
  const get=key=>{const position=names.indexOf(key);return position<0?'':record[position];};
  const quantity=get('quantity');
  if(quantity!==''&&!/^[0-9]+$/.test(quantity))return failed(rowNumber,'quantity','Use a whole-number quantity from 1 to 1000000, or leave it blank.');
  canonical.push({reference:get('reference'),name:get('product_name'),quantity:quantity===''?null:Number(quantity),notes:get('notes')});
  sourceRows.push(rowNumber);
 }
 return validateRows(canonical,sourceRows);
}

export function buyerRequirementsTemplate(){return 'reference,product_name,quantity,notes\r\n003-004-00,Scalpel handle No. 4,100,Example row - replace with your requirements\r\n';}

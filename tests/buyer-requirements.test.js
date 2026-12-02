import {test} from 'node:test';
import assert from 'node:assert/strict';
import {parseBuyerRequirementsCsv,validateBuyerRequirements,buyerRequirementsTemplate,BUYER_CSV_LIMITS} from '../src/buyer-requirements.js';

const csv=value=>parseBuyerRequirementsCsv(Buffer.from(value,'utf8'));
const row=(overrides={})=>({reference:'001-004',name:'Forceps',quantity:1,notes:'',...overrides});
function invalid(result,column){assert.deepEqual(result.rows,[]);assert.ok(result.errors.length);for(const error of result.errors){assert.equal(typeof error.row,'number');assert.equal(typeof error.column,'string');assert.equal(typeof error.message,'string');}if(column)assert.ok(result.errors.some(error=>error.column===column),JSON.stringify(result.errors));return result;}

test('limits and downloadable four-column template follow the public contract',()=>{
 assert.deepEqual(BUYER_CSV_LIMITS,{maxBytes:65536,maxRows:100,maxReference:100,maxName:200,maxNotes:500,maxQuantity:1000000});
 const template=buyerRequirementsTemplate();assert.equal(typeof template,'string');assert.match(template,/^reference,product_name,quantity,notes\r?\n/);const result=csv(template);assert.deepEqual(result.errors,[]);assert.equal(result.rows.length,1);assert.ok(result.rows[0].reference);
});
test('CSV preserves leading zeros, Unicode, quoted multiline text and literal formula-like values',()=>{
 const result=csv('\ufeffreference,product_name,quantity,notes\r\n000012,"=SUM(1,2)",0002,"Buyer says ""hello""\r\n第二行\t@literal"\r\n');
 assert.deepEqual(result.errors,[]);assert.deepEqual(result.rows,[{reference:'000012',name:'=SUM(1,2)',quantity:2,notes:'Buyer says "hello"\r\n第二行\t@literal'}]);
});
test('minimal reference or product_name headers are valid; empty optional cells canonicalize',()=>{
 assert.deepEqual(csv('reference,quantity\n001,\n').rows,[row({reference:'001',name:'',quantity:null})]);
 assert.deepEqual(csv('product_name,quantity\nNeedle holder,7\n').rows,[row({reference:'',name:'Needle holder',quantity:7})]);
 assert.deepEqual(csv('reference,product_name,quantity,notes\n, ,,\n001,,1,\n\n').rows,[row({reference:'001',name:''})]);
 assert.deepEqual(csv('product_name,quantity\n"  exact plain text  ",1').rows,[row({reference:'',name:'  exact plain text  '})]);
});
test('unknown, duplicate and missing mandatory headers fail with safe column errors',()=>{
 for(const input of ['reference,product_name\nA,Name','notes,quantity\nNote,1','reference,quantity,unexpected\nA,1,X','reference,reference,quantity\nA,B,1','reference,quantity,quantity\nA,1,2'])invalid(csv(input));
 invalid(csv('reference,quantity,product_name,notes,approved\nA,1,N,x,true'));
});
test('malformed record counts and quoting reject the whole file without exposing parser input',()=>{
 for(const input of ['reference,quantity\nA,1,secret-sentinel','reference,quantity\nA','reference,quantity\n"secret-sentinel,1','reference,quantity\nA"secret-sentinel,1']){
  const result=invalid(csv(input));assert.doesNotMatch(JSON.stringify(result.errors),/secret-sentinel|CSV_INVALID|stack|node_modules/);
 }
});
test('bad UTF-8, binary and controls fail; a UTF-8 encoded replacement glyph remains plain text',()=>{
 for(const input of [Buffer.from([0xff,0xfe,0,0]),Buffer.from([0xc0,0xaf]),Buffer.from('reference,quantity\nA\0B,1'),Buffer.from('reference,quantity\nA\x01,1'),Buffer.from('PK\x03\x04stuff')])invalid(parseBuyerRequirementsCsv(input));
 invalid(parseBuyerRequirementsCsv('reference,quantity\nA,1'));
 for(const reference of ['A\tB','A\nB','A\rB','A\u007fB','A\u0085B'])invalid(validateBuyerRequirements([row({reference})]),'reference');
 invalid(validateBuyerRequirements([row({name:'Name\nOther'})]),'name');
 invalid(validateBuyerRequirements([row({notes:'bad\u0000notes'})]),'notes');
 assert.deepEqual(csv('product_name,quantity\n� instrument,1').errors,[]);
});
test('quantity accepts only positive ASCII digit CSV cells or blank and never coerces direct JSON',()=>{
 for(const value of ['0','-1','+1','1.0','1e3','1,000',' 1 ','1000001','１２'])invalid(csv(`reference,quantity\nA,"${value}"`),'quantity');
 assert.equal(csv('reference,quantity\nA,1000000').rows[0].quantity,1000000);
 for(const quantity of ['1','',0,-1,1.5,1000001,Infinity,NaN,true])invalid(validateBuyerRequirements([row({quantity})]),'quantity');
 assert.equal(validateBuyerRequirements([row({quantity:null})]).rows[0].quantity,null);
});
test('duplicate nonempty references are rejected case insensitively without summing',()=>{
 const result=invalid(csv('reference,product_name,quantity\nAbC,,2\naBc,,3'),'reference');assert.equal(result.errors[0].row,3);
 invalid(validateBuyerRequirements([row({reference:'ABC'}),row({reference:'abc'})]),'reference');
 assert.equal(validateBuyerRequirements([row({reference:'',name:'Named'}),row({reference:'',name:'Named'})]).rows.length,2);
});
test('every nonempty row needs a reference or name and empty rows never count toward the cap',()=>{
 invalid(csv('reference,product_name,quantity,notes\n,,1,note'),'reference');
 invalid(validateBuyerRequirements([row({reference:' ',name:' ',quantity:null,notes:'Has notes'})]),'reference');
 invalid(csv('reference,quantity\n\n,\n'));invalid(validateBuyerRequirements([]));
 const full='reference,quantity\n'+Array.from({length:100},(_,i)=>`00${i},1`).join('\n');assert.equal(csv(full).rows.length,100);invalid(csv(full+'\n101,1'));
 const blanks='reference,product_name,quantity,notes\n'+',,,\n'.repeat(120)+'A,,1,';assert.equal(csv(blanks).rows.length,1);
 invalid(validateBuyerRequirements(Array.from({length:101},(_,i)=>row({reference:String(i)}))));
});
test('field bounds, file byte bound and canonical JSON budget apply independently',()=>{
 for(const [field,max] of [['reference',100],['name',200],['notes',500]]){assert.deepEqual(validateBuyerRequirements([row({[field]:'x'.repeat(max)})]).errors,[]);invalid(validateBuyerRequirements([row({[field]:'x'.repeat(max+1)})]),field);}
 const prefix='reference,quantity\nA,1\n';const exact=Buffer.concat([Buffer.from(prefix),Buffer.alloc(65536-Buffer.byteLength(prefix),10)]);assert.equal(parseBuyerRequirementsCsv(exact).rows.length,1);invalid(parseBuyerRequirementsCsv(Buffer.concat([exact,Buffer.from('\n')])));
 const tooBig=Array.from({length:100},(_,i)=>row({reference:String(i),name:'名'.repeat(200),notes:'注'.repeat(500)}));invalid(validateBuyerRequirements(tooBig));
 const raw=' '.repeat(65537);invalid(validateBuyerRequirements(raw));
});
test('structured untrusted data rejects malformed JSON, shapes, extra keys and typed tampering',()=>{
 for(const input of [null,{},'not json','{}',true,3,'[',Array(1),[null],[[]],[{reference:'A',name:'',quantity:1}],[row({reference:1})],[row({name:{html:'unsafe'}})],[row({notes:[]})],[{...row(),sourceApproved:true}],[{...row(),buyerAccountId:'forged'}]])invalid(validateBuyerRequirements(input));
 const literal=row({name:'<img src=x onerror=alert(1)>',notes:'=HYPERLINK("https://example.com")\n@literal'});assert.deepEqual(validateBuyerRequirements(JSON.stringify([literal])),{rows:[literal],errors:[]});
});
test('CSV error locations retain source rows after ignored empty records',()=>{
 const result=invalid(csv('reference,product_name,quantity,notes\n\n,,,\nA,,1,\n\nA,,2,'),'reference');assert.equal(result.errors[0].row,6);
});
test('structured input and error output remain bounded even for malformed large arrays',()=>{
 invalid(validateBuyerRequirements([row({notes:'\ud800'})]),'notes');
 const malformed=invalid(validateBuyerRequirements(Array.from({length:10000},()=>null)));assert.ok(malformed.errors.length<=100);
 const cyclic=[];cyclic.push(cyclic);invalid(validateBuyerRequirements(cyclic));
 const csvRows='reference,product_name,quantity,notes\n'+Array.from({length:100},(_,i)=>`${i},${'n'.repeat(120)},1,${'x'.repeat(500)}`).join('\n');assert.ok(Buffer.byteLength(csvRows)<65536);invalid(csv(csvRows));
});

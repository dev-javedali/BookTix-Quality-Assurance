const fs=require('node:fs'), crypto=require('node:crypto'), cp=require('node:child_process');
const newman=require(process.env.NEWMAN_MODULE);
const BASE=process.env.BOOKTIX_API_BASE;
if(BASE!=='http://127.0.0.1:8080'||process.env.BOOKTIX_QA_DISPOSABLE!=='true'||process.env.POSTGRES_DB!=='booktix_api_qa')throw Error('Disposable loopback QA only');
const email='qa-newman@booktix.test',pw='Newman-only-QA-2026!';
const headers={'Content-Type':'application/json'};
let cookie='';
async function request(path,body,csrf){
  const response=await fetch(BASE+'/api/v1'+path,{method:body===undefined?'GET':'POST',headers:{...headers,...(cookie?{Cookie:cookie}:{}),...(csrf?{'X-CSRF-TOKEN':csrf}:{})},...(body===undefined?{}:{body:JSON.stringify(body)})});
  const set=response.headers.get('set-cookie');if(set)cookie=set.split(';')[0];
  const data=await response.json();if(!response.ok||!data.success)throw Error('Fixture request '+path+' failed '+response.status);return data.data;
}
function totp(secret){
 let str=secret.toUpperCase(),buf=0,bits=0,bytes=[];
 for(const ch of str){buf=(buf<<5)|'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'.indexOf(ch);bits+=5;if(bits>=8){bits-=8;bytes.push((buf>>bits)&255);}}
 const counter=Buffer.alloc(8);counter.writeBigUInt64BE(BigInt(Math.floor(Date.now()/30000)));
 const h=crypto.createHmac('sha1',Buffer.from(bytes)).update(counter).digest(), off=h[h.length-1]&15;
 return String((h.readUInt32BE(off)&0x7fffffff)%1000000).padStart(6,'0');
}
const output='newman-evidence';fs.mkdirSync(output,{recursive:true});
const collection=JSON.parse(fs.readFileSync('docs/api-testing/BookTix_API_Regression.postman_collection.json'));
const rows=[];
async function main(){
 const csrf=await request('/auth/csrf');
 await request('/auth/register',{email,password:pw,fullName:'Synthetic Newman Customer'},csrf);
 const token='n'.repeat(43),hash=crypto.createHash('sha256').update(token).digest('hex');
 cp.execFileSync('psql',['-XqAt','-v','ON_ERROR_STOP=1','-h','localhost','-U',process.env.POSTGRES_USER,'-d',process.env.POSTGRES_DB,'-c', "UPDATE account SET verification_hash=decode('"+hash+"','hex'),verification_sent=now() WHERE email_key='"+email+"'"],{env:{...process.env,PGPASSWORD:process.env.POSTGRES_PASSWORD}});
 await request('/auth/email/complete',{token},await request('/auth/csrf'));
 for(const folder of collection.item){
   if(folder.name.startsWith('03')&&Date.now()%30000>24000)await new Promise(r=>setTimeout(r,7000));
   const envVar=Object.entries({baseUrl:BASE,qaConfirmed:'true',customerEmail:email,customerPassword:pw,staffEmail:'qa-staff@booktix.test',staffPassword:process.env.BOOKTIX_DEMO_ADMIN_PASSWORD,staffOtp:totp(process.env.BOOKTIX_DEMO_ADMIN_TOTP_SECRET)}).map(([key,value])=>({key,value}));
   const summary=await new Promise((resolve,reject)=>newman.run({collection,folder:folder.name,envVar,reporters:[],timeoutRequest:15000,timeoutScript:5000},(err,s)=>err?reject(err):resolve(s)));
   for(const e of summary.run.executions){
     const assertions=e.assertions||[],failed=assertions.filter(a=>a.error),details=failed.map(a=>({assertion:a.assertion,error:String(a.error.message).slice(0,240)}));
     const row={folder:folder.name,request:e.item.name,method:e.request.method,httpStatus:e.response?.code??null,ms:e.response?.responseTime??null,assertions:assertions.length,failedAssertions:failed.length,status:!e.response||e.error||failed.length||!assertions.length?'FAIL':'PASS',details};
     rows.push(row);console.log('NEWMAN_CASE '+JSON.stringify(row));
   }
   if(summary.run.failures.some(x=>!x.source))console.log('NEWMAN_RUN_FAILURE '+summary.run.failures.length);
 }
 const result={requests:rows.length,passed:rows.filter(r=>r.status==='PASS').length,failed:rows.filter(r=>r.status==='FAIL').length,assertions:rows.reduce((a,r)=>a+r.assertions,0),failedAssertions:rows.reduce((a,r)=>a+r.failedAssertions,0),applicationSha:process.env.APP_SHA,qaSha:process.env.GITHUB_SHA};
 fs.writeFileSync(output+'/results.json',JSON.stringify({...result,cases:rows},null,2));console.log('NEWMAN_SUMMARY '+JSON.stringify(result));
 process.exitCode=result.failed||rows.length!==collection.item.reduce((s,f)=>s+f.item.length,0)?1:0;
}
main().catch(e=>{console.error('NEWMAN_SETUP_ERROR '+e.message);process.exitCode=1});

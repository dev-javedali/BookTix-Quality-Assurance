import fs from 'node:fs';
import assert from 'node:assert/strict';
const base=process.env.BOOKTIX_API_BASE;
if(base!=='http://127.0.0.1:8080'||process.env.BOOKTIX_QA_DISPOSABLE!=='true'||process.env.POSTGRES_DB!=='booktix_api_qa')throw Error('Only disposable loopback allowed');
const output='security-evidence';fs.mkdirSync(output,{recursive:true});
class Client{
 cookie='';csrf='';
 async call(method,path,body,token=true){
  const h={Accept:'application/json',...(this.cookie?{Cookie:this.cookie}:{}),...(token&&this.csrf?{'X-CSRF-TOKEN':this.csrf}:{}),...(body!==undefined?{'Content-Type':'application/json'}:{})};
  const r=await fetch(base+'/api/v1'+path,{method,headers:h,redirect:'manual',...(body!==undefined?{body:JSON.stringify(body)}:{})});
  const set=r.headers.get('set-cookie');if(set)this.cookie=set.split(';')[0];
  let json;try{json=await r.json()}catch{json=null}
  return {status:r.status,headers:r.headers,json};
 }
 async refresh(){const r=await this.call('GET','/auth/csrf');assert.equal(r.status,200);this.csrf=r.json.data;return r;}
}
const rows=[],guest=new Client(),c=new Client(),staff=new Client();
const email='qa-security-user@booktix.test',pw='Security-only-QA-2026!';
const run=async(id,title,f)=>{
 const start=Date.now();let row={id,title,status:'PASS',detail:''};
 try{await f()}catch(e){row.status='FAIL';row.detail=String(e.message).slice(0,240)}
 row.ms=Date.now()-start;rows.push(row);console.log('SEC_CASE '+JSON.stringify(row));
};
const check=async(client,m,p,expected,body,csrf=true)=>{
 const r=await client.call(m,p,body,csrf);assert.equal(r.status,expected,p);return r;
};
await run('SEC-01','Public service and catalogue remain accessible',async()=>{for(const p of ['/service-status','/movies','/showtimes/900001/seats'])await check(guest,'GET',p,200)});
await run('SEC-02','Anonymous account profile access denied',async()=>check(guest,'GET','/account/profile',401));
await run('SEC-03','Anonymous administrative access denied',async()=>check(guest,'GET','/admin/cinema',401));
await run('SEC-04','Missing CSRF token rejects registration',async()=>check(guest,'POST','/auth/register',403,{email,password:pw,fullName:'Synthetic Security QA'},false));
await run('SEC-05','Invalid CSRF token rejects registration',async()=>{await guest.refresh();guest.csrf='invalid-synthetic-token';await check(guest,'POST','/auth/register',403,{email,password:pw,fullName:'Synthetic Security QA'})});
await run('SEC-06','Valid CSRF permits synthetic account registration',async()=>{await c.refresh();await check(c,'POST','/auth/register',201,{email,password:pw,fullName:'Synthetic Security QA'})});
await run('SEC-07','Weak password registration rejected',async()=>{await guest.refresh();await check(guest,'POST','/auth/register',400,{email:'qa-security-weak@booktix.test',password:'short',fullName:'Synthetic QA'})});
await run('SEC-08','Incorrect credentials and unknown account return same safe error',async()=>{const x=new Client(),y=new Client();await x.refresh();await y.refresh();const a=await check(x,'POST','/auth/login',401,{email,password:'Wrong-QA-password-2026!'});const b=await check(y,'POST','/auth/login',401,{email:'qa-unknown@booktix.test',password:'Wrong-QA-password-2026!'});assert.equal(a.json.message,b.json.message)});
await run('SEC-09','Customer login establishes authenticated session',async()=>{await c.refresh();const r=await check(c,'POST','/auth/login',200,{email,password:pw});assert.equal(r.json.data.authenticated,true);await check(c,'GET','/auth/me',200)});
await run('SEC-10','Customer cannot access admin cinema',async()=>check(c,'GET','/admin/cinema',403));
await run('SEC-11','Customer cannot access global movie administration',async()=>check(c,'GET','/admin/movies',403));
await run('SEC-12','Customer cannot mutate profile without CSRF',async()=>check(c,'PUT','/account/profile',403,{fullName:'Not written'},false));
await run('SEC-13','Backend issues anti-sniff and framing response headers',async()=>{let r=await check(guest,'GET','/service-status',200);assert.equal(r.headers.get('x-content-type-options'),'nosniff');assert.ok(['DENY','SAMEORIGIN'].includes(r.headers.get('x-frame-options')))});
await run('SEC-14','Session cookie has HttpOnly and SameSite policy',async()=>{const x=new Client(),r=await x.refresh(),cookie=r.headers.get('set-cookie')||'';assert.match(cookie,/HttpOnly/i);assert.match(cookie,/SameSite=(Lax|Strict)/i)});
await run('SEC-15','Staff password alone does not grant admin access',async()=>{await staff.refresh();const r=await check(staff,'POST','/auth/staff/login',200,{email:'qa-staff@booktix.test',password:process.env.BOOKTIX_DEMO_ADMIN_PASSWORD});assert.equal(r.json.data.twoFactorRequired,true);await check(staff,'GET','/admin/cinema',401)});
await run('SEC-16','Logout revokes customer account access',async()=>{await c.refresh();await check(c,'POST','/auth/logout',200);await check(c,'GET','/auth/me',401)});
let stats={total:rows.length,passed:rows.filter(x=>x.status==='PASS').length,failed:rows.filter(x=>x.status==='FAIL').length};fs.writeFileSync(output+'/functional.json',JSON.stringify({...stats,cases:rows},null,2));
console.log('SEC_SUMMARY '+JSON.stringify(stats));process.exitCode=stats.failed?1:0;

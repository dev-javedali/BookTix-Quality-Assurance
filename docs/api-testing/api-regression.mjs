import assert from 'node:assert/strict';
import { createHash, createHmac, randomUUID } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { routes } from './endpoint-inventory.mjs';

const base = process.env.BOOKTIX_API_BASE || 'http://127.0.0.1:8080';
const url = new URL(base);
const report = [];
let current;
const pass = 'QA-only-password-2026!';
const emailA = 'qa-customer-a@booktix.test', emailB = 'qa-customer-b@booktix.test';
const adminEmail = 'qa-super@booktix.test', staffEmail = 'qa-staff@booktix.test';
const show = 900001, branch = 900001, movie = 900001, other = 900002;
const sid = n => 900000 + n;
const p = '/api/v1';
const holdPath = id => '/holds/' + id;
const newHold = '/showtimes/' + show + '/holds';
const inventory = '/showtimes/' + show + '/seats';
const missing = 999999999;
const sql = statement => execFileSync('psql', ['-X','-qAt','-v','ON_ERROR_STOP=1','-h','localhost',
  '-p',process.env.POSTGRES_PORT || '5432','-U',process.env.POSTGRES_USER,'-d','booktix_api_qa','-c',statement],
  {encoding:'utf8',env:{...process.env,PGPASSWORD:process.env.POSTGRES_PASSWORD},stdio:['ignore','pipe','pipe']}).trim();
const qnum = n => { assert(Number.isSafeInteger(n) && n > 0, 'Missing or invalid prerequisite ID'); return n; };
const guard = () => {
  assert.equal(process.env.BOOKTIX_QA_DISPOSABLE,'true','Set explicit disposable QA consent');
  assert(['localhost','127.0.0.1'].includes(url.hostname) && url.protocol==='http:' &&
    !url.username && !url.password && url.pathname==='/' && !url.search && !url.hash,'Only a loopback API is permitted');
  assert.equal(process.env.POSTGRES_DB,'booktix_api_qa','Only the dedicated QA database is permitted');
  assert.equal(sql('SELECT current_database()'),'booktix_api_qa');
};

class Client {
  constructor(name) { this.name=name; this.cookies=new Map(); this.token=undefined; }
  async call(method,path,status,body,options={}) {
    const headers = {Accept:'application/json',...options.headers};
    if (this.cookies.size) headers.Cookie=[...this.cookies].map(([k,v])=>k+'='+v).join('; ');
    if (body!==undefined && !(body instanceof FormData)) headers['Content-Type']='application/json';
    if (!['GET','HEAD','OPTIONS'].includes(method) && this.token && options.csrf!==false)
      headers['X-CSRF-TOKEN']=options.csrf==='bad'?'invalid-qa-token':this.token;
    const start=Date.now();
    const res=await fetch(base+p+path,{method,headers,body:body===undefined?undefined:body instanceof FormData?body:JSON.stringify(body),
      redirect:'manual',signal:AbortSignal.timeout(options.timeout||15000)});
    for (const cookie of res.headers.getSetCookie()) {
      const [name,value]=cookie.split(';',1)[0].split('=');
      if (!value || /max-age=0/i.test(cookie)) this.cookies.delete(name); else this.cookies.set(name,value);
    }
    const type=res.headers.get('content-type')||'';
    const bytes=Buffer.from(await res.arrayBuffer());
    const event={actor:this.name,method,path,status:res.status,expected:status,ms:Date.now()-start};
    current?.requests.push(event);
    const allowed=(Array.isArray(status)?status:[status]).includes(res.status);
    if (!allowed || options.observe) {
      let parsed=null;
      if(type.includes('json')) { try { parsed=JSON.parse(bytes.toString('utf8')); } catch {} }
      if(parsed?.message==='You are not authorized to perform this action') event.errorKind='authorization-denial';
      else if(parsed?.message==='Authentication is required') event.errorKind='authentication-required';
      else if(parsed?.message==='Request validation failed') event.errorKind='validation';
      if(options.observe) return {status:res.status,value:parsed?.data,errorKind:event.errorKind};
      assert(allowed,method+' '+path+' expected '+status+' got '+res.status+(event.errorKind?' ('+event.errorKind+')':''));
    }
    if (options.binary) {
      assert(type.startsWith(options.binary),'Unexpected binary MIME type');
      assert(bytes.length>8,'Empty binary response');
      return bytes;
    }
    const data=type.includes('json')?JSON.parse(bytes.toString('utf8')):null;
    if (res.ok) { assert(data && data.success===true,'Missing success envelope'); return data.data; }
    assert(type.includes('json'),'Error is not JSON');
    assert(!/stacktrace|org\.postgresql|jdbc:postgresql|password_hash/i.test(bytes.toString('utf8')),'Sensitive error details exposed');
    return data;
  }
  async csrf(){ const token=await this.call('GET','/auth/csrf',200); assert(typeof token==='string'&&token.length>10,'Missing CSRF token'); this.token=token; }
  async login(email,password=pass,staff=false){
    await this.csrf();
    const data=await this.call('POST',staff?'/auth/staff/login':'/auth/login',200,{email,password});
    if(staff){assert.equal(data.twoFactorRequired,true); assert.equal(data.authenticated,false); await this.csrf();
      await this.call('GET','/auth/me',401);
      const final=await this.call('POST','/auth/totp/verify',200,{code:totp(process.env.BOOKTIX_DEMO_ADMIN_TOTP_SECRET)});
      assert.equal(final.authenticated,true);
    } else {assert.equal(data.authenticated,true);assert.equal(data.account.role,'CUSTOMER');}
    await this.csrf();
  }
}
function totp(secret){
  assert(secret,'Missing synthetic TOTP secret');
  let bits=0,buf=0,bytes=[];
  for(const c of secret.toUpperCase().replace(/=|\s/g,'')){ const n='ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'.indexOf(c); assert(n>=0); buf=(buf<<5)|n;bits+=5;if(bits>=8){bytes.push((buf>>(bits-8))&255);bits-=8;} }
  const counter=Buffer.alloc(8);counter.writeBigUInt64BE(BigInt(Math.floor(Date.now()/30000)));
  const hash=createHmac('sha1',Buffer.from(bytes)).update(counter).digest();
  return String((hash.readUInt32BE(hash[hash.length-1]&15)&0x7fffffff)%1000000).padStart(6,'0');
}
async function run(id,title,fn,needs=[]){
  current={id,title,startedAt:new Date().toISOString(),status:'NOT RUN',requests:[]};
  report.push(current);
  if(needs.some(x=>!report.some(t=>t.id===x&&t.status==='PASS'))){
    current.status='BLOCKED';current.reason='Prerequisite failed: '+needs.join(', ');console.log(id,current.status,title);return;
  }
  try {await fn();current.status='PASS';}
  catch(e){current.status='FAIL'; current.reason=String(e.message).slice(0,300); }
  console.log(id,current.status,title,current.reason||'');
}
const A=new Client('customer A'),B=new Client('customer B'),guest=new Client('anonymous'),superAdmin=new Client('super admin'),staff=new Client('branch admin');
const reg=email=>({email,password:pass,fullName:'QA Synthetic Customer'});
const create=(c,seats,showId=show,status=200)=>c.call('POST','/showtimes/'+showId+'/holds',status,{seatIds:seats});
const release=(c,h,status=200)=>c.call('DELETE',holdPath(qnum(h)),status);
const state=async n=>(await guest.call('GET',inventory,200)).find(s=>s.seat_id===sid(n))?.state;
const checkout=(c,h,key,simulation='APPROVE',branchId=branch,status=200)=>c.call('POST',holdPath(qnum(h))+'/checkout',status,
  {branchId,simulation},{headers:{'Idempotency-Key':key}});
const verifyToken='v'.repeat(43);
let aId,bId,holdA,raceH,booking,bookingSeat,review,support,retained,reviewBooking;
const emailSeed=(email,field,token,age='1 minute')=>{
  assert(['verification','reset'].includes(field)); assert([emailA,emailB].includes(email)); assert(['1 minute','31 minutes'].includes(age));
  const hash=createHash('sha256').update(token).digest('hex');
  sql("UPDATE account SET "+field+"_hash=decode('"+hash+"','hex'),"+field+"_sent=now()-interval '"+age+"' WHERE email_key='"+email+"'");
};
const expire=h=>sql("UPDATE seat_hold SET created_at=now()-interval '11 minutes',expires_at=now()-interval '1 second' WHERE hold_id="+qnum(h));
try {
  guard();
  await run('API-PUB-01','Service status public envelope',async()=>{assert.equal(typeof await guest.call('GET','/service-status',200),'object')});
  await run('API-PUB-02','Catalogue search/filter/sort and seeded movie',async()=>{const list=await guest.call('GET','/movies?search=QA%20Regression&genre=Drama&language=English&sort=TITLE_ASC',200);assert(list.some(m=>m.movieId===movie));});
  await run('API-PUB-03','Movie detail contract',async()=>{const m=await guest.call('GET','/movies/'+movie,200);assert.equal(m.title,'QA Regression Film');assert.equal(m.durationMin,90);});
  await run('API-PUB-04','Movie genres and languages',async()=>{assert(Array.isArray(await guest.call('GET','/movies/genres',200)));assert(Array.isArray(await guest.call('GET','/movies/languages',200)));});
  await run('API-PUB-05','Unknown movie, no poster, invalid sort',async()=>{await guest.call('GET','/movies/'+missing,404);await guest.call('GET','/movies/'+movie+'/poster',404);await guest.call('GET','/movies?sort=INVALID',400);});
  await run('API-PUB-06','Public screening schedule and filter',async()=>{const date=sql("SELECT to_char(starts_at AT TIME ZONE 'Asia/Karachi','YYYY-MM-DD') FROM screening WHERE screening_id=900001");const result=await guest.call('GET','/showtimes?date='+date+'&movie='+movie+'&branch='+branch,200);assert(result.shows.some(s=>s.screening_id===show));assert(Array.isArray(await guest.call('GET','/movies/schedule',200)));});
  await run('API-PUB-07','Inventory prices, unknown and started screening',async()=>{const seats=await guest.call('GET',inventory,200);assert.equal(seats.length,16);assert.equal(seats.find(s=>s.seat_id===sid(2)).price,1600);assert.equal(seats.find(s=>s.seat_id===sid(3)).price,1200);assert.deepEqual(await guest.call('GET','/showtimes/'+missing+'/seats',200),[]);assert.deepEqual(await guest.call('GET','/showtimes/900003/seats',200),[]);});
  await run('API-PUB-08','Public movie reviews list',async()=>{assert(Array.isArray(await guest.call('GET','/movies/'+movie+'/reviews',200)))});
  await run('API-ID-01','CSRF required; valid registration; normalized email',async()=>{await guest.call('POST','/auth/register',403,reg(emailA),{csrf:false});await A.csrf();const data=await A.call('POST','/auth/register',201,reg(emailA.toUpperCase()));aId=data.accountId;assert.equal(data.email,emailA);assert.equal(data.role,'CUSTOMER');assert.equal(data.emailVerified,false);});
  await run('API-ID-02','Duplicate and invalid registration',async()=>{await A.call('POST','/auth/register',409,reg(emailA));await A.call('POST','/auth/register',400,{email:'invalid',password:'short',fullName:''});},['API-ID-01']);
  await run('API-ID-03','Rejected login and actual authenticated session A',async()=>{await A.call('POST','/auth/login',401,{email:emailA,password:'wrong-password'});await A.login(emailA);assert.equal((await A.call('GET','/auth/me',200)).accountId,aId);},['API-ID-01']);
  await run('API-ID-04','Independent customer B registration and login',async()=>{await B.csrf();bId=(await B.call('POST','/auth/register',201,reg(emailB))).accountId;await B.login(emailB);});
  await run('API-ID-05','Profile update and validation; sessions',async()=>{const profile=await A.call('GET','/account/profile',200);assert.equal(profile.accountId,aId);assert.equal((await A.call('PUT','/account/profile',200,{fullName:'QA Updated',phone:'123456'})).fullName,'QA Updated');await A.call('PUT','/account/profile',400,{fullName:''});assert((await A.call('GET','/account/sessions',200)).some(s=>s.current));await A.call('POST','/account/password',400,{currentPassword:'wrong-password',newPassword:pass});},['API-ID-03']);
  await run('API-ID-06','Unverified account cannot hold; verification expiry and single use',async()=>{await create(A,[sid(1)],show,403);emailSeed(emailA,'verification',verifyToken,'31 minutes');await A.call('POST','/auth/email/complete',401,{token:verifyToken});emailSeed(emailA,'verification',verifyToken);await A.call('POST','/auth/email/complete',200,{token:verifyToken});await A.call('POST','/auth/email/complete',401,{token:verifyToken});assert.equal((await A.call('GET','/account/profile',200)).emailVerified,true);},['API-ID-03']);
  await run('API-ID-07','Verify second synthetic account through email completion',async()=>{const token='w'.repeat(43);emailSeed(emailB,'verification',token);await B.call('POST','/auth/email/complete',200,{token});assert.equal((await B.call('GET','/account/profile',200)).emailVerified,true);},['API-ID-04']);
  await run('API-ID-08','External email delivery safely unavailable without mail credentials',async()=>{await A.call('POST','/auth/email/request',503,{email:emailA,reset:false});},['API-ID-03']);
  await run('API-ID-09','Revoke other sessions, logout and expired session rejection',async()=>{const temp=new Client('customer A second session');await temp.login(emailA);await A.call('POST','/account/sessions/revoke-others',200);await temp.call('GET','/auth/me',401);const third=new Client('customer B second session');await third.login(emailB);await third.call('POST','/auth/logout',200);await third.call('GET','/auth/me',401);},['API-ID-03','API-ID-04']);
  await run('API-ID-10','Super Admin password and real TOTP session',async()=>{await superAdmin.login(adminEmail,process.env.BOOKTIX_DEMO_ADMIN_PASSWORD,true);assert.equal((await superAdmin.call('GET','/auth/me',200)).role,'SUPER_ADMIN');});
  await run('API-ID-11','Branch Admin real TOTP session',async()=>{await staff.login(staffEmail,process.env.BOOKTIX_DEMO_ADMIN_PASSWORD,true);assert.equal((await staff.call('GET','/auth/me',200)).role,'BRANCH_ADMIN');});
  await run('API-ID-12','Recovery codes are generated and one-time',async()=>{const codes=(await superAdmin.call('POST','/admin/recovery-codes',200)).codes;assert.equal(codes.length,10);const recover=new Client('synthetic recovery');await recover.csrf();await recover.call('POST','/auth/staff/login',200,{email:adminEmail,password:process.env.BOOKTIX_DEMO_ADMIN_PASSWORD});await recover.csrf();await recover.call('POST','/auth/recovery/verify',200,{code:codes[0]});const repeat=new Client('synthetic recovery replay');await repeat.csrf();await repeat.call('POST','/auth/staff/login',200,{email:adminEmail,password:process.env.BOOKTIX_DEMO_ADMIN_PASSWORD});await repeat.csrf();await repeat.call('POST','/auth/recovery/verify',401,{code:codes[0]});},['API-ID-10']);
  await run('API-HOLD-01','Anonymous and wrong-role hold rejected',async()=>{await guest.csrf();await create(guest,[sid(1)],show,401);await create(staff,[sid(1)],show,403);},['API-ID-11']);
  await run('API-HOLD-02','Missing and incorrect CSRF rejected',async()=>{await A.call('POST',newHold,403,{seatIds:[sid(1)]},{csrf:false});await A.call('POST',newHold,403,{seatIds:[sid(1)]},{csrf:'bad'});assert.equal(await state(1),'AVAILABLE');},['API-ID-06']);
  await run('API-HOLD-03','Empty and null seat arrays rejected',async()=>{for(const ids of [[],null])await create(A,ids,show,400);assert.equal(await state(1),'AVAILABLE');},['API-ID-06']);
  await run('API-HOLD-03A','Zero, negative and null seat IDs rejected',async()=>{for(const ids of [[0],[-1],[null]])await create(A,ids,show,400);assert.equal(await state(1),'AVAILABLE');},['API-ID-06']);
  await run('API-HOLD-03B','Duplicate seat IDs rejected without mutation',async()=>{try {await create(A,[sid(1),sid(1)],show,400);}finally {assert.equal(await state(1),'AVAILABLE');}},['API-ID-06']);
  await run('API-HOLD-03C','13 distinct seat IDs rejected',async()=>{await create(A,Array.from({length:13},(_,i)=>sid(i+1)),show,400);assert.equal(await state(1),'AVAILABLE');},['API-ID-06']);
  await run('API-HOLD-04','Hold 1 standard + 1 VIP; exact 600s server deadline',async()=>{const h=await create(A,[sid(1),sid(2)]);holdA=h.holdId;assert.equal(h.total,2400);assert.equal(h.seatIds.length,2);assert.equal(await state(1),'HELD');assert.equal(sql('SELECT extract(epoch FROM expires_at-created_at)::int FROM seat_hold WHERE hold_id='+qnum(holdA)),'600');retained=h.expiresAt;},['API-ID-06']);
  await run('API-HOLD-05','Blocked seat rejected with no partial reservation',async()=>{try{await create(B,[sid(4),sid(16)],show,409);}finally{assert.equal(await state(4),'AVAILABLE');}},['API-HOLD-04','API-ID-07']);
  await run('API-HOLD-05A','Booked seat rejected with no partial reservation',async()=>{try{await create(B,[sid(4),sid(15)],show,409);}finally{assert.equal(await state(4),'AVAILABLE');}},['API-HOLD-04','API-ID-07']);
  await run('API-HOLD-05B','Foreign-screen seat rejected with no partial reservation',async()=>{try{await create(B,[sid(4),900101],show,409);}finally{assert.equal(await state(4),'AVAILABLE');}},['API-HOLD-04','API-ID-07']);
  await run('API-HOLD-05C','Already-held seat rejected with no partial reservation',async()=>{try{await create(B,[sid(4),sid(1)],show,409);}finally{assert.equal(await state(4),'AVAILABLE');}},['API-HOLD-04','API-ID-07']);
  await run('API-HOLD-06','Hold update preserves ID/deadline, releases omitted seat',async()=>{const h=await A.call('PUT',holdPath(qnum(holdA)),200,{seatIds:[sid(2),sid(3)]});assert.equal(h.holdId,holdA);assert.equal(h.expiresAt,retained);assert.equal(h.total,2800);assert.equal(await state(1),'AVAILABLE');assert.equal(await state(3),'HELD');},['API-HOLD-04']);
  await run('API-HOLD-07','Cross-owner replacement returns safe not-found',async()=>{try{await B.call('PUT',holdPath(qnum(holdA)),404,{seatIds:[sid(4)]});}finally{assert.equal(await state(2),'HELD');assert.equal(await state(4),'AVAILABLE');}},['API-HOLD-06','API-ID-07']);
  await run('API-HOLD-07A','Cross-owner release returns safe not-found',async()=>{try{await release(B,holdA,404);}finally{assert.equal(await state(2),'HELD');}},['API-HOLD-06','API-ID-07']);
  await run('API-HOLD-07B','Rejected replacement is atomic',async()=>{try{await A.call('PUT',holdPath(holdA),409,{seatIds:[sid(4),sid(16)]});}finally{assert.equal(await state(2),'HELD');assert.equal(await state(4),'AVAILABLE');}},['API-HOLD-06']);
  await run('API-PAY-01','Checkout after replacement uses only current active hold lines',async()=>{const key=randomUUID();const r=await checkout(A,holdA,key);assert(r.bookingId>0);assert.equal(r.total,2800);assert.equal(sql('SELECT count(*) FROM booking_seat WHERE booking_id='+qnum(r.bookingId)),'2');},['API-HOLD-06']);
  await run('API-HOLD-08','Release active or verify converted hold, and update inventory',async()=>{const s=sql('SELECT status FROM seat_hold WHERE hold_id='+qnum(holdA));if(s==='ACTIVE'){await release(A,holdA);assert.equal(await state(2),'AVAILABLE');}else assert.equal(s,'CONVERTED');},['API-HOLD-04']);
  await run('API-HOLD-08A','Already non-active hold returns conflict',async()=>{await release(A,holdA,409);},['API-HOLD-08']);
  await run('API-HOLD-08B','Unknown hold returns not-found',async()=>{await release(A,missing,404);},['API-ID-06']);
  await run('API-HOLD-09','12-seat boundary accepted atomically',async()=>{const seats=Array.from({length:14},(_,i)=>sid(i+1));const rows=await guest.call('GET',inventory,200);const available=seats.filter(n=>rows.some(r=>r.seat_id===n&&r.state==='AVAILABLE')).slice(0,12);assert.equal(available.length,12);const h=await create(B,available);assert.equal(h.seatIds.length,12);await release(B,h.holdId);},['API-HOLD-08','API-ID-07']);
  await run('API-HOLD-10','Two independent sessions compete for one seat; loser returns conflict',async()=>{
    const clients=[A,B];
    const results=await Promise.all(clients.map(c=>c.call('POST',newHold,[200,409],{seatIds:[sid(5)]},{observe:true})));
    const winners=results.map((r,i)=>({r,i})).filter(x=>x.r.status===200&&x.r.value?.holdId);
    try {
      assert.equal(winners.length,1);
      raceH=winners[0].r.value.holdId;
      assert.equal(sql('SELECT count(*) FROM hold_line l JOIN seat_hold h USING(hold_id) WHERE h.screening_id=900001 AND h.status=\'ACTIVE\' AND l.status=\'ACTIVE\' AND l.seat_id=900005'),'1');
      assert.deepEqual(results.map(x=>x.status).sort((a,b)=>a-b),[200,409],'Race loser must receive 409; observed '+results.map(x=>x.status).join(','));
    } finally { for(const w of winners)await release(clients[w.i],w.r.value.holdId); }
  },['API-ID-06','API-ID-07']);
  await run('API-HOLD-11','Direct DELETE expired hold; inventory restored; DB lifecycle',async()=>{const h=await create(A,[sid(6)]);expire(h.holdId);await release(A,h.holdId);assert.equal(sql('SELECT status FROM seat_hold WHERE hold_id='+qnum(h.holdId)),'EXPIRED');assert.equal(await state(6),'AVAILABLE');assert.equal(sql('SELECT status FROM hold_line WHERE hold_id='+h.holdId),'RELEASED');},['API-ID-06']);
  await run('API-HOLD-12','Expired replacement returns conflict and clears old seat',async()=>{const h=await create(A,[sid(7)]);expire(h.holdId);try{await A.call('PUT',holdPath(h.holdId),409,{seatIds:[sid(8)]});}finally{assert.equal(await state(7),'AVAILABLE');assert.equal(sql('SELECT status FROM seat_hold WHERE hold_id='+qnum(h.holdId)),'EXPIRED');}},['API-ID-06']);
  await run('API-HOLD-13','Hold expiry is capped by screening start',async()=>{const near=await create(B,[sid(8)],900004);assert.equal(sql('SELECT (h.expires_at=s.starts_at)::text FROM seat_hold h JOIN screening s USING(screening_id) WHERE h.hold_id='+qnum(near.holdId)),'true');await release(B,near.holdId);},['API-ID-07']);
  await run('API-HOLD-14','Create hold after show start returns not-found',async()=>{await create(A,[sid(1)],900003,404);},['API-ID-06']);
  await run('API-HOLD-15','Show-start expiry releases inventory even before original deadline',async()=>{
    const h=await create(B,[sid(8)],900004);
    sql("UPDATE screening SET starts_at=now()-interval '1 second',ends_at=now()+interval '90 minutes' WHERE screening_id=900004");
    assert.deepEqual(await guest.call('GET','/showtimes/900004/seats',200),[]);
    assert.equal(sql('SELECT status FROM seat_hold WHERE hold_id='+qnum(h.holdId)),'EXPIRED');
    assert.equal(sql('SELECT state FROM screening_seat WHERE screening_id=900004 AND seat_id=900008'),'AVAILABLE');
  },['API-HOLD-13']);
  await run('API-PAY-02','Payment decline, replay, mismatched key and approval',async()=>{const h=await create(A,[sid(9)]);const key=randomUUID();const declined=await checkout(A,h.holdId,key,'DECLINE');assert.equal(declined.bookingId,null);assert.equal(await state(9),'HELD');assert.deepEqual(await checkout(A,h.holdId,key,'DECLINE'),declined);await checkout(A,h.holdId,key,'APPROVE',branch,409);await checkout(B,h.holdId,randomUUID(),'APPROVE',branch,404);const k=randomUUID();const result=await checkout(A,h.holdId,k);booking=result.bookingId;assert(booking>0);assert.equal(result.total,800);assert.equal(result.currency,'PKR');assert.deepEqual(await checkout(A,h.holdId,k),result);assert.equal(await state(9),'BOOKED');assert.equal(sql('SELECT count(*) FROM payment WHERE booking_id='+qnum(booking)),'1');},['API-ID-06','API-ID-07']);
  await run('API-PAY-03','Missing idempotency key returns bad request',async()=>{const h=await create(A,[sid(10)]);try{await A.call('POST',holdPath(h.holdId)+'/checkout',400,{branchId:branch,simulation:'APPROVE'});}finally{await release(A,h.holdId);}},['API-ID-06']);
  await run('API-PAY-04','Wrong checkout branch returns conflict',async()=>{const h=await create(A,[sid(10)]);try{await checkout(A,h.holdId,randomUUID(),'APPROVE',other,409);}finally{await release(A,h.holdId);}},['API-ID-06']);
  await run('API-PAY-05','Expired hold checkout denied and seat released',async()=>{const h=await create(A,[sid(10)]);expire(h.holdId);await checkout(A,h.holdId,randomUUID(),'APPROVE',branch,409);assert.equal(await state(10),'AVAILABLE');},['API-ID-06']);
  await run('API-TKT-01','Booking history, QR and PDF signatures; cross-owner denial',async()=>{const list=await A.call('GET','/account/bookings',200);const item=list.find(t=>t.booking===booking);assert(item);bookingSeat=item.seatId;assert.equal(item.bookingStatus,'CONFIRMED');const qr=await A.call('GET','/account/bookings/seats/'+bookingSeat+'/qr',200,undefined,{binary:'image/png'});assert.equal(qr.subarray(0,8).toString('hex'),'89504e470d0a1a0a');const pdf=await A.call('GET','/account/bookings/seats/'+bookingSeat+'/pdf',200,undefined,{binary:'application/pdf'});assert.equal(pdf.subarray(0,5).toString(),'%PDF-');await B.call('GET','/account/bookings/seats/'+bookingSeat+'/qr',404);assert(!(await B.call('GET','/account/bookings',200)).some(t=>t.booking===booking));},['API-PAY-02']);
  await run('API-CARE-01','Support ticket, reply, owner isolation and staff resolution',async()=>{support=await A.call('POST','/account/support',200,{branch,booking,subject:'QA support',message:'Synthetic issue'});await B.call('POST','/account/support/'+support+'/replies',409,{message:'Forbidden user'});await A.call('POST','/account/support/'+support+'/replies',200,{message:'More information'});await staff.call('POST','/admin/branches/'+branch+'/support/'+support+'/replies',200,{message:'QA resolved',status:'RESOLVED'});await A.call('POST','/account/support/'+support+'/replies',409,{message:'After resolution'});const activity=await A.call('GET','/account/activity',200);assert(activity.threads.some(t=>t.support_id===support));const notice=activity.notices[0].notice_id;await B.call('POST','/account/notices/'+notice+'/read',409);await A.call('POST','/account/notices/'+notice+'/read',200);},['API-PAY-02','API-ID-11']);
  await run('API-CARE-02','Cancellation wrong owner/policy then success and replay',async()=>{await B.call('POST','/account/bookings/'+booking+'/cancel',404,{policy:900001});await A.call('POST','/account/bookings/'+booking+'/cancel',409,{policy:900003});await A.call('POST','/account/bookings/'+booking+'/cancel',200,{policy:900001});await A.call('POST','/account/bookings/'+booking+'/cancel',200,{policy:900001});assert.equal(await state(9),'AVAILABLE');assert.equal(sql('SELECT count(*) FROM refund r JOIN payment p USING(payment_id) WHERE p.booking_id='+qnum(booking)),'1');await A.call('GET','/account/bookings/seats/'+bookingSeat+'/pdf',409);},['API-PAY-02','API-TKT-01']);
  await run('API-TKT-02','Assigned staff admission; invalid and duplicate scans',async()=>{const h=await create(A,[sid(11)]);reviewBooking=(await checkout(A,h.holdId,randomUUID())).bookingId;const t=(await A.call('GET','/account/bookings',200)).find(x=>x.booking===reviewBooking);assert(t);const code='BT1-'+createHmac('sha256',process.env.BOOKTIX_TICKET_KEY).update('booktix:ticket:v1:'+t.seatId).digest('base64url');assert((await staff.call('GET','/admin/admission/branches/'+branch,200)).some(x=>x.id===show));await superAdmin.call('POST','/admin/admission/'+show,403,{code});assert.equal((await staff.call('POST','/admin/admission/'+show,200,{code:'invalid-synthetic'})).accepted,false);assert.equal((await staff.call('POST','/admin/admission/'+show,200,{code})).accepted,true);assert.equal((await staff.call('POST','/admin/admission/'+show,200,{code})).accepted,false);},['API-ID-06','API-ID-10','API-ID-11']);
  await run('API-CARE-03','Review eligibility, duplicate guard, report and moderation',async()=>{await A.call('POST','/account/bookings/'+reviewBooking+'/reviews',400,{rating:6,comment:'bad'});review=await A.call('POST','/account/bookings/'+reviewBooking+'/reviews',200,{rating:5,comment:'Synthetic review'});await A.call('POST','/account/bookings/'+reviewBooking+'/reviews',409,{rating:4,comment:'Duplicate'});assert((await guest.call('GET','/movies/'+movie+'/reviews',200)).some(r=>r.review_id===review));await B.call('POST','/account/reviews/'+review+'/reports',200,{reason:'Synthetic report'});await B.call('POST','/account/reviews/'+review+'/reports',409,{reason:'Duplicate report'});await superAdmin.call('POST','/admin/moderation/'+review,200,{hidden:true,reason:'Synthetic moderation'});assert(!(await guest.call('GET','/movies/'+movie+'/reviews',200)).some(r=>r.review_id===review));},['API-TKT-02','API-ID-07']);
  await run('API-CARE-04','Cross-city transfer request, approval, price guard, settlement and replay',async()=>{
    const h=await create(B,[900201],900005);const original=(await checkout(B,h.holdId,randomUUID())).bookingId;
    const destinations=await B.call('GET','/account/bookings/'+original+'/destinations',200);
    assert(destinations.some(x=>x.screening_id===other));
    const id=await B.call('POST','/account/bookings/'+original+'/transfers',200,{show:other,reason:'QA transfer'});
    await A.call('POST','/account/transfers/'+id+'/complete',404,{seats:[900101],total:800,pay:true});
    await B.call('POST','/account/transfers/'+id+'/complete',409,{seats:[900101],total:800,pay:true});
    await staff.call('POST','/admin/branches/'+branch+'/transfers/'+id,200,{approve:true});
    await B.call('POST','/account/transfers/'+id+'/complete',409,{seats:[900101],total:999,pay:true});
    const moved=await B.call('POST','/account/transfers/'+id+'/complete',200,{seats:[900101],total:800,pay:true});
    assert(moved>0);assert.equal(await B.call('POST','/account/transfers/'+id+'/complete',200,{seats:[900101],total:800,pay:true}),moved);
    assert.equal(sql('SELECT status FROM booking WHERE booking_id='+qnum(original)),'TRANSFERRED');
    assert.equal(sql('SELECT status FROM city_transfer WHERE transfer_id='+qnum(id)),'COMPLETED');
  },['API-ID-06','API-ID-07','API-ID-11']);
  await run('API-ID-13','Password reset expires, single use, old password fails and new password signs in',async()=>{
    const token='z'.repeat(43),changed='QA-changed-password-2026!';
    emailSeed(emailB,'reset',token,'31 minutes');await B.call('POST','/auth/email/complete',401,{token,password:changed});
    emailSeed(emailB,'reset',token);await B.call('POST','/auth/email/complete',200,{token,password:changed});
    await B.call('GET','/auth/me',401);await B.csrf();await B.call('POST','/auth/email/complete',401,{token,password:changed});
    await B.call('POST','/auth/login',401,{email:emailB,password:pass});await B.login(emailB,changed);
  },['API-ID-07']);
  await run('API-ADM-01','Admin branch visibility and staff scope',async()=>{assert(Array.isArray(await superAdmin.call('GET','/admin/branches',200)));await superAdmin.call('GET','/admin/branches/'+branch,200);await staff.call('GET','/admin/cinema',200);await staff.call('GET','/admin/cinema/'+branch,200);await staff.call('GET','/admin/cinema/'+other,403);await staff.call('GET','/admin/branches/'+branch+'/activity',200);},['API-ID-10','API-ID-11']);
  await run('API-ADM-02','Admin movie create/read/update/status/deactivate',async()=>{const body={title:'QA CRUD '+randomUUID(),description:'Synthetic movie',durationMin:100,language:'English',genre:'Drama'};const created=await superAdmin.call('POST','/admin/movies',201,body);const id=qnum(created.movieId);await superAdmin.call('GET','/admin/movies/'+id,200);assert(Array.isArray(await superAdmin.call('GET','/admin/movies',200)));await superAdmin.call('PUT','/admin/movies/'+id,200,{...body,durationMin:110});await superAdmin.call('PATCH','/admin/movies/'+id+'/status',200,{status:'INACTIVE'});await guest.call('GET','/movies/'+id,404);await superAdmin.call('PATCH','/admin/movies/'+id+'/status',200,{status:'ACTIVE'});await superAdmin.call('DELETE','/admin/movies/'+id,200);await superAdmin.call('POST','/admin/movies',400,{...body,durationMin:0});},['API-ID-10']);
  await run('API-ADM-07','Poster upload, MIME and byte integrity, invalid file and removal',async()=>{
    const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGNgYGAAAAAEAAH2FzhVAAAAAElFTkSuQmCC','base64');
    const body={title:'QA Poster '+randomUUID(),description:'Synthetic',durationMin:91,language:'English',genre:'Drama'};
    const id=qnum((await superAdmin.call('POST','/admin/movies',201,body)).movieId);
    const form=new FormData();form.append('file',new Blob([png],{type:'image/png'}),'qa.png');
    await superAdmin.call('POST','/admin/movies/'+id+'/poster',200,form);
    assert.deepEqual(await superAdmin.call('GET','/admin/movies/'+id+'/poster',200,undefined,{binary:'image/png'}),png);
    assert.deepEqual(await guest.call('GET','/movies/'+id+'/poster',200,undefined,{binary:'image/png'}),png);
    const invalid=new FormData();invalid.append('file',new Blob(['not an image'],{type:'image/png'}),'invalid.png');
    await superAdmin.call('POST','/admin/movies/'+id+'/poster',400,invalid);
    await superAdmin.call('DELETE','/admin/movies/'+id+'/poster',200);
    await guest.call('GET','/movies/'+id+'/poster',404);
  },['API-ID-10']);
  await run('API-ADM-03','Operations dashboard/report/audit/service health and role scope',async()=>{for(const path of ['/admin/operations/dashboard','/admin/operations/audit','/admin/operations/service-health','/admin/operations/branches/'+branch+'/reports','/admin/moderation'])await superAdmin.call('GET',path,200);await staff.call('GET','/admin/operations/branches/'+branch+'/reports',200);await staff.call('GET','/admin/operations/branches/'+other+'/reports',403);await staff.call('GET','/admin/operations/dashboard',403);},['API-ID-10','API-ID-11']);
  await run('API-ADM-04','Maintenance blocks mutation, reads still work, restore normal',async()=>{await superAdmin.call('POST','/admin/operations/maintenance',200,{enabled:true,message:'QA maintenance'});try {await guest.call('GET','/service-status',200);await create(A,[sid(12)],show,503);await guest.call('GET',inventory,200);}finally{await superAdmin.call('POST','/admin/operations/maintenance',200,{enabled:false,message:'QA normal'});}},['API-ID-10','API-ID-06']);
  await run('API-ADM-05','Cinema city/branch creation and revision-protected screen, seat and show management',async()=>{
    const city=(await superAdmin.call('POST','/admin/cinema/cities',200,{name:'QA New City'})).id;
    const newBranch=(await superAdmin.call('POST','/admin/cinema/branches',200,{city,name:'QA New Branch',address:'Synthetic',active:true})).id;
    await superAdmin.call('PUT','/admin/cinema/'+newBranch+'?revision=0',200,{city,name:'QA Renamed Branch',address:'Synthetic',active:true});
    const rev=()=>sql('SELECT revision FROM cinema_branch WHERE branch_id=900001');
    const root='/admin/cinema/'+branch;
    const screen=(await staff.call('POST',root+'/screens?revision='+rev(),200,{name:'QA New Screen'})).id;
    await staff.call('PUT',root+'/screens/'+screen+'?revision='+rev(),200,{name:'QA New Screen Renamed'});
    const seat=(await staff.call('POST',root+'/screens/'+screen+'/seats?revision='+rev(),200,{label:'Q1',type:'STANDARD'})).id;
    const starts=new Date(Date.now()+7*86400000).toISOString();
    const scheduled=(await staff.call('POST',root+'/screens/'+screen+'/shows?revision='+rev(),200,{movie,start:starts,price:899})).id;
    await staff.call('PUT',root+'/seats/'+seat+'?revision='+rev()+'&blocked=true',200);
    await staff.call('PUT',root+'/seats/'+seat+'?revision='+rev()+'&blocked=false',200);
    await staff.call('PUT',root+'/screens/'+screen+'/shows/'+scheduled+'?revision='+rev(),200,{movie,start:new Date(Date.now()+8*86400000).toISOString(),price:899});
    await staff.call('PUT',root+'/movies/'+movie+'?revision='+rev(),200,{description:'QA branch-specific description',enabled:true});
    await staff.call('POST',root+'/screens?revision=0',409,{name:'Stale revision'});
    await staff.call('POST',root+'/policies?revision='+rev(),200,{cancellation:90,transfer:30});
    const version=sql("SELECT max(version) FROM policy WHERE branch_id=900001");
    await superAdmin.call('PUT',root+'/policies/'+version+'?revision='+rev()+'&approve=true',200);
    await staff.call('POST','/admin/branches/'+branch+'/shows/'+scheduled+'/cancel',200,{reason:'QA cancellation'});
  },['API-ID-10','API-ID-11']);
  await run('API-ADM-06','Staff invitation, one-time accept, assignment and deactivation',async()=>{
    const inviteEmail='qa-invited@booktix.test';
    const token=await superAdmin.call('POST','/admin/cinema/invitations',200,{email:inviteEmail});
    const secret='JBSWY3DPEHPK3PXPJBSWY3DPEHPK3PXP';
    await guest.csrf();const body={token,password:pass,secret,code:totp(secret)};
    assert.equal((await guest.call('POST','/auth/branch-invitations/accept',200,body)).length,10);
    await guest.call('POST','/auth/branch-invitations/accept',400,body);
    const id=Number(sql("SELECT account_id FROM account WHERE email_key='qa-invited@booktix.test'"));
    const rev=()=>sql('SELECT revision FROM cinema_branch WHERE branch_id=900001');
    await superAdmin.call('PUT','/admin/cinema/'+branch+'/staff/'+id+'?revision='+rev()+'&assigned=true',200);
    const otherRev=sql('SELECT revision FROM cinema_branch WHERE branch_id=900002');
    await superAdmin.call('PUT','/admin/cinema/'+branch+'/staff/'+id+'/move?revision='+rev()+'&destination='+other+'&destinationRevision='+otherRev,200);
    assert.equal(sql("SELECT branch_id FROM admin_assignment WHERE admin_id="+qnum(id)+" AND status='ACTIVE'"),String(other));
    await superAdmin.call('POST','/admin/cinema/staff/'+id+'/deactivate',200);
    assert.equal(sql('SELECT status FROM account WHERE account_id='+qnum(id)),'SUSPENDED');
  },['API-ID-10']);
  await run('API-ID-14','Change password, old credential denied, new credential authenticates',async()=>{
    const changed='QA-alternate-password-2026!';
    await A.call('POST','/account/password',200,{currentPassword:pass,newPassword:changed});
    const check=new Client('customer A password check');await check.csrf();
    await check.call('POST','/auth/login',401,{email:emailA,password:pass});await check.login(emailA,changed);
    await check.call('POST','/auth/logout',200);
  },['API-ID-06']);
  await run('API-OPS-01','Manual encrypted backup and persisted verification status',async()=>{
    const b=await superAdmin.call('POST','/admin/operations/backups/run',200,undefined,{timeout:60000});
    assert.equal(sql('SELECT result FROM backup WHERE backup_id='+qnum(b.backupId)),'SUCCESS');
  },['API-ID-10']);
  await run('API-OPS-02','Pre-migration encrypted backup',async()=>{
    const b=await superAdmin.call('POST','/admin/operations/backups/pre-migration',200,undefined,{timeout:60000});
    assert.equal(sql('SELECT result FROM backup WHERE backup_id='+qnum(b.backupId)),'SUCCESS');
  },['API-ID-10']);
  await run('API-OPS-03','Restore drill must report successful persisted restore, no orphan QA database',async()=>{
    const r=await superAdmin.call('POST','/admin/operations/backups/restore-tests',200,undefined,{timeout:60000});
    assert.equal(sql("SELECT count(*) FROM pg_database WHERE datname LIKE 'booktix_restore_%'"),'0','Temporary database was not cleaned up');
    assert.equal(sql('SELECT result FROM restore_test WHERE test_id='+qnum(r.testId)),'SUCCESS','Restore drill did not succeed despite HTTP 200');
  },['API-OPS-01']);
  // Every protected route receives an independent role-denial request. No business
  // mutations are attempted by this access-control matrix. Use a valid CSRF token.
  await guest.csrf();
  for (const [i,r] of routes.entries()) if(r.access!=='public'){
    const actor=r.access==='customer'?staff:r.access==='admin'?A:guest;
    const prerequisite=r.access==='customer'?'API-ID-11':r.access==='admin'?'API-ID-03':null;
    await run('API-RBAC-'+String(i+1).padStart(3,'0'),r.method+' '+r.path+' wrong role',
      async()=>actor.call(r.method,r.sample,r.access==='authenticated'?401:403,r.method==='GET'?undefined:(r.body||{})),prerequisite?[prerequisite]:[]);
  }
} catch(e) {
  report.push({id:'QA-SETUP',title:'Harness / setup',status:'FAIL',reason:String(e.message).slice(0,300),requests:[]});
} finally {
  mkdirSync('qa-evidence',{recursive:true});
  const counts=Object.fromEntries(['PASS','FAIL','BLOCKED','NOT RUN'].map(s=>[s,report.filter(r=>r.status===s).length]));
  const result={applicationSha:process.env.APP_SHA||'unverified-local',qaSha:process.env.GITHUB_SHA||'local',finishedAt:new Date().toISOString(),counts,cases:report};
  writeFileSync('qa-evidence/report.json',JSON.stringify(result,null,2)+'\n');
  const csv=v=>'"'+String(v??'').replaceAll('"','""')+'"';
  writeFileSync('qa-evidence/results.csv',['ID,Scenario,Status,Reason,HTTP requests',...report.map(r=>[r.id,r.title,r.status,r.reason,r.requests.length].map(csv).join(','))].join('\n')+'\n');
  console.log('QA result',counts);
  if(counts.FAIL||counts.BLOCKED||counts['NOT RUN']||!counts.PASS)process.exitCode=1;
}

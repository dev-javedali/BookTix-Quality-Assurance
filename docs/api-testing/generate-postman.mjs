import { readFileSync, writeFileSync } from 'node:fs';
import { routes } from './endpoint-inventory.mjs';
const schema='https://schema.getpostman.com/json/collection/v2.1.0/collection.json';
const vars=['csrf','holdId','bookingId','customerPassword','staffPassword','staffOtp','staffEmail','customerEmail','qaConfirmed','baseUrl','screeningId','movieId','seatId','replacementSeatId','branchId','paymentKey'];
const defaults={baseUrl:'http://127.0.0.1:8080',qaConfirmed:'false',customerEmail:'qa-customer-a@booktix.test',staffEmail:'qa-staff@booktix.test',screeningId:'900001',movieId:'900001',seatId:'900013',replacementSeatId:'900014',branchId:'900001'};
function item(name,method,path,status,body,extra=[],headers=[]){
  const test=[
    'pm.test("HTTP '+status+'", function () { pm.response.to.have.status('+status+'); });',
    ...(status<300?['pm.test("Success envelope", function () { pm.expect(pm.response.json().success).to.eql(true); });']:[]),
    ...extra
  ];
  const request={method,header:[{key:'Accept',value:'application/json'},...(!['GET','HEAD','OPTIONS'].includes(method)?[{key:'X-CSRF-TOKEN',value:'{{csrf}}'}]:[]),...headers],url:'{{baseUrl}}/api/v1'+path};
  if(body!==undefined){request.header.push({key:'Content-Type',value:'application/json'});request.body={mode:'raw',raw:typeof body==='string'?body:JSON.stringify(body,null,2),options:{raw:{language:'json'}}};}
  return {name,request,event:[{listen:'test',script:{type:'text/javascript',exec:test}}]};
}
const csrf=()=>item('Get or refresh CSRF','GET','/auth/csrf',200,undefined,['pm.collectionVariables.set("csrf", pm.response.json().data);']);
const login=(staff=false)=>item(staff?'Staff password login':'Customer login','POST',staff?'/auth/staff/login':'/auth/login',200,{email:staff?'{{staffEmail}}':'{{customerEmail}}',password:staff?'{{staffPassword}}':'{{customerPassword}}'},['pm.test("Expected login stage", function () { pm.expect(pm.response.json().data.'+(staff?'twoFactorRequired':'authenticated')+').to.eql(true); });']);
const rawSeats=id=>'{"seatIds": [{{'+id+'}}]}';
const publicItems=[
  item('Service status','GET','/service-status',200),
  item('Movie catalogue','GET','/movies?sort=TITLE_ASC',200),
  item('Genre list','GET','/movies/genres',200),
  item('Language list','GET','/movies/languages',200),
  item('Movie details','GET','/movies/{{movieId}}',200),
  item('Movie schedule','GET','/movies/schedule',200),
  item('Public reviews','GET','/movies/{{movieId}}/reviews',200),
  item('Seat inventory','GET','/showtimes/{{screeningId}}/seats',200),
  item('Unknown movie','GET','/movies/999999999',404),
  item('Invalid sort','GET','/movies?sort=INVALID',400),
];
const rbac=(access)=>routes.flatMap((r,i)=>r.access===access?[item('API-RBAC-'+String(i+1).padStart(3,'0')+' '+r.method+' '+r.path,r.method,r.sample,403,r.method==='GET'?undefined:{})]:[]);
const customerItems=[
  csrf(),login(),csrf(),
  item('Current authenticated customer','GET','/auth/me',200),
  item('Profile','GET','/account/profile',200),
  item('List sessions','GET','/account/sessions',200),
  item('Create hold','POST','/showtimes/{{screeningId}}/holds',200,rawSeats('seatId'),['const h=pm.response.json().data; pm.collectionVariables.set("holdId",h.holdId); pm.collectionVariables.set("originalExpiry",h.expiresAt);']),
  item('Replace held seat without resetting deadline','PUT','/holds/{{holdId}}',200,rawSeats('replacementSeatId'),['pm.test("Same expiry",function(){pm.expect(pm.response.json().data.expiresAt).to.eql(pm.collectionVariables.get("originalExpiry"));});']),
  item('Release replacement hold','DELETE','/holds/{{holdId}}',200),
  item('Invalid empty seat selection','POST','/showtimes/{{screeningId}}/holds',400,{seatIds:[]}),
  item('Create checkout hold','POST','/showtimes/{{screeningId}}/holds',200,rawSeats('seatId'),['pm.collectionVariables.set("holdId",pm.response.json().data.holdId); pm.collectionVariables.set("paymentKey",pm.variables.replaceIn("{{$guid}}"));']),
  item('Simulated payment approval','POST','/holds/{{holdId}}/checkout',200,'{"branchId":{{branchId}},"simulation":"APPROVE"}',['pm.collectionVariables.set("bookingId",pm.response.json().data.bookingId);'],[{key:'Idempotency-Key',value:'{{paymentKey}}'}]),
  item('Replay same payment idempotency key','POST','/holds/{{holdId}}/checkout',200,'{"branchId":{{branchId}},"simulation":"APPROVE"}',['pm.test("Same booking",function(){pm.expect(String(pm.response.json().data.bookingId)).to.eql(String(pm.collectionVariables.get("bookingId")));});'],[{key:'Idempotency-Key',value:'{{paymentKey}}'}]),
  item('Booking history','GET','/account/bookings',200),
  item('Account activity','GET','/account/activity',200),
  ...rbac('admin'),
  item('Logout','POST','/auth/logout',200),
  item('Logged-out current account','GET','/auth/me',401)
];
const staffItems=[
  csrf(),login(true),csrf(),item('Verify live staff TOTP','POST','/auth/totp/verify',200,{code:'{{staffOtp}}'}),csrf(),
  item('Branch admin cinema overview','GET','/admin/cinema',200),
  item('Assigned branch report','GET','/admin/operations/branches/{{branchId}}/reports',200),
  ...rbac('customer'),item('Staff logout','POST','/auth/logout',200)
];
const collection={
 info:{name:'BookTix API QA — public, customer, staff & RBAC',description:'Disposable local QA only. Run folders individually; real independent CI execution is api-regression.mjs. Staff folder requires a current synthetic TOTP. Set passwords locally, never share a populated environment. After a customer run, reset database or choose new available seats.',schema},
 variable:vars.map(key=>({key,value:defaults[key]||'',type:'string'})).concat({key:'originalExpiry',value:'',type:'string'}),
 event:[{listen:'prerequest',script:{type:'text/javascript',exec:[
   'const base = pm.variables.get("baseUrl");',
   'if (!/^http:\\/\\/(localhost|127\\.0\\.0\\.1)(:[0-9]+)?$/.test(base) || pm.variables.get("qaConfirmed") !== "true") { throw new Error("Only an explicitly confirmed disposable loopback QA backend may be tested"); }'
 ]}}],
 item:[{name:'01 Public smoke and validation',item:publicItems},{name:'02 Customer workflow + administrator role denial',item:customerItems},{name:'03 Staff login + customer role denial (live TOTP required)',item:staffItems}]
};
const target=new URL('./BookTix_API_Regression.postman_collection.json',import.meta.url);
const output=JSON.stringify(collection,null,2)+'\n';
if(process.argv.includes('--check')){
  if(readFileSync(target,'utf8')!==output) throw new Error('Generated collection is out of date');
  console.log('Postman collection matches generator:',collection.item.reduce((n,x)=>n+x.item.length,0),'requests');
}else{writeFileSync(target,output);}

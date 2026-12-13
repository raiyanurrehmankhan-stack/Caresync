import test from 'node:test';
import assert from 'node:assert/strict';
import * as a from '../../src/server/appointments/rules.ts';
import * as p from '../../src/server/prescriptions/rules.ts';
import * as f from '../../src/server/pharmacy/rules.ts';
import * as b from '../../src/server/branding/rules.ts';
import * as r from '../../src/server/reports/rules.ts';
import * as auth from '../../src/server/auth/permissions.ts';
import * as video from '../../src/server/video/rules.ts';
const now = new Date('2026-12-12T15:02:00+05:00');
const schedule = [{weekday: 6,start:'09:00',end:'17:00',location:'OPD'}];
const batches = [
 {id:'a',medicineId:'m',code:'AB',month:'2026-11',quantity:10,price:500},
 {id:'b',medicineId:'m',code:'CD',month:'2026-12',quantity:10,price:510},
 {id:'c',medicineId:'m',code:'EF',month:'2027-01',quantity:10,price:520},
];
test('Saturday slots are future, aligned and scheduled',()=>{
 assert.equal(a.validSlot(new Date('2026-12-12T15:30:00+05:00'),now,schedule,'OPD'),true);
 assert.equal(a.validSlot(new Date('2026-12-12T15:00:00+05:00'),now,schedule,'OPD'),false);
 assert.equal(a.validSlot(new Date('2026-12-12T15:31:00+05:00'),now,schedule,'OPD'),false);
 assert.equal(a.validSlot(new Date('2026-12-12T17:00:00+05:00'),now,schedule,'OPD'),false);
 assert.equal(a.validSlot(new Date('2026-12-12T15:30:00+05:00'),now,schedule,'Ward'),false);
});
test('Sunday unavailable and 60-day horizon enforced',()=>{
 const rules=[{...schedule[0],weekday:0}];
 assert.equal(a.validSlot(new Date('2026-12-13T10:00:00+05:00'),now,rules,'OPD'),false);
 assert.equal(a.validSlot(new Date('2027-03-06T10:00:00+05:00'),now,schedule,'OPD'),false);
});
test('Slots omit reserved instants',()=>{
 assert.deepEqual(a.listSlots('2026-12-12',now,schedule,['2026-12-12T10:30:00Z']).map(s=>s.startAt),
  ['2026-12-12T11:00:00.000Z','2026-12-12T11:30:00.000Z']);
 assert.throws(()=>a.listSlots('2026-02-30',now,schedule,[]));
});
test('Cancellation boundary',()=>{
 assert.equal(a.canCancel(new Date(now.getTime()+3600000),now),true);
 assert.equal(a.canCancel(new Date(now.getTime()+3599999),now),false);
});
test('Video opens ten minutes before and closes two hours after end',()=>{
 const start=new Date('2026-12-12T10:00:00Z');
 assert.equal(a.canJoin(start,new Date('2026-12-12T09:50:00Z')),true);
 assert.equal(a.canJoin(start,new Date('2026-12-12T09:49:59Z')),false);
 assert.equal(a.canJoin(start,new Date('2026-12-12T12:30:00Z')),true);
 assert.equal(a.canJoin(start,new Date('2026-12-12T12:30:01Z')),false);
});
test('RX alphabet and sampled uniqueness',()=>{
 const codes=Array.from({length:2000},()=>p.createPrescriptionCode());
 assert.ok(codes.every(p.validPrescriptionCode));
 assert.equal(new Set(codes).size,codes.length);
 assert.equal(p.validPrescriptionCode('RX-AB01-CDEF'),false);
});
test('Validity allowed bounds',()=>{
 assert.equal(p.validityEnd(now,90).getTime()-now.getTime(),90*86400000);
 assert.throws(()=>p.validityEnd(now,6)); assert.throws(()=>p.validityEnd(now,181));
});
test('All mandated clinical interactions',()=>{
 for(const drug of ['amoxicillin','ampicillin','co-amoxiclav']) assert.equal(p.clinicalConflicts(['Penicillin'],[drug]).length,1);
 for(const pair of [['warfarin','aspirin'],['warfarin','ibuprofen'],['clarithromycin','atorvastatin']]) {
  assert.equal(p.clinicalConflicts([],pair).length,1);
 }
 assert.deepEqual(p.clinicalConflicts([],['Concor','Lipiget']),[]);
 assert.equal(p.allowsIssue(['danger'],'short'),false);
 assert.equal(p.allowsIssue(['danger'],'documented reason'),true);
});
test('Expiry at month-end in Karachi',()=>{
 assert.equal(f.expiryStatus('2026-11',now),'expired');
 assert.equal(f.expiryStatus('2026-12',now),'expires_soon');
 assert.equal(f.expiryStatus('2026-12',new Date('2026-12-31T18:59:59Z')),'expires_soon');
 assert.equal(f.expiryStatus('2026-12',new Date('2026-12-31T19:00:00Z')),'expired');
 assert.equal(f.expiryDate('2028-02'),'2028-02-29');
 assert.throws(()=>f.expiryDate('2026-13'));
});
test('Scan four results',()=>{
 assert.equal(f.scanResult(' ab ',batches,['m'],now).result,'expired');
 assert.equal(f.scanResult('cd',batches,['m'],now).result,'valid');
 assert.equal(f.scanResult('cd',batches,['other'],now).result,'not_on_prescription');
 assert.equal(f.scanResult('x',batches,['m'],now).result,'not_found');
});
test('Replacement earliest non-expired and sufficient quantity',()=>{
 assert.equal(f.nearestBatch(batches,'m',3,now).id,'b');
 assert.equal(f.nearestBatch(batches,'m',11,now),undefined);
});
test('Totals exclude expired, round half up and tax after subsidy',()=>{
 assert.deepEqual(f.calculateTotals([{quantity:1,unitPricePaisa:105,expired:false},
  {quantity:1,unitPricePaisa:500,expired:true}],1000,1000),{subtotal:105,subsidy:11,tax:9,net:103});
 assert.throws(()=>f.calculateTotals([{quantity:-1,unitPricePaisa:10,expired:false}],0,0));
 assert.throws(()=>f.calculateTotals([],10001,0));
});
test('OTP keyed digest and safe comparison',()=>{
 const key='a'.repeat(32), code=f.otpCode();
 assert.match(code,/^\d{6}$/);
 const digest=f.otpDigest(key,'challenge',code);
 assert.equal(f.matchesDigest(digest,f.otpDigest(key,'challenge',code)),true);
 assert.equal(f.matchesDigest(digest,f.otpDigest(key,'different',code)),false);
 assert.equal(f.matchesDigest(digest,'bad'),false);
 assert.throws(()=>f.otpDigest('short','id',code));
});
test('Colour validation and image signature guard',()=>{
 assert.equal(b.isHexColour('#Aa00fF'),true); assert.equal(b.isHexColour('#fff'),false);
 assert.equal(b.detectLogo(Buffer.from([137,80,78,71,13,10,26,10,0,0,0,0])),'image/png');
 assert.equal(b.detectLogo(Buffer.from('<svg onload="alert(1)">')) ,null);
 assert.equal(b.detectLogo(new Uint8Array(2*1024*1024+1)),null);
});
test('Seven-year retention and cron time',()=>{
 assert.equal(r.retainUntil('2028-02-29'),'2035-02-28');
 assert.equal(r.DAILY_REPORT_UTC_CRON,'55 18 * * *');
});
test('Staff AAL2 and patient email verification with exact idle boundaries',()=>{
 const s={role:'doctor',aal:'aal2',emailVerified:false,lastActivity:0,now:899999};
 assert.equal(auth.sessionValid(s),true); assert.equal(auth.sessionValid({...s,now:900000}),false);
 assert.equal(auth.sessionValid({...s,aal:'aal1'}),false);
 assert.equal(auth.sessionValid({...s,role:'patient',now:1000}),false);
 assert.equal(auth.sessionValid({...s,role:'patient',emailVerified:true,now:1799999}),true);
 assert.equal(auth.sessionValid({...s,role:'patient',emailVerified:true,now:1800000}),false);
});
test('Live deployments fail closed',()=>{
 assert.equal(auth.dataMode({}),'mock');
 assert.equal(auth.dataMode({NODE_ENV:'production',NEXT_PUBLIC_DATA_MODE:'live'}),'live');
 assert.throws(()=>auth.dataMode({NODE_ENV:'production'}));
 assert.throws(()=>auth.dataMode({VERCEL:'1',NEXT_PUBLIC_DATA_MODE:'mock'}));
});
test('Only safe generated room names',()=>{
 assert.equal(video.safeRoom('a'.repeat(48)),'caresync-'+'a'.repeat(48));
 assert.throws(()=>video.safeRoom('../a'));
});

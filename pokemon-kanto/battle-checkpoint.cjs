'use strict';
const {gzipSync,gunzipSync}=require('node:zlib');
const {jsonPatch}=require('./settlement-provider.cjs');
const {storageVariables}=require('./mvu.cjs');
const forbidden=new Set(['__proto__','prototype','constructor']);
const MAX_HOST_BYTES=63*1024,MAX_DECODED_BYTES=2*1024*1024;
function failure(){return Object.assign(Error('战斗检查点与当前存档不一致，请保留数据并重新读取。'),{code:'RECOVERY_MISMATCH'});}
function apply(variables,operations){
 const next=structuredClone(variables);
 for(const operation of operations){
  if(!['replace','add','remove'].includes(operation.op)||typeof operation.path!=='string')throw failure();
  const keys=operation.path.slice(1).split('/').map(key=>key.replace(/~1/g,'/').replace(/~0/g,'~'));
  if(keys[0]!=='stat_data'||keys[1]!=='宝可梦'||keys.some(key=>forbidden.has(key)))throw failure();
  let target=next;for(const key of keys.slice(0,-1)){if(!target[key]||typeof target[key]!=='object')throw failure();target=target[key];}
  const key=keys.at(-1);
  if(Array.isArray(target)){
   if(operation.op!=='add'||key!==String(target.length))throw failure();
   target.push(structuredClone(operation.value));
  }else if(operation.op==='remove')delete target[key];else target[key]=structuredClone(operation.value);
 }
 return next;
}
function trimLogs(session){
 const simulator={...session.simulator};
 const {log}=simulator, {cursor}=session;
 if(!Array.isArray(log)||!Number.isSafeInteger(cursor)||cursor<0||cursor>log.length)throw failure();
 // The cursor points to the first unread simulator line. Only drop its prefix.
 const removed=Math.min(Math.max(0,log.length-80),cursor);
 simulator.log=log.slice(removed);
 for(const key of ['messageLog','inputLog']){
  if(Array.isArray(simulator[key])&&simulator[key].length>80)simulator[key]=simulator[key].slice(-80);
 }
 return {...session,simulator,cursor:cursor-removed};
}
function encode(session,base,working,fingerprint){
 const operations=jsonPatch(storageVariables(base),storageVariables(working),{hostAudit:false});
 const data={schema:3,turn:session.turn,textVersion:session.textVersion,baseFingerprint:session.mvuFingerprint,
  resultFingerprint:session.simulator.ended?fingerprint(working):null,archive:''};
 const limit=MAX_HOST_BYTES-Buffer.byteLength(JSON.stringify(data),'utf8');
 const pack=value=>{
  const raw=Buffer.from(JSON.stringify({session:value,operations}));
  return raw.length<=MAX_DECODED_BYTES?gzipSync(raw,{level:1}).toString('base64'):'';
 };
 let archive=pack(session);
 if(!archive||archive.length>limit)archive=pack(trimLogs(session));
 if(!archive||archive.length>limit)throw Object.assign(Error('战斗检查点超过容量，本次行动尚未执行。'),{code:'STATE_LIMIT'});
 data.archive=archive;
 return data;
}
function decode(data,variables,fingerprint){
 const current=fingerprint(variables);
 if(!current)throw failure();
 if(current!==data.baseFingerprint&&current!==data.resultFingerprint){
  // After a committed finish, a quest reward, item or new encounter can
  // legitimately supersede this simulator. An active fight still needs its
  // exact checkpoint for recovery, including a final write that failed.
  const status=variables.stat_data.宝可梦.战斗?.状态;
  if(data.resultFingerprint&&(status==='finished'||status==='pending'))return null;
  throw failure();
 }
 let entry;try{entry=JSON.parse(gunzipSync(Buffer.from(data.archive,'base64'),{maxOutputLength:MAX_DECODED_BYTES}).toString('utf8'));}catch{throw failure();}
 const session=entry?.session;
 if(session?.schema!==1||session.turn!==data.turn||session.textVersion!==data.textVersion||!Array.isArray(entry.operations))throw failure();
 if(current===data.resultFingerprint)return {...session,mvuFingerprint:current};
 return {...session,mvuFingerprint:current,workingVariables:apply(variables,entry.operations)};
}
module.exports={encode,decode,apply,trimLogs};

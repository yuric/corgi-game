import {leaderboardSVG} from './leaderboard.mjs';
import {replay} from './engine.generated.mjs';
import {board,update} from './github.mjs';

const origin='https://yuric.github.io';
const headers={'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Headers':'Content-Type',
 'Access-Control-Allow-Methods':'GET, POST, OPTIONS','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
const send=(data,status=200)=>Response.json(data,{status,headers});
const invalid=()=>send({error:'Invalid run'},400);
const utf8=new TextEncoder();
const hex=buffer=>Array.from(new Uint8Array(buffer),b=>b.toString(16).padStart(2,'0')).join('');
const digest=async text=>hex(await crypto.subtle.digest('SHA-256',utf8.encode(text))).slice(0,32);
async function signature(env,state){
 const key=await crypto.subtle.importKey('raw',utf8.encode(env.RUN_KEY),{name:'HMAC',hash:'SHA-256'},false,['sign']);
 return hex(await crypto.subtle.sign('HMAC',key,utf8.encode(JSON.stringify(state))))
}

export function mergeResult(data,result){
 const {id,name,seq,score,level,treats,won,runId}=result;
 let p=data.players.find(row=>row.id===id);
 if(p&&(seq<=p.seq||p.name!==name))return false;
 if(!p){
  p={id,name,score:0,level:1,treats:0,wins:0};
  data.players.push(p)
 }
 const win=won&&p.lastWin!==runId;
 if(!win&&p.score>=score&&p.level>=level)return false;
 if(score>p.score){p.score=score;p.treats=treats}
 if(win){p.wins++;p.lastWin=runId}
 p.level=Math.max(p.level,level);
 p.seq=seq;
 data.players.sort((a,b)=>b.score-a.score||b.wins-a.wins||b.level-a.level||a.id.localeCompare(b.id));
 return true
}

async function submit(env,p){
 if(!p||p.version!==1||p.assisted!==false||typeof p.name!=='string'||
  p.name!==p.name.normalize('NFKC').trim().replace(/\s+/gu,' ')||
  !/^[\p{L}\p{N}][\p{L}\p{N}\p{M} ._-]{0,15}$/u.test(p.name)||
  typeof p.key!=='string'||!/^[0-9a-f]{64}$/.test(p.key)||
  !Number.isSafeInteger(p.seq)||p.seq<1||p.course!==(p.course>>>0)||
  typeof p.reduced!=='boolean'||typeof p.won!=='boolean')return invalid();
 const id=await digest(p.key);
 const runId=await digest(id+'-'+p.course+'-'+p.reduced);
 let state={runId,level:1,time:0,distance:0,treats:0};
 if(p.previous){
  const {state:prior,mac}=p.previous;
  if(!prior||prior.runId!==runId||mac!==await signature(env,prior))return invalid();
  state=prior
 }
 const r=replay({...state,course:p.course,reduced:p.reduced},p.inputs);
 if(!r)return invalid();
 if(r.clear&&r.level<7){
  const next={runId,level:r.level+1,time:r.time,distance:r.distance,treats:r.treats};
  return send({previous:{state:next,mac:await signature(env,next)}})
 }
 if(r.clear!==p.won||r.level!==p.level||p.score!==r.score||p.treats!==r.treats)return invalid();
 if(p.check===true)return send({verified:true});
 const result={id,name:p.name,seq:p.seq,score:r.score,level:r.level,treats:r.treats,won:r.clear,runId};
 const data=await update(env,rows=>mergeResult(rows,result));
 return send({...data,id})
}

async function body(request){
 const reader=request.body?.getReader();
 if(!reader)return null;
 const decoder=new TextDecoder();
 let s='',size=0;
 while(true){
  const {value,done}=await reader.read();
  if(done)break;
  size+=value.byteLength;
  if(size>32768){await reader.cancel();return null}
  s+=decoder.decode(value,{stream:true})
 }
 try{return JSON.parse(s+decoder.decode())}catch{return null}
}

export default {
 async fetch(request,env){
  try{
   const path=new URL(request.url).pathname;
   if(path==='/leaderboard.svg'){
    if(!['GET','HEAD'].includes(request.method))return send({},405);
    const {players}=await board(env);
    return new Response(request.method==='HEAD'?null:leaderboardSVG(players),{headers:{
     'Content-Type':'image/svg+xml; charset=utf-8','Cache-Control':'no-cache, max-age=0, must-revalidate',
     'X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'"
    }})
   }
   if(path!=='/scores')return send({},404);
   if(request.method==='OPTIONS')return new Response(null,{status:204,headers});
   if(request.method==='GET')return send(await board(env));
   if(request.method!=='POST')return send({},405);
   if(request.headers.get('Origin')!==origin)return send({},403);
   if(request.headers.get('Content-Type')?.split(';')[0]!=='application/json')return send({},415);
   const key=request.headers.get('CF-Connecting-IP')||'local';
   if(!(await env.LIMIT.limit({key})).success)return send({error:'Try later'},429);
   return await submit(env,await body(request))
  }catch{
   return send({error:'Scores temporarily unavailable'},503)
  }
 }
};

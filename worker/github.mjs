const repo='/repos/yuric/corgi-game';
const file=repo+'/contents/leaderboard.json', branch='scores';
const utf8=new TextEncoder();
const decode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
function base64(bytes){
 let s='';
 for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192));
 return btoa(s)
}
const url64=bytes=>base64(bytes).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
const part=json=>url64(utf8.encode(JSON.stringify(json)));
let session,cache;

async function github(path,bearer,method='GET',body){
 const response=await fetch('https://api.github.com'+path,{
  method,redirect:'manual',headers:{
   'User-Agent':'corgi-game-scores','Accept':'application/vnd.github+json',
   'Authorization':'Bearer '+bearer,'Content-Type':'application/json','Cache-Control':'no-cache'
  },body:body&&JSON.stringify(body)
 });
 if(!response.ok){
  if(response.status===401)session=null;
  throw Object.assign(new Error('GitHub '+method+' '+response.status),{status:response.status})
 }
 return response.json()
}

async function token(env){
 if(session&&session.until>Date.now())return session.token;
 const now=Math.floor(Date.now()/1000);
 const msg=part({alg:'RS256',typ:'JWT'})+'.'+part({iat:now-60,exp:now+480,iss:env.APP_ID});
 const key=await crypto.subtle.importKey('pkcs8',decode(env.APP_KEY),
  {name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['sign']);
 const jwt=msg+'.'+url64(new Uint8Array(await crypto.subtle.sign('RSASSA-PKCS1-v1_5',key,utf8.encode(msg))));
 const app=await github(repo+'/installation',jwt);
 if(app.account.id!==1052259||app.repository_selection!=='selected')throw Error('Installation scope');
 const auth=await github('/app/installations/'+app.id+'/access_tokens',jwt,'POST',
  {repository_ids:[1493648184],permissions:{contents:'write'}});
 session={token:auth.token,until:Date.parse(auth.expires_at)-60000};
 return session.token
}

async function read(env){
 const doc=await github(file+'?ref='+branch,await token(env));
 if(doc.encoding!=='base64'||!doc.content)throw Error('Missing board');
 const data=JSON.parse(new TextDecoder().decode(decode(doc.content)));
 if(data.version!==1||!Array.isArray(data.players))throw Error('Unknown board');
 return {sha:doc.sha,data}
}
export async function board(env){
 if(cache&&cache.until>Date.now())return cache.data;
 const {data}=await read(env);
 cache={data,until:Date.now()+8000};
 return data
}

// Atomically replace the scores file. Reapply the update to fresh data on
// a conflicting write so two players can finish at the same time.
export async function update(env,merge){
 for(let attempt=0;attempt<4;attempt++){
  const {sha,data}=await read(env);
  if(!merge(data))return data;
  const bytes=utf8.encode(JSON.stringify(data)+'\n');
  if(bytes.length>950000)throw Error('Leaderboard capacity');
  try{
   await github(file,await token(env),'PUT',{
    message:'Update Hall of Legends',branch,sha,content:base64(bytes)
   });
   cache={data,until:Date.now()+8000};
   return data
  }catch(e){
   if(e.status!==409||attempt===3)throw e;
   await new Promise(resolve=>setTimeout(resolve,80*(attempt+1)+Math.random()*120))
  }
 }
}

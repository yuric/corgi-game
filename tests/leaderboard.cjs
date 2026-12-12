// Browser -> real Worker -> in-memory GitHub. No scores leave this process.
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const {chromium}=require('playwright-core');
const origin='https://yuric.github.io',home=origin+'/corgi-game/';
const endpoint='https://corgi-game-scores.yuric.workers.dev/scores';
const html=readFileSync(join(__dirname,'..','index.html'),'utf8');
const scenario=(()=>{
 sound=false;
 window.simulate=kind=>{
  if(run.story)storyAction(run);
  if(kind==='practice'){toggleTest();toggleTest()}
  for(let i=0;kind==='advance'&&i<8100&&mode==='running'&&run.level===1;i++){
   const it=run.items.find(a=>a.type==='berry'&&!a.taken&&!a.passed&&a.x>run.distance);
   const d=it?(it.x-run.distance)/run.speed:Infinity;
   if(it&&!it.tried&&d<(it.move==='double'?.67:.43)){
    it.tried=true;
    if(it.move==='duck'){duckKeys.add('KeyS');duckStart()}else jump()
   }
   if(it&&it.move==='double'&&d<.366&&!it.twice){it.twice=true;jump()}
   if(d>1)duckKeys.clear();
   if(i===14){pause();resume()}
   if(run.charge===100&&!run.star)launchPower();
   tick(interval)
  }
  for(let i=0;i<3500&&mode==='running';i++)tick(interval);
  return [mode,run.level,run.score,run.assisted]
 }
}).toString();
const fixture=html.replace('requestAnimationFrame(frame)\n// Self-contained',()=>';('+scenario+')();\n// Self-contained');
const env={
 APP_ID:'123',RUN_KEY:'test',
 APP_KEY:require('node:crypto').generateKeyPairSync('rsa',{modulusLength:2048}).privateKey.export({type:'pkcs8',format:'der'}).toString('base64'),
 LIMIT:{limit:async()=>({success:true})}
};
async function test(){
 await import('../worker/sync.mjs');
 const {default:worker,mergeResult}=await import('../worker/index.mjs');
 const {leaderboardSVG}=await import('../worker/leaderboard.mjs');
 const imageURL=new URL('/leaderboard.svg',endpoint);
 const getImage=async()=>worker.fetch(new Request(imageURL),env);
 assert.match(leaderboardSVG([]),/claim first place/);
 const sample=Array.from({length:6},(_,i)=>({name:'Player'+i,level:7,score:100-i,wins:1,treats:2}));
 sample[0].name='<bad>&';
 const svg=leaderboardSVG(sample);
 assert.match(svg,/&lt;bad&gt;&amp;/);
 assert.doesNotMatch(svg,/<bad>|Player5/);
 assert.match(svg,/Top 5 of 6/);
 assert.match(svg,/Galaxy Eater/);
 assert.equal((await worker.fetch(new Request(imageURL,{method:'POST'}),env)).status,405);
 let rows={version:1,players:[]},version=0,writes=0,offline=false;
 const sent=[],errors=[];
 const check=async(data,from=origin)=>worker.fetch(new Request(endpoint,{
  method:'POST',headers:{Origin:from,'Content-Type':'application/json'},body:JSON.stringify(data)
 }),env);
 global.fetch=async(url,options)=>{
  assert.ok(url.startsWith('https://api.github.com/'));
  if(url.endsWith('/installation'))return Response.json({id:42,account:{id:1052259},repository_selection:'selected'});
  if(url.endsWith('/access_tokens')){
   assert.deepEqual(JSON.parse(options.body),{repository_ids:[1493648184],permissions:{contents:'write'}});
   return Response.json({token:'test',expires_at:new Date(Date.now()+1800000)})
  }
  const path='https://api.github.com/repos/yuric/corgi-game/contents/leaderboard.json';
  if(options.method==='GET'){
   assert.equal(url,path+'?ref=scores');
   return Response.json({encoding:'base64',sha:String(version),content:Buffer.from(JSON.stringify(rows)).toString('base64')})
  }
  assert.equal(url,path);
  const body=JSON.parse(options.body);
  assert.equal(body.branch,'scores');
  assert.equal(body.sha,String(version++));
  if(version===1){
   rows.players.push({id:'concurrent',name:'Rival',score:80,level:1,treats:2,wins:0});
   return new Response('',{status:409})
  }
  rows=JSON.parse(Buffer.from(body.content,'base64').toString());
  writes++;return Response.json({})
 };
 const browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'});
 try{
  const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true});
  p.setDefaultTimeout(5000);
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*',async route=>{
   const req=route.request();
   if(req.url()===home)return route.fulfill({contentType:'text/html',body:fixture});
   if(req.url()!==endpoint||offline)return route.abort();
   const data=req.postData();
   if(data)sent.push(JSON.parse(data));
   const res=await worker.fetch(new Request(endpoint,{method:req.method(),headers:req.headers(),body:data||undefined}),env);
   return route.fulfill({status:res.status,headers:Object.fromEntries(res.headers),body:await res.text()})
  });
  const simulate=kind=>p.evaluate(k=>window.simulate(k),kind);
  const tap=async(...ids)=>{for(const id of ids)await p.tap('#'+id)};
  await p.goto(home+'#scores');
  await p.waitForSelector('#legends[open] #empty');
  await tap('closeHall');
  await tap('start');await p.fill('#nickname','<script>');await tap('join');
  assert.ok(await p.textContent('#nameHint'));
  await p.fill('#nickname','Biscuit');await tap('join');
  assert.equal((await simulate('normal'))[0],'over');
  await p.waitForFunction(()=>document.querySelector('#postStatus').textContent.includes('worldwide'));
  assert.equal(writes,1);
  assert.equal(rows.players.length,2);
  assert.equal(rows.players[0].name,'Biscuit');
  const image=await getImage();
  assert.match(image.headers.get('Content-Type'),/^image\/svg\+xml/);
  const first=await image.text();
  assert.match(first,/Biscuit/);
  assert.doesNotMatch(first,new RegExp(rows.players[0].id));
  assert.ok(!JSON.stringify(rows).includes(sent[0].key));
  assert.equal((await check(sent[0])).status,200);
  assert.equal(writes,1);
  for(const patch of [{score:999999},{treats:999},{level:7},{won:true},{assisted:true},{name:'<bad>'},{inputs:[-1]},{inputs:[8e10]}]){
   assert.equal((await check({...sent[0],...patch})).status,400)
  }
  assert.equal((await check(sent[0],'https://example.com')).status,403);
  await tap('resultsBoard');
  assert.equal(await p.locator('.mine').count(),1);
  await tap('switchPlayer','guest','closeHall','start');await simulate('normal');
  assert.equal(sent.length,1);
  await tap('resultsBoard','switchPlayer');
  await p.fill('#nickname','Mochi');await tap('join','closeHall');
  assert.equal(await p.textContent('#best'),'0');
  await tap('start');await simulate('practice');
  assert.equal(sent.length,1);
  assert.equal(await p.textContent('#best'),'0');
  await tap('home','start');
  offline=true;
  const [end,level,score]=await simulate('advance');
  assert.equal(end,'over');assert.equal(level,2);
  await p.waitForFunction(()=>document.querySelector('#postStatus').textContent.includes('pending'));
  offline=false;await p.reload();
  await p.waitForFunction(()=>localStorage.getItem('corgi.submissions.v1')==='[]');
  assert.equal(rows.players[0].score,score);
  assert.equal(rows.players[0].name,'Mochi');
  const updated=await (await getImage()).text();
  assert.ok(updated.includes('Mochi')&&updated.indexOf('Mochi')<updated.indexOf('Biscuit'));
  assert.equal(rows.players.length,3);
  assert.equal(await p.textContent('#activePlayer'),'Mochi');
  const forged=structuredClone(sent.at(-1));
  forged.previous.state.treats++;
  assert.equal((await check(forged)).status,400);
  await tap('start');await simulate('advance');
  await tap('retry');
  assert.equal((await simulate('normal'))[1],2);
  await tap('retry');await simulate('practice');
  await tap('retry');
  assert.equal((await simulate('normal'))[3],true);
  assert.deepEqual(errors,[]);
  const stats={players:[]},win={id:'winner',name:'Scout',seq:1,score:33300,treats:713,level:7,won:true,runId:'one'};
  for(const result of [win,win,{...win,seq:2},{...win,score:31000,treats:621,seq:3,runId:'two'}])mergeResult(stats,result);
  assert.equal(stats.players[0].wins,2);
  assert.equal(stats.players[0].treats,713);
  console.log('Profiles, rankings, replay checks, retry, offline sync, conflicts, privacy and practice passed')
 }finally{await browser.close()}
}
test().catch(error=>{console.error(error);process.exitCode=1});

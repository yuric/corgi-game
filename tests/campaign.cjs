// Optional release check. No instrumentation or dependencies ship in the game.
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { chromium } = require('playwright-core');

const html = readFileSync(join(__dirname, '..', 'index.html'), 'utf8');
const entry = 'requestAnimationFrame(frame)\n// Self-contained';
assert.ok(html.includes(entry), 'Expected the game startup call');
const scenario = `
 sound = false;
 // A faded score popup must not change the opacity of the next frame.
 function renderFrame() {
  draw();
  const m = c.getTransform();
  if (c.globalAlpha !== 1 || m.e !== 0 || m.f !== 0 || m.b !== 0 || m.c !== 0 || m.a !== m.d) {
   throw Error('Drawing state leaked after level '+run.level+', world '+run.world);
  }
 }
 window.exercise = function (practice) {
  let state = 101;
  Math.random = () => ((state = (Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
  invincible = practice;
  const before = best;
  start();
  run.course=101;seedLevel();
  const r = run, scenes = new Set(), acts = new Set(), frames = new Set();
  let movesMade = 0;
  for (let i = 0; i < 62000 && mode === 'running'; i++) {
   if (r.story) {
    frames.add(r.story.kind);
    if (r.story.kind === 'catch' && r.story.t > 1) jump();
   } else if (!r.evolving) {
    if (r.enc) scenes.add(r.level * 7 + r.world);
    const target = r.items.find(it => it.type === 'berry' && !it.taken && !it.passed && it.x > r.distance);
    if (target && !practice) {
     const d = (target.x - r.distance) / r.speed;
     if (!target.played && d < (target.move === 'double' ? .67 : .43)) {
      target.played = true;
      movesMade++;
      if (target.move === 'duck') duckStart();
      else jump();
     }
     if (d < .366 && target.move === 'double' && !target.second) {
      target.second = true;
      jump();
     }
    }
   }
   tick(interval);
   if (i % 36 === 0 || r.time-r.changed < .04) renderFrame();
  }
  renderFrame();
  const result = {
   mode, frames: [...frames], movesMade, scenes: scenes.size,
   memories: r.memories.filter(Boolean).length, deaths: r.deaths,
   course:r.course, legs:r.legs, reduced, treats:r.treats,
   score: r.score, bestUnchanged: before === best
  };
  for (let level = 1; level <= 7; level++) {
   invincible = true;
   resetRun();
   run.level = level;
   seedLevel(level-1);
   setMode('running');
   launchPower();
   if (run.power > 0 && run.charge === 0) acts.add(level);
   for (let i = 0; i < 570; i++) {
    tick(interval);
    if (i % 21 === 0) renderFrame();
   }
   if (run.power || run.deaths) throw Error('Power failed at level '+level);
  }
  return {...result, powers: acts.size};
 };
 // Self-contained`;

async function run() {
  await import('../worker/sync.mjs');
  const {replay} = await import('../worker/engine.generated.mjs');
  const options = process.env.CHROME_PATH ? {executablePath: process.env.CHROME_PATH} : {channel: 'chrome'};
  const browser = await chromium.launch(options);
  try {
    for (const [width, height, practice] of [[1160,730,false], [390,844,false], [640,360,false], [390,844,true]]) {
      const page = await browser.newPage({viewport: {width, height}, hasTouch: width < 800});
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.setContent(html.replace(entry, () => scenario));
      const result = await page.evaluate(flag => window.exercise(flag), practice);
      assert.deepEqual(errors, []);
      assert.equal(result.mode, 'won');
      assert.equal(result.scenes, 49);
      assert.equal(result.memories, 49);
      assert.equal(result.powers, 7);
      assert.deepEqual(result.frames, ['throw','catch','leap','reverse','garden']);
      assert.equal(result.movesMade, practice ? 0 : 147);
      assert.ok(result.score > 0);
      if (practice) {
        assert.ok(result.deaths > 0);
        assert.ok(result.bestUnchanged);
      } else {
        assert.equal(result.deaths, 0);
        assert.equal(result.legs.length,7);
        let state={level:1,time:0,distance:0,treats:0};
        for (const inputs of result.legs) {
          const summary = replay({...state,course:result.course,reduced:result.reduced},inputs);
          assert.ok(summary?.clear, 'Server replay of level ' + state.level);
          state={...summary,level:state.level+1};
        }
        assert.equal(state.score,result.score);
        assert.equal(state.treats,result.treats);
        if(process.env.VERIFY_LIVE && width===1160) {
          let previous;
          const key=require('node:crypto').randomBytes(32).toString('hex');
          for(const inputs of result.legs) {
            const response=await fetch('https://corgi-game-scores.yuric.workers.dev/scores',{
              method:'POST',headers:{'Content-Type':'application/json',Origin:'https://yuric.github.io'},
              body:JSON.stringify({version:1,check:true,seq:1,name:'Replay',key,inputs,previous,
                course:result.course,reduced:result.reduced,score:result.score,level:7,
                treats:result.treats,won:true,assisted:false})
            });
            assert.equal(response.status,200);
            const data=await response.json();
            previous=data.previous;
            if(!previous)assert.equal(data.verified,true);
          }
          assert.equal(previous,undefined);
          console.log('Live replay verified without posting a score');
        }
        assert.equal(result.bestUnchanged, false);
      }
      console.log(width, height, practice ? 'Practice' : 'Campaign', 'passed');
      await page.close();
    }
  } finally {
    await browser.close();
  }
}
run().catch(error => {console.error(error); process.exitCode = 1});

// Generate a headless version of the actual game at build time. No dynamic
// evaluation on the server, no separate physics implementation to maintain.
import {readFileSync,writeFileSync} from 'node:fs';
const game=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const line=prefix=>game.split('\n').find(l=>l.startsWith(prefix))??fail(prefix);
function fail(key){throw Error('Missing replay source: '+key)}
function fn(name){
 const start=game.indexOf('\nfunction '+name+'(');
 const end=game.indexOf('\n}',start);
 if(start<0||end<0)fail(name);
 return game.slice(start+1,end+2)
}
const declarations=['const PI=','const clamp=','const moves=','const patterns=',
 'const jumpV=','const speedAt=','const formHeight=','const lifetime=','const interval=',
 'const duckKeys='].map(line);
const functions=['courseRandom','populate','addTreat','hazardGeometry','encounter',
 'powerReach','smash','setPieceTick','clearedScene','jump','duckStart','moveTick',
 'seedLevel','chargeScarf','launchPower','takeStar','collect','tick'].map(fn);
const scarf=fn('scarfTick').split(' const tempo=')[0]+'}';
const out=[...declarations,...functions,scarf,readFileSync(new URL('replay.txt',import.meta.url),'utf8')].join('\n');
writeFileSync(new URL('engine.generated.mjs',import.meta.url),out);

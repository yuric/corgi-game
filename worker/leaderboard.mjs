// GitHub renders the README as a static document. Serve the same ordered
// results as a small, self-contained image with no scripts or remote fonts.
const forms=['Corgi','Dire Hound','Grizzly','T-Rex','Sky Titan','World Eater','Galaxy Eater'];
const ink='#41274c';
const number=n=>Number(n).toLocaleString('en-US');
const escapeXML=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');

const mascot=`
 <g transform="translate(20 3) scale(.93)" stroke="${ink}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
  <path d="M28 52Q14 47 3 59L13 60 10 69Q24 67 31 57" fill="#fa3159"/>
  <path d="M18 49Q35 58 53 49L51 61Q34 72 18 61Z" fill="#f93657"/>
  <path d="M12 32Q5 9 12 6Q18 3 29 17Q36 15 43 17Q55 3 60 6Q66 10 59 33C72 61 6 69 10 38Z" fill="#f59c43"/>
  <path d="M16 23L14 12 23 21M49 21L58 12 55 24" fill="#ffb2a0" stroke="none"/>
  <path d="M12 39Q23 41 29 35L35 19Q39 20 42 34Q46 41 60 39C59 58 12 59 12 39" fill="#fff8e7" stroke="none"/>
  <g fill="${ink}" stroke="none">
   <ellipse cx="24" cy="32" rx="3.6" ry="4.8"/><ellipse cx="49" cy="32" rx="3.6" ry="4.8"/>
   <circle cx="25" cy="30" r="1.25" fill="white"/><circle cx="50" cy="30" r="1.25" fill="white"/>
   <path d="M31 36Q36 33 42 36Q42 39 36.5 41Q31 39 31 36"/>
  </g>
  <path d="M32 44Q32 55 41 49L42 44" stroke-width="2.2" fill="#ff7992"/>
  <path d="M27 42Q32 47 36.5 41Q41 47 46 42" stroke-width="2.4" fill="none"/>
 </g>`;

function row(player,index){
 const {name,level,score,wins,treats}=player;
 const medal=['#ffd348','#d7e6fd','#ffae78'][index]||'#f6e2dc';
 // Constrain extra-wide names to the player column, including CJK names.
 const width=Array.from(name).reduce((n,c)=>n+(/[MW]|[^\u0000-\u00ff]/u.test(c)?24:14),0);
 const fit=width>242?' textLength="242" lengthAdjust="spacingAndGlyphs"':'';
 return `
 <g transform="translate(0 ${83+index*73})">
  <rect x="13" width="614" height="67" rx="17" fill="${index===0?'#fff1bd':'#fffdf7'}" stroke="${index===0?'#ecbc52':'#e8d1bc'}" stroke-width="1.6"/>
  <circle cx="51" cy="33" r="21" fill="${medal}" stroke="${ink}" stroke-width="2.5"/>
  <text x="51" y="41" text-anchor="middle" font-size="23">${index+1}</text>
  <text x="89" y="29" font-size="24"${fit}>${escapeXML(name)}</text>
  <text x="89" y="52" font-size="17" fill="#764c6a">${forms[level-1]}</text>
  <text x="405" y="29" font-size="23" text-anchor="middle">${number(wins)}</text>
  <text x="405" y="52" font-size="17" fill="#764c6a" text-anchor="middle">${wins===1?'win':'wins'}</text>
  <text x="600" y="30" font-size="26" text-anchor="end">${number(score)} pts</text>
  <text x="600" y="52" font-size="17" fill="#764c6a" text-anchor="end">${number(treats)} ${treats===1?'treat':'treats'}</text>
 </g>`
}

export function leaderboardSVG(players){
 const top=players.slice(0,5);
 const height=92+73*Math.max(top.length,1);
 const count=players.length>5?'Top 5 of '+number(players.length):number(players.length)+(players.length===1?' player':' players');
 return `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="${height}" viewBox="0 0 640 ${height}" role="img" aria-labelledby="title">
 <title id="title">Corgi Game · Hall of Legends</title>
 <defs>
  <linearGradient id="gold" x2="0" y2="1">
   <stop stop-color="#fff198"/><stop offset="1" stop-color="#ffcb45"/>
  </linearGradient>
 </defs>
 <rect x="2" y="2" width="636" height="${height-4}" rx="26" fill="#fff7e6" stroke="${ink}" stroke-width="4"/>
 <path d="M4 28Q4 4 28 4H612Q636 4 636 28V73H4Z" fill="url(#gold)"/>
 <path d="M3 74H637" stroke="${ink}" stroke-width="3"/>
 ${mascot}
 <g font-family="Trebuchet MS,Arial,sans-serif" font-weight="bold" fill="${ink}">
  <text x="102" y="50" font-size="34" letter-spacing="-1">Hall of Legends</text>
  <rect x="445" y="18" width="166" height="40" rx="20" fill="#fff8db" stroke="${ink}" stroke-width="2.5"/>
  <text x="528" y="45" font-size="19" text-anchor="middle">${count}</text>
  ${top.length?top.map(row).join(''):'<text x="320" y="128" text-anchor="middle" font-size="22">Finish a ranked run to claim first place!</text>'}
 </g>
</svg>`
}

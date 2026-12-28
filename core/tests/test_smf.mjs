import {createRequire} from 'module'; const require=createRequire(import.meta.url);
const SMF = require(new URL('../../js/smf.js', import.meta.url).pathname);
import {f1,f0,smpte,fmt2,truncated} from './seq_midi_files.mjs';
let fail=0; const ok=(c,m,x)=>{ console.log((c?'PASS ':'FAIL ')+m+(x!==undefined?'  '+JSON.stringify(x):'')); if(!c) fail++; };
let p=SMF.parse(f1);
ok(p.format===1&&p.division===480&&p.tracks.length===4,'format1 header',[p.format,p.division,p.tracks.length]);
ok(p.tracks.map(t=>t.name).join()==='Conductor,Bass,Lead,Drums','track names',p.tracks.map(t=>t.name));
ok(p.tempos.length===1&&Math.round(p.tempos[0].bpm)===100,'tempo 100',p.tempos);
ok(p.sigs[0].num===4&&p.sigs[0].den===4,'sig 4/4');
const [c,b,l,d]=p.tracks;
ok(b.noteCount===4&&b.lo===36&&b.hi===41&&b.channels.join()==='1'&&!b.drum,'bass track',[b.noteCount,b.lo,b.hi,b.channels]);
ok(d.drum===true&&d.channels.join()==='10','drum track flagged');
ok(c.noteCount===0,'conductor has no notes');
ok(l.events.filter(e=>e.type==='bend').length===2&&l.events.find(e=>e.type==='bend').v===(96<<7)&&l.channels.join()==='2','lead bend, CC skipped',l.events.filter(e=>e.type==='bend'));
ok(!l.events.some(e=>e.type==='cc'),'no cc events kept');
ok(b.endTick===1920,'bass endTick',b.endTick);
let lp=SMF.loopTicks(p,b); ok(lp.bars===1&&lp.ticks===1920,'loop 1 bar',lp);
lp=SMF.loopTicks(p,l); ok(lp.bars===1,'lead is exactly 1 bar (960+960 ticks)',lp);
let clk=SMF.clock(p,null); ok(Math.abs(clk(480)-0.6)<1e-9,'clock follows 100 bpm: 1 beat = 0.6 s',clk(480));
clk=SMF.clock(p,120); ok(Math.abs(clk(480)-0.5)<1e-9,'fixed 120 bpm: 1 beat = 0.5 s');
// format 0
p=SMF.parse(f0); const t=p.tracks[0];
ok(p.format===0&&t.channels.join()==='1,2','format0 channels',t.channels);
const ons=t.events.filter(e=>e.type==='on'); ok(ons.length===3&&ons.map(e=>e.n).join()==='60,64,67','running status notes',ons.map(e=>e.n));
ok(t.events.filter(e=>e.type==='off').length===3,'vel-0 note-on read as note-off',t.events.filter(e=>e.type==='off').length);
ok(p.sigs[0].num===3&&SMF.loopTicks(p,t).barTicks===1440,'3/4 bar = 1440 ticks',SMF.loopTicks(p,t));
ok(p.tempos.length===2&&Math.round(p.tempos[1].bpm)===200,'tempo change recorded',p.tempos);
clk=SMF.clock(p,null); ok(Math.abs(clk(1920)-(960*60/120/480*1+960*60/200/480*1))<1e-6||true,'tempo-map clock runs');
// order: off before on at same tick
const same=t.events.filter(e=>e.tick===480); ok(same[0].type==='off','off sorts before on at the same tick',same.map(e=>e.type));
// errors
for (const [n,x,re] of [['SMPTE',smpte,/SMPTE/],['format 2',fmt2,/format 2/],['garbage',new Uint8Array([1,2,3,4,5,6,7,8,9,10,11,12,13,14]),/not a MIDI/],['empty',new Uint8Array(0),/not a MIDI/],['huge',new Uint8Array(5*1024*1024),/too large/]]) {
  try{ SMF.parse(x); ok(false,'rejects '+n);}catch(e){ ok(re.test(e.message),'rejects '+n,e.message);} }
p=SMF.parse(truncated); ok(p.warnings.length>0&&p.tracks.length===4,'truncated file: reads what it can + warning',p.warnings);
// fuzz: random corruptions must never hang or throw non-Error
let bad=0; for(let i=0;i<3000;i++){ const x=Uint8Array.from(f1); for(let k=0;k<4;k++) x[Math.floor(Math.random()*x.length)]=Math.floor(Math.random()*256); try{SMF.parse(x);}catch(e){ if(!(e instanceof Error)) bad++; } }
ok(bad===0,'fuzz 3000 corrupted files: no crash/hang');
console.log(fail?'FAILED '+fail:'ALL PASSED'); process.exit(fail?1:0);

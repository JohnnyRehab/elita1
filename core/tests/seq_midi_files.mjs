// builds small test .mid files
const vlq = v => { const o=[v&127]; while((v>>=7)) o.unshift((v&127)|128); return o; };
const be = (v,n)=>Array.from({length:n},(_,i)=>(v>>>(8*(n-1-i)))&255);
export function trk(evs){ // evs: [deltaTick, ...bytes]
  const b=[]; evs.forEach(e=>{ b.push(...vlq(e[0]), ...e.slice(1)); });
  b.push(0,0xFF,0x2F,0); return [0x4D,0x54,0x72,0x6B,...be(b.length,4),...b];
}
export function smf(format, div, tracks){ return new Uint8Array([0x4D,0x54,0x68,0x64,...be(6,4),...be(format,2),...be(tracks.length,2),...be(div,2),...tracks.flat()]); }
const name = s => [0,0xFF,3,s.length,...Buffer.from(s)];
const tempo = bpm => { const us=Math.round(60000000/bpm); return [0,0xFF,0x51,3,...be(us,3)]; };
const sig = (n,d)=>[0,0xFF,0x58,4,n,Math.log2(d),24,8];
// format 1: tempo track, bass (ch1, 4 quarter notes, 1 bar), lead (ch2, 2 bars, with bend + CC), drums (ch10)
export const f1 = smf(1,480,[
  trk([name('Conductor'),tempo(100),sig(4,4)]),
  trk([name('Bass'),[0,0x90,36,100],[480,0x80,36,0],[0,0x90,38,90],[480,0x80,38,0],[0,0x90,40,80],[480,0x80,40,0],[0,0x90,41,70],[480,0x80,41,0]]),
  trk([name('Lead'),[0,0xB1,1,64],[0,0xE1,0,96],[0,0x91,72,100],[960,0x81,72,0],[0,0xE1,0,64],[0,0x91,74,100],[960,0x81,74,0]]),
  trk([name('Drums'),[0,0x99,36,100],[240,0x89,36,0],[240,0x99,38,100],[240,0x89,38,0]]),
]);
// format 0: two channels in one track, running status (note on repeated without status), vel-0 note off, tempo change at bar 2
const t0=[name('Song'),tempo(120),sig(3,4),[0,0x90,60,100],[0,64,100],[480,60,0],[0,64,0],[0,0x91,67,90],[1440,0x91,67,0],[0,0xFF,0x51,3,...be(300000,3)]];
export const f0 = smf(0,480,[trk(t0)]);
// SMPTE (unsupported), format 2, garbage, truncated
export const smpte = new Uint8Array([0x4D,0x54,0x68,0x64,0,0,0,6,0,1,0,1,0xE7,0x28,...trk([])]);
export const fmt2 = smf(2,480,[trk([])]);
export const truncated = f1.slice(0, f1.length-20);

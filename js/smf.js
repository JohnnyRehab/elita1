/* Standard MIDI File (.mid) reader for ELITA-1's sequencer. No DOM, no sound: it only turns bytes into data (also loadable in Node for tests).
     ELITA.smf.parse(arrayBuffer)  ->  {format, division, tracks, tempos, sigs, warnings}
        tracks[i] = {index, name, events, channels, noteCount, lo, hi, drum, endTick}
        events    = [{tick, type: 'on' | 'off' | 'bend', ch (1..16), n (note), v (velocity 1..127) | v (bend 0..16383)}]   sorted by tick, 'off' before 'on'
        tempos    = [{tick, bpm}]  sigs = [{tick, num, den}]  (from all tracks, sorted; the tempo map of a format 1 file lives in track 1)
     ELITA.smf.clock(parsed, fixedBpm)  ->  tick => seconds   (fixedBpm = null: follow the file's tempo map; a number: constant tempo)
     ELITA.smf.loopTicks(parsed, track) ->  {ticks, barTicks, bars}   length of one loop = the track's end rounded up to a whole bar
   Read: note on / note off / pitch bend, track name, tempo, time signature, end of track. Everything else (CC, program change, SysEx, text...) is skipped.
   Not supported (throws a readable Error): SMPTE time division, format 2, files over 4 MB. A damaged track is read as far as it goes (see warnings). */
(function () {
  'use strict';
  const MAX_BYTES = 4 * 1024 * 1024, MAX_EVENTS = 400000;
  const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const noteName = n => NAMES[n % 12] + (Math.floor(n / 12) - 1);

  function decodeText(bytes) {                                          // track names: UTF-8 if valid, otherwise Shift_JIS (many Japanese files), otherwise latin1
    try { return new TextDecoder('utf-8', {fatal: true}).decode(bytes); } catch (e) { /* next */ }
    try { return new TextDecoder('shift_jis').decode(bytes); } catch (e) { /* next */ }
    return String.fromCharCode.apply(null, Array.from(bytes));
  }

  function parse(buf) {
    const d = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
    if (d.length > MAX_BYTES) throw new Error('file is too large (over 4 MB)');
    const u32 = p => (d[p] * 16777216) + (d[p + 1] << 16) + (d[p + 2] << 8) + d[p + 3], u16 = p => (d[p] << 8) | d[p + 1];
    const tag = p => String.fromCharCode(d[p], d[p + 1], d[p + 2], d[p + 3]);
    if (d.length < 14 || tag(0) !== 'MThd') throw new Error('not a MIDI file (no MThd header)');
    const hlen = u32(4), format = u16(8), ntrk = u16(10), division = u16(12);
    if (hlen < 6) throw new Error('broken MIDI header');
    if (division & 0x8000) throw new Error('SMPTE time division is not supported');
    if (!division) throw new Error('broken MIDI header (division is 0)');
    if (format > 1) throw new Error('MIDI format ' + format + ' is not supported (use format 0 or 1)');
    const warnings = [], tracks = [], tempos = [], sigs = []; let pos = 8 + hlen, total = 0;

    for (let k = 0; k < ntrk && pos + 8 <= d.length; k++) {
      if (tag(pos) !== 'MTrk') {                                        // skip an unknown chunk
        pos += 8 + u32(pos + 4); k--; continue;
      }
      const len = u32(pos + 4); let p = pos + 8; const end = Math.min(d.length, p + len);
      if (p + len > d.length) warnings.push('track ' + (tracks.length + 1) + ' is cut off (the file is shorter than its header says)');
      pos = p + len;
      const tr = {index: tracks.length, name: '', events: [], channels: [], noteCount: 0, lo: 127, hi: 0, drum: false, endTick: 0};
      const chs = new Set(); let tick = 0, status = 0, ok = true;
      const vlq = () => { let v = 0, n = 0; while (p < end) { const b = d[p++]; v = v * 128 + (b & 127); if (!(b & 128) || ++n > 3) return v; } ok = false; return 0; };
      while (p < end && ok) {
        tick += vlq(); if (!ok || p >= end) break;
        let s = d[p];
        if (s & 0x80) { p++; if (s < 0xF0) status = s; } else { s = status; if (!s) { ok = false; break; } }       // running status
        if (s === 0xFF) {                                               // meta
          const type = d[p++], n = vlq(); if (!ok || p + n > end) { ok = false; break; }
          if (type === 0x2F) { tr.endTick = Math.max(tr.endTick, tick); p += n; break; }
          if (type === 0x03 && !tr.name) tr.name = decodeText(d.subarray(p, p + n)).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, 60);
          else if (type === 0x51 && n === 3) { const us = (d[p] << 16) | (d[p + 1] << 8) | d[p + 2]; if (us > 0) tempos.push({tick, bpm: 60000000 / us}); }
          else if (type === 0x58 && n >= 2 && d[p + 1] < 8) sigs.push({tick, num: d[p] || 4, den: 1 << d[p + 1]});
          p += n; status = 0;
        } else if (s === 0xF0 || s === 0xF7) { const n = vlq(); p += n; status = 0; }   // SysEx: skipped
        else if (s >= 0xF1) { p += s === 0xF2 ? 2 : (s === 0xF1 || s === 0xF3) ? 1 : 0; }   // system common / real time inside a file: skipped
        else {
          const hi = s & 0xF0, ch = (s & 15) + 1, two = hi === 0xC0 || hi === 0xD0;
          if (p + (two ? 1 : 2) > end) { ok = false; break; }
          const a = d[p++], b = two ? 0 : d[p++];
          if (hi === 0x90 && b > 0) {
            if (total++ >= MAX_EVENTS) throw new Error('too many events');
            tr.events.push({tick, type: 'on', ch, n: a, v: b}); chs.add(ch); tr.noteCount++; if (a < tr.lo) tr.lo = a; if (a > tr.hi) tr.hi = a;
          } else if (hi === 0x80 || hi === 0x90) { if (total++ >= MAX_EVENTS) throw new Error('too many events'); tr.events.push({tick, type: 'off', ch, n: a, v: 0}); }
          else if (hi === 0xE0) { if (total++ >= MAX_EVENTS) throw new Error('too many events'); tr.events.push({tick, type: 'bend', ch, n: 0, v: (b << 7) | a}); }
        }
      }
      if (!ok) warnings.push('track ' + (tracks.length + 1) + ' is damaged: read up to the break');
      const last = tr.events.length ? tr.events[tr.events.length - 1].tick : 0; tr.endTick = Math.max(tr.endTick, last, tick);
      tr.channels = Array.from(chs).sort((x, y) => x - y);
      tr.drum = tr.channels.length > 0 && tr.channels.every(c => c === 10);
      if (!tr.noteCount) { tr.lo = 0; tr.hi = 0; }
      tr.events.sort((x, y) => x.tick - y.tick || (x.type === 'off' ? -1 : 0) - (y.type === 'off' ? -1 : 0));   // stable: note off before note on at the same tick
      tracks.push(tr);
    }
    if (!tracks.length) throw new Error('no tracks found');
    tempos.sort((x, y) => x.tick - y.tick); sigs.sort((x, y) => x.tick - y.tick);
    return {format, division, tracks, tempos, sigs, warnings};
  }

  function clock(p, fixedBpm) {
    const div = p.division;
    if (typeof fixedBpm === 'number' && fixedBpm > 0) return tick => tick / div * 60 / fixedBpm;
    const seg = []; let sec = 0, tk = 0, bpm = 120;                      // [{tick, sec, spt (seconds per tick)}]
    const list = p.tempos.length && p.tempos[0].tick === 0 ? p.tempos : [{tick: 0, bpm: 120}].concat(p.tempos);
    list.forEach(t => { sec += (t.tick - tk) * 60 / bpm / div; tk = t.tick; bpm = t.bpm; seg.push({tick: tk, sec, spt: 60 / bpm / div}); });
    return tick => { let i = seg.length - 1; while (i > 0 && seg[i].tick > tick) i--; return seg[i].sec + (tick - seg[i].tick) * seg[i].spt; };
  }

  function loopTicks(p, track) {
    const sg = p.sigs.length ? p.sigs[0] : {num: 4, den: 4};
    const barTicks = Math.max(1, Math.round(sg.num * 4 / sg.den * p.division));
    const bars = Math.max(1, Math.ceil((track.endTick || 0) / barTicks));
    return {ticks: bars * barTicks, barTicks, bars};
  }

  const api = {parse, clock, loopTicks, noteName};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  const root = typeof window !== 'undefined' ? window : globalThis;
  (root.ELITA = root.ELITA || {}).smf = api;
})();

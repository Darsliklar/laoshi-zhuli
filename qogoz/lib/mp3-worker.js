/* Nutq audiosini kichraytirish: mono 24 kHz namunalar → MP3 CBR 64 kbps. Doimiy bitreytda istalgan soniyaga aniq o'tiladi (onlayn imtihonda hammada bir joydan yangrashi uchun). */
importScripts('lamejs.min.js');
onmessage = e => {
  try {
    const f = e.data.pcm, enc = new lamejs.Mp3Encoder(1, e.data.rate, 64), out = [], N = 1152 * 40, s = new Int16Array(N);
    for (let i = 0; i < f.length; i += N) { const n = Math.min(N, f.length - i); for (let j = 0; j < n; j++) { const v = Math.max(-1, Math.min(1, f[i + j])); s[j] = v < 0 ? v * 32768 : v * 32767; } const b = enc.encodeBuffer(n === N ? s : s.subarray(0, n)); if (b.length) out.push(new Uint8Array(b)); if (i / N % 20 === 0) postMessage({ p: i / f.length }); }
    const z = enc.flush(); if (z.length) out.push(new Uint8Array(z)); const u = new Uint8Array(out.reduce((a, b) => a + b.length, 0)); let i = 0; out.forEach(b => { u.set(b, i); i += b.length; }); postMessage({ u8: u }, [u.buffer]);
  } catch (x) { postMessage({ err: String(x && x.message) }); }
};

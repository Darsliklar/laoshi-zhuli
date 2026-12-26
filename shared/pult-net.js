/* 📱 Telefon pult: aloqa va himoya (kompyuter va telefon uchun umumiy).
   Aloqa: Supabase Realtime «broadcast» (baza va kirish shart emas), kichik WebSocket mijozi.
   Himoya: P-256 ECDH → HKDF → AES-GCM. Xonani bilgan begona odam xabarni o'qiy ham, yubora ham olmaydi.
   Eski xabarni takrorlab bo'lmaydi: har bir tomonning raqami faqat oshadi. */
(function (w) {
  'use strict';
  var URL_ = 'wss://tpxxsijbrgmtjjynzkqs.supabase.co/realtime/v1/websocket?vsn=1.0.0&apikey=sb_publishable_9EhZ28gunFg3RWcOyOmkIg_j5jPHttj';
  var te = new TextEncoder(), td = new TextDecoder(), sub = w.crypto && crypto.subtle;
  function b64(u) { var s = ''; u = new Uint8Array(u); for (var i = 0; i < u.length; i++) s += String.fromCharCode(u[i]); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function un(s) { s = atob(String(s).replace(/-/g, '+').replace(/_/g, '/')); var u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; }
  function rnd(n) { return b64(crypto.getRandomValues(new Uint8Array(n))); }

  /* ---------- aloqa ---------- */
  function open(room, h) {
    var dead = false, up = false, ws = null, ref = 0, beat, retry, wait = 600, bc = null, acked = true, topic = 'realtime:lzpult-' + room;
    var set = function (v) { if (up !== v) { up = v; if (h.link) h.link(v); } };
    if (w.PULT_BC) { bc = new BroadcastChannel('lzpult-' + room); bc.onmessage = function (e) { h.msg(e.data); }; setTimeout(function () { set(true); }, 0); return { send: function (m) { bc.postMessage(m); return true; }, close: function () { bc.close(); }, kick: function () {} }; }
    function tx(o) { if (ws && ws.readyState === 1) { o.ref = String(++ref); ws.send(JSON.stringify(o)); return true; } return false; }
    function go() {
      if (dead) return; clearTimeout(retry); try { ws = new WebSocket(URL_); } catch (e) { return again(); } var me = ws;
      ws.onopen = function () { acked = true; tx({ topic: topic, event: 'phx_join', payload: { config: { broadcast: { ack: false, self: false }, presence: { key: '' }, private: false } }, join_ref: '1' }); clearInterval(beat); beat = setInterval(function () { if (!acked) { try { me.close(); } catch (e) {} return; } acked = false; tx({ topic: 'phoenix', event: 'heartbeat', payload: {} }); }, 20000); };
      ws.onmessage = function (e) { if (me !== ws) return; var m; try { m = JSON.parse(e.data); } catch (x) { return; }
        if (m.topic === 'phoenix') { acked = true; return; } if (m.topic !== topic) return;
        if (m.event === 'phx_reply' && !up) { if (m.payload && m.payload.status === 'ok') { wait = 600; set(true); } else { try { me.close(); } catch (x) {} } }
        else if (m.event === 'broadcast' && m.payload && m.payload.event === 'm') h.msg(m.payload.payload);
        else if (m.event === 'phx_close' || m.event === 'phx_error') { try { me.close(); } catch (x) {} } };
      ws.onclose = function () { if (me !== ws) return; clearInterval(beat); ws = null; set(false); again(); }; ws.onerror = function () {};
    }
    function again() { if (dead) return; clearTimeout(retry); retry = setTimeout(go, wait); wait = Math.min(8000, wait * 1.7); }
    go();
    return { send: function (m) { return up && tx({ topic: topic, event: 'broadcast', payload: { type: 'broadcast', event: 'm', payload: m }, join_ref: '1' }); },
      kick: function () { if (!ws) { wait = 600; go(); } }, close: function () { dead = true; clearInterval(beat); clearTimeout(retry); var o = ws; ws = null; up = false; try { o && o.close(); } catch (e) {} } };
  }

  /* ---------- kalitlar ---------- */
  var EC = { name: 'ECDH', namedCurve: 'P-256' };
  async function newKey() { var k = await sub.generateKey(EC, true, ['deriveBits']); return { jwk: await sub.exportKey('jwk', k.privateKey), pub: b64(await sub.exportKey('raw', k.publicKey)) }; }
  async function fp(pub) { return b64(await sub.digest('SHA-256', un(pub))).slice(0, 22); }
  /* Umumiy sirdan: shifr kaliti va ikkala ekranda chiqadigan 3 xonali raqam */
  async function pair(jwk, pub, room) {
    var priv = await sub.importKey('jwk', jwk, EC, false, ['deriveBits']), other = await sub.importKey('raw', un(pub), EC, false, []);
    var ikm = await sub.importKey('raw', await sub.deriveBits({ name: 'ECDH', public: other }, priv, 256), 'HKDF', false, ['deriveBits', 'deriveKey']);
    var o = function (i) { return { name: 'HKDF', hash: 'SHA-256', salt: te.encode('lz-pult-' + room), info: te.encode(i) }; };
    var key = await sub.deriveKey(o('aes'), ikm, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']), c = new Uint32Array(await sub.deriveBits(o('raqam'), ikm, 32));
    var sent = 0, got = {};
    return { num: 100 + c[0] % 900,
      seal: async function (dir, data) { sent = Math.max(sent + 1, Date.now()); var q = sent, iv = crypto.getRandomValues(new Uint8Array(12)), x = await sub.encrypt({ name: 'AES-GCM', iv: iv, additionalData: te.encode(dir + room) }, key, te.encode(JSON.stringify({ q: q, d: data }))); return b64(iv) + '.' + b64(x); },
      open: async function (dir, s) { try { var a = String(s).split('.'), o2 = JSON.parse(td.decode(await sub.decrypt({ name: 'AES-GCM', iv: un(a[0]), additionalData: te.encode(dir + room) }, key, un(a[1])))); if (!(o2.q > (got[dir] || 0))) return null; got[dir] = o2.q; return o2.d; } catch (e) { return null; } } };
  }
  w.PultNet = { open: open, newKey: newKey, fp: fp, pair: pair, rnd: rnd, ok: !!(sub && (w.WebSocket || w.PULT_BC)) };
})(window);

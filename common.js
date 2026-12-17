// Shared helpers for the exam page (index.html) and the teacher page (teacher.html).
window.MB = (() => {
  const LS_RESULTS = "mbx.results.v1", LS_DEVICE = "mbx.device.v1";
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const ABC = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  function rand(n){ const a = new Uint32Array(n); (self.crypto || window.msCrypto).getRandomValues(a); return [...a].map(x => ABC[x % ABC.length]).join(""); }
  const newId = () => rand(4) + "-" + rand(4);
  function deviceId(){ try { let d = localStorage.getItem(LS_DEVICE); if (!d) { d = "PC-" + rand(5); localStorage.setItem(LS_DEVICE, d); } return d; } catch(e){ return "PC-?"; } }
  function results(){ try { return JSON.parse(localStorage.getItem(LS_RESULTS) || "[]"); } catch(e){ return []; } }
  function saveResults(list){ try { localStorage.setItem(LS_RESULTS, JSON.stringify(list)); } catch(e){} }
  function addResult(r){ const l = results().filter(x => x.sid !== r.sid); l.push(r); saveResults(l); }

  // Schedule: exam.date = "YYYY-MM-DD", exam.start / exam.end = "HH:MM" (local time). All optional.
  const at = (date, hm) => { const [y,m,d] = date.split("-").map(Number), [h,mi] = (hm || "00:00").split(":").map(Number); return new Date(y, m-1, d, h, mi).getTime(); };
  const t12 = hm => { const [h,m] = hm.split(":").map(Number); return `${(h % 12) || 12}:${String(m).padStart(2,"0")} ${h < 12 ? "AM" : "PM"}`; };
  const dateText = d => new Date(at(d)).toLocaleDateString(undefined, {weekday:"short", month:"short", day:"numeric", year:"numeric"});
  function schedText(e){ if (!e.date) return "Any time"; return dateText(e.date) + (e.start ? ", " + t12(e.start) : "") + (e.end ? " – " + t12(e.end) : ""); }
  function closeTime(e){ return e.date && e.end ? at(e.date, e.end) : null; }
  function windowState(e, now = Date.now()){
    if (!e.date) return "open";
    const dayStart = at(e.date, "00:00"), dayEnd = dayStart + 86400000;
    if (now < dayStart) return `This exam is scheduled for ${schedText(e)}. It is not open yet.`;
    if (now >= dayEnd && !e.end) return `This exam was only open on ${dateText(e.date)}.`;
    if (e.start && now < at(e.date, e.start)) return `This exam opens at ${t12(e.start)} today.`;
    if (e.end && now >= at(e.date, e.end)) return `This exam closed at ${t12(e.end)} on ${dateText(e.date)}.`;
    return "open";
  }


  // ---- Pure-JS SHA-256 (works from a USB drive / file:// where crypto.subtle may be missing) ----
  function sha256bytes(msg){
    const K = [0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
    const b = typeof msg === "string" ? new TextEncoder().encode(msg) : msg;
    const l = b.length, n = ((l + 9 + 63) >> 6) << 6, m = new Uint8Array(n); m.set(b); m[l] = 0x80;
    const dv = new DataView(m.buffer); dv.setUint32(n - 4, l * 8 >>> 0); dv.setUint32(n - 8, Math.floor(l / 0x20000000));
    let H = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19]; const w = new Uint32Array(64);
    const r = (x, k) => (x >>> k) | (x << (32 - k));
    for (let o = 0; o < n; o += 64) {
      for (let i = 0; i < 16; i++) w[i] = dv.getUint32(o + i * 4);
      for (let i = 16; i < 64; i++) { const s0 = r(w[i-15],7) ^ r(w[i-15],18) ^ (w[i-15] >>> 3), s1 = r(w[i-2],17) ^ r(w[i-2],19) ^ (w[i-2] >>> 10); w[i] = (w[i-16] + s0 + w[i-7] + s1) | 0; }
      let [a,bb,c,d,e,f,g,h] = H;
      for (let i = 0; i < 64; i++) { const t1 = (h + (r(e,6) ^ r(e,11) ^ r(e,25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0, t2 = ((r(a,2) ^ r(a,13) ^ r(a,22)) + ((a & bb) ^ (a & c) ^ (bb & c))) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = bb; bb = a; a = (t1 + t2) | 0; }
      H = [H[0]+a, H[1]+bb, H[2]+c, H[3]+d, H[4]+e, H[5]+f, H[6]+g, H[7]+h].map(x => x | 0);
    }
    const out = new Uint8Array(32), ov = new DataView(out.buffer); H.forEach((x, i) => ov.setUint32(i * 4, x >>> 0)); return out;
  }
  const hex = u => [...u].map(x => x.toString(16).padStart(2, "0")).join("");
  const sha256 = s => hex(sha256bytes(s));

  // ---- Class list: only hashes of (student no. + PIN) go into the public questions.js ----
  const normNo = s => String(s || "").toUpperCase().replace(/\s+/g, "");
  const normPin = s => String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  const PIN_ABC = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  function newPin(){ const a = new Uint32Array(6); crypto.getRandomValues(a); return [...a].map(x => PIN_ABC[x % PIN_ABC.length]).join(""); }
  // stretch the hash a little so guessing PINs from the public file is slow
  function rosterKey(salt, no, pin){ let h = salt + "|" + normNo(no) + "|" + normPin(pin); for (let i = 0; i < 300; i++) h = sha256(h); return h; }
  function stream(seed, len){ const out = []; for (let c = 0; out.length < len; c++) out.push(...sha256bytes(seed + "#" + c)); return out.slice(0, len); }
  function sealName(key, name){ const b = new TextEncoder().encode(name), k = stream(key + "|name", b.length); return btoa(String.fromCharCode(...b.map((x, i) => x ^ k[i]))); }
  function openName(key, enc){ try { const b = Uint8Array.from(atob(enc), c => c.charCodeAt(0)), k = stream(key + "|name", b.length); return new TextDecoder().decode(b.map((x, i) => x ^ k[i])); } catch(e){ return ""; } }
  // build the public roster from the teacher's list [{no,name,section,pin}]
  function publicRoster(list){
    const salt = newPin() + newPin(), entries = {};
    list.forEach(s => { const k = rosterKey(salt, s.no, s.pin); entries[sha256(k + "|id")] = { s: s.section || "", n: sealName(k, s.name) }; });
    return { salt, entries };
  }
  // check a student's log-in against the public roster: returns {name, section} or null
  function checkLogin(roster, no, pin){
    const k = rosterKey(roster.salt, no, pin), e = roster.entries[sha256(k + "|id")];
    return e ? { name: openName(k, e.n), section: e.s } : null;
  }

  // Send unsent results to the teacher's Google Sheet (if a results address is set). Never throws.
  let busy = false;
  async function sync(bank){
    const url = bank && bank.settings && bank.settings.resultsUrl;
    if (!url || busy || !navigator.onLine) return;
    busy = true;
    try {
      for (const r of results().filter(x => !x.sent)) {
        const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 20000);
        try {
          const { sent, ...payload } = r;
          const res = await fetch(url, { method: "POST", body: JSON.stringify({ type: "submit", result: payload }),
            headers: { "Content-Type": "text/plain;charset=utf-8" }, signal: ctl.signal, redirect: "follow" });
          const j = await res.json().catch(() => ({}));
          if (res.ok && j.ok) { const l = results(); const x = l.find(y => y.sid === r.sid); if (x) { x.sent = true; x.sentAt = Date.now(); saveResults(l); } }
          else break;
        } catch(e) { break; } finally { clearTimeout(t); }
      }
    } finally { busy = false; }
  }
  return { esc, newId, deviceId, results, saveResults, addResult, schedText, closeTime, windowState, t12, sync, sha256, normNo, normPin, newPin, publicRoster, checkLogin };
})();

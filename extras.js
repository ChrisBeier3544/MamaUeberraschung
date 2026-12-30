/* =========================================================
   Extras – Tag & Nacht, Wetter, Spieluhr, Adventskranz,
   Tier des Tages, Kalles Tagebuch, Mini-Aufgaben,
   Zufallsereignisse, Besucher & Spendenbox, Abzeichen,
   Weihnachtsmann, Heiligabend-Show, Jahresrückblick
   ========================================================= */
const Extras = (() => {
  let H;
  const KEY = "mama-extras-" + CONFIG.year;
  let st = { stats: {}, daily: {}, log: {}, badges: [], claimed: null, events: {}, donation: {}, santa: false, music: false, tasks: 0, xmasPhoto: 0, xmasIds: null, cookies: {}, thanks: false };
  const load = () => { try { const r = localStorage.getItem(KEY); if (r) st = Object.assign(st, JSON.parse(r)); } catch (e) {} };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} };
  const dkey = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  // Startwert pro Tag – gut durchgemischt, damit benachbarte Tage wirklich verschieden ausfallen (Wetter, Tagebuch, Tier des Tages …)
  const seedOf = (str) => { let h = 7; for (const c of str) h = (h * 31 + c.charCodeAt(0)) >>> 0; h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; return (h >>> 0) % 2147483646 + 1; };
  const rnd = (seed) => { let x = seed || 1; return () => (x = (x * 16807) % 2147483647) / 2147483647; };
  // Tag im Dezember (1–31), davor 0, danach 32
  const dayNum = () => { const d = new Date(); if (d.getFullYear() < CONFIG.year || (d.getFullYear() === CONFIG.year && d.getMonth() < 11)) return 0; if (d.getFullYear() > CONFIG.year) return 32; return d.getDate(); };

  /* ================= Tag & Nacht ================= */
  function isNight() { const h = new Date().getHours(); return h >= 17 || h < 7; }

  /* ================= Wetter ================= */
  const WEATHER = { sonne: "Sonnenschein", schnee: "Schneefall", wolkig: "Wolkig", nebel: "Nebel" };
  function weather() { const r = rnd(seedOf(dkey()))(); return r < 0.4 ? "schnee" : r < 0.65 ? "sonne" : r < 0.85 ? "wolkig" : "nebel"; }
  function decoratePen(field) {
    H = H || App.h;
    field.classList.toggle("night", isNight());
    field.querySelector(".weather")?.remove();
    const w = weather();
    if (w !== "sonne") field.append(H.el("div", { class: "weather w-" + w }));
    if (field.id === "zoo-pen") { donationBox(field); }
  }

  /* ================= Spieluhr ================= */
  const NOTE = (n) => { const m = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }; const o = +n.slice(-1), k = m[n[0]] + (n[1] === "#" ? 1 : 0); return 440 * Math.pow(2, (k + (o - 4) * 12 - 9) / 12); };
  const SONGS = [
    { beat: 0.34, notes: "E4 1|E4 1|E4 2|E4 1|E4 1|E4 2|E4 1|G4 1|C4 1.5|D4 .5|E4 4|F4 1|F4 1|F4 1.5|F4 .5|F4 1|E4 1|E4 1|E4 .5|E4 .5|E4 1|D4 1|D4 1|E4 1|D4 2|G4 2|E4 1|E4 1|E4 2|E4 1|E4 1|E4 2|E4 1|G4 1|C4 1.5|D4 .5|E4 4|F4 1|F4 1|F4 1|F4 1|F4 1|E4 1|E4 1|E4 .5|E4 .5|G4 1|G4 1|F4 1|D4 1|C4 4" },
    { beat: 0.27, notes: "G4 1.5|A4 .5|G4 1|E4 3|G4 1.5|A4 .5|G4 1|E4 3|D5 2|D5 1|B4 3|C5 2|C5 1|G4 3|A4 2|A4 1|C5 1.5|B4 .5|A4 1|G4 1.5|A4 .5|G4 1|E4 3|A4 2|A4 1|C5 1.5|B4 .5|A4 1|G4 1.5|A4 .5|G4 1|E4 3|D5 2|D5 1|F5 1.5|D5 .5|B4 1|C5 3|E5 3|C5 1.5|G4 .5|E4 1|G4 1.5|F4 .5|D4 1|C4 6" },
  ].map((s) => ({ beat: s.beat, notes: s.notes.split("|").map((x) => { const [n, b] = x.split(" "); return [NOTE(n), +b]; }) }));
  let mctx = null, mTimer = null, mSong = 0, mIdx = 0, mNext = 0;
  function bell(freq, t, dur, vol = 0.05) {
    [[1, vol], [2, vol * 0.35], [3.01, vol * 0.12]].forEach(([mul, v]) => {
      const o = mctx.createOscillator(), g = mctx.createGain();
      o.type = "sine"; o.frequency.value = freq * mul;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.6, dur * 1.6));
      o.connect(g).connect(mctx.destination); o.start(t); o.stop(t + Math.max(0.7, dur * 1.7));
    });
  }
  function tick() {
    if (!mctx) return;
    while (mNext < mctx.currentTime + 0.4) {
      const song = SONGS[mSong];
      if (mIdx >= song.notes.length) { mIdx = 0; mSong = (mSong + 1) % SONGS.length; mNext += 2.2; continue; }
      const [f, b] = song.notes[mIdx++];
      bell(f, mNext, b * song.beat); mNext += b * song.beat;
    }
  }
  function music(on) {
    st.music = on; save();
    const b = document.getElementById("music-toggle"); if (b) b.classList.toggle("off", !on);
    if (on) { mctx = mctx || new (window.AudioContext || window.webkitAudioContext)(); mctx.resume(); mNext = mctx.currentTime + 0.2; clearInterval(mTimer); mTimer = setInterval(tick, 120); }
    else { clearInterval(mTimer); if (mctx) mctx.suspend(); }
  }
  // einmalig ein Lied spielen (Heiligabend-Show)
  function playSong(i, vol = 0.07) {
    mctx = mctx || new (window.AudioContext || window.webkitAudioContext)(); mctx.resume();
    let t = mctx.currentTime + 0.3; SONGS[i].notes.forEach(([f, b]) => { bell(f, t, b * SONGS[i].beat * 1.2, vol); t += b * SONGS[i].beat * 1.2; });
    return (t - mctx.currentTime) * 1000;
  }

  /* ================= Adventskranz ================= */
  function wreath() {
    const sundays = [new Date(CONFIG.year, 10, 29), new Date(CONFIG.year, 11, 6), new Date(CONFIG.year, 11, 13), new Date(CONFIG.year, 11, 20)];
    const lit = App.preview ? 4 : sundays.filter((d) => new Date() >= d).length;
    const cx = [52, 84, 116, 148];
    let svg = `<svg viewBox="0 0 200 110" aria-hidden="true"><ellipse cx="100" cy="88" rx="92" ry="20" fill="#2f8a52"/>`;
    for (let i = 0; i < 22; i++) { const a = (i / 22) * Math.PI * 2; svg += `<ellipse cx="${100 + Math.cos(a) * 82}" cy="${88 + Math.sin(a) * 16}" rx="14" ry="6" fill="${i % 2 ? "#3f9e62" : "#2b7a47"}" transform="rotate(${(a * 180) / Math.PI} ${100 + Math.cos(a) * 82} ${88 + Math.sin(a) * 16})"/>`; }
    [[30, 96], [170, 96], [100, 104], [64, 100], [136, 100]].forEach(([x, y]) => (svg += `<circle cx="${x}" cy="${y}" r="5" fill="#e5383b"/>`));
    cx.forEach((x, i) => {
      svg += `<rect x="${x - 8}" y="${36 + (i % 2) * 6}" width="16" height="${48 - (i % 2) * 6}" rx="3" fill="#e85d75"/><path d="M${x} ${36 + (i % 2) * 6} v-6" stroke="#3a2a24" stroke-width="2"/>`;
      if (i < lit) svg += `<g class="flame" style="animation-delay:-${i * 0.3}s"><ellipse cx="${x}" cy="${22 + (i % 2) * 6}" rx="6" ry="10" fill="#ffb347"/><ellipse cx="${x}" cy="${25 + (i % 2) * 6}" rx="3" ry="6" fill="#fff3b0"/></g>`;
    });
    svg += `</svg>`;
    const el = H.el("button", { id: "wreath", class: "wreath", title: lit ? `${lit}. Advent` : "Bald ist der 1. Advent", html: svg });
    el.addEventListener("click", (e) => { e.stopPropagation(); H.burstAt(el, ["✨", "⭐"], 10, 60); [784, 988, 1175, 1568].slice(0, Math.max(1, lit)).forEach((f, i) => H.sfx.tone(f, 0.6, "sine", 0.12, null, i * 0.18)); H.toast(lit ? `Heute brennen ${lit === 1 ? "eine Kerze" : lit + " Kerzen"} – ${lit}. Advent.` : "Am 29. November wird die erste Kerze angezündet."); });
    (document.getElementById("hero-art") || document.getElementById("countdown")).append(el);
  }

  /* ================= Tier des Tages ================= */
  const FACTS = [
    ["capy", "Kapibaras sind so entspannt, dass sich Vögel, Affen und sogar Schildkröten gern auf ihren Rücken setzen."],
    ["waschbaer", "Waschbären haben extrem empfindliche Vorderpfoten – beim Tasten „sehen“ sie mehr als mit den Augen."],
    ["katze", "Katzen verbringen etwa ein Drittel ihrer wachen Zeit mit Fellpflege."],
    ["hund", "Die Nase eines Hundes ist so einzigartig wie ein menschlicher Fingerabdruck."],
    ["giraffe", "Giraffen schlafen oft nur wenige Minuten am Stück – insgesamt kaum eine halbe Stunde am Tag."],
    ["fuchs", "Füchse springen beim Mäusefangen hoch in die Luft und tauchen kopfüber in den Schnee."],
    ["panda_rot", "Rote Pandas wickeln sich bei Kälte in ihren buschigen Schwanz ein wie in eine Decke."],
    ["pinguin", "Manche Pinguin-Männchen schenken ihrer Herzdame einen besonders schönen Kieselstein."],
    ["igel", "Ein Igel trägt etwa 6.000 bis 8.000 Stacheln auf dem Rücken."],
    ["hase", "Wenn Kaninchen vor Freude Luftsprünge machen, nennt man das „Binky“."],
    ["schaf", "Schafe können sich die Gesichter von bis zu 50 anderen Schafen jahrelang merken."],
    ["schwein", "Schweine sind sehr schlau – manche Aufgaben lernen sie schneller als viele Hunde."],
    ["elefant", "Elefanten trösten traurige Artgenossen, indem sie sie sanft mit dem Rüssel berühren."],
    ["otter", "Seeotter haben eine Hautfalte unter dem Arm, in der sie ihren Lieblingsstein aufbewahren."],
    ["ente", "Entenküken folgen dem ersten Lebewesen, das sie nach dem Schlüpfen sehen."],
    ["baer", "Eisbären haben schwarze Haut und durchsichtige Haare – weiß wirken sie nur durch das Licht."],
    ["capy", "Kapibaras können bis zu fünf Minuten lang unter Wasser bleiben."],
    ["katze", "Katzen schnurren nicht nur vor Glück – sie beruhigen sich damit auch selbst."],
    ["hund", "Hunde können sich die Bedeutung von über hundert Wörtern merken."],
    ["pinguin", "Kaiserpinguine können über 500 Meter tief tauchen."],
    ["waschbaer", "Waschbären erinnern sich jahrelang an die Lösung einer kniffligen Aufgabe."],
    ["giraffe", "Die Zunge einer Giraffe ist rund 50 Zentimeter lang und dunkel gefärbt."],
    ["otter", "Otterbabys können anfangs nicht schwimmen – Mama Otter bringt es ihnen bei."],
    ["schaf", "Ein Schaf liefert im Jahr mehrere Kilo Wolle – genug für einige kuschelige Pullover."],
    ["fuchs", "Junge Füchse heißen Welpen und spielen genauso gern wie junge Hunde."],
    ["elefant", "Elefanten erkennen sich selbst im Spiegel."],
    ["igel", "Igel sind trotz kurzer Beine echte Wanderer – nachts laufen sie mehrere Kilometer."],
    ["hase", "Feldhasen können bis zu 70 Kilometer pro Stunde schnell rennen."],
    ["schwein", "Schweine wälzen sich im Schlamm, weil sie kaum schwitzen können – das kühlt und schützt die Haut."],
    ["ente", "Enten fetten ihr Gefieder mit einem Öl aus einer Drüse am Schwanz ein – so bleibt es wasserdicht."],
    ["panda_rot", "Rote Pandas verschlafen bis zu 13 Stunden am Tag, am liebsten hoch oben in den Bäumen."],
  ];
  const factOfDay = () => { const d = dayNum(); const i = d >= 1 && d <= 31 ? d - 1 : seedOf(dkey()) % 31; return FACTS[i]; };

  /* ================= Erinnerung des Tages (eigene Fotos, Ordner fotos/) ================= */
  const MEMORIES = {
    1: "Mit Alpakas kennst du dich ja schon aus – die perfekte Gehege-Direktorin.",
    2: "Spaziergang mit Begleitung. Das Alpaka hat sich bestens benommen.",
    3: "Malta: Sonne, Meer und ein Hut, der alles kann.",
    4: "Meister-Pokal! Und die stolzeste Gratulantin in der Halle.",
    5: "Hoch über dem Watt – mit Blick bis zum Horizont.",
    6: "Zum Nikolaus: Die gefürchtetste Piratin der sieben Meere.",
    7: "Wind in den Haaren, Sand unter den Füßen, Winken im Hintergrund.",
    8: "Im Kochkurs. Konzentration auf höchstem Niveau.",
    9: "Vor dem Dom, mit Mützen und guter Laune.",
    10: "Mission Party: Houston, wir haben Spaß!",
    11: "Abendlicht an Deck – einer der schönsten Momente.",
    12: "Ein Abend, zwei Getränke, ganz viel Lachen.",
    13: "Am Wasserfall: Nass, grün und wunderschön.",
    14: "Putz-Kolonne im Einsatz. Glänzender Auftritt!",
    15: "Mut auf der Hängebrücke – und kein bisschen wackelig.",
    16: "Stadtbummel mit Lieblingsmensch.",
    17: "Prost auf einen herrlichen Ausflug!",
    18: "Leinen los im Hamburger Hafen.",
    19: "Ein echtes Polaroid – fast so schön wie im Gehege.",
    20: "Lichter, Lachen, Sommernacht.",
    21: "Auf den Stufen, mit kühlen Drinks und bester Gesellschaft.",
    22: "Sonnenbrille auf, Urlaub an.",
    23: "Blauer Himmel über Malta – und das breiteste Grinsen.",
    24: "Wir zwei.",
    25: "Schick gemacht und strahlend.",
    26: "Und einfach so, weil du so schön lachst.",
  };
  const memDays = () => Object.keys(MEMORIES).map(Number).filter((d) => App.preview || d <= dayNum());
  const memImg = (d) => `fotos/${String(d).padStart(2, "0")}.jpg`;
  function memPola(d, onclick) {
    return H.el("button", { class: "mem-pola", style: `--r:${((d * 37) % 7) - 3}deg`, onclick },
      H.el("div", { class: "mp-pic" }, H.el("img", { src: memImg(d), alt: MEMORIES[d], loading: "lazy", onerror: (e) => e.target.closest(".mem-pola")?.remove() })),
      H.el("small", { text: `${d}. Dezember` }));
  }
  // Großansicht: Foto bildschirmfüllend, mit Wischen oder Pfeilen zum nächsten
  function showMemory(d) {
    const days = memDays(); let i = Math.max(0, days.indexOf(d));
    const img = H.el("img", { alt: "" });
    const cap = H.el("p", { class: "lb-cap" }), meta = H.el("small", { class: "lb-meta" });
    const lb = H.el("div", { class: "lightbox", role: "dialog", "aria-label": "Erinnerung" });
    const show = (k, dir = 0) => {
      i = (k + days.length) % days.length; const day = days[i];
      img.classList.remove("in"); void img.offsetWidth;
      img.src = memImg(day); img.style.setProperty("--dx", dir * 40 + "px"); img.classList.add("in");
      cap.textContent = MEMORIES[day]; meta.textContent = `${day}. Dezember · ${i + 1} von ${days.length}`;
      [-1, 1].forEach((o) => { const n = days[(i + o + days.length) % days.length]; if (n) new Image().src = memImg(n); });
    };
    const close = () => { lb.remove(); document.removeEventListener("keydown", key); };
    const key = (e) => { if (e.key === "Escape") close(); if (e.key === "ArrowRight") show(i + 1, 1); if (e.key === "ArrowLeft") show(i - 1, -1); };
    const nav = (t, dir, lab) => H.el("button", { class: `lb-nav ${dir > 0 ? "next" : "prev"}`, "aria-label": lab, html: t, onclick: (e) => { e.stopPropagation(); show(i + dir, dir); H.sfx.tick(); } });
    lb.append(
      H.el("button", { class: "lb-close", "aria-label": "Schließen", text: "✕", onclick: close }),
      H.el("figure", { class: "lb-fig" }, img, H.el("figcaption", {}, cap, meta)),
      days.length > 1 ? nav("‹", -1, "Vorheriges Foto") : null, days.length > 1 ? nav("›", 1, "Nächstes Foto") : null);
    lb.addEventListener("click", (e) => { if (e.target === lb || e.target.classList.contains("lb-fig")) close(); });
    let x0 = null, y0 = 0;
    lb.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    lb.addEventListener("touchend", (e) => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) show(i + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); else if (dy > 90) close(); x0 = null; });
    document.addEventListener("keydown", key);
    document.body.append(lb); show(i); H.sfx.pop();
  }
  function openMemories() {
    const days = memDays();
    const ov = overlay("Unsere Erinnerungen", days.length ? `${days.length} von 26 Fotos – jeden Tag kommt eins dazu` : "Ab dem 1. Dezember gibt es jeden Tag ein Foto");
    ov.area.append(H.el("div", { class: "mem-wall" }, ...days.map((d) => memPola(d, () => showMemory(d)))));
  }

  /* ================= Mini-Aufgaben ================= */
  const TASKS = [
    { id: "feed3", text: "Füttere heute 3 Tiere.", type: "fed", goal: 3, reward: 15 },
    { id: "find2", text: "Finde heute 2 versteckte Tiere.", type: "found", goal: 2, reward: 15 },
    { id: "game1", text: "Spiele eine Runde in der Spielecke.", type: "games", goal: 1, reward: 10 },
    { id: "kalle5", text: "Streichle Kalle unten links 5 Mal.", type: "kalle", goal: 5, reward: 10 },
    { id: "buy1", text: "Kaufe heute etwas im Shop.", type: "bought", goal: 1, reward: 10 },
    { id: "door", text: "Löse das Rätsel von heute.", type: "door", goal: 1, reward: 10 },
    { id: "album", text: "Schau ins Sammelalbum deiner Tiere.", type: "album", goal: 1, reward: 5 },
    { id: "feed5", text: "Füttere heute 5 Tiere.", type: "fed", goal: 5, reward: 20 },
    { id: "find1", text: "Finde ein Tier, das sich versteckt hat.", type: "found", goal: 1, reward: 10 },
    { id: "game2", text: "Spiele heute 2 Runden in der Spielecke.", type: "games", goal: 2, reward: 15 },
  ];
  const today = () => { const k = dkey(); if (!st.daily[k]) st.daily[k] = { c: {}, claimed: false }; return st.daily[k]; };
  // nur machbare Aufgaben: vor dem 1.12. kein Rätsel, und keine Tiersuche, wenn die 7 Vorgeschmack-Tiere schon gefunden sind.
  // Die Aufgabe wird am Tag einmal festgelegt und wechselt dann nicht mehr.
  const taskOfDay = () => {
    const t = today(), fixed = t.task && TASKS.find((x) => x.id === t.task);
    if (fixed) return fixed;
    const pre = dayNum() === 0, full = typeof Animals !== "undefined" && Animals.foundCount() >= 7;
    const pool = TASKS.filter((x) => !(pre && x.type === "door") && !(pre && x.type === "found" && full));
    const pick = pool[seedOf(dkey() + "x") % pool.length];
    t.task = pick.id; save();
    return pick;
  };

  /* ================= Weihnachts-Glücksrad (ab 26.12.) ================= */
  // Gewinnchancen in Prozent (zusammen 100). Das Rad zeigt acht gleich große Felder,
  // gezogen wird aber nach diesen Chancen – das Rad dreht sich dann auf das gezogene Feld.
  const WHEEL = [[30, 35], [40, 22], [50, 15], [60, 10], [80, 7], [100, 4], [120, 2], [0, 5]];
  const WHEEL_RING = [30, 80, 40, 120, 50, 0, 60, 100]; // Reihenfolge der Felder auf dem Rad
  const WHEEL_COL = ["#e5383b", "#2f8a52", "#d9a62b", "#2f5fbf", "#e85d75", "#8a8f99", "#4fae7f", "#c0392b"];
  const wheelOn = () => { const d = new Date(), y = CONFIG.year; return d.getFullYear() > y || (d.getFullYear() === y && d.getMonth() === 11 && d.getDate() >= 26); };
  const wheelDay = () => { const t = today(); t.w = t.w || { spins: 0, bonus: false }; return t.w; };
  const ticketsLeft = () => { const w = wheelDay(); return Math.max(0, 1 + (w.bonus ? 1 : 0) - w.spins); };
  const rand01 = () => { try { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] / 4294967296; } catch (e) { return Math.random(); } };
  const drawPrize = () => { let x = rand01() * 100; for (const [v, pct] of WHEEL) { if ((x -= pct) < 0) return v; } return WHEEL[0][0]; };
  // Zusatzaufgabe für ein zweites Ticket: eine andere Aufgabe als die des Tages, fest für den Tag
  const ticketTask = () => {
    const t = today(), fixed = t.wtask && TASKS.find((x) => x.id === t.wtask);
    if (fixed) return fixed;
    const main = taskOfDay(), allFound = typeof Animals !== "undefined" && Animals.foundCount() >= Animals.TOTAL();
    const pool = TASKS.filter((x) => x.type !== main.type && x.type !== "door" && x.type !== "album" && !(x.type === "found" && allFound));
    const pick = pool[seedOf(dkey() + "rad") % pool.length];
    t.wtask = pick.id; save();
    return pick;
  };
  function wheelSvg() {
    const n = WHEEL_RING.length, R = 100, seg = 360 / n;
    let g = "";
    WHEEL_RING.forEach((v, i) => {
      const a0 = (i * seg - 90 - seg / 2) * Math.PI / 180, a1 = ((i + 1) * seg - 90 - seg / 2) * Math.PI / 180;
      g += `<path d="M0 0 L${(R * Math.cos(a0)).toFixed(2)} ${(R * Math.sin(a0)).toFixed(2)} A${R} ${R} 0 0 1 ${(R * Math.cos(a1)).toFixed(2)} ${(R * Math.sin(a1)).toFixed(2)}Z" fill="${WHEEL_COL[i]}" stroke="#fff" stroke-width="2"/>`;
      g += `<g transform="rotate(${i * seg})"><text y="-62" text-anchor="middle" font-size="${v ? 17 : 13}" font-weight="800" fill="#fff" font-family="sans-serif">${v ? v : "Niete"}</text>${v ? `<text y="-46" text-anchor="middle" font-size="10" font-weight="700" fill="#fff" opacity=".9" font-family="sans-serif">Taler</text>` : ""}</g>`;
    });
    const bulbs = Array.from({ length: 16 }, (_, i) => { const a = (i * 22.5) * Math.PI / 180; return `<circle class="wl-bulb" style="--i:${i}" cx="${(108 * Math.cos(a)).toFixed(1)}" cy="${(108 * Math.sin(a)).toFixed(1)}" r="4" fill="#ffe28a"/>`; }).join("");
    return `<svg class="wheel-svg" viewBox="-118 -122 236 240"><circle r="114" fill="#7a1f2b"/>${bulbs}<g class="wheel-rot">${g}<circle r="16" fill="#fff6e0" stroke="#d9a62b" stroke-width="4"/><text y="6" text-anchor="middle" font-size="16">⭐</text></g><path d="M0 -96 l-12 -24 h24z" fill="#ffd84d" stroke="#7a1f2b" stroke-width="3"/></svg>`;
  }
  let wheelUpd = null; // aktualisiert das offene Glücksrad, wenn eine Aufgabe weiterkommt
  function openWheel() {
    if (!wheelOn()) return;
    const { area } = overlay("Weihnachts-Glücksrad", "Jeden Tag ein Ticket – mit der Zusatzaufgabe ein zweites", "wheel-overlay");
    const box = H.el("div", { class: "wheel-box", html: wheelSvg() });
    const rot = box.querySelector(".wheel-rot");
    let angle = 0, spinning = false;
    const info = H.el("p", { class: "wheel-info" });
    const result = H.el("div", { class: "wheel-result" });
    const spinBtn = H.el("button", { class: "btn btn-green wheel-spin" });
    const taskBox = H.el("div", { class: "wheel-task" });
    const odds = H.el("details", { class: "wheel-odds" }, H.el("summary", { text: "Gewinnchancen ansehen" }),
      H.el("ul", {}, ...WHEEL.slice().sort((a, b) => b[1] - a[1]).map(([v, p]) => H.el("li", {}, H.el("span", { text: v ? `${v} Taler` : "Niete" }), H.el("b", { text: `${p} %` })))));
    const upd = () => {
      const left = ticketsLeft(), w = wheelDay(), tk = ticketTask(), t = today(), have = Math.min(tk.goal, t.c[tk.type] || 0), done = have >= tk.goal;
      info.textContent = left ? `Du hast heute noch ${left} ${left === 1 ? "Ticket" : "Tickets"}.` : "Für heute sind alle Tickets verbraucht – morgen gibt es ein neues!";
      spinBtn.textContent = left ? "🎟️ Drehen" : "Morgen wieder drehen";
      spinBtn.disabled = spinning || !left;
      taskBox.innerHTML = "";
      const claim = H.el("button", { class: "btn" + (done && !w.bonus ? " btn-green" : " btn-soft"), text: w.bonus ? "Ticket abgeholt ✓" : done ? "Ticket abholen" : `${have} / ${tk.goal}` });
      claim.disabled = w.bonus || !done;
      claim.onclick = () => { if (w.bonus) return; w.bonus = true; save(); H.sfx.win(); H.burstAt(claim, ["🎟️", "✨"], 10, 60); upd(); renderToday(); };
      taskBox.append(H.el("small", { text: "Zusatzaufgabe für ein Extra-Ticket (1 pro Tag)" }), H.el("b", { text: tk.text }), claim);
    };
    spinBtn.onclick = () => {
      if (spinning || !ticketsLeft()) return;
      const w = wheelDay(); w.spins++; st.stats.wheel = (st.stats.wheel || 0) + 1;
      const prize = drawPrize(); w.last = prize; save();
      spinning = true; result.textContent = ""; result.className = "wheel-result"; upd();
      const idx = WHEEL_RING.indexOf(prize), seg = 360 / WHEEL_RING.length, jitter = (rand01() - 0.5) * seg * 0.7;
      const target = 360 * 6 + (360 - idx * seg) + jitter;
      angle = angle - (angle % 360) + target;
      rot.style.transition = "none"; void rot.getBoundingClientRect();
      rot.style.transition = "transform 5.2s cubic-bezier(.12,.6,.12,1)";
      rot.style.transform = `rotate(${angle}deg)`;
      for (let i = 0; i < 26; i++) setTimeout(() => H.sfx.tick(), Math.pow(i / 26, 2.2) * 5000);
      setTimeout(() => {
        spinning = false;
        if (prize) {
          result.textContent = `🎉 ${prize} Taler gewonnen!`; result.classList.add("win");
          const r = box.getBoundingClientRect(); Zoo.addCoins(prize, { x: r.left + r.width / 2, y: r.top + r.height / 2 });
          H.sfx.win(); if (prize >= 80) H.confetti(["⭐", "✨", "🎄", "🎁"], prize >= 120 ? 90 : 50); else H.burstAt(box, ["✨", "⭐"], 14, 90);
        } else { result.textContent = "Oh, eine Niete! Kalle drückt dir für morgen die Daumen."; result.classList.add("lose"); H.sfx.tone(300, 0.3, "triangle", 0.08, 180); }
        upd(); renderToday();
      }, 5400);
    };
    area.append(H.el("div", { class: "wheel-wrap" }, box, result, info, spinBtn, taskBox, odds));
    upd(); wheelUpd = () => { if (box.isConnected) upd(); else wheelUpd = null; };
  }

  /* ================= Sonderausgabe „Kalles Jahres-Champion“ (ab 30.12.): 3 Stufen à 200 Taler ================= */
  const SONDER_FROM = 30, SONDER_STAGE = 200;
  const sonderOn = () => { const d = new Date(), y = CONFIG.year; return d.getFullYear() > y || (d.getFullYear() === y && d.getMonth() === 11 && d.getDate() >= SONDER_FROM); };
  const sonder = () => (st.sonder = st.sonder || { stage: 0 });
  // Prüfung 1: Wer wohnt wo? (eindeutige Lösung: Frieda, Mimi, Kalle, Bello, Rocky)
  const HOUSE_ANIMALS = [["Kalle", "capy", 0, "orange"], ["Mimi", "katze", 1, "schleife"], ["Rocky", "waschbaer", 0, ""], ["Bello", "hund", 0, "schal"], ["Frieda", "schaf", 0, "blume"]];
  const HOUSE_SOLUTION = ["Frieda", "Mimi", "Kalle", "Bello", "Rocky"];
  const HOUSE_CLUES = ["Mimi wohnt direkt links neben Kalle.", "Zwischen Frieda und Kalle wohnt genau ein Tier.", "Rocky wohnt nicht neben Mimi.", "Bello wohnt nicht ganz außen.", "Rocky wohnt direkt neben Bello.", "Frieda wohnt weiter links als Rocky."];
  function openSonder() {
    if (!sonderOn()) return;
    const { area, close } = overlay("Sonderausgabe: Kalles Jahres-Champion", "Drei Tüftel-Prüfungen – für jede gibt es 200 Taler", "sonder-overlay");
    const prize = (stage, el) => {
      const sd = sonder(); if (sd.stage > stage) return; sd.stage = stage + 1; if (sd.stage >= 3) sd.done = true; save();
      const r = el.getBoundingClientRect(); Zoo.addCoins(SONDER_STAGE, { x: r.left + r.width / 2, y: r.top + r.height / 2 }); H.sfx.win();
      H.confetti(sd.done ? ["🏆", "⭐", "🎆", "✨"] : ["⭐", "✨"], sd.done ? 110 : 50); renderToday();
    };
    const head = (n, title, text) => H.el("div", { class: "so-head" }, H.el("div", { class: "so-steps" }, ...[0, 1, 2].map((i) => H.el("span", { class: "so-step" + (i < sonder().stage ? " done" : i === n ? " now" : ""), text: i < sonder().stage ? "✓" : String(i + 1) }))), H.el("h3", { text: title }), H.el("p", { text }));
    const next = (txt) => H.el("button", { class: "btn btn-green", text: txt, onclick: () => render() });
    function render() {
      area.innerHTML = ""; const sd = sonder();
      if (sd.done) {
        area.append(H.el("div", { class: "so-wrap so-final" }, H.el("div", { class: "so-trophy", text: "🏆" }), H.el("h3", { text: "Jahres-Champion 2026!" }),
          H.el("p", { text: "Liebe Ute, du hast alle drei Tüftel-Prüfungen gemeistert – die Häuschen-Frage, Kalles Futter-Rechnung und die knifflige Fahrt über den Teich. Dafür gibt es 600 Taler und unseren allergrößten Applaus! Die Tiere haben extra eine Urkunde gemalt. Sie hängt jetzt (in Gedanken) über der Futterstation." }),
          H.el("p", { class: "sig", text: "Kalle und alle Tiere" }), H.el("button", { class: "btn", text: "Zurück zum Kalender", onclick: close })));
        return;
      }
      [houseStage, mathStage, riverStage][sd.stage]();
    }
    // Stufe 1: Wer wohnt wo? Fünf Häuschen, sechs Hinweise
    function houseStage() {
      const wrap = H.el("div", { class: "so-wrap" }, head(0, "Prüfung 1: Wer wohnt wo?", "Fünf Tiere ziehen in fünf Häuschen nebeneinander. Lies die Hinweise und tüftle aus, wer wo wohnt."));
      const clues = H.el("ol", { class: "so-clues" }, ...HOUSE_CLUES.map((c) => H.el("li", { text: c })));
      const pick = Array(5).fill("");
      const row = H.el("div", { class: "so-houses" });
      const fb = H.el("p", { class: "so-fb" });
      const draw = () => {
        row.innerHTML = "";
        pick.forEach((name, i) => {
          const a = HOUSE_ANIMALS.find((x) => x[0] === name);
          const sel = H.el("select", { class: "so-sel", "aria-label": `Häuschen ${i + 1}` }, H.el("option", { value: "", text: "– wer? –" }), ...HOUSE_ANIMALS.map(([n]) => { const o = H.el("option", { value: n, text: n }); if (n === name) o.selected = true; return o; }));
          sel.onchange = () => { const v = sel.value, k = pick.indexOf(v); if (v && k >= 0 && k !== i) pick[k] = ""; pick[i] = v; fb.textContent = ""; draw(); };
          row.append(H.el("div", { class: "so-house" }, H.el("div", { class: "so-roof", text: String(i + 1) }), H.el("div", { class: "so-door", html: a ? Animals.svg({ sp: a[1], col: a[2], acc: a[3] }, { fit: true }) : "" }), sel));
        });
      };
      const check = H.el("button", { class: "btn btn-green", text: "Prüfen ✔️", onclick: () => {
        if (pick.some((x) => !x)) { fb.textContent = "Erst alle fünf Häuschen belegen!"; H.sfx.bad(); return; }
        const ok = pick.filter((x, i) => x === HOUSE_SOLUTION[i]).length;
        if (ok === 5) { check.disabled = true; fb.textContent = ""; prize(0, row); wrap.append(H.el("p", { class: "so-ok", text: "Alle wohnen richtig! +200 Taler" }), next("Weiter zu Prüfung 2")); }
        else { H.sfx.bad(); fb.textContent = `${ok} von 5 Häuschen stimmen schon. Weitertüfteln!`; }
      } });
      draw(); wrap.append(clues, row, fb, check); area.innerHTML = ""; area.append(wrap);
    }
    // Stufe 2: Futter-Rechenrätsel – mit Punkt-vor-Strich-Falle
    function mathStage() {
      const wrap = H.el("div", { class: "so-wrap" }, head(1, "Prüfung 2: Kalles Futter-Rechnung", "Jedes Futter steht für eine Zahl. Finde heraus, welche – und rechne dann die letzte Zeile aus."));
      const L = (a, b) => H.el("div", { class: "so-eq" }, H.el("span", { text: a }), H.el("b", { text: b }));
      const box = H.el("div", { class: "so-quiz" }, L("🍊 + 🍊 + 🍊 =", "12"), L("🍊 + 🥕 + 🥕 =", "10"), L("🥕 + 🍪 + 🍪 =", "13"), L("🍊 + 🥕 × 🍪 =", "?"));
      let tries = 0;
      const tip = H.el("p", { class: "so-tip" });
      H.textAnswer(box, { answers: ["19"], type: "number", placeholder: "Ergebnis …", wrong: ["Nicht ganz – rechne noch einmal nach!", "Fast! Schau dir die letzte Zeile genau an.", "Hmm, das stimmt noch nicht."], onRight: () => { prize(1, box); wrap.append(H.el("p", { class: "so-ok", text: "Richtig: 4 + 3 × 5 = 19. +200 Taler" }), next("Weiter zu Prüfung 3")); } });
      box.querySelector(".row .btn")?.addEventListener("click", () => { if (box.querySelector(".text-in").disabled) return; tries++; if (tries === 2) tip.textContent = "Tipp: Punkt vor Strich!"; if (tries === 4) tip.textContent = "Tipp: 🍊 = 4, 🥕 = 3 – und 🍪?"; });
      box.append(tip); wrap.append(box); area.innerHTML = ""; area.append(wrap);
    }
    // Stufe 3: Über den Teich – Kalle, Bello, Mimi und der Thunfisch
    function riverStage() {
      const ITEMS = [["bello", "Bello", "hund", "schal"], ["mimi", "Mimi", "katze", "schleife"], ["fisch", "Thunfisch", null]];
      const side = { bello: 0, mimi: 0, fisch: 0, kalle: 0 }; let sel = null, trips = 0;
      const wrap = H.el("div", { class: "so-wrap" }, head(2, "Prüfung 3: Über den Teich", "Kalle will Bello, Mimi und den Thunfisch ans andere Ufer bringen. Ins Boot passt außer Kalle nur einer. Bleiben Bello und Mimi allein, jagt Bello die Katze. Bleiben Mimi und der Fisch allein, nascht Mimi den Fisch."));
      const scene = H.el("div", { class: "so-river" }); const fb = H.el("p", { class: "so-fb" });
      const pic = (it) => it[2] ? Animals.svg({ sp: it[2], col: it[0] === "mimi" ? 1 : 0, acc: it[3] }, { fit: true }) : `<svg viewBox="0 0 40 40"><path d="M5 20 q15 -12 28 0 q-13 12 -28 0z" fill="#7d93b2"/><path d="M32 20 l7 -6 v12z" fill="#7d93b2"/><circle cx="11" cy="18" r="1.8" fill="#1a1a1a"/></svg>`;
      const draw = () => {
        scene.innerHTML = "";
        [0, 1].forEach((bank) => {
          const col = H.el("div", { class: "so-bank" + (side.kalle === bank ? " here" : "") }, H.el("small", { text: bank ? "Anderes Ufer" : "Startufer" }));
          if (side.kalle === bank) col.append(H.el("div", { class: "so-it kalle", html: Animals.svg({ sp: "capy", col: 0, acc: "orange" }, { fit: true }) }, H.el("span", { text: "Kalle" })));
          ITEMS.filter(([k]) => side[k] === bank).forEach((it) => { const b = H.el("button", { class: "so-it" + (sel === it[0] ? " sel" : ""), html: pic(it) }, H.el("span", { text: it[1] }));
            b.disabled = side.kalle !== bank; b.onclick = () => { sel = sel === it[0] ? null : it[0]; H.sfx.tick(); draw(); }; col.append(b); });
          scene.append(col);
          if (!bank) scene.append(H.el("div", { class: "so-water", html: `<span class="so-boat">⛵</span>` }));
        });
        go.textContent = sel ? `⛵ Mit ${ITEMS.find((x) => x[0] === sel)[1]} übersetzen` : "⛵ Allein übersetzen";
        cnt.textContent = `Fahrten: ${trips}`;
      };
      const reset = () => { Object.keys(side).forEach((k) => (side[k] = 0)); sel = null; trips = 0; draw(); };
      const cnt = H.el("p", { class: "so-count" });
      const go = H.el("button", { class: "btn btn-green", onclick: () => {
        const to = 1 - side.kalle; if (sel) side[sel] = to; side.kalle = to; sel = null; trips++; H.sfx.pop(); fb.textContent = "";
        const left = 1 - to, alone = (k) => side[k] === left;
        if (alone("bello") && alone("mimi")) { H.sfx.bad(); draw(); fb.textContent = "Oh nein – Bello jagt Mimi über das Ufer! Noch einmal von vorn."; go.disabled = true; setTimeout(() => { go.disabled = false; reset(); fb.textContent = "Neuer Versuch!"; }, 2200); return; }
        if (alone("mimi") && alone("fisch")) { H.sfx.bad(); draw(); fb.textContent = "Zu spät – Mimi hat den Thunfisch genascht! Noch einmal von vorn."; go.disabled = true; setTimeout(() => { go.disabled = false; reset(); fb.textContent = "Neuer Versuch!"; }, 2200); return; }
        draw();
        if (ITEMS.every(([k]) => side[k] === 1)) { go.disabled = true; prize(2, scene); wrap.append(H.el("p", { class: "so-ok", text: `Alle sicher drüben – in ${trips} Fahrten! +200 Taler` }), next("Zur Siegerehrung 🏆")); }
      } });
      wrap.append(scene, cnt, go, fb, H.el("button", { class: "btn btn-soft so-tipbtn", text: "Von vorn beginnen", onclick: reset }));
      area.innerHTML = ""; area.append(wrap); draw();
    }
    render();
  }

  /* ================= Zähler & Tagebuch ================= */
  function track(type, n = 1, detail, o = {}) {
    if (!H) return;
    st.stats[type] = (st.stats[type] || 0) + n;
    const t = today(); if (!o.noTask) t.c[type] = (t.c[type] || 0) + n; // Futterrunde zählt nicht für die Aufgabe des Tages
    const lg = (st.log[dkey()] = st.log[dkey()] || { bought: [], fed: 0, found: 0, games: 0, door: 0 });
    if (type === "bought" && detail) lg.bought.push(detail);
    if (["fed", "found", "games", "door"].includes(type)) lg[type] += n;
    save(); renderToday(); checkBadges(); if (wheelUpd) wheelUpd();
    if (type === "door" && App.isSolved(23) && !st.xmasPhoto && !document.querySelector(".xp-wrap")) whenFree(xmasPhoto, 2500);
  }
  const OPEN = {
    schnee: ["Heute hat es den ganzen Tag geschneit.", "Draußen tanzen die Schneeflocken.", "Schnee, Schnee, Schnee – die Pinguine sind im Glück.", "Die Hasen haben lauter kleine Herzen in den Schnee gehoppelt.", "Der Elefant hat versucht, Schneeflocken mit dem Rüssel zu fangen.", "Wir hatten eine Schneeballschlacht. Die Pinguine haben ein bisschen geschummelt."],
    sonne: ["Heute hat die Wintersonne geschienen.", "Was für ein klarer, sonniger Tag!", "Die Sonne hat unsere Nasen gewärmt.", "Die Katzen haben den ganzen Tag im Sonnenfleck gedöst.", "Bei so viel Sonne hat sogar der Igel gelächelt.", "Die Schafe haben ihre Wolle in der Sonne aufgeplustert – wie kleine Wolken."],
    wolkig: ["Heute war es grau und gemütlich.", "Dicke Wolken, aber gute Laune.", "Ein ruhiger, wolkiger Tag im Gehege.", "Die Otter haben die Wolken gezählt und sich bei 37 verzählt.", "Eine Wolke sah aus wie ein Keks. Seitdem haben alle Hunger.", "Grauer Himmel, warme Kuscheldecken – perfekt."],
    nebel: ["Heute Morgen war alles in Nebel gehüllt.", "Im Nebel haben wir Verstecken gespielt – die Giraffe hat trotzdem immer verloren.", "Im Nebel sahen alle Schneemänner aus wie Pinguine.", "Der Nebel war so dick, dass die Enten im Gänsemarsch gelaufen sind.", "Die Füchse haben im Nebel Gruselgeschichten erzählt. Ganz harmlose, versprochen.", "Im Nebel hat der Elefant extra leise getrampelt, um niemanden zu erschrecken."],
  };
  // Rocky passend zur Geschichte: erst Keksdieb, ab dem 21. geläutert, ab Silvester Wachmann
  const ROCKY = {
    dieb: ["Rocky hat heute auffällig unschuldig geguckt. Sehr verdächtig.", "Rocky behauptet, die Keksdose sei ganz von allein aufgegangen.", "Rocky hat beim Strohaufschütteln drei Nüsse gefunden. Reiner Zufall, sagt er.", "Rocky hat sich eine Mütze aus Laub gebastelt und nennt sie Tarnung."],
    brav: ["Rocky hat heute freiwillig die Kekse gezählt. Alle waren noch da!", "Rocky hat am Plätzchenstand geholfen und kein einziges stibitzt.", "Rocky trägt seine Postmütze voller Stolz und grüßt jeden Besucher.", "Rocky hat einen verlorenen Ball zurückgebracht – ganz ohne Hintergedanken."],
    wache: ["Wachmann Rocky hat seine Mütze geputzt, bis sie glänzt.", "Wachmann Rocky hat die Vorräte bewacht – und nur ein einziges Mal geschnuppert."],
  };
  const CLOSE = ["Ich bin gespannt auf morgen.", "Jetzt kuschle ich mich ein. Gute Nacht!", "Danke, Ute. Für alles.", "Was für ein schöner Tag.", "Morgen wird bestimmt wieder wunderbar.", "Ich träume heute sicher von Mandarinen."];
  const DAYCLOSE = ["Mal sehen, was der Tag noch bringt.", "Ich bin gespannt, was heute noch passiert.", "Später schreibe ich weiter.", "Der Tag ist ja noch jung."];
  function diaryEntry(k) {
    const lg = st.log[k] || { bought: [], fed: 0, found: 0, games: 0, door: 0 };
    const [y, m, d] = k.split("-").map(Number);
    const r = rnd(seedOf(k));
    const w = (() => { const x = rnd(seedOf(k))(); return x < 0.4 ? "schnee" : x < 0.65 ? "sonne" : x < 0.85 ? "wolkig" : "nebel"; })();
    r(); // der erste Zufallswert bestimmt schon das Wetter – sonst stünde bei gleichem Wetter immer derselbe Satz da
    const lines = [OPEN[w][Math.floor(r() * OPEN[w].length)]];
    const rk = y > (typeof CONFIG !== "undefined" ? CONFIG.year : 2026) || (m === 12 && d === 31) ? ROCKY.wache : m === 12 && d >= 21 ? ROCKY.brav : ROCKY.dieb;
    if (r() < 0.3) lines.push(rk[Math.floor(r() * rk.length)]);
    if (lg.door) lines.push("Ute hat das Rätsel des Tages gelöst – ganz schön clever!");
    if (lg.bought.length) lines.push(`Neu bei uns: ${lg.bought.join(", ")}. Alle sind begeistert.`);
    if (lg.found) lines.push(lg.found === 1 ? "Ein neues Tier ist bei uns eingezogen." : `${lg.found} neue Tiere sind bei uns eingezogen.`);
    if (lg.fed) lines.push(lg.fed === 1 ? "Ein Tier hat leckeres Futter bekommen." : `${lg.fed} Mal gab es leckeres Futter.`);
    if (lg.games) lines.push("In der Spielecke wurde gespielt und gelacht.");
    const isToday = k === dkey(), early = isToday && new Date().getHours() < 18;
    if (lines.length === 1) lines.push(isToday ? "Bisher ist es ganz ruhig – schön, dass du vorbeischaust!" : "Es war ein ruhiger Tag – wir haben dich vermisst!");
    lines.push(early ? DAYCLOSE[Math.floor(r() * DAYCLOSE.length)] : CLOSE[Math.floor(r() * CLOSE.length)]);
    return { date: `${d}. ${["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"][m - 1]}`, text: lines.join(" ") };
  }
  function openDiary() {
    const keys = Object.keys(st.log).sort((a, b) => new Date(b.replace(/-/g, "/")) - new Date(a.replace(/-/g, "/")));
    if (!keys.includes(dkey())) keys.unshift(dkey());
    const ov = overlay("Kalles Tagebuch", "Jeden Tag schreibt Kalle auf, was im Gehege passiert ist.");
    ov.area.append(H.el("div", { class: "diary" }, ...keys.map((k) => { const e = diaryEntry(k); return H.el("div", { class: "diary-entry" }, H.el("b", { text: e.date }), H.el("p", { text: e.text })); })));
  }

  /* ================= Tagesleiste ================= */
  function renderToday() {
    const box = document.getElementById("today"); if (!box || !H) return;
    const [sp, fact] = factOfDay(), spec = Animals.SPECIES[sp];
    const t = today(), task = taskOfDay(), have = Math.min(task.goal, t.c[task.type] || 0), done = have >= task.goal;
    const entry = diaryEntry(dkey());
    box.innerHTML = "";
    const claim = H.el("button", { class: "btn" + (done && !t.claimed ? " btn-green" : " btn-soft"), text: t.claimed ? "Erledigt ✓" : done ? `${task.reward} Taler abholen` : `${have} / ${task.goal}` });
    claim.disabled = !done || t.claimed;
    claim.onclick = (e) => { e.stopPropagation(); if (t.claimed) return; t.claimed = true; st.tasks = (st.tasks || 0) + 1; save(); const r = claim.getBoundingClientRect(); Zoo.addCoins(task.reward, { x: r.left + r.width / 2, y: r.top }); H.sfx.win(); renderToday(); checkBadges(); };
    setTimeout(markUnclaimed, 0);
    if (sonderOn()) { const sd = sonder(); box.append(H.el("div", { class: "today-card sonder-card" + (sd.done ? " done" : "") }, H.el("div", { class: "tc-head" }, H.el("span", { class: "tc-pic wheel-pic", text: "🏆" }), H.el("div", {}, H.el("small", { text: "Sonderausgabe" }), H.el("b", { text: "Kalles Jahres-Champion" }))),
      H.el("p", { text: sd.done ? "Alle drei Prüfungen gemeistert – 600 Taler gewonnen!" : `Drei knifflige Prüfungen, je 200 Taler – zusammen 600 Taler. Geschafft: ${sd.stage} von 3.` }),
      H.el("button", { class: "btn" + (sd.done ? " btn-soft" : " btn-green"), text: sd.done ? "🏆 Siegerehrung ansehen" : sd.stage ? "Weiter zur nächsten Prüfung" : "🏆 Herausforderung starten", onclick: (e) => { e.stopPropagation(); openSonder(); } }))); }
    if (wheelOn()) { const left = ticketsLeft(); box.append(H.el("div", { class: "today-card wheel-card" }, H.el("div", { class: "tc-head" }, H.el("span", { class: "tc-pic wheel-pic", text: "🎡" }), H.el("div", {}, H.el("small", { text: "Weihnachts-Glücksrad" }), H.el("b", { text: left ? `${left} ${left === 1 ? "Ticket" : "Tickets"} für heute` : "Heute schon gedreht" }))),
      H.el("p", { text: left ? "Dreh am Rad und gewinne bis zu 120 Taler!" : wheelDay().bonus ? "Morgen gibt es ein neues Ticket." : "Mit der Zusatzaufgabe holst du dir noch ein Extra-Ticket." }),
      H.el("button", { class: "btn" + (left ? " btn-green" : " btn-soft"), text: "🎡 Zum Glücksrad", onclick: (e) => { e.stopPropagation(); openWheel(); } }))); }
    // Ab Heiligabend (Türchen 24 gelöst): Gesang unterm Baum und Weihnachtsbrief jederzeit nochmal – nur auf Knopfdruck
    if (App.isSolved(24)) box.append(H.el("div", { class: "today-card xmas-again" }, H.el("div", { class: "tc-head" }, H.el("span", { class: "tc-pic", html: Zoo.preview("tanne", true) }), H.el("div", {}, H.el("small", { text: "Bescherung" }), H.el("b", { text: "Unterm Weihnachtsbaum" }))),
      H.el("p", { text: "Die Tiere singen noch einmal für dich – und danach liegt der Weihnachtsbrief unter dem Baum." }),
      H.el("button", { class: "btn btn-green", text: "🎄 Gesang & Brief nochmal ansehen", onclick: (e) => { e.stopPropagation(); playXmasAgain(); } })));
    box.append(
      H.el("div", { class: "today-card" }, H.el("div", { class: "tc-head" }, H.el("span", { class: "tc-pic", html: Animals.svg({ sp, col: 0, acc: "" }, { fit: true }) }), H.el("div", {}, H.el("small", { text: "Tier des Tages" }), H.el("b", { text: spec.name }))), H.el("p", { text: fact })),
      H.el("div", { class: "today-card" }, H.el("div", { class: "tc-head" }, H.el("span", { class: "tc-pic", html: Animals.svg({ sp: "capy", col: 0, acc: "brille" }, { fit: true }) }), H.el("div", {}, H.el("small", { text: "Kalles Tagebuch" }), H.el("b", { text: entry.date }))), H.el("p", { class: "tc-diary", text: entry.text }), H.el("button", { class: "btn btn-soft", text: "Ganzes Tagebuch", onclick: (e) => { e.stopPropagation(); openDiary(); } })),
      H.el("div", { class: "today-card task-card" }, H.el("div", { class: "tc-head" }, H.el("span", { class: "tc-pic", html: Animals.svg({ sp: "hund", col: 0, acc: "postmuetze" }, { fit: true }) }), H.el("div", {}, H.el("small", { text: "Aufgabe des Tages" }), H.el("b", { text: `${task.reward} Taler Belohnung` }))), H.el("p", { text: task.text }), H.el("div", { class: "zp-bar" }, H.el("div", { style: `width:${(have / task.goal) * 100}%` })), claim),
      (() => { const ds = memDays(); const d = ds.includes(dayNum()) ? dayNum() : ds[ds.length - 1]; if (!d) return "";
        return H.el("div", { class: "today-card mem-card-today" }, H.el("small", { text: "Erinnerung des Tages" }), memPola(d, (e) => { e.stopPropagation(); showMemory(d); }), H.el("button", { class: "btn btn-soft", text: "Alle Erinnerungen", onclick: (e) => { e.stopPropagation(); openMemories(); } })); })(),
    );
    // Wetter & Rückblick stehen klein in der Kopfzeile des Abschnitts
    renderChecks();
  }
  // „Heute erledigt“: vier kleine Häkchen in der Kopfzeile
  function renderChecks() {
    const meta = document.getElementById("today-meta");
    if (meta && H) {
      const d = dayNum(), t = today();
      const items = [];
      if (d >= 1 && d <= 31 && App.isUnlocked(d)) items.push(["Rätsel", App.isSolved(d), () => document.querySelector(`.door[aria-label="Türchen ${d}"]`)?.click()]);
      if (Animals.foundCount()) items.push(["Füttern", !Animals.hungryCount(), () => Animals.openGehege()]);
      if (beauty() >= 3) items.push(["Spendenbox", !!st.donation[dkey()], () => { document.getElementById("block-zoo")?.scrollIntoView({ behavior: "smooth", block: "start" }); Animals.scrollPenTo(200); }]);
      items.push(["Aufgabe", !!t.claimed, () => document.querySelector("#today .task-card")?.scrollIntoView({ behavior: "smooth", block: "center" })]);
      meta.innerHTML = "";
      const row = H.el("div", { class: "checks", "aria-label": "Heute erledigt" });
      items.forEach(([label, ok, go]) => row.append(H.el("button", { class: "check-chip" + (ok ? " ok" : ""), title: ok ? `${label}: erledigt` : `${label}: noch offen`, onclick: (e) => { e.stopPropagation(); if (!ok) go(); } }, H.el("i", { "aria-hidden": "true", text: ok ? "✓" : "" }), label)));
      if (items.length && items.every((x) => x[1])) row.classList.add("all");
      meta.append(row);
      meta.append(H.el("span", { class: "meta-chip", text: `${WEATHER[weather()]}${isNight() ? " · Nacht" : ""}` }));
      if (dayNum() >= 31 && App.isSolved(31)) meta.append(H.el("button", { class: "nav-btn primary", text: "Jahresrückblick", onclick: (e) => { e.stopPropagation(); review(); } }));
    }
  }

  /* ================= Zufallsereignisse ================= */
  const EVENTS = ["schmetterling", "taler", "rocky", "sturm", "stern"];
  function randomEvent() {
    const k = dkey(); st.events[k] = st.events[k] || 0;
    const field = document.getElementById("zoo-pen");
    if (!field || st.events[k] >= 4 || document.hidden || document.querySelector(".gehege-overlay, .finale-overlay, .pola-wrap") || !document.getElementById("modal").classList.contains("hidden")) return;
    const rect = field.getBoundingClientRect(); if (rect.bottom < 0 || rect.top > innerHeight) return;
    st.events[k]++; save();
    const ev = H.pick(EVENTS);
    if (ev === "schmetterling" || ev === "stern") {
      const star = ev === "stern";
      const f = H.el("button", { class: "ev-fly " + (star ? "ev-star" : "ev-butterfly"), "aria-label": star ? "Sternschnuppe" : "Schmetterling", html: star ? `<svg viewBox="0 0 60 30"><path d="M2 22 Q28 14 44 8" stroke="#fff6c9" stroke-width="4" stroke-linecap="round" opacity=".8"/><polygon points="50,2 53,9 60,10 55,15 56,22 50,18 44,22 45,15 40,10 47,9" fill="#ffd84d"/></svg>` : `<svg viewBox="0 0 40 30"><ellipse cx="13" cy="11" rx="11" ry="9" fill="#ff8fa3"/><ellipse cx="27" cy="11" rx="11" ry="9" fill="#ffb347"/><ellipse cx="14" cy="22" rx="7" ry="6" fill="#c77dff"/><ellipse cx="26" cy="22" rx="7" ry="6" fill="#58b6ff"/><rect x="18.5" y="6" width="3" height="20" rx="1.5" fill="#3a2a24"/></svg>` });
      field.append(f);
      const dur = star ? 5000 : 14000;
      f.animate(star ? [{ left: "-8%", top: "8%" }, { left: "100%", top: "30%" }] : [{ left: "-6%", top: "60%" }, { left: "30%", top: "40%" }, { left: "55%", top: "65%" }, { left: "80%", top: "45%" }, { left: "104%", top: "55%" }], { duration: dur, easing: "ease-in-out", fill: "forwards" }).onfinish = () => f.remove();
      f.addEventListener("click", (e) => { e.stopPropagation(); const r = f.getBoundingClientRect(); f.remove(); Zoo.addCoins(star ? 8 : 5, { x: r.left, y: r.top }); H.sfx.good(); H.toast(star ? "Eine Sternschnuppe! Du darfst dir etwas wünschen – und bekommst 8 Taler." : "Ein Glücks-Schmetterling! 5 Taler für dich."); });
      H.toast(star ? "Schau mal ins Gehege – eine Sternschnuppe!" : "Ein Schmetterling hat sich ins Gehege verirrt!");
    } else if (ev === "taler") {
      Animals.sayRandom("Oh! Ich hab einen Taler im Stroh gefunden!"); setTimeout(() => { const r = field.getBoundingClientRect(); Zoo.addCoins(3, { x: r.left + r.width / 2, y: r.top + r.height / 2 }); }, 1200);
    } else if (ev === "rocky") {
      const stock = Zoo.foodStock(); const sps = Object.keys(stock).filter((s) => stock[s] > 0);
      const reformed = App.isSolved(21);
      const coon = H.el("div", { class: "ev-coon", html: Animals.svg({ sp: "waschbaer", col: 0, acc: reformed ? "postmuetze" : "muetze", accColor: "#2b3a5c" }, { walk: true, width: 80 }) });
      field.append(coon);
      coon.animate([{ left: "-12%" }, { left: "106%" }], { duration: 5000, fill: "forwards" }).onfinish = () => coon.remove();
      if (reformed) H.toast(H.pick(["Rocky dreht seine Runde – alles in Ordnung bei den Vorräten!", "Rocky patrouilliert durchs Gehege. Kein einziger Keks fehlt!", "Rocky winkt im Vorbeigehen: „Alles sicher, Ute!“"]));
      else if (sps.length) { const s = H.pick(sps); Zoo.setFood(s, stock[s] - 1); H.toast(`Rocky hat sich ${Zoo.FOOD[s][0]} stibitzt – und ist schon weg!`); }
      else H.toast("Rocky schleicht durchs Gehege … zum Glück ist die Futterkiste leer!");
    } else if (ev === "sturm") {
      field.classList.add("storm"); Animals.sayRandom("Brrr! Was für ein Schneesturm!"); setTimeout(() => Animals.sayRandom("Alle zusammenkuscheln!"), 3500);
      setTimeout(() => field.classList.remove("storm"), 20000); H.toast("Ein Schneesturm fegt durchs Gehege!");
    }
  }

  /* ================= Besucher & Spendenbox ================= */
  const BESUCHER = ["Wie schön es hier ist!", "Schau mal, ein Kapibara!", "So ein liebevolles Gehege.", "Hier komme ich jetzt jeden Tag her.", "Wer hat das so hübsch gemacht?", "Die Tiere sehen so glücklich aus.", "Ein echtes Winterparadies!", "Ich werf was in die Spendenbox.", "Wie gemütlich!", "Das muss ich meinen Freunden zeigen.",
    "Die Direktorin hat ein Händchen dafür.", "Oh, ein Waschbär mit Mütze!", "Hier riecht es nach Plätzchen.", "Schöner als jeder Zoo.", "Mama, darf ich da rein?", "So viel Liebe steckt hier drin.", "Ich hab noch nie so süße Tiere gesehen.", "Hier ist es so friedlich.", "Ein Foto, bitte!", "Ich komme bald wieder!"];
  const beauty = () => Zoo.ownedList().length;
  const donationToday = () => Math.min(20, 2 + Math.floor(beauty() * 0.6));
  function donationBox(field) {
    if (beauty() < 3) return;
    const ready = !st.donation[dkey()];
    const b = H.el("button", { class: "donation" + (ready ? " ready" : ""), "aria-label": "Spendenbox", html: `<svg viewBox="0 0 60 70"><rect x="27" y="40" width="6" height="30" fill="#7a5537"/><rect x="8" y="12" width="44" height="32" rx="6" fill="#4fae7f"/><rect x="20" y="16" width="20" height="4" rx="2" fill="#2f6b4a"/><text x="30" y="36" text-anchor="middle" font-size="9" font-weight="700" font-family="Arial, sans-serif" fill="#fff">SPENDEN</text></svg>` });
    if (ready) b.append(H.el("span", { class: "don-badge", text: `+${donationToday()}` }));
    b.onclick = (e) => {
      e.stopPropagation();
      if (st.donation[dkey()]) { H.toast("Die Spendenbox ist für heute leer – morgen kommen neue Besucher."); return; }
      const n = donationToday(); st.donation[dkey()] = n; st.stats.spenden = (st.stats.spenden || 0) + 1; save();
      const r = b.getBoundingClientRect(); Zoo.addCoins(n, { x: r.left + r.width / 2, y: r.top });
      H.toast(`Heute haben ${Math.max(2, Math.round(n * 0.7))} Besucher ${n} Taler in die Spendenbox geworfen!`); H.sfx.good(); b.classList.remove("ready"); b.querySelector(".don-badge")?.remove(); checkBadges(); renderChecks();
    };
    field.append(b);
  }
  function visitor() {
    const field = document.getElementById("zoo-pen");
    if (!field || document.hidden || field.classList.contains("offscreen") || document.body.classList.contains("covered") || beauty() < 3 || isNight() || field.querySelectorAll(".visitor").length >= 2) return;
    const r = rnd(Date.now() % 100000);
    const coat = H.pick(["#e85d75", "#4f7fe0", "#3f9e6e", "#f39c32", "#9b5fd0", "#5a3b2e"]), hair = H.pick(["#3a2a24", "#c98b4a", "#f2d27a", "#8a8a8a", "#7a3b1f"]), skin = H.pick(["#f5d0b5", "#e0b08c", "#a8775a", "#f3dccb"]);
    const v = H.el("div", { class: "visitor", html: `<svg viewBox="0 0 40 80" aria-hidden="true"><rect class="vl" x="12" y="56" width="6" height="22" rx="3" fill="#3a3a48"/><rect class="vr" x="22" y="56" width="6" height="22" rx="3" fill="#3a3a48"/><rect x="8" y="28" width="24" height="32" rx="10" fill="${coat}"/><rect x="9" y="28" width="22" height="7" rx="3" fill="#fff" opacity=".85"/><circle cx="20" cy="18" r="11" fill="${skin}"/><path d="M9 16 Q20 0 31 16 Q26 9 20 10 Q14 9 9 16z" fill="${hair}"/><circle cx="16" cy="19" r="1.4" fill="#2b1a10"/><circle cx="24" cy="19" r="1.4" fill="#2b1a10"/><path d="M17 23 q3 2 6 0" stroke="#2b1a10" stroke-width="1.2" fill="none"/></svg>` });
    const ltr = r() < 0.5;
    v.style.top = 86 + r() * 8 + "%";
    if (!ltr) v.classList.add("rtl");
    field.append(v);
    const dur = 16000 + r() * 6000;
    v.animate([{ left: ltr ? "-6%" : "102%" }, { left: ltr ? "102%" : "-6%" }], { duration: dur, fill: "forwards" }).onfinish = () => v.remove();
    setTimeout(() => { if (!v.isConnected) return; const b = H.el("div", { class: "pen-say", text: Texts.lists && BESUCHER[Math.floor(Math.random() * BESUCHER.length)] }); v.append(b); setTimeout(() => b.remove(), 3000); }, dur * (0.3 + r() * 0.3));
  }

  /* ================= Abzeichen ================= */
  const S = (k) => st.stats[k] || 0;
  const BADGES = [
    ["tuer1", "Erstes Kapitel", "Das erste Rätsel gelöst.", "1", () => solvedCount() >= 1],
    ["tuer7", "Eine Woche dabei", "7 Rätsel gelöst.", "7", () => solvedCount() >= 7],
    ["tuer12", "Halbzeit", "12 Rätsel gelöst.", "½", () => solvedCount() >= 12],
    ["tuer24", "Heiligabend", "Das Rätsel vom 24. gelöst.", "★", () => App.isSolved(24)],
    ["tuer31", "Die ganze Geschichte", "Alle 31 Kapitel gelöst.", "♛", () => solvedCount() >= 31],
    ["tier10", "Tierfreundin", "10 Tiere gefunden.", "10", () => Animals.foundCount() >= 10],
    ["tier50", "Tiersammlerin", "50 Tiere gefunden.", "50", () => Animals.foundCount() >= 50],
    ["tier100", "Alle Tiere!", "Jedes einzelne Tier gefunden – auch die von den neuen Album-Seiten.", "★", () => Animals.foundCount() >= Animals.TOTAL()],
    ["mythos", "Mythenjägerin", "Ein mythisches Tier gefunden.", "✧", () => Animals.VARIANTS.some((v) => v.rarity === "mythisch" && Animals.isFound(v.id))],
    ["legende", "Legendär", "Alle fünf legendären Tiere gefunden.", "✦", () => Animals.VARIANTS.filter((v) => v.rarity === "legendaer").every((v) => Animals.isFound(v.id))],
    ["futter10", "Gute Fee", "10 Mal gefüttert.", "♥", () => S("fed") >= 10],
    ["futter100", "Futterkönigin", "100 Mal gefüttert.", "♥♥", () => S("fed") >= 100],
    ["shop10", "Einrichtungsprofi", "10 Dinge gekauft.", "⌂", () => S("bought") >= 10],
    ["klein", "Liebe zum Detail", "Alle Kleinigkeiten gekauft.", "✿", () => Zoo.SMALL.every(([k]) => Zoo.owns(k))],
    ["turm", "Turmbauerin", "Heuballen-Turm mit 20 Ballen.", "▲", () => Zoo.high("turm") >= 20],
    ["pinguin", "Eisprinzessin", "1000 Punkte in der Pinguin-Rutsche.", "❄", () => Zoo.high("pinguin") >= 1000],
    ["waschbaer", "Keks-Retterin", "60 Punkte im Waschbär-Alarm.", "●", () => Zoo.high("waschbaer") >= 60],
    ["namen", "Taufpatin", "Einem Tier einen eigenen Namen gegeben.", "✎", () => S("renamed") >= 1],
    ["spende", "Beliebtes Gehege", "5 Mal die Spendenbox geleert.", "☺", () => S("spenden") >= 5],
    ["aufgabe", "Fleißig", "7 Aufgaben des Tages erledigt.", "✓", () => (st.tasks || 0) >= 7],
    ["deko", "Innenarchitektin", "Etwas im Gehege umgestellt.", "↔", () => S("moved") >= 1],
  ];
  const solvedCount = () => { let n = 0; for (let d = 1; d <= 31; d++) if (App.isSolved(d)) n++; return n; };
  function checkBadges() {
    if (!H || typeof Animals === "undefined") return;
    BADGES.forEach(([id, name]) => {
      if (st.badges.includes(id)) return;
      let ok = false; try { ok = BADGES.find((b) => b[0] === id)[4](); } catch (e) {}
      if (ok) { st.badges.push(id); st.claimed = st.claimed || []; st.claimed.push(id); save(); setTimeout(() => { H.notify(`Neues Abzeichen: „${name}“! +${BADGE_COINS} Taler für dich.`, 4500); H.sfx.good(); Zoo.addCoins(BADGE_COINS); markUnclaimed(); }, 600); }
    });
    markUnclaimed();
  }
  // Taler gibt es erst, wenn das Abzeichen in der Übersicht angetippt wird
  const BADGE_COINS = 5;
  const unclaimed = () => st.badges.filter((id) => !(st.claimed || []).includes(id)).length;
  function markUnclaimed() {
    const n = unclaimed();
    document.querySelectorAll(".badge-btn").forEach((b) => { b.dataset.n = n || ""; b.classList.toggle("has-claim", n > 0); });
  }
  function badgeGrid() {
    return H.el("div", { class: "badges" }, ...BADGES.map(([id, name, desc, icon]) => {
      const has = st.badges.includes(id), open = has && !st.claimed.includes(id);
      const card = H.el(open ? "button" : "div", { class: "badge" + (has ? " has" : "") + (open ? " claim" : "") }, H.el("div", { class: "medal", text: icon }), H.el("b", { text: name }), H.el("small", { text: desc }), open ? H.el("span", { class: "claim-label", text: `Antippen: +${BADGE_COINS} Taler` }) : null);
      if (open) card.addEventListener("click", (e) => {
        e.stopPropagation();
        if (st.claimed.includes(id)) return;
        st.claimed.push(id); save();
        const r = card.getBoundingClientRect(); Zoo.addCoins(BADGE_COINS, { x: r.left + r.width / 2, y: r.top + r.height / 3 });
        H.sfx.win(); H.burstAt(card, ["✨", "⭐", "💛"], 14, 80);
        card.classList.remove("claim"); card.querySelector(".claim-label").textContent = "Abgeholt ✓"; card.disabled = true;
        markUnclaimed();
      });
      return card;
    }));
  }
  function openBadges() { const ov = overlay("Abzeichen", `${st.badges.length} von ${BADGES.length} freigeschaltet`); ov.area.append(badgeGrid()); }

  /* ================= Overlay-Helfer ================= */
  function overlay(title, sub, cls = "") {
    const ov = H.el("div", { class: "gehege-overlay " + cls, role: "dialog", "aria-label": title });
    const area = H.el("div", { class: "g-area" });
    const close = () => { ov.remove(); document.body.style.overflow = ""; document.removeEventListener("keydown", esc); };
    const esc = (e) => { if (e.key === "Escape") close(); };
    document.addEventListener("keydown", esc);
    ov.append(H.el("div", { class: "g-head" }, H.el("div", {}, H.el("h2", { text: title }), H.el("div", { class: "g-sub", text: sub })), H.el("button", { class: "modal-close", "aria-label": "Schließen", text: "✖", onclick: close })), area);
    document.body.append(ov); document.body.style.overflow = "hidden";
    return { ov, area, close };
  }

  /* ================= Weihnachtsmann (24.12.) ================= */
  function santa() {
    if (H.busy() || document.querySelector(".post-run, .gift-parcel")) { setTimeout(santa, 5000); return; }
    st.santa = true; save();
    // Gespann: vorne zwei Rentier-Hunde, dahinter an Zügeln der Schlitten (Flugrichtung: nach rechts)
    const fly = H.el("div", { class: "santa-fly" });
    const deerW = Math.min(76, innerWidth * 0.14), sleighW = Math.min(150, innerWidth * 0.3);
    const deer = Animals.svg({ sp: "hund", col: 2, acc: "geweih" }, { walk: true, width: deerW });
    fly.innerHTML = `<svg class="reins" aria-hidden="true"></svg>
      <div class="sleigh" style="width:${sleighW}px"><svg viewBox="0 -14 160 104" aria-hidden="true">
        <path d="M6 72 Q10 86 40 86 L136 86 Q152 86 156 70" stroke="#c9a04a" stroke-width="5" fill="none" stroke-linecap="round"/>
        <path d="M40 86 v-12 M120 86 v-12" stroke="#c9a04a" stroke-width="4"/>
        <path d="M14 30 L118 30 Q140 30 144 52 L146 74 L24 74 Q8 74 10 52z" fill="#8e2d3b"/>
        <path d="M14 30 L118 30" stroke="#c9a04a" stroke-width="4"/><path d="M24 64 h118" stroke="#c9a04a" stroke-width="2.5" opacity=".7"/>
        <rect x="20" y="10" width="22" height="20" rx="2" fill="#2f5d4a"/><rect x="29" y="10" width="4" height="20" fill="#c9a04a"/>
        <rect x="40" y="16" width="18" height="14" rx="2" fill="#c9a04a"/><rect x="47" y="16" width="4" height="14" fill="#fff6d0"/>
        <circle cx="92" cy="20" r="15" fill="#b3333f"/><circle cx="96" cy="8" r="9" fill="#f5d0b5"/><path d="M86 12 Q96 30 106 12z" fill="#fff"/>
        <path d="M86 4 L94 -12 L106 4z" fill="#b3333f"/><circle cx="94" cy="-12" r="3.5" fill="#fff"/><rect x="85" y="2" width="22" height="4" rx="2" fill="#fff"/>
        <path d="M104 22 l16 2" stroke="#f5d0b5" stroke-width="5" stroke-linecap="round"/>
      </svg></div>
      <div class="deer d1">${deer}</div><div class="deer d2">${deer}</div>`;
    document.body.append(fly);
    // Zügel: von der Hand des Weihnachtsmanns zu beiden Hunden
    const drawReins = () => {
      const fr = fly.getBoundingClientRect(), sr = fly.querySelector(".sleigh").getBoundingClientRect();
      const hand = [sr.left - fr.left + sr.width * 0.75, sr.top - fr.top + sr.height * 0.33];
      const necks = [...fly.querySelectorAll(".deer")].map((d) => { const r = d.getBoundingClientRect(); return [r.left - fr.left + r.width * 0.62, r.top - fr.top + r.height * 0.62]; });
      const svgR = fly.querySelector(".reins");
      svgR.setAttribute("viewBox", `0 0 ${fr.width} ${fr.height}`);
      svgR.innerHTML = necks.map(([x, y]) => `<path d="M${hand[0]} ${hand[1]} Q${(hand[0] + x) / 2} ${Math.max(hand[1], y) + 10} ${x} ${y}" stroke="#7a4a2a" stroke-width="2.2" fill="none"/>`).join("") +
        `<path d="M${necks[0][0]} ${necks[0][1]} L${necks[1][0]} ${necks[1][1]}" stroke="#c9a04a" stroke-width="2" fill="none"/>` +
        necks.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#c9a04a"/>`).join("");
    };
    requestAnimationFrame(drawReins);
    H.sfx.jingle(); H.toast("Ho ho ho! Der Weihnachtsmann fliegt übers Gehege!", 4000);
    const field = document.getElementById("zoo-pen");
    fly.animate([{ transform: `translateX(${-fly.offsetWidth - 40}px) translateY(0)` }, { transform: `translateX(${innerWidth * 0.45}px) translateY(-18px)` }, { transform: `translateX(${innerWidth + 40}px) translateY(8px)` }], { duration: 10000, easing: "linear", fill: "forwards" }).onfinish = () => fly.remove();
    // Geschenke fallen ins Gehege
    const owned = [...new Set(Animals.VARIANTS.filter((v) => Animals.isFound(v.id)).map((v) => v.sp))];
    for (let i = 0; i < 8; i++) setTimeout(() => {
      const r = fly.querySelector(".sleigh").getBoundingClientRect(); if (!r.width || r.left < 0 || r.right > innerWidth) return;
      const g = H.el("div", { class: "santa-gift", html: `<svg viewBox="0 0 20 20"><rect x="2" y="6" width="16" height="13" fill="${["#e85d75", "#58b6ff", "#ffd84d", "#4fae7f"][i % 4]}"/><rect x="8.5" y="6" width="3" height="13" fill="#fff"/><rect x="1" y="4" width="18" height="4" fill="#fff" opacity=".9"/></svg>`, style: `left:${r.left + r.width * 0.6}px;top:${r.top + r.height * 0.6}px` });
      document.getElementById("fx").append(g);
      let fr = field ? field.getBoundingClientRect() : null;
      if (!fr || fr.bottom < 80 || fr.top > innerHeight - 80) fr = { left: 0, width: innerWidth, top: innerHeight * 0.55, height: innerHeight * 0.4 };
      const tx = fr.left + fr.width * (0.1 + Math.random() * 0.8) - (r.left + r.width * 0.6), ty = fr.top + fr.height * (0.55 + Math.random() * 0.35) - (r.top + r.height * 0.6);
      g.animate([{ transform: "translate(0,0) rotate(0)" }, { transform: `translate(${tx}px, ${ty}px) rotate(${Math.random() * 360}deg)` }], { duration: 1600, easing: "cubic-bezier(.5,0,.8,.6)", fill: "forwards" }).onfinish = () => { H.burst(r.left + r.width * 0.6 + tx, r.top + r.height * 0.6 + ty, ["✨", "⭐"], 6, 40); g.remove(); };
    }, 2000 + i * 650);
    setTimeout(() => {
      if (owned.length) { owned.forEach((sp) => Zoo.setFood(sp, (Zoo.foodStock()[sp] || 0) + 3)); Zoo.refresh(); H.toast("Der Weihnachtsmann hat für jede Tierart 3 Leckerlis dagelassen!", 5000); Animals.sayRandom("Ein Geschenk vom Weihnachtsmann!"); setTimeout(() => Animals.sayRandom("Frohe Weihnachten, Ute!"), 3200); }
      else { Zoo.addCoins(30); H.toast("Der Weihnachtsmann hat 30 Taler für dich dagelassen!", 5000); }
    }, 8200);
  }

  const playXmasAgain = () => { if (H.busy()) return; christmasShow(() => Zoo.letter(CONFIG.christmasTitle, CONFIG.christmasMessage)); };
  /* ================= Heiligabend-Show ================= */
  function christmasShow(after) {
    const ov = H.el("div", { class: "xmas-show" });
    const stage = H.el("div", { class: "xs-stage" });
    stage.innerHTML = `<div class="xs-stars"></div><div class="xs-tree">${Zoo.preview("tanne", true)}</div>`;
    ov.append(stage, H.el("div", { class: "xs-caption", text: "Alle Tiere versammeln sich unter dem Weihnachtsbaum …" }));
    document.body.append(ov);
    const mine = Animals.VARIANTS.filter((v) => Animals.isFound(v.id));
    const cast = (mine.length ? H.shuffle(mine).slice(0, 14) : [{ sp: "capy", col: 0, acc: "orange", name: "Kalle" }, { sp: "katze", col: 1, acc: "schleife", name: "Mimi" }, { sp: "hund", col: 0, acc: "schal", name: "Bello" }, { sp: "waschbaer", col: 0, acc: "muetze", name: "Rocky" }]);
    const n = cast.length;
    const actors = cast.map((v, i) => {
      const left = i % 2 === 0;
      const sp = Animals.SPECIES[v.sp], w = Math.min(110, innerWidth * 0.12) * (sp.scale || 1);
      const a = H.el("div", { class: "xs-animal" + (left ? "" : " flip"), html: Animals.svg(v, { walk: true, width: w }) });
      const slot = Math.floor(i / 2), side = left ? -1 : 1;
      const tx = 50 + side * (14 + slot * (34 / Math.ceil(n / 2))), ty = 72 + (slot % 2) * 8;
      a.style.left = left ? "-15%" : "110%"; a.style.top = ty + "%";
      stage.append(a);
      setTimeout(() => { a.style.transition = `left ${2.5 + slot * 0.3}s ease-out`; a.style.left = tx + "%"; setTimeout(() => { a.querySelector("svg")?.classList.remove("walking"); a.classList.toggle("flip", tx > 50); }, (2.5 + slot * 0.3) * 1000); }, 300 + i * 220);
      return a;
    });
    const LINES = ["♪ Stille Nacht ♪", "♪ heilige Nacht ♪", "♪ alles schläft ♪", "♪ einsam wacht ♪", "♪ nur das traute ♪", "♪ hochheilige Paar ♪", "♪ holder Knabe ♪", "♪ im lockigen Haar ♪", "♪ schlaf in himmlischer Ruh ♪", "♪ schlaf in himmlischer Ruh ♪"];
    setTimeout(() => {
      ov.querySelector(".xs-caption").textContent = "… und singen gemeinsam für dich.";
      const ms = playSong(1, 0.06);
      const step = ms / LINES.length;
      LINES.forEach((l, i) => setTimeout(() => { const a = actors[i % actors.length]; const b = H.el("div", { class: "pen-say", text: l }); a.append(b); setTimeout(() => b.remove(), step * 1.4); }, i * step));
      setTimeout(() => {
        ov.querySelector(".xs-caption").textContent = "Frohe Weihnachten, Ute!";
        for (let i = 0; i < 6; i++) setTimeout(() => { const s = H.el("div", { class: "xs-shoot" }); stage.append(s); setTimeout(() => s.remove(), 1600); }, i * 500);
        H.rain(["✨", "⭐", "💖"], 50);
        ov.append(H.el("button", { class: "btn btn-green xs-btn", text: "Den Brief unter dem Baum öffnen", onclick: () => { ov.remove(); after && after(); } }));
      }, ms + 500);
    }, 300 + n * 220 + 3200);
    ov.append(H.el("button", { class: "xs-skip", text: "Überspringen", onclick: () => { ov.remove(); after && after(); } }));
  }

  /* ================= Jahresrückblick + Abschiedsbrief (31.12.) ================= */
  const FAREWELL =
    "Liebe Ute,\n\n" +
    "erinnerst du dich an den 1. Dezember? Matsch, ein kaputter Zaun, kein einziger Baum – und wir mittendrin, ganz schön traurig. " +
    "Dann bist du gekommen. Kapitel für Kapitel hast du unser Gehege in ein Winterparadies verwandelt.\n\n" +
    "Du hast uns gefüttert, getröstet, gesucht und gefunden. Du hast Rätsel gelöst, Türme gebaut und Waschbären verjagt. " +
    "Und vor allem warst du einfach da.\n\n" +
    "Wir wünschen dir ein wunderbares neues Jahr – mit genauso viel Wärme, wie du sie uns geschenkt hast. " +
    "Wir sind so froh, dass es dich gibt.";
  function review() {
    const { area } = overlay("Dein Dezember", "Ein Rückblick auf 31 Kapitel im Tiergehege", "review-overlay");
    area.append(H.el("div", { class: "rv-actions" }, st.xmasPhoto ? H.el("button", { class: "btn", text: "Das Weihnachtsfoto ansehen", onclick: showXmasPhoto }) : null,
      App.isSolved(24) ? H.el("button", { class: "btn btn-soft", text: "Gesang unterm Baum ansehen", onclick: () => { document.querySelector(".review-overlay")?.remove(); document.body.style.overflow = ""; playXmasAgain(); } }) : null,
      App.isSolved(24) ? H.el("button", { class: "btn btn-soft", text: "Weihnachtsbrief lesen", onclick: () => Zoo.letter(CONFIG.christmasTitle, CONFIG.christmasMessage) }) : null,
      Zoo.owns("feuerwerk") ? H.el("button", { class: "btn btn-soft", text: "Neujahrsbrief lesen", onclick: () => Zoo.letter(CONFIG.newYearTitle, CONFIG.newYearMessage, true) }) : null,
      App.isSolved(31) ? H.el("button", { class: "btn btn-soft", text: "Abspann ansehen", onclick: credits }) : null));
    const found = Animals.VARIANTS.filter((v) => Animals.isFound(v.id));
    const favs = found.length ? found.slice().sort((a, b) => Zoo.fedAt(b.id) - Zoo.fedAt(a.id))[0] : null;
    const tile = (n, l) => H.el("div", { class: "rv-tile" }, H.el("b", { text: n }), H.el("span", { text: l }));
    area.append(
      H.el("div", { class: "rv-tiles" }, tile(solvedCount(), "Rätsel gelöst"), tile(`${found.length}/${Animals.TOTAL()}`, "Tiere gefunden"), tile(S("fed"), "Mal gefüttert"), tile(Zoo.ownedList().length, "Dinge im Gehege"),
        tile(st.badges.length, "Abzeichen"), tile(Zoo.high("turm"), "Turm-Rekord"), tile(Zoo.high("waschbaer"), "Waschbär-Rekord"), tile(Zoo.high("pinguin"), "Pinguin-Rekord")),
      H.el("figure", { class: "rv-director" }, H.el("img", { src: "fotos/portrait.jpg", alt: "", onerror: (e) => e.target.parentElement.remove() }), H.el("figcaption", {}, H.el("b", { text: "Die Gehege-Direktorin" }), H.el("span", { text: "31 Kapitel, ein Winterparadies – und alle Tiere lieben sie." }))),
      H.el("h3", { text: "Vorher und nachher" }),
      H.el("div", { class: "rv-before" }, H.el("figure", {}, H.el("div", { class: "rv-scene", html: Zoo.scene(null, [], true) }), H.el("figcaption", { text: "1. Dezember" })), H.el("figure", {}, H.el("div", { class: "rv-scene", html: Zoo.scene(null, null, true) }), H.el("figcaption", { text: "31. Dezember" }))),
      favs ? H.el("p", { class: "rv-fav", text: `Zuletzt gefüttert: ${favs.name} – ${Animals.desc(favs)}` }) : null,
      H.el("h3", { text: `Deine Fotowand (${found.length} Polaroids)` }),
      H.el("div", { class: "rv-wall" }, ...found.map((v, i) => H.el("button", { class: "rv-pola", style: `--r:${((i * 37) % 9) - 4}deg`, html: `<div class="rv-pic">${Photos.scene(v)}</div><small>${v.name}</small>`, onclick: () => Photos.show(v, { replay: true }) }))),
      H.el("h3", { text: "Unser Jahr in Bildern" }),
      H.el("div", { class: "mem-wall" }, ...Object.keys(MEMORIES).map(Number).map((d) => memPola(d, () => showMemory(d)))),
      H.el("div", { class: "rv-letter" }, H.el("h3", { text: "Ein Brief zum Abschied" }), H.el("div", { class: "gift-msg", text: FAREWELL }), H.el("p", { class: "sig", text: "Deine Tiere aus dem Gehege" })));
  }


  /* ================= Warten, bis kein Fenster offen ist ================= */
  const whenFree = (fn, wait = 800) => { const tick = () => (H.busy() || document.hidden ? setTimeout(tick, wait) : fn()); setTimeout(tick, wait); };

  /* ================= Das echte Weihnachtsfoto (Kapitel 20/23) ================= */
  const KALLE = { sp: "capy", col: 0, acc: "orange", name: "Kalle" };
  function photoCast(ids) {
    const guests = [{ id: "g-bello", sp: "hund", col: 0, acc: "schal", accColor: "#4f7fe0", name: "Bello" }, { id: "g-mimi", sp: "katze", col: 1, acc: "schleife", accColor: "#e85d75", name: "Mimi" }, { id: "g-rocky", sp: "waschbaer", col: 0, acc: App.isSolved(21) ? "postmuetze" : "muetze", accColor: "#2b3a5c", name: "Rocky" }, { id: "g-frieda", sp: "fuchs", col: 0, acc: "schal", accColor: "#d93a4a", name: "Frieda" }, { id: "g-pingu", sp: "pinguin", col: 0, acc: "muetze", name: "Pingu" }];
    const all = Animals.VARIANTS.filter((v) => Animals.isFound(v.id));
    let cast = ids ? ids.map((id) => all.find((v) => v.id === id) || Animals.BABIES.find((b) => b.id === id) || guests.find((b) => b.id === id)).filter(Boolean) : H.shuffle(all).slice(0, 12).concat(App.isSolved(17) ? Animals.BABIES.slice(0, 2) : []);
    if (!ids && cast.length < 6) {
      cast = cast.concat(guests.slice(0, 6 - cast.length));
    }
    return cast;
  }
  function photoStage(cast) {
    const stage = H.el("div", { class: "xp-stage" });
    stage.append(H.el("div", { class: "xp-tree", html: Zoo.preview("tanne", true) }), H.el("div", { class: "xp-lights" }), H.el("div", { class: "xp-floor" }));
    const people = [KALLE].concat(cast);
    // drei Reihen: hinten klein, vorne groß
    const rows = [[], [], []];
    // Kalle vorne in der Mitte, die anderen gleichmäßig auf drei Reihen
    const others = people.slice(1);
    others.forEach((v, i) => rows[i % 3].push(v));
    rows[2].splice(Math.floor(rows[2].length / 2), 0, people[0]);
    rows.forEach((row, r) => {
      const rowEl = H.el("div", { class: `xp-row xp-row${r}` });
      row.forEach((v, i) => { const a = H.el("div", { class: "xp-ani", style: `--d:${(r * 6 + i) * 0.09}s`, html: Animals.svg(v, { fit: true }) }); if (v.sp === "capy" && v.acc === "orange") a.classList.add("xp-kalle"); rowEl.append(a); });
      stage.append(rowEl);
    });
    return stage;
  }
  function xmasPhoto() {
    if (document.querySelector(".xp-wrap")) return;
    const cast = photoCast();
    const wrap = H.el("div", { class: "pola-wrap xp-wrap", role: "dialog", "aria-label": "Weihnachtsfoto" });
    const say = H.el("div", { class: "xp-say", text: "Alle aufstellen zum Weihnachtsfoto!" });
    const stage = photoStage(cast);
    const frame = H.el("div", { class: "xp-frame" }, stage);
    const cap = H.el("div", { class: "xp-cap" });
    const btn = H.el("button", { class: "btn btn-green xp-btn", text: "Ins Album legen" });
    wrap.append(say, frame, cap, btn);
    document.body.append(wrap);
    H.sfx.jingle();
    const steps = [[2600, "Kalle, bitte in die Mitte!"], [4200, "Und alle lächeln …"], [5200, "3"], [5900, "2"], [6600, "1"]];
    steps.forEach(([t, txt]) => setTimeout(() => { say.textContent = txt; say.classList.remove("pop"); void say.offsetWidth; say.classList.add("pop"); H.sfx.tick(); }, t));
    setTimeout(() => {
      const fl = H.el("div", { class: "cam-flash" }); document.body.append(fl); fl.addEventListener("animationend", () => fl.remove());
      H.sfx.tone(2200, 0.03, "square", 0.08); H.sfx.tone(700, 0.06, "square", 0.07, null, 0.04);
      say.textContent = "Klick!"; frame.classList.add("taken");
      cap.innerHTML = `<b>Weihnachten ${CONFIG.year}</b><span>Utes Tiergehege – alle zusammen</span>`;
      st.xmasPhoto = Date.now(); st.xmasIds = cast.map((v) => v.id); save();
      btn.classList.add("show");
    }, 7300);
    btn.onclick = () => { wrap.remove(); H.toast("Das Weihnachtsfoto liegt jetzt in deinem Sammelalbum."); };
  }
  function showXmasPhoto() {
    if (!st.xmasPhoto) return;
    const wrap = H.el("div", { class: "pola-wrap xp-wrap", role: "dialog" });
    const frame = H.el("div", { class: "xp-frame taken still" }, photoStage(photoCast(st.xmasIds)));
    wrap.append(frame, H.el("div", { class: "xp-cap" }, H.el("b", { text: `Weihnachten ${CONFIG.year}` }), H.el("span", { text: "Utes Tiergehege – alle zusammen" })), H.el("button", { class: "btn btn-green xp-btn show", text: "Schließen", onclick: () => wrap.remove() }));
    wrap.onclick = (e) => { if (e.target === wrap) wrap.remove(); };
    document.body.append(wrap);
  }

  /* ================= Abspann wie im Kino (31.12.) ================= */
  function credits() {
    if (document.querySelector(".credits")) return;
    const found = Animals.VARIANTS.filter((v) => Animals.isFound(v.id));
    let solved = 0; for (let d = 1; d <= 31; d++) if (App.isSolved(d)) solved++;
    const ov = H.el("div", { class: "credits", role: "dialog", "aria-label": "Abspann" });
    const roll = H.el("div", { class: "cr-roll" });
    const block = (role, ...names) => H.el("div", { class: "cr-block" }, H.el("small", { text: role }), ...names.map((n) => H.el("b", { text: n })));
    roll.append(
      H.el("div", { class: "cr-title" }, H.el("span", { text: "Utes Tiergehege" }), H.el("em", { text: "Ein Adventskalender in 31 Kapiteln" })),
      block("Gehege-Direktorin", "Ute"),
      block("Erzähler", "Kalle, das Kapibara"),
      block("Briefträger", "Bello"),
      block("Wachmann (früher Keksdieb)", "Rocky"),
      App.isSolved(17) ? block("Nachwuchs", ...Animals.BABIES.map((b) => b.name)) : null,
      block("Wintergäste", "Die Fledermäuse & die Meisen"),
      block("Besondere Gäste", "Der Nikolaus", "Der Weihnachtsmann", "Die Nachbarinnen vom Lindenweg"),
      found.length ? H.el("div", { class: "cr-block" }, H.el("small", { text: "Bewohnerinnen und Bewohner" }), H.el("div", { class: "cr-cast" }, ...found.map((v) => H.el("span", {}, H.el("b", { text: v.name }), " ", H.el("i", { text: Animals.SPECIES[v.sp].name }))))) : null,
      block("In Zahlen", `${solved} von 31 Kapiteln gelöst`, `${found.length} von ${Animals.TOTAL()} Tieren gefunden`, `${Zoo.ownedList().length} Dinge gebaut`),
      block("Idee, Geschichte & ganz viel Liebe", "Chris"),
      H.el("div", { class: "cr-end" }, H.el("b", { text: "Danke, dass du dabei warst." }), H.el("span", { text: "Frohes neues Jahr, Ute!" }), H.el("em", { text: "Das Gehege bleibt für dich geöffnet." })));
    const close = () => { ov.classList.add("out"); setTimeout(() => ov.remove(), 600); document.body.style.overflow = ""; };
    ov.append(H.el("div", { class: "cr-stars" }), roll, H.el("button", { class: "cr-skip", text: "✕", "aria-label": "Abspann schließen", title: "Schließen", onclick: close }));
    document.body.append(ov); document.body.style.overflow = "hidden";
    requestAnimationFrame(() => {
      const dist = roll.offsetHeight + innerHeight * 0.55;
      const anim = roll.animate([{ transform: `translateY(${innerHeight}px)` }, { transform: `translateY(${innerHeight * 0.5 - roll.offsetHeight + 60}px)` }], { duration: Math.max(26000, dist * 32), easing: "linear", fill: "forwards" });
      anim.onfinish = () => H.sfx.good();
    });
    H.sfx.jingle();
  }

  /* ================= Rockys Keks-Spur: jeden Tag ein versteckter Keks ================= */
  const COOKIE = `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3 a17 17 0 1 0 17 17 a6 6 0 0 1 -7 -6 a6 6 0 0 1 -6 -8 a6 6 0 0 1 -4 -3z" fill="#d9a05c" stroke="#a8743a" stroke-width="1.6"/><circle cx="13" cy="15" r="2.4" fill="#5a3b2e"/><circle cx="21" cy="24" r="2.6" fill="#5a3b2e"/><circle cx="12" cy="26" r="2" fill="#5a3b2e"/><circle cx="27" cy="31" r="1.8" fill="#5a3b2e"/><circle cx="18" cy="11" r="1.3" fill="#f3d9a8"/></svg>`;
  function hideCookie() {
    const d = dayNum(); if (d < 1 || d > 31 || st.cookies[dkey()]) return;
    document.querySelector(".keks")?.remove();
    const spots = ["#block-today .block-head h2", "#block-calendar .block-head h2", ".site-foot", "#today .today-card:nth-child(2)", "#today .today-card:nth-child(3)", "#block-zoo .block-head h2", `#calendar .door-wrap:nth-child(${1 + (seedOf(dkey()) % 24)})`, "#today .today-card:nth-child(1)"];
    const host = document.querySelector(spots[seedOf(dkey() + "k") % spots.length]); if (!host) return;
    if (getComputedStyle(host).position === "static") host.style.position = "relative";
    const k = H.el("button", { class: "keks", "aria-label": "Ein Keks", html: COOKIE, style: `--r:${(seedOf(dkey()) % 50) - 25}deg` });
    k.addEventListener("click", (e) => {
      e.stopPropagation(); if (st.cookies[dkey()]) return;
      st.cookies[dkey()] = 1; save();
      const r = k.getBoundingClientRect(); k.remove();
      H.burst(r.left + r.width / 2, r.top + r.height / 2, ["·", "✨"], 10, 40); H.sfx.pop();
      Zoo.addCoins(2, { x: r.left + r.width / 2, y: r.top });
      H.toast(App.isSolved(21) ? "Rocky hat dir einen Keks versteckt – als Entschuldigung. +2 Taler!" : "Gefunden: ein Keks aus Rockys geheimem Vorrat! +2 Taler.", 4200);
    });
    host.append(k);
  }

  /* ================= Nach Silvester: Gehege bleibt offen, kleiner Dankesgruß ================= */
  function thanks() {
    if (st.thanks || dayNum() < 32) return;
    whenFree(() => {
      if (st.thanks) return; st.thanks = true; save();
      const wrap = H.el("div", { class: "pola-wrap start-gift", role: "dialog" });
      wrap.append(H.el("div", { class: "sg-card" },
        H.el("div", { class: "sg-art", html: Animals.svg({ sp: "capy", col: 0, acc: "orange" }, { fit: true }) }),
        H.el("b", { class: "sg-title", text: "Danke, Ute!" }),
        H.el("p", { class: "sg-text", text: "31 Kapitel, ein Gehege voller glücklicher Tiere – und alles dank dir. Das Gehege bleibt für dich offen: Schau vorbei, wann immer du magst. Wir freuen uns jedes Mal." }),
        H.el("p", { class: "sg-sign", text: "Kalle & alle Tiere" }),
        H.el("button", { class: "btn btn-green", text: "Zum Gehege", onclick: () => { wrap.remove(); document.getElementById("block-zoo")?.scrollIntoView({ behavior: "smooth" }); } })));
      document.body.append(wrap); H.sfx.jingle();
    }, 2500);
  }

  /* ================= Start ================= */
  function init() {
    H = App.h;
    load();
    if (!Array.isArray(st.claimed)) { st.claimed = st.badges.slice(); save(); } // alte Abzeichen wurden schon bezahlt
    // Taler für Abzeichen gibt es jetzt automatisch – noch nicht abgeholte werden einmal gutgeschrieben
    { const open = st.badges.filter((id) => !st.claimed.includes(id)); if (open.length) { st.claimed.push(...open); save(); setTimeout(() => Zoo.addCoins(open.length * BADGE_COINS), 1500); } }
    // Spieluhr-Knopf
    const mb = H.el("button", { id: "music-toggle", class: "music-toggle" + (st.music ? "" : " off"), title: "Spieluhr an/aus", text: "♪" });
    mb.addEventListener("click", (e) => { e.stopPropagation(); music(!st.music); H.toast(st.music ? "Die Spieluhr spielt." : "Die Spieluhr ist aus."); });
    const icons = document.getElementById("nav-icons");
    const bb = H.el("button", { class: "nav-icon badge-btn", title: "Abzeichen", "aria-label": "Abzeichen", html: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="9" r="6" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8.5 13.5 7 22l5-3 5 3-1.5-8.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>` });
    bb.addEventListener("click", (e) => { e.stopPropagation(); openBadges(); });
    mb.classList.add("nav-icon"); mb.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V5l11-2v13" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="6" cy="18" r="3" fill="currentColor"/><circle cx="17" cy="16" r="3" fill="currentColor"/></svg>`;
    if (icons) icons.append(bb, mb); else document.body.append(mb);
    if (st.music) { const once = () => { music(true); document.removeEventListener("pointerdown", once); }; document.addEventListener("pointerdown", once); }
    wreath();
    renderToday();
    setInterval(renderChecks, 60000);
    checkBadges();
    setTimeout(randomEvent, 60000 + Math.random() * 60000); setInterval(randomEvent, 240000 + Math.random() * 120000);
    setTimeout(visitor, 8000); setInterval(visitor, 26000);
    if (!st.santa && App.isUnlocked(24) && dayNum() <= 31) setTimeout(santa, 9000);
    if (App.isSolved(23) && !st.xmasPhoto) whenFree(xmasPhoto, 6000);
    setTimeout(hideCookie, 3500);
    thanks();
    // Tag/Nacht regelmäßig aktualisieren
    let wasNight = isNight();
    setInterval(() => { if (isNight() !== wasNight) { wasNight = isNight(); Zoo.refresh(); Animals.refreshPens(); renderToday(); } }, 60000);
  }
  return { xmasPhoto, showXmasPhoto, hasXmasPhoto: () => !!st.xmasPhoto, credits, renderChecks, unclaimed, markUnclaimed, init, isNight, weather, decoratePen, track, checkBadges, renderToday, openBadges, badgeGrid, christmasShow, review, santa, BADGES, openWheel };
})();

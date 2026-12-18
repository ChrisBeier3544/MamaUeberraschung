/* =========================================================
   Animals – selbst gezeichnete, animierte SVG-Tiere,
   100 Varianten, Tierparade und das große Gehege
   ========================================================= */
const Animals = (() => {
  const f = (n) => Math.round(n * 10) / 10;
  const E = (cx, cy, rx, ry, fill, x = "") => `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" fill="${fill}" ${x}/>`;
  const C = (cx, cy, r, fill, x = "") => `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="${fill}" ${x}/>`;
  const RC = (x, y, w, h, r, fill, ex = "") => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${f(r)}" fill="${fill}" ${ex}/>`;
  const P = (d, fill, ex = "") => `<path d="${d}" fill="${fill}" ${ex}/>`;
  const S = (d, stroke, w, ex = "") => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${f(w)}"${ex.includes("stroke-linecap") ? "" : ' stroke-linecap="round"'} stroke-linejoin="round" ${ex}/>`;
  const eye = (x, y, r = 2.6) => C(x, y, r, "#2b1a10") + C(x + r * 0.35, y - r * 0.4, r * 0.4, "#fff");
  const blush = (x, y, rx = 4, ry = 2.5) => E(x, y, rx, ry, "#ff8fa3", 'opacity=".45"');
  const leg = (x, top, bot, w, fill, cls) => `<rect class="${cls}" x="${f(x - w / 2)}" y="${top}" width="${w}" height="${bot - top}" rx="${f(w / 2)}" fill="${fill}"/>`;

  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    const c = (v) => Math.max(0, Math.min(255, v + amt));
    return "#" + [c(n >> 16), c((n >> 8) & 255), c(n & 255)].map((v) => v.toString(16).padStart(2, "0")).join("");
  }
  // xs: [hinten-fern, hinten-nah, vorn-fern, vorn-nah] – diagonaler Gang
  const legs4 = (xs, top, bot, w, col) => {
    const far = shade(col, -22);
    return leg(xs[0], top, bot, w, far, "la") + leg(xs[2], top, bot, w, far, "lb") + leg(xs[1], top, bot, w, col, "lb") + leg(xs[3], top, bot, w, col, "la");
  };

  // Igel-Stacheln (einmal vorberechnet)
  const SPIKES = (() => {
    const pts = []; const N = 18, cx = 46, cy = 52, rx = 34, ry = 24;
    for (let k = 0; k <= N; k++) {
      const t = Math.PI * (0.97 - (k / N) * 0.94), s = k % 2 ? 1.3 : 1;
      pts.push(f(cx + rx * s * Math.cos(t)) + "," + f(cy - ry * s * Math.sin(t)));
    }
    pts.push(`${cx + rx},${cy + 8}`, `${cx - rx},${cy + 8}`);
    return pts.join(" ");
  })();
  const WOOL = (cx, cy, rx, ry, col) => {
    let s = E(cx, cy, rx, ry, col);
    for (let k = 0; k < 12; k++) { const a = (Math.PI * 2 * k) / 12; s += C(cx + Math.cos(a) * rx * 0.85, cy + Math.sin(a) * ry * 0.85, 9, col); }
    return s;
  };

  /* ---------- Die Tierarten ---------- */
  const SPECIES = {
    capy: {
      name: "Kapibara", plural: "Kapibaras", W: 120, H: 90, scale: 1.05, speed: 34,
      colors: [{ n: "braun", main: "#a8714a", dark: "#7d4f33", snout: "#6b4029" }, { n: "karamell", main: "#c99566", dark: "#9c6b45", snout: "#7d5236" }, { n: "gold", main: "#e2b04a", dark: "#b8862a", snout: "#94691b" }],
      draw: (c) => ({
        legs: legs4([30, 40, 76, 86], 62, 88, 9, c.dark),
        body: E(58, 58, 42, 25, c.main) + E(64, 46, 30, 9, "#fff", 'opacity=".09"') +
          RC(78, 32, 38, 36, 16, c.main) + E(86, 33, 6, 5, c.dark) + E(86, 34, 3, 2.5, "#d99b7a") +
          RC(102, 40, 15, 26, 10, c.snout) + E(112, 47, 1.6, 2.4, "#2b1a10") + eye(95, 46, 2.8) +
          S("M104 60 q4 3 9 0", "#2b1a10", 1.6) + blush(95, 58),
        a: { top: [94, 33], hr: 16, neck: [82, 64], ear: [86, 30], eye: [95, 46] },
      }),
    },
    waschbaer: {
      name: "Waschbär", plural: "Waschbären", W: 120, H: 90, scale: 0.95, speed: 46,
      colors: [{ n: "grau", main: "#8e8e96", belly: "#dcdce1", dark: "#3d3d45" }, { n: "silber", main: "#b4b4bc", belly: "#efeff3", dark: "#55555e" }],
      draw: (c) => ({
        legs: legs4([34, 44, 70, 80], 66, 88, 7, c.dark),
        body: `<g class="tl">` + S("M32 60 Q12 56 8 36", c.main, 12) + S("M32 60 Q12 56 8 36", c.dark, 12, 'stroke-dasharray="5 5" stroke-linecap="butt"') + `</g>` +
          E(57, 62, 30, 19, c.main) + E(60, 70, 20, 8, c.belly) +
          P("M80 44 L84 30 L92 40 Z", c.dark) + P("M83 41 L85 34 L89 40 Z", c.belly) +
          E(92, 52, 17, 15, c.main) + E(97, 58, 11, 7, c.belly) + E(96, 49, 13, 5.5, c.dark) +
          P("M104 51 Q120 56 104 62 Z", c.belly) + C(116, 56, 2.4, "#222") + C(98, 49, 2.6, "#fff") + eye(98, 49, 2) + blush(98, 60, 3.5, 2),
        a: { top: [90, 38], hr: 15, neck: [80, 64], ear: [86, 36], eye: [98, 49] },
      }),
    },
    katze: {
      name: "Katze", plural: "Katzen", W: 110, H: 85, scale: 0.9, speed: 44,
      colors: [
        { n: "rot getigert", main: "#e9a24f", belly: "#f6dcb7", dark: "#c46d24", tabby: 1 },
        { n: "schwarz", main: "#3b3638", belly: "#5a5355", dark: "#1f1b1c" },
        { n: "weiß", main: "#f5f1ec", belly: "#ffffff", dark: "#d4c9bd" },
        { n: "grau getigert", main: "#a2a5ad", belly: "#d6d8dc", dark: "#6d7078", tabby: 1 },
        { n: "dreifarbig", main: "#f5f1ec", belly: "#ffffff", dark: "#d4c9bd", calico: 1 },
      ],
      draw: (c) => ({
        legs: legs4([34, 41, 66, 73], 66, 83, 6, c.main),
        body: `<g class="tl">` + S("M30 62 Q8 58 12 34", c.main, 5) + `</g>` +
          E(52, 64, 25, 15, c.main) + E(55, 70, 16, 7, c.belly) +
          (c.tabby ? S("M44 51 l3 7 M52 50 l2 8 M60 51 l1 7", c.dark, 2.2) : "") +
          (c.calico ? E(46, 60, 10, 7, "#e9a24f") + E(62, 58, 7, 6, "#3b3638") : "") +
          P("M72 47 L74 30 L84 40 Z", c.main) + P("M75 43 L76 35 L81 40 Z", "#f4a6b5") +
          P("M84 40 L94 30 L96 47 Z", c.main) + P("M87 40 L93 34 L94 43 Z", "#f4a6b5") +
          E(84, 52, 15, 13, c.main) + (c.calico ? E(80, 46, 7, 6, "#e9a24f") : "") +
          E(92, 57, 6, 4, c.belly) + P("M95 53 l3 0 l-1.5 2 z", "#f07c95") +
          S("M96 57 l8 -1 M96 59 l8 2", c.dark === "#1f1b1c" ? "#8a8285" : "#8a6a55", 0.8) +
          E(88, 50, 2.4, 3, "#4a8a4a") + E(88.5, 50, 1, 2.4, "#1a1a1a") + C(89, 48.6, 0.7, "#fff") + blush(87, 58, 3, 2),
        a: { top: [84, 39], hr: 14, neck: [72, 63], ear: [92, 34], eye: [88, 50] },
      }),
    },
    hund: {
      name: "Hund", plural: "Hunde", W: 115, H: 88, scale: 0.95, speed: 52,
      colors: [
        { n: "golden", main: "#dca75e", belly: "#f2d6a6", snout: "#f2d6a6", ear: "#b9823d" },
        { n: "schoko", main: "#6b4029", belly: "#8a5a3b", snout: "#8a5a3b", ear: "#4e2d1b" },
        { n: "Dalmatiner", main: "#fafafa", belly: "#ffffff", snout: "#ffffff", ear: "#2b2b2b", spots: 1 },
        { n: "Mops-beige", main: "#e3c79d", belly: "#f0dcbc", snout: "#3a2c25", ear: "#3a2c25" },
      ],
      draw: (c) => ({
        legs: legs4([34, 42, 68, 76], 64, 86, 8, c.main),
        body: `<g class="tl">` + S("M30 56 Q20 48 22 36", c.main, 6) + `</g>` +
          E(54, 60, 28, 17, c.main) + E(56, 68, 18, 7, c.belly) +
          (c.spots ? C(42, 56, 3.5, "#2b2b2b") + C(56, 52, 2.6, "#2b2b2b") + C(64, 62, 3, "#2b2b2b") + C(48, 66, 2.2, "#2b2b2b") + C(70, 54, 2.2, "#2b2b2b") : "") +
          E(86, 46, 15, 14, c.main) + E(100, 52, 10, 7, c.snout) + C(109, 49, 3, "#2b1a10") +
          S("M100 57 q3 2 6 0", "#2b1a10", 1.2) + P("M78 36 Q68 42 72 60 Q81 60 83 40 Z", c.ear) +
          eye(89, 43, 2.6) + blush(92, 52, 3.5, 2),
        a: { top: [86, 32], hr: 15, neck: [74, 58], ear: [80, 36], eye: [89, 43] },
      }),
    },
    giraffe: {
      name: "Giraffe", plural: "Giraffen", W: 120, H: 150, scale: 1.05, speed: 40,
      colors: [{ n: "klassisch", main: "#f2c46b", dark: "#b8742a", snout: "#f7dfae" }, { n: "hell", main: "#f6dca4", dark: "#d29b55", snout: "#fbeed2" }],
      draw: (c) => ({
        legs: legs4([32, 40, 62, 70], 96, 148, 7, c.main),
        body: `<g class="tl">` + S("M22 84 Q15 98 18 112", c.main, 2.5) + C(18, 114, 3.4, c.dark) + `</g>` +
          E(48, 88, 28, 17, c.main) + P("M56 80 L70 86 L100 32 L88 24 Z", c.main) +
          E(38, 84, 6, 5, c.dark) + E(52, 82, 5, 4, c.dark) + E(46, 95, 5, 4, c.dark) + E(62, 92, 4, 4, c.dark) + E(28, 92, 4, 4, c.dark) +
          E(72, 70, 4, 3.5, c.dark) + E(80, 56, 3.6, 3, c.dark) + E(87, 42, 3, 2.6, c.dark) + S("M64 78 L92 28", c.dark, 3, 'opacity=".5"') +
          S("M93 18 L91 8", c.dark, 2.6) + S("M99 17 L99 7", c.dark, 2.6) + C(91, 7, 2.6, c.dark) + C(99, 6, 2.6, c.dark) +
          E(88, 20, 6, 2.6, c.main, 'transform="rotate(-20 88 20)"') +
          E(100, 25, 14, 9, c.main) + E(110, 29, 6.5, 5.5, c.snout) + C(113, 27, 1.2, "#2b1a10") + eye(100, 22, 2.3) + blush(101, 30, 3, 2),
        a: { top: [96, 16], hr: 11, neck: [80, 56], ear: [89, 19], eye: [100, 22] },
      }),
    },
    fuchs: {
      name: "Fuchs", plural: "Füchse", W: 120, H: 88, scale: 0.95, speed: 54,
      colors: [{ n: "rot", main: "#e9823a", belly: "#fff5ea", dark: "#4a2b1f" }, { n: "Polarfuchs", main: "#eef0f5", belly: "#ffffff", dark: "#8a8b96" }, { n: "silber", main: "#7d7f88", belly: "#e6e6ea", dark: "#2d2d33" }],
      draw: (c) => ({
        legs: legs4([36, 44, 68, 76], 64, 86, 6, c.dark),
        body: `<g class="tl">` + S("M34 58 Q12 62 6 42", c.main, 13) + C(6, 41, 6.4, "#fff") + `</g>` +
          E(56, 62, 28, 15, c.main) + E(60, 68, 18, 6, c.belly) +
          P("M77 45 L79 26 L88 38 Z", c.main) + P("M79 34 L79 27 L83 32 Z", c.dark) +
          P("M86 39 L96 27 L97 45 Z", c.main) + P("M92 31 L96 28 L96 34 Z", c.dark) +
          E(88, 50, 14, 12, c.main) + E(94, 56, 9, 6, c.belly) + P("M96 49 Q118 54 98 60 Z", c.belly) + C(113, 54, 2.4, "#2b1a10") +
          eye(92, 47, 2.3) + blush(92, 56, 3, 2),
        a: { top: [88, 37], hr: 13, neck: [76, 60], ear: [91, 33], eye: [92, 47] },
      }),
    },
    panda_rot: {
      name: "Roter Panda", plural: "Rote Pandas", W: 120, H: 88, scale: 0.9, speed: 42,
      colors: [{ n: "klassisch", main: "#c4512a", ring: "#e9915f", dark: "#3b1f17" }],
      draw: (c) => ({
        legs: legs4([34, 44, 70, 80], 66, 86, 7, c.dark),
        body: `<g class="tl">` + S("M32 60 Q12 56 8 36", c.main, 12) + S("M32 60 Q12 56 8 36", c.ring, 12, 'stroke-dasharray="5 6" stroke-linecap="butt"') + `</g>` +
          E(57, 62, 30, 18, c.main) + E(60, 72, 22, 7, c.dark) +
          P("M80 44 L83 30 L92 40 Z", "#fff") + P("M82 41 L84 34 L89 40 Z", c.dark) +
          E(92, 52, 17, 15, c.main) + E(100, 58, 9, 6, "#fff") + E(93, 56, 5, 4, "#fff") + E(96, 44, 4, 2.4, "#fff") +
          P("M104 53 Q116 57 104 62 Z", "#fff") + C(114, 57, 2.4, "#222") + eye(97, 49, 2.5) + S("M97 52 L95 62", c.dark, 2, 'opacity=".55"'),
        a: { top: [90, 38], hr: 15, neck: [80, 64], ear: [86, 36], eye: [97, 49] },
      }),
    },
    pinguin: {
      name: "Pinguin", plural: "Pinguine", W: 80, H: 100, scale: 0.85, speed: 30,
      colors: [{ n: "klassisch", main: "#2e3440", beak: "#f39c32" }, { n: "Kaiserpinguin", main: "#34404f", beak: "#f39c32", patch: 1 }],
      draw: (c) => ({
        legs: E(32, 96, 8, 3.5, c.beak, 'class="la"') + E(48, 96, 8, 3.5, c.beak, 'class="lb"'),
        body: E(40, 60, 24, 36, c.main) + E(45, 64, 16, 28, "#fff") + (c.patch ? E(53, 46, 5, 8, "#f6c544", 'opacity=".9"') : "") +
          `<g class="fl">` + E(25, 62, 6, 17, shade(c.main, -10), 'transform="rotate(12 25 62)"') + `</g>` +
          C(48, 36, 4.2, "#fff") + eye(49, 36, 2.4) + P("M58 38 L70 42 L58 46 Z", c.beak) + blush(52, 46, 3, 2),
        a: { top: [40, 25], hr: 17, neck: [44, 52], ear: [34, 30], eye: [49, 36] },
      }),
    },
    igel: {
      name: "Igel", plural: "Igel", W: 100, H: 72, scale: 0.85, speed: 26,
      colors: [{ n: "braun", spikes: "#7a5a3c", face: "#ecd0a6", nose: "#2b1a10" }, { n: "hell", spikes: "#cdb79c", face: "#fbeee0", nose: "#f08ea0" }],
      draw: (c) => ({
        legs: legs4([30, 38, 62, 70], 58, 70, 5, shade(c.face, -60)),
        body: `<polygon points="${SPIKES}" fill="${c.spikes}"/>` + E(46, 54, 32, 15, shade(c.spikes, 15)) +
          P("M66 42 Q96 50 92 58 Q80 66 64 60 Z", c.face) + C(92, 55, 2.6, c.nose) + C(72, 44, 3.2, shade(c.face, -30)) + eye(80, 50, 2.2) + blush(80, 57, 3, 2),
        a: { top: [72, 38], hr: 10, neck: [68, 60], ear: [72, 42], eye: [80, 50] },
      }),
    },
    hase: {
      name: "Hase", plural: "Hasen", W: 100, H: 90, scale: 0.85, speed: 48,
      colors: [{ n: "weiß", main: "#f7f4f0", belly: "#ffffff" }, { n: "braun", main: "#b08463", belly: "#e2c9b0" }, { n: "grau", main: "#9b9aa3", belly: "#d9d8de" }],
      draw: (c) => ({
        legs: E(38, 85, 12, 4, shade(c.main, -18), 'class="la"') + leg(68, 72, 88, 6, shade(c.main, -10), "lb"),
        body: `<g class="tl">` + C(26, 62, 7, "#fff") + `</g>` + E(50, 66, 24, 18, c.main) + E(56, 72, 13, 9, c.belly) +
          E(70, 26, 4.5, 15, c.main, 'transform="rotate(-12 70 26)"') + E(70, 26, 2, 11, "#f4a6b5", 'transform="rotate(-12 70 26)"') +
          E(80, 25, 4.5, 15, c.main, 'transform="rotate(10 80 25)"') + E(80, 25, 2, 11, "#f4a6b5", 'transform="rotate(10 80 25)"') +
          E(76, 50, 13, 12, c.main) + eye(80, 47, 2.4) + C(88, 52, 2, "#f07c95") + S("M86 55 q2 2 4 0", "#8a6a55", 1) + blush(80, 56, 3, 2),
        a: { top: [75, 39], hr: 12, neck: [66, 60], ear: [82, 14], eye: [80, 47] },
      }),
    },
    schaf: {
      name: "Schaf", plural: "Schafe", W: 115, H: 88, scale: 0.95, speed: 32,
      colors: [{ n: "weiß", wool: "#f6f4ef", face: "#3a3330" }, { n: "schwarz", wool: "#46403f", face: "#1f1b1c" }, { n: "creme", wool: "#efe1c6", face: "#6b5444" }],
      draw: (c) => ({
        legs: legs4([36, 44, 68, 76], 66, 86, 5, c.face),
        body: WOOL(54, 58, 28, 17, c.wool) + E(84, 50, 6, 3, c.face, 'transform="rotate(-25 84 50)"') +
          E(92, 56, 10, 13, c.face) + C(90, 44, 6.5, c.wool) + C(96, 45, 4.5, c.wool) + eye(95, 53, 2) + blush(96, 61, 2.5, 1.6),
        a: { top: [91, 40], hr: 11, neck: [82, 67], ear: [84, 47], eye: [95, 53] },
      }),
    },
    schwein: {
      name: "Schwein", plural: "Schweine", W: 110, H: 85, scale: 0.9, speed: 36,
      colors: [{ n: "rosa", main: "#f6b6c1", snout: "#f39aab", dark: "#e58598" }, { n: "gefleckt", main: "#f6c9cf", snout: "#f0a8b4", dark: "#e58598", spots: 1 }],
      draw: (c) => ({
        legs: legs4([34, 42, 64, 72], 66, 83, 7, c.main),
        body: `<g class="tl">` + S("M28 58 q-7 -3 -3 -8 q4 -3 3 3", c.dark, 2) + `</g>` +
          E(52, 62, 26, 19, c.main) + (c.spots ? E(44, 56, 7, 5, "#4a4244") + E(60, 66, 6, 4, "#4a4244") : "") +
          P("M76 46 L78 32 L88 42 Z", c.dark) + E(84, 56, 15, 14, c.main) + E(98, 60, 6, 7, c.snout) +
          E(97, 58, 1.2, 1.8, "#a5475d") + E(100, 62, 1.2, 1.8, "#a5475d") + eye(88, 51, 2.2) + blush(87, 61, 3.5, 2.2),
        a: { top: [84, 42], hr: 14, neck: [72, 66], ear: [81, 37], eye: [88, 51] },
      }),
    },
    elefant: {
      name: "Elefant", plural: "Elefanten", W: 130, H: 105, scale: 1.05, speed: 30,
      colors: [{ n: "grau", main: "#a7adba", ear: "#959bab" }, { n: "rosa", main: "#f3b8c8", ear: "#e89fb4" }],
      draw: (c) => ({
        legs: legs4([34, 48, 76, 90], 70, 103, 14, c.main),
        body: `<g class="tl">` + S("M24 54 Q18 62 20 72", shade(c.main, -40), 2) + `</g>` +
          E(58, 60, 36, 28, c.main) + C(98, 48, 20, c.main) + E(88, 52, 13, 18, c.ear) +
          S("M112 54 Q123 70 116 88", c.main, 9) + S("M106 62 Q112 70 118 66", "#fffaf0", 3) + eye(104, 42, 2.4) + blush(106, 52, 3.5, 2.2),
        a: { top: [98, 28], hr: 20, neck: [82, 70], ear: [88, 40], eye: [104, 42] },
      }),
    },
    otter: {
      name: "Otter", plural: "Otter", W: 120, H: 76, scale: 0.9, speed: 44,
      colors: [{ n: "braun", main: "#8b5e3c", belly: "#d9b48f" }, { n: "dunkel", main: "#5a3d2b", belly: "#b38d6a" }],
      draw: (c) => ({
        legs: legs4([34, 42, 74, 82], 64, 74, 6, shade(c.main, -10)),
        body: `<g class="tl">` + P("M30 62 Q10 64 2 70 Q14 72 32 70 Z", c.main) + `</g>` +
          E(56, 60, 32, 13, c.main) + E(62, 66, 22, 6, c.belly) + C(88, 43, 3, c.main) +
          E(94, 52, 12, 11, c.main) + E(102, 56, 7, 5, c.belly) + E(108, 53, 2.4, 1.8, "#2b1a10") +
          S("M104 57 l8 -1 M104 59 l8 2", "#6b4a35", 0.7) + eye(97, 50, 2.2) + blush(98, 58, 2.6, 1.6),
        a: { top: [93, 41], hr: 12, neck: [84, 60], ear: [88, 42], eye: [97, 50] },
      }),
    },
    ente: {
      name: "Ente", plural: "Enten", W: 90, H: 85, scale: 0.8, speed: 32,
      colors: [{ n: "gelb", main: "#ffd84d", wing: "#f3c22a", head: "#ffd84d" }, { n: "weiß", main: "#fafafa", wing: "#e9e9e9", head: "#fafafa" }, { n: "Stockente", main: "#b9a184", wing: "#8a7560", head: "#2f7d4f", ring: 1 }],
      draw: (c) => ({
        legs: `<g class="la">` + RC(39, 68, 3, 13, 1.5, "#f39c32") + E(43, 82, 6, 2.5, "#f39c32") + `</g><g class="lb">` + RC(48, 68, 3, 13, 1.5, "#e8892a") + E(52, 82, 6, 2.5, "#e8892a") + `</g>`,
        body: P("M18 56 L32 50 L32 66 Z", c.main) + E(44, 62, 26, 17, c.main) + E(40, 60, 14, 9, c.wing) +
          C(66, 38, 13, c.head) + (c.ring ? S("M58 49 Q66 53 74 48", "#fff", 2.4) : "") +
          E(80, 42, 8, 4, "#f39c32") + eye(70, 35, 2.2) + blush(70, 44, 3, 2),
        a: { top: [66, 26], hr: 13, neck: [62, 51], ear: [60, 30], eye: [70, 35] },
      }),
    },
    baer: {
      name: "Bär", plural: "Bären", W: 120, H: 92, scale: 1, speed: 38,
      colors: [
        { n: "braun", main: "#8b5a3c", snout: "#c49a74", legs: "#7a4d32", ear: "#c49a74" },
        { n: "Eisbär", main: "#f4f1ea", snout: "#ffffff", legs: "#e6e1d6", ear: "#e0d9cb" },
        { n: "Pandabär", main: "#f7f7f5", snout: "#ffffff", legs: "#2b2b2e", ear: "#2b2b2e", panda: 1 },
        { n: "Schwarzbär", main: "#2f2a2a", snout: "#a88b70", legs: "#241f1f", ear: "#4a4242" },
      ],
      draw: (c) => ({
        legs: legs4([34, 46, 70, 82], 64, 90, 11, c.legs),
        body: C(24, 54, 5, c.main) + E(56, 58, 34, 24, c.main) + (c.panda ? P("M64 36 Q80 40 82 60 L70 70 Q62 52 52 40 Z", "#2b2b2e") : "") +
          C(84, 30, 6.5, c.ear) + C(94, 44, 17, c.main) + C(84, 30, 3, c.panda ? "#555" : shade(c.snout, -20)) +
          E(106, 50, 9, 7, c.snout) + E(112, 46.5, 3, 2.4, "#2b1a10") + S("M106 55 q3 2 6 -0.5", "#2b1a10", 1.2) +
          (c.panda ? E(98, 41, 5, 4, "#2b2b2e", 'transform="rotate(-25 98 41)"') + C(98.6, 40.2, 1.7, "#fff") + C(99, 39.6, 0.7, "#2b1a10") : eye(98, 40, 2.4)) + blush(100, 52, 3.5, 2),
        a: { top: [94, 27], hr: 17, neck: [80, 60], ear: [84, 28], eye: [98, 40] },
      }),
    },
  };

  /* ---------- Accessoires ---------- */
  const ACC_NAME = { sternkrone: "mit Sternenkrone", muetze: "mit Weihnachtsmütze", schal: "mit Schal", schleife: "mit Schleife", brille: "mit Brille", krone: "mit Krone", geweih: "mit Rentiergeweih", blume: "mit Blume", fliege: "mit Fliege", orange: "mit Mandarine auf dem Kopf" };
  /* ---------- Tierpaket "Neue Album-Seiten" (ab 15.12.): sieben neue Arten ---------- */
  Object.assign(SPECIES, {
    rentier: { name: "Rentier", plural: "Rentiere", W: 110, H: 100, scale: 1, speed: 40,
      colors: [{ n: "haselnuss", main: "#a8714a", belly: "#e8d2b4", dark: "#7a4e32" }, { n: "schoko", main: "#6b4a35", belly: "#c9a986", dark: "#4a3122" }, { n: "schneeweiß", main: "#f1ede6", belly: "#ffffff", dark: "#c9bfb0" }],
      draw: (c) => ({
        legs: legs4([32, 40, 62, 70], 70, 97, 5.5, c.dark),
        body: C(24, 58, 5, c.belly) + E(48, 62, 28, 15, c.main) + E(50, 68, 16, 7, c.belly) + P("M66 56 Q72 40 78 34 L88 40 Q80 52 74 62Z", c.main) +
          S("M78 30 Q72 18 66 12 M72 20 Q66 18 62 20 M70 15 Q71 8 76 5", c.dark, 3) + S("M88 29 Q94 17 100 11 M94 19 Q100 17 104 19 M97 14 Q96 7 91 4", c.dark, 3) +
          C(66, 12, 2.4, "#fff") + C(76, 5, 2.2, "#fff") + C(100, 11, 2.4, "#fff") + C(91, 4, 2.2, "#fff") +
          E(74, 31, 5, 3, c.main, 'transform="rotate(-30 74 31)"') + E(93, 31, 5, 3, c.main, 'transform="rotate(30 93 31)"') +
          E(84, 40, 12, 10, c.main) + E(93, 46, 7, 5.5, c.belly) + C(99, 44, 3.4, "#d93a4a") + C(98, 43, 1, "#fff", 'opacity=".8"') + eye(86, 38, 2.4) + blush(86, 46, 3, 2),
        a: { top: [83, 31], hr: 11, neck: [74, 52], ear: [74, 30], eye: [86, 38] } }) },
    eule: { name: "Eule", plural: "Eulen", W: 90, H: 95, scale: 0.85, speed: 30,
      colors: [{ n: "Schneeeule", main: "#f4f2ee", belly: "#ffffff", dark: "#b9b4ab", spots: 1 }, { n: "Waldkauz", main: "#9c7354", belly: "#e8d4b8", dark: "#6e4f38" }, { n: "grau", main: "#9a9aa3", belly: "#e1e1e6", dark: "#6d6d76" }],
      draw: (c) => ({
        legs: P("M34 88 l-4 5 h5 l2 -3 l2 3 h5 l-4 -5z", "#f2a33a", 'class="la"') + P("M52 88 l-4 5 h5 l2 -3 l2 3 h5 l-4 -5z", "#f2a33a", 'class="lb"'),
        body: E(45, 60, 27, 30, c.main) + E(45, 68, 17, 20, c.belly) + [[38, 62], [52, 62], [45, 70], [38, 78], [52, 78]].map(([x, y]) => S(`M${x - 3} ${y} q3 3 6 0`, c.dark, 1.4)).join("") +
          (c.spots ? [[30, 50], [60, 48], [26, 66], [64, 70], [36, 38], [55, 36]].map(([x, y]) => C(x, y, 1.6, c.dark)).join("") : "") +
          E(19, 64, 7, 15, c.dark, 'transform="rotate(10 19 64)"') + E(71, 64, 7, 15, c.dark, 'transform="rotate(-10 71 64)"') +
          P("M27 33 Q24 24 27 21 Q32 26 35 31Z", c.dark) + P("M63 33 Q66 24 63 21 Q58 26 55 31Z", c.dark) +
          C(35, 42, 10, "#fff") + C(55, 42, 10, "#fff") + C(35, 42, 6.5, "#f2b632") + C(55, 42, 6.5, "#f2b632") + C(35, 42, 3.4, "#2b1a10") + C(55, 42, 3.4, "#2b1a10") + C(36.5, 40.5, 1.3, "#fff") + C(56.5, 40.5, 1.3, "#fff") +
          P("M42 50 L48 50 L45 56Z", "#f2a33a") + blush(28, 52, 3.5, 2) + blush(62, 52, 3.5, 2),
        a: { top: [45, 30], hr: 14, neck: [45, 58], ear: [24, 22], eye: [55, 42] } }) },
    hoernchen: { name: "Eichhörnchen", plural: "Eichhörnchen", W: 100, H: 95, scale: 0.8, speed: 50,
      colors: [{ n: "rot", main: "#d9732f", belly: "#fbe8d2", dark: "#a8521d" }, { n: "dunkelbraun", main: "#7a4b2e", belly: "#e9d3bc", dark: "#55331f" }, { n: "grau", main: "#8f8f97", belly: "#efeff2", dark: "#66666e" }],
      draw: (c) => ({
        legs: E(46, 88, 11, 4.5, c.dark, 'class="la"') + E(64, 88, 6, 3.5, c.dark, 'class="lb"'),
        body: `<g class="tl">` + P("M44 82 C10 84 6 52 18 34 C26 20 44 16 46 30 C48 40 36 40 32 34 C26 46 28 64 46 70Z", c.main) + S("M40 76 C20 74 16 54 22 40", shade(c.main, 22), 3) + `</g>` +
          E(55, 68, 15, 18, c.main) + E(60, 72, 9, 12, c.belly) + C(66, 42, 13, c.main) + E(72, 48, 7, 5.5, c.belly) +
          P("M58 32 L56 18 L64 28Z", c.main) + P("M57 22 L56 15 L59 19Z", c.dark) + P("M72 30 L76 17 L77 30Z", c.main) + P("M75 22 L77 14 L78 21Z", c.dark) +
          eye(69, 39, 2.5) + C(79, 46, 2, "#3a2418") + S("M74 51 q2 2 4 0", "#6a4632", 1) + blush(70, 50, 3, 2) +
          E(72, 62, 6, 7, "#9b6a3e") + P("M67 57 q5 -5 10 0z", "#6e4a2b") + E(64, 63, 4, 3, c.main) + E(78, 64, 4, 3, c.main),
        a: { top: [66, 30], hr: 12, neck: [62, 54], ear: [72, 24], eye: [69, 39] } }) },
    alpaka: { name: "Alpaka", plural: "Alpakas", W: 100, H: 110, scale: 0.95, speed: 34,
      colors: [{ n: "creme", main: "#f2e6cf", belly: "#fbf5ea", dark: "#c9b48f" }, { n: "karamell", main: "#d6a46b", belly: "#ecd0a8", dark: "#a97a45" }, { n: "schoko", main: "#7a5540", belly: "#a98269", dark: "#56392a" }],
      draw: (c) => ({
        legs: legs4([28, 36, 54, 62], 80, 107, 6, c.dark),
        body: [[26, 70], [36, 64], [48, 64], [58, 70], [30, 80], [44, 82], [56, 80]].map(([x, y]) => C(x, y, 10, c.main)).join("") + C(18, 70, 6, c.main) +
          [[64, 62], [66, 52], [68, 42], [70, 34]].map(([x, y]) => C(x, y, 8.5, c.main)).join("") +
          E(76, 26, 11, 13, c.main) + E(84, 32, 6.5, 5.5, c.belly) +
          E(68, 9, 3.2, 8, c.main, 'transform="rotate(-14 68 9)"') + E(80, 8, 3.2, 8, c.main, 'transform="rotate(12 80 8)"') + E(68, 9, 1.4, 5.5, "#f0b7c0", 'transform="rotate(-14 68 9)"') + E(80, 8, 1.4, 5.5, "#f0b7c0", 'transform="rotate(12 80 8)"') +
          C(70, 15, 5.5, c.belly) + C(76, 13, 5.5, c.belly) + C(82, 16, 5, c.belly) +
          eye(80, 25, 2.5) + E(88, 31, 1.6, 1.2, "#3a2a24") + S("M84 35 q2.5 2 5 0", "#5a4a44", 1.1) + blush(81, 33, 3, 2),
        a: { top: [76, 14], hr: 11, neck: [68, 44], ear: [80, 2], eye: [80, 25] } }) },
    faultier: { name: "Faultier", plural: "Faultiere", W: 110, H: 95, scale: 0.85, speed: 12,
      colors: [{ n: "hellbraun", main: "#b59273", belly: "#e9d9c4", dark: "#7f6247", mask: "#5a4232" }, { n: "zimt", main: "#a0704a", belly: "#e2c6a4", dark: "#6e4b30", mask: "#4a3122" }],
      draw: (c) => ({
        legs: S("M40 74 q-6 10 -2 18", c.dark, 6, 'class="la"') + S("M66 74 q6 10 2 18", c.dark, 6, 'class="lb"') + S("M36 92 l-3 3 M38 92 l0 4 M40 92 l3 3", "#3a2a24", 1.4) + S("M66 92 l-3 3 M68 92 l0 4 M70 92 l3 3", "#3a2a24", 1.4),
        body: E(53, 62, 26, 22, c.main) + E(55, 66, 15, 14, c.belly) + S("M30 56 q-10 -12 -6 -28", c.main, 7) + S("M24 28 l-3 -4 M24 28 l0 -5 M24 28 l3 -4", "#3a2a24", 1.4) +
          C(76, 40, 18, c.main) + E(79, 43, 14, 11.5, c.belly) + E(71, 40, 6, 3.6, c.mask, 'transform="rotate(-18 71 40)"') + E(87, 40, 6, 3.6, c.mask, 'transform="rotate(18 87 40)"') +
          eye(71.5, 40, 2) + eye(86.5, 40, 2) + E(79, 47, 3.6, 2.6, "#3a2a24") + S("M73 51 q6 5 12 0", "#5a4232", 1.4) + blush(68, 48, 3, 2) + blush(90, 48, 3, 2),
        a: { top: [76, 23], hr: 15, neck: [68, 56], ear: [86, 26], eye: [86.5, 40] } }) },
    kroete: { name: "Schildkröte", plural: "Schildkröten", W: 110, H: 72, scale: 0.8, speed: 10,
      colors: [{ n: "waldgrün", main: "#6faa6a", shell: "#4f8a55", rim: "#3d6e44", skin: "#9ccf86" }, { n: "sandgelb", main: "#d9b86a", shell: "#b8913f", rim: "#8f6a24", skin: "#e8d39a" }],
      draw: (c) => ({
        legs: E(30, 64, 7, 5, c.skin, 'class="la"') + E(70, 64, 7, 5, c.skin, 'class="lb"') + E(42, 66, 6, 4.5, shade(c.skin, -18), 'class="lb"') + E(60, 66, 6, 4.5, shade(c.skin, -18), 'class="la"'),
        body: P("M14 58 L22 56 Q20 54 14 58Z", c.skin) + P("M18 58 Q22 22 52 20 Q82 22 86 58Z", c.shell) + P("M18 58 Q52 64 86 58 L86 61 Q52 68 18 61Z", c.rim) +
          P("M44 30 L60 30 L66 42 L58 54 L46 54 L38 42Z", c.main) + S("M44 30 L36 24 M60 30 L68 24 M38 42 L22 44 M66 42 L82 44 M46 54 L40 60 M58 54 L64 60", c.rim, 1.6) + C(50, 26, 2, "#fff", 'opacity=".4"') +
          E(94, 46, 10, 9, c.skin) + P("M84 50 Q88 58 94 54", c.skin) + eye(98, 43, 2.3) + S("M96 50 q3 2 6 0", "#3d6e44", 1.1) + blush(99, 48, 2.5, 1.6),
        a: { top: [94, 37], hr: 9, neck: [86, 52], ear: [94, 38], eye: [98, 43] } }) },
    maus: { name: "Maus", plural: "Mäuse", W: 90, H: 70, scale: 0.6, speed: 60,
      colors: [{ n: "grau", main: "#a8a9b1", belly: "#e4e4e8" }, { n: "weiß", main: "#f5f3ef", belly: "#ffffff" }, { n: "braun", main: "#a37a5a", belly: "#e4cdb4" }],
      draw: (c) => ({
        legs: E(36, 65, 6, 3, shade(c.main, -20), 'class="la"') + E(54, 65, 6, 3, shade(c.main, -20), 'class="lb"'),
        body: S("M22 56 C6 56 6 40 16 38 C24 36 24 46 18 46", "#f0a8b4", 2.2) + E(42, 52, 22, 15, c.main) + E(46, 57, 12, 7, c.belly) +
          C(56, 26, 11, c.main) + C(56, 26, 7, "#f4b8c4") + C(72, 30, 9, c.main) + C(72, 30, 5.5, "#f4b8c4") +
          E(66, 44, 13, 11, c.main) + eye(68, 41, 2.4) + C(79, 46, 2.4, "#f07c95") + S("M74 47 l7 -2 M74 49 l7 1", "#8a8a92", 0.8) + blush(68, 49, 3, 2),
        a: { top: [64, 33], hr: 10, neck: [58, 52], ear: [72, 22], eye: [68, 41] } }) },
  });

  const ACCS = ["", "muetze", "schal", "schleife", "brille", "krone", "geweih", "blume", "fliege"];
  const ACC_COLORS = ["#e85d75", "#3f9e6e", "#4f7fe0", "#f39c32", "#9b5fd0"];

  function acc(type, a, col = "#e85d75") {
    if (!type) return "";
    const s = a.hr / 15;
    const [tx, ty] = a.top, [ex, ey] = a.eye, [nx, ny] = a.neck, [kx, ky] = a.ear;
    const X = (d) => f(tx + d * s), Y = (d) => f(ty + d * s);
    switch (type) {
      case "sternkrone": {
        const star = (cx, cy, R, fill) => { let p = ""; for (let k = 0; k < 10; k++) { const ang = -Math.PI / 2 + (k * Math.PI) / 5, rr = k % 2 ? R * 0.45 : R; p += `${k ? "L" : "M"}${f(cx + Math.cos(ang) * rr)} ${f(cy + Math.sin(ang) * rr)} `; } return `<path d="${p}Z" fill="${fill}" stroke="#fff6c9" stroke-width="${f(0.8 * s)}" stroke-linejoin="round"/>`; };
        return `<ellipse cx="${X(0)}" cy="${Y(-7)}" rx="${f(13 * s)}" ry="${f(3.6 * s)}" fill="none" stroke="#fff3b0" stroke-width="${f(2.4 * s)}" opacity=".95"/>` +
          `<ellipse cx="${X(0)}" cy="${Y(-7)}" rx="${f(13 * s)}" ry="${f(3.6 * s)}" fill="none" stroke="#ffd84d" stroke-width="${f(1 * s)}"/>` +
          star(tx, ty - 17 * s, 7 * s, "#ffe680") + star(tx - 11 * s, ty - 12 * s, 3 * s, "#bfe9ff") + star(tx + 11 * s, ty - 12 * s, 3 * s, "#ffc2e0");
      }
      case "muetze":
        return P(`M${X(-11)} ${Y(3)} L${X(11)} ${Y(3)} Q${X(2)} ${Y(-12)} ${X(-15)} ${Y(-19)} Z`, "#d93a4a") + RC(tx - 12 * s, ty - 1 * s, 24 * s, 6 * s, 3 * s, "#fff") + C(tx - 15 * s, ty - 19 * s, 3.6 * s, "#fff");
      case "krone":
        return `<polygon points="${X(-9)},${Y(2)} ${X(-9)},${Y(-7)} ${X(-4.5)},${Y(-2)} ${X(0)},${Y(-10)} ${X(4.5)},${Y(-2)} ${X(9)},${Y(-7)} ${X(9)},${Y(2)}" fill="#f6c544" stroke="#d49b16" stroke-width="${f(s)}" stroke-linejoin="round"/>` + C(tx, ty - 10 * s, 1.7 * s, "#e85d75") + C(tx - 9 * s, ty - 7 * s, 1.3 * s, "#4f7fe0") + C(tx + 9 * s, ty - 7 * s, 1.3 * s, "#4f7fe0");
      case "geweih":
        return S(`M${X(-3)} ${Y(2)} Q${X(-6)} ${Y(-8)} ${X(-12)} ${Y(-15)} M${X(-6)} ${Y(-6)} L${X(-13)} ${Y(-6)} M${X(-9)} ${Y(-11)} L${X(-8)} ${Y(-18)}`, "#8a5a3b", 2.4 * s) +
          S(`M${X(3)} ${Y(2)} Q${X(6)} ${Y(-8)} ${X(12)} ${Y(-15)} M${X(6)} ${Y(-6)} L${X(13)} ${Y(-6)} M${X(9)} ${Y(-11)} L${X(8)} ${Y(-18)}`, "#9c6b45", 2.4 * s);
      case "schleife":
        return P(`M${f(kx)} ${f(ky)} L${f(kx - 7 * s)} ${f(ky - 5 * s)} L${f(kx - 7 * s)} ${f(ky + 5 * s)} Z M${f(kx)} ${f(ky)} L${f(kx + 7 * s)} ${f(ky - 5 * s)} L${f(kx + 7 * s)} ${f(ky + 5 * s)} Z`, col) + C(kx, ky, 2.2 * s, shade(col, -40));
      case "blume": {
        let o = "";
        for (let k = 0; k < 5; k++) { const an = (Math.PI * 2 * k) / 5; o += C(kx + Math.cos(an) * 3.4 * s, ky + Math.sin(an) * 3.4 * s, 2.8 * s, col); }
        return o + C(kx, ky, 2.4 * s, "#ffd84d");
      }
      case "brille":
        return `<circle cx="${f(ex)}" cy="${f(ey)}" r="${f(4.8 * s)}" fill="rgba(255,255,255,.25)" stroke="#2b2b2b" stroke-width="${f(1.4 * s)}"/>` + S(`M${f(ex - 4.8 * s)} ${f(ey - 1 * s)} L${f(ex - 13 * s)} ${f(ey - 3 * s)}`, "#2b2b2b", 1.2 * s);
      case "schal":
        return RC(nx - 6 * s, ny - 1 * s, 6 * s, 16 * s, 3 * s, shade(col, -25)) + RC(nx - 11 * s, ny - 5 * s, 22 * s, 8 * s, 4 * s, col) + RC(nx - 9 * s, ny - 2.5 * s, 18 * s, 1.8 * s, 1, "#fff", 'opacity=".55"') + RC(nx - 6 * s, ny + 11 * s, 6 * s, 2 * s, 1, "#fff", 'opacity=".6"');
      case "fliege":
        return P(`M${f(nx)} ${f(ny)} L${f(nx - 6 * s)} ${f(ny - 4 * s)} L${f(nx - 6 * s)} ${f(ny + 4 * s)} Z M${f(nx)} ${f(ny)} L${f(nx + 6 * s)} ${f(ny - 4 * s)} L${f(nx + 6 * s)} ${f(ny + 4 * s)} Z`, col) + C(nx, ny, 1.8 * s, shade(col, -40));
      case "postmuetze":
        return RC(tx - 12 * s, ty - 7 * s, 24 * s, 10 * s, 4 * s, "#2f5fa8") + RC(tx - 12 * s, ty + 0.5 * s, 24 * s, 3 * s, 1.5 * s, "#ffd84d") +
          P(`M${X(6)} ${Y(3)} q${f(9 * s)} ${f(0)} ${f(15 * s)} ${f(5 * s)} l${f(-15 * s)} ${f(-1 * s)}z`, "#1f3f78") + C(tx - 2 * s, ty - 2 * s, 2.4 * s, "#ffd84d");
      case "orange":
        return C(tx, ty - 6 * s, 7.5 * s, "#ff9f1c") + C(tx - 2.5 * s, ty - 8.5 * s, 2 * s, "#ffc46b") + P(`M${X(0)} ${Y(-13)} q${f(4 * s)} ${f(-5 * s)} ${f(8 * s)} ${f(-1 * s)} q${f(-4 * s)} ${f(2 * s)} ${f(-8 * s)} ${f(1 * s)}z`, "#4caf50");
    }
    return "";
  }

  /* ---------- 100 Varianten ---------- */
  const QUOTA = { capy: 9, waschbaer: 7, katze: 8, hund: 8, giraffe: 5, fuchs: 6, panda_rot: 5, pinguin: 6, igel: 5, hase: 6, schaf: 6, schwein: 5, elefant: 5, otter: 6, ente: 6, baer: 7 };
  const NAMES = ("Kalle Mimi Rocky Bello Frieda Paul Luna Oskar Emma Bruno Lotta Max Fritzi Hugo Nala Theo Paula Krümel Pünktchen Wilma Otto Ella Socke Flocke Balu Mia Henri Lilli Rudi Greta " +
    "Schnuffel Mocca Tilda Karl Pippa Bobby Hanni Nanni Zimt Keks Muffin Toffee Pepper Ida Anton Fiete Merle Smilla Jakob Lenny Berta Erna Gustav Rosi Hilde Elvis Dotty Tiger Puschel Bonnie " +
    "Clyde Wuschel Sternchen Dante Fanny Leo Lola Mats Nele Ole Pia Rosa Sam Tessa Uli Vicky Willi Xaver Yuki Zora Benno Carla Dora Egon Fussel Gisela Hector Ingo Juli Kiki Lumpi Moritz " +
    "Nugget Olga Pommes Quark Rübe Sissi Trudi Vroni Wanda").split(" ");
  const VARIANTS = [];
  Object.keys(QUOTA).forEach((key, si) => {
    const sp = SPECIES[key];
    const list = key === "capy" ? ["orange", ...ACCS] : ACCS;
    for (let i = 0; i < QUOTA[key]; i++) {
      const id = VARIANTS.length;
      VARIANTS.push({ id, sp: key, col: i % sp.colors.length, acc: list[(i + si) % list.length], accColor: ACC_COLORS[(i * 3 + si) % ACC_COLORS.length], name: NAMES[id] });
    }
  });
  /* ---------- Seltenheit ---------- */
  // w = Gewicht beim Auftauchen. Noch nicht gefundene Tiere zählen UNFOUND_BOOST-fach,
  // damit auch die legendären bis Weihnachten erreichbar bleiben.
  const RARITY = {
    haeufig: { label: "Häufig", w: 10 },
    selten: { label: "Selten", w: 3.5 },
    sehrselten: { label: "Sehr selten", w: 1.2 },
    legendaer: { label: "Legendär", w: 0.5 },
    mythisch: { label: "Mythisch", w: 0 }, // erscheinen nie zufällig, nur an ihrem Tag
  };
  const UNFOUND_BOOST = 4;
  const nth = (sp, i) => VARIANTS.filter((v) => v.sp === sp)[i];
  [[nth("capy", 8), 2], [nth("elefant", 4), 1], [nth("baer", 6), 2], [nth("otter", 5), 1], [nth("pinguin", 5), 1]].forEach(([v, col]) => { v.col = col; v.acc = "krone"; v.rarity = "legendaer"; });
  // Mythisch: drei Tiere mit eigener Fellfarbe und Sternenkrone – nur an einem einzigen Tag zu finden
  const MYTHS = [
    [nth("fuchs", 5), 6, "Aurora", "der Polarlicht-Fuchs", { n: "Polarlicht", main: "#bfe6ff", belly: "#ffffff", dark: "#4f6fd0" }],
    [nth("hase", 5), 17, "Selene", "der Mondhase", { n: "Mondschein", main: "#e7ddff", belly: "#ffffff" }],
    [nth("katze", 7), 23, "Stella", "die Sternenkatze", { n: "Sternenstaub", main: "#34407e", belly: "#6a78cf", dark: "#1d2457" }],
  ];
  MYTHS.forEach(([v, day, name, title, colObj]) => Object.assign(v, { rarity: "mythisch", acc: "sternkrone", only: day, name, title, colObj }));
  // besondere Fellfarben landen bevorzugt in "sehr selten"
  const SPECIAL = { capy: [2], elefant: [1], fuchs: [1], pinguin: [1], igel: [1], baer: [1, 2], schaf: [1], ente: [2], katze: [4], hund: [2] };
  let rs = 77;
  const rr = () => (rs = (rs * 16807) % 2147483647) / 2147483647;
  VARIANTS.filter((v) => !v.rarity)
    .map((v) => ({ v, k: (SPECIAL[v.sp] && SPECIAL[v.sp].includes(v.col) ? 0 : 1) + rr() }))
    .sort((a, b) => a.k - b.k)
    .forEach(({ v }, i) => (v.rarity = i < 12 ? "sehrselten" : i < 37 ? "selten" : "haeufig"));
  /* ---------- Einzugs-Wellen: manche Tiere erst ab einem Tag im Dezember ---------- */
  // day 0 = von Anfang an. Die Tiere einer Welle erkennt man an ihrem Accessoire.
  const WAVES = [
    { day: 0 },
    { day: 6, acc: "muetze", msg: "Zum Nikolaus sind neue Tiere eingezogen – alle mit Weihnachtsmütze! Halt die Augen offen." },
    { day: 13, acc: "geweih", msg: "Neue Tiere sind eingezogen: alle mit Rentiergeweih! Sie laufen ab jetzt über die Seite." },
    { day: 20, acc: "krone", msg: "Kurz vor Weihnachten kommen die Majestäten: Neue Tiere mit Krone sind eingezogen!" },
  ];
  VARIANTS.forEach((v) => { const w = WAVES.find((x) => x.acc === v.acc); v.from = w ? w.day : 0; });
  // die fünf legendären verteilen sich über den Monat
  nth("capy", 8).from = 6; nth("elefant", 4).from = 13; nth("baer", 6).from = 20; nth("otter", 5).from = 1; nth("pinguin", 5).from = 27;
  const decDay = () => { const n = new Date(); return typeof CONFIG !== "undefined" && n.getFullYear() === CONFIG.year && n.getMonth() === 11 ? n.getDate() : 0; };
  const available = (v) => (v.only ? decDay() === v.only : v.from === 0 || App.isUnlocked(v.from));

  // Tierpaket: 28 neue Tiere, ziehen mit der Album-Lieferung am 15.12. ein
  const PACK_QUOTA = { rentier: 5, eule: 4, hoernchen: 4, alpaka: 5, faultier: 3, kroete: 3, maus: 4 };
  const PACK_NAMES = "Rudolf Komet Blitz Donner Tänzer Hedwig Udo Eulalia Kauzi Flitz Hazel Pinsel Buschi Paco Wolke Fluffi Pablo Pancho Schlummi Gemach Lenz Kassiopeia Turbo Shelly Pieps Fips Emmentaler Mausi".split(" ");
  const PACK_ACC = ["", "schal", "muetze", "schleife", "blume", "fliege", "brille"], PACK_RAR = ["haeufig", "selten", "haeufig", "sehrselten", "selten"], PACK_DAY = 15;
  { let ni = 0; Object.keys(PACK_QUOTA).forEach((key, si) => { const sp = SPECIES[key]; for (let i = 0; i < PACK_QUOTA[key]; i++) VARIANTS.push({ id: VARIANTS.length, sp: key, col: i % sp.colors.length, acc: PACK_ACC[(i * 3 + si) % PACK_ACC.length], accColor: ACC_COLORS[(i * 2 + si) % ACC_COLORS.length], name: PACK_NAMES[ni++], rarity: PACK_RAR[i], from: PACK_DAY, pack: true }); }); }
  // nach und nach einziehen: am 15.12. von jeder Art eins, danach bis zum 30.12. täglich ein bis zwei (seltene eher später)
  {
    const pack = VARIANTS.filter((v) => v.pack), byIdx = (v) => pack.filter((x) => x.sp === v.sp).indexOf(v);
    const RANK = { haeufig: 0, selten: 1, sehrselten: 2 };
    const first = Object.keys(PACK_QUOTA).map((sp) => pack.find((v) => v.sp === sp));
    const rest = pack.filter((v) => !first.includes(v)).sort((a, b) => RANK[a.rarity] - RANK[b.rarity] || byIdx(a) - byIdx(b) || Object.keys(PACK_QUOTA).indexOf(a.sp) - Object.keys(PACK_QUOTA).indexOf(b.sp));
    first.forEach((v) => (v.from = PACK_DAY));
    rest.forEach((v, k) => (v.from = PACK_DAY + 1 + Math.floor((k * 15) / rest.length)));
  }
  const ALL_QUOTA = { ...QUOTA, ...PACK_QUOTA };
  const TOTAL = () => VARIANTS.length;

  const rarityChip = (v) => `<span class="rar r-${v.rarity}">${RARITY[v.rarity].label}</span>`;

  // eigene Namen, die Mama vergeben hat
  try { const nm = JSON.parse(localStorage.getItem("mama-namen-" + (typeof CONFIG !== "undefined" ? CONFIG.year : "x")) || "{}"); VARIANTS.forEach((v) => { if (nm[v.id]) v.name = nm[v.id]; }); } catch (e) {}
  function rename(v, name) {
    name = String(name || "").trim().slice(0, 18); if (!name) return;
    v.name = name;
    try { const k = "mama-namen-" + CONFIG.year; const nm = JSON.parse(localStorage.getItem(k) || "{}"); nm[v.id] = name; localStorage.setItem(k, JSON.stringify(nm)); } catch (e) {}
    if (typeof Extras !== "undefined") Extras.track("renamed");
  }
  const desc = (v) => {
    const sp = SPECIES[v.sp];
    if (v.title) return v.title.charAt(0).toUpperCase() + v.title.slice(1);
    return sp.name + (sp.colors.length > 1 ? ", " + sp.colors[v.col].n : "") + (v.acc ? " " + ACC_NAME[v.acc] : "");
  };

  /* ---------- Zeichnen ---------- */
  // v = {sp, col, acc, accColor}; opts: walk, width, fit, cls
  function svg(v, opts = {}) {
    const sp = SPECIES[v.sp];
    const d = sp.draw(v.colObj || sp.colors[v.col || 0]);
    const size = opts.fit ? 'style="width:100%;height:100%"' : `width="${f(opts.width || sp.W * sp.scale)}" height="${f(((opts.width || sp.W * sp.scale) * sp.H) / sp.W)}"`;
    return `<svg xmlns="http://www.w3.org/2000/svg" class="ani${opts.walk ? " walking" : ""} ${opts.cls || ""}" viewBox="0 0 ${sp.W} ${sp.H}" ${size} aria-hidden="true">${d.legs}<g class="up">${d.body}${acc(v.acc, d.a, v.accColor)}</g></svg>`;
  }
  function inner(v) {
    const sp = SPECIES[v.sp];
    const d = sp.draw(v.colObj || sp.colors[v.col || 0]);
    return { W: sp.W, H: sp.H, content: d.legs + d.body + acc(v.acc, d.a, v.accColor) };
  }

  /* ---------- Speicher ---------- */
  const KEY = "mama-gehege-" + (typeof CONFIG !== "undefined" ? CONFIG.year : "x");
  let found = new Set();
  let since = {};
  const load = () => {
    try { found = new Set(JSON.parse(localStorage.getItem(KEY) || "[]")); since = JSON.parse(localStorage.getItem(KEY + "-zeit") || "{}"); } catch (e) {}
    let changed = false; found.forEach((id) => { if (!since[id]) { since[id] = Date.now(); changed = true; } }); if (changed) save();
  };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify([...found])); localStorage.setItem(KEY + "-zeit", JSON.stringify(since)); } catch (e) {} };
  /* ---------- Hunger: wer heute (ab 6 Uhr) noch nichts bekommen hat, ist hungrig ---------- */
  const DAY = 24 * 3600 * 1000;
  // Tagesbeginn = 6 Uhr; neu gefundene Tiere sind am ersten Tag satt
  const dayStart = () => { const d = new Date(); if (d.getHours() < 6) d.setDate(d.getDate() - 1); d.setHours(6, 0, 0, 0); return d.getTime(); };
  const hungry = (v) => typeof Zoo !== "undefined" && found.has(v.id) && Math.max(Zoo.fedAt(v.id), since[v.id] || Date.now()) < dayStart();
  const hungryCount = () => VARIANTS.filter(hungry).length;
  const ownedOf = (sp) => VARIANTS.filter((v) => v.sp === sp && found.has(v.id)).length;
  function updateHunger() {
    const pill = document.getElementById("hunger-pill"); if (!pill) return;
    const n = hungryCount();
    pill.classList.toggle("hidden", !n);
    pill.textContent = n === 1 ? "1 Tier hat Hunger" : `${n} Tiere haben Hunger`;
  }

  /* ---------- Tierparade ---------- */
  let H, btn;
  const onScreen = new Set();

  // Vom 28.11. bis 30.11. nur ein kleiner Vorgeschmack: höchstens 7 Tiere, und die zeigen sich nur selten
  const PRE_MAX = 7;
  const preDecember = () => typeof CONFIG !== "undefined" && !App.preview && new Date() < new Date(CONFIG.year, 11, 1);
  /* ---------- Ausbrecher: schon gefundene Tiere büxen nur selten aus ---------- */
  const ESCAPE_W = 0.12, ESCAPE_MAX = 3, ESC_KEY = "mama-ausbrecher-" + (typeof CONFIG !== "undefined" ? CONFIG.year : "x");
  const escKey = () => { const d = new Date(); return `${d.getMonth() + 1}-${d.getDate()}`; };
  const escapesToday = () => { try { return (JSON.parse(localStorage.getItem(ESC_KEY) || "{}")[escKey()]) || 0; } catch (e) { return 0; } };
  const countEscape = () => { try { const o = JSON.parse(localStorage.getItem(ESC_KEY) || "{}"); o[escKey()] = (o[escKey()] || 0) + 1; localStorage.setItem(ESC_KEY, JSON.stringify(o)); } catch (e) {} };
  // Ausbrecher erkennt man am Schild "Ausgebüxt!"
  function markEscapee(div, v) {
    if (!found.has(v.id)) return;
    div.classList.add("escapee"); countEscape();
    div.querySelector(".w-in")?.append(H.el("span", { class: "esc-tag", text: "Ausgebüxt!" }));
  }
  function pickVariant() {
    if (preDecember()) {
      if (found.size >= PRE_MAX || onScreen.size >= 1 || Math.random() > 0.12) return null;
      const fresh = VARIANTS.filter((v) => !found.has(v.id) && available(v) && v.rarity !== "legendaer" && v.rarity !== "mythisch");
      return fresh.length ? H.pick(fresh) : null;
    }
    const capped = escapesToday() >= ESCAPE_MAX;
    const pool = VARIANTS.filter((v) => !onScreen.has(v.id) && available(v) && v.rarity !== "mythisch" && !(capped && found.has(v.id)));
    if (!pool.length) return null;
    const wt = (v) => RARITY[v.rarity].w * (found.has(v.id) ? ESCAPE_W : UNFOUND_BOOST);
    let t = Math.random() * pool.reduce((n, v) => n + wt(v), 0), v = pool[pool.length - 1];
    for (const c of pool) { t -= wt(c); if (t <= 0) { v = c; break; } }
    return v;
  }

  // Unten laufen nur noch ab und zu Tiere vorbei – die meisten verstecken sich.
  function spawn() {
    const box = document.getElementById("parade");
    const max = innerWidth < 600 ? 1 : 2;
    if (document.hidden || box.childElementCount >= max || Math.random() < 0.6 || document.querySelector(".gehege-overlay")) return;
    const v = pickVariant();
    if (!v) return;
    const sp = SPECIES[v.sp];
    const w = sp.W * sp.scale * (innerWidth < 600 ? 0.68 : 0.95);
    const ltr = Math.random() < 0.5;
    const speed = sp.speed * (0.8 + Math.random() * 0.4) * (innerWidth < 600 ? 0.8 : 1);
    const dur = (innerWidth + w + 40) / speed;
    const bottom = Math.floor(Math.random() * 34);
    const div = H.el("div", { class: "walker r-" + v.rarity + (ltr ? "" : " rtl"), style: `bottom:${bottom}px;z-index:${60 - bottom};--from:${ltr ? -w - 10 : innerWidth + 10}px;--to:${ltr ? innerWidth + 10 : -w - 10}px;animation-duration:${dur}s`, title: "Klick mich!" });
    div.innerHTML = `<div class="w-in">${svg(v, { walk: true, width: w })}</div>`;
    legendFx(div.querySelector(".w-in"), v); markEscapee(div, v);
    onScreen.add(v.id);
    div.addEventListener("animationend", (e) => { if (e.target === div) { div.remove(); onScreen.delete(v.id); } });
    div.addEventListener("click", (e) => { e.stopPropagation(); teleport(div, v); });
    box.append(div);
  }

  // ausgebüxtes Tier zurück ins Gehege bringen – anders als das Finden eines neuen Tiers
  function bringHome(div, v) {
    const r = div.getBoundingClientRect();
    if (div.classList.contains("walker")) { div.style.left = r.left + "px"; div.style.animation = "none"; }
    hiders.delete(div);
    div.classList.add("homing");
    const s = H.sfx;
    [523, 659, 784].forEach((f, i) => s.tone(f, 0.16, "triangle", 0.08, null, i * 0.1));
    H.burst(r.left + r.width / 2, r.top + r.height / 3, ["💕", "🏡", "💛"], 10, 70);
    setTimeout(() => {
      div.remove(); onScreen.delete(v.id);
      const b = btn.getBoundingClientRect();
      const orb = H.el("div", { class: "orb orb-home", text: "🏡", style: `left:${r.left + r.width / 2}px;top:${r.top + r.height / 3}px` });
      document.getElementById("fx").append(orb);
      orb.animate([{ transform: "translate(-50%,-50%) scale(1)" }, { transform: `translate(calc(-50% + ${b.left + b.width / 2 - r.left - r.width / 2}px), calc(-50% + ${b.top + b.height / 2 - r.top - r.height / 3}px)) scale(.5)` }], { duration: 900, easing: "cubic-bezier(.5,0,.3,1)" }).onfinish = () => { orb.remove(); updateBtn(true); s.good(); };
    }, 700);
    if (typeof Zoo !== "undefined") Zoo.addCoins(2, { x: r.left + r.width / 2, y: r.top });
    H.toast(`${v.name} war ausgebüxt – danke, dass du ${v.name} zurück ins Gehege gebracht hast! +2 Taler Finderlohn`, 3600);
  }
  function teleport(div, v) {
    if (div.dataset.gone) return;
    div.dataset.gone = "1";
    if (found.has(v.id)) { bringHome(div, v); return; }
    const r = div.getBoundingClientRect();
    if (div.classList.contains("walker")) { div.style.left = r.left + "px"; div.style.animation = "none"; }
    hiders.delete(div);
    div.classList.add("beam");
    const s = H.sfx;
    s.tone(300, 0.5, "sine", 0.18, 1600); s.tone(600, 0.4, "triangle", 0.08, 2400, 0.1);
    H.burst(r.left + r.width / 2, r.top + r.height / 2, ["✨", "⭐", "💫"], 12, 80);
    const isNew = !found.has(v.id);
    found.add(v.id); if (!since[v.id]) since[v.id] = Date.now(); save();
    setTimeout(() => {
      div.remove(); onScreen.delete(v.id);
      const b = btn.getBoundingClientRect();
      const orb = H.el("div", { class: "orb", style: `left:${r.left + r.width / 2}px;top:${r.top + r.height / 3}px` });
      document.getElementById("fx").append(orb);
      orb.animate([{ transform: "translate(-50%,-50%) scale(1)" }, { transform: `translate(calc(-50% + ${b.left + b.width / 2 - r.left - r.width / 2}px), calc(-50% + ${b.top + b.height / 2 - r.top - r.height / 3}px)) scale(.4)` }], { duration: 650, easing: "cubic-bezier(.5,0,.3,1)" }).onfinish = () => {
        orb.remove(); updateBtn(true);
        if (isNew) s.good();
      };
    }, 550);
    const pre = { haeufig: "✨ Neu im Gehege", selten: "💙 Seltenes Tier", sehrselten: "💜 Sehr seltenes Tier", legendaer: "👑 LEGENDÄRES TIER", mythisch: "✦ MYTHISCHES TIER" }[v.rarity];
    if (isNew && typeof Photos !== "undefined") setTimeout(() => Photos.show(v), 650);
    if (isNew) (typeof Extras !== "undefined" && Extras.track("found"));
    if (isNew && typeof Zoo !== "undefined") setTimeout(() => Zoo.addCoins({ haeufig: 3, selten: 8, sehrselten: 20, legendaer: 60, mythisch: 150 }[v.rarity], { x: r.left + r.width / 2, y: r.top }), 400);
    if (isNew) setTimeout(refreshPens, 1300);
    else if (isNew) H.toast(`${pre}: ${v.name} – ${desc(v)} · ${found.size}/${TOTAL()}`, 3200);
    if (isNew && preDecember() && found.size === PRE_MAX) setTimeout(() => H.notify("Das waren die ersten Tiere – ein kleiner Vorgeschmack! Ab dem 1. Dezember ziehen viele weitere ein.", 6500), 4000);
    if (isNew && v.rarity === "sehrselten") { H.burst(r.left + r.width / 2, r.top, ["💜", "✨", "⭐"], 18, 140); [784, 988, 1175].forEach((f, i) => s.tone(f, 0.2, "triangle", 0.15, null, 0.5 + i * 0.1)); }
    if (isNew && v.rarity === "legendaer") { setTimeout(() => { H.confetti(["👑", "✨", "⭐", "💛", "🎉"], 80); s.jingle(); }, 700); }

    if (isNew && found.size === VARIANTS.length) setTimeout(() => { H.confetti(); H.sfx.jingle(); H.toast(`🏆 Alle ${TOTAL()} Tiere gefunden! Das Gehege ist komplett!`, 6000); }, 1400);
  }

  /* ---------- Verstecke: Tiere sitzen HINTER Türchen, Karten & Knöpfen ---------- */
  // Das Tier steckt hinter einem echten Element (Türchen, Gehege-Karte, Kalle …) und
  // schaut regelmäßig darüber hervor. Sichtbar ist genau der Teil, der herausragt.
  const hiders = new Set();
  // legendäre Tiere: Strahlenkranz + funkelnde Sterne
  const LEGEND_FX = `<span class="lg-rays"></span><span class="lg-star s1">✦</span><span class="lg-star s2">✧</span><span class="lg-star s3">✦</span><span class="lg-star s4">★</span>`;
  const MYTH_FX = `<span class="my-aura"></span><span class="lg-star s1">✦</span><span class="lg-star s2">✧</span><span class="lg-star s3">✦</span><span class="lg-star s4">✧</span>`;
  const legendFx = (el, v) => { if (v.rarity === "legendaer") el.insertAdjacentHTML("afterbegin", LEGEND_FX); if (v.rarity === "mythisch") el.insertAdjacentHTML("afterbegin", MYTH_FX); };
  function makeHider(v, parent, css, o = {}) {
    const sp = SPECIES[v.sp];
    const w = Math.round(o.w || 64), svgH = (w * sp.H) / sp.W;
    const h = H.el("div", { class: "hider r-" + v.rarity + (o.edge ? " edge" : "") + (o.cls ? " " + o.cls : ""), style: `width:${w}px;height:${Math.round(o.edge ? svgH * 0.55 : svgH)}px;${css}` });
    const px = o.px || 0, py = o.py != null ? o.py : -Math.round(svgH * (o.rise || 0.58));
    h.innerHTML = `<div class="w-in" style="--px:${px}px;--py:${py}px;animation-delay:-${(Math.random() * 12).toFixed(1)}s;animation-duration:${(8 + Math.random() * 3).toFixed(1)}s"><div class="${(o.flip ?? Math.random() < 0.5) ? "flipx" : ""}">${svg(v, { width: w })}</div></div>`;
    h.addEventListener("click", (e) => { e.stopPropagation(); teleport(h, v); });
    legendFx(h.querySelector(".w-in"), v); markEscapee(h, v);
    if (o.modal) h.dataset.modal = "1";
    h._v = v;
    onScreen.add(v.id); hiders.add(h);
    parent.append(h);
    if (o.life) setTimeout(() => dropHider(h, v), o.life);
    return h;
  }
  function dropHider(h, v) {
    if (!h.isConnected || h.dataset.gone) { hiders.delete(h); onScreen.delete(v.id); return; }
    hiders.delete(h); onScreen.delete(v.id);
    h.classList.add("leaving"); setTimeout(() => h.remove(), 700);
  }
  const rnd01 = (a, b) => a + Math.random() * (b - a);
  // hinter einem Element: Tier wird als Geschwister dahinter (z-index 1) unter dessen Oberkante gesetzt
  function behind(target, o = {}) {
    const parent = target.offsetParent; if (!parent) return null;
    const w = o.w || 64;
    const x = target.offsetLeft + rnd01(0.12, 0.88) * target.offsetWidth - w / 2;
    return [parent, `left:${Math.round(x)}px;top:${target.offsetTop + (o.dy || 6)}px;z-index:${o.z || 1}`, { w, rise: 0.98 }];
  }
  const small = () => innerWidth < 600;
  // Feste Verstecke: Jedes Tier hat seinen Lieblingsplatz und versteckt sich immer nur dort.
  // So muss man wirklich suchen – und lernt mit der Zeit, wo wer wohnt.
  // Türchen: das Tier sitzt hinter dem runden Nummernschild und schaut darüber hervor
  const doorSpot = (n) => () => {
    const d = document.querySelector(`[aria-label="Türchen ${n}"]`); if (!d || d.closest(".hidden") || d.classList.contains("open") || d.querySelector(".hider")) return null;
    const num = d.querySelector(".num"); if (!num) return null;
    const w = Math.round(num.offsetWidth * 1.15);
    return [d, `left:${Math.round(num.offsetLeft + (num.offsetWidth - w) / 2)}px;top:${Math.round(num.offsetTop + num.offsetHeight * 0.08)}px;z-index:0`, { w, rise: 0.9 }];
  };
  const todaySpot = (k) => () => { const c = document.querySelectorAll("#today .today-card")[k]; return c ? behind(c, { w: small() ? 60 : 70 }) : null; };
  const SPOT_DEFS = {
    tuer3: doorSpot(3), tuer8: doorSpot(8), tuer12: doorSpot(12), tuer17: doorSpot(17), tuer21: doorSpot(21), tuer24: doorSpot(24), tuer5: doorSpot(5), tuer14: doorSpot(14),
    kranz: () => { const a = document.getElementById("hero-art"), wr = a && a.querySelector(".wreath"); if (!wr || a.querySelector(".hider")) return null; const w = Math.min(70, wr.offsetWidth * 0.42); return [a, `left:${Math.round(wr.offsetLeft + rnd01(0.15, 0.85 - w / wr.offsetWidth) * wr.offsetWidth)}px;top:${Math.round(wr.offsetTop + wr.offsetHeight * 0.35)}px;z-index:1`, { w, rise: 0.7 }]; },
    huegelLinks: () => { const h = document.getElementById("hero"); if (!h || h.querySelector(".hider.hill-l")) return null; const w = small() ? 54 : 74; return [h, `left:${Math.round(h.offsetWidth * rnd01(0.06, 0.3))}px;bottom:${-Math.round(w * 0.76)}px;z-index:0`, { w, cls: "hill-l", rise: 1.05 }]; },
    huegelRechts: () => { const h = document.getElementById("hero"); if (!h || h.querySelector(".hider.hill-r")) return null; const w = small() ? 54 : 74; return [h, `left:${Math.round(h.offsetWidth * rnd01(0.62, 0.86))}px;bottom:${-Math.round(w * 0.76)}px;z-index:0`, { w, cls: "hill-r", rise: 1.05 }]; },
    heute1: todaySpot(0), heute2: todaySpot(1), heute3: todaySpot(2), heute4: todaySpot(3),
    gehege: () => behind(document.getElementById("zoo"), { w: small() ? 56 : 78 }),
    kalender: () => behind(document.getElementById("calendar"), { w: small() ? 56 : 76 }),
    kalle: () => [document.body, `position:fixed;left:${small() ? 30 : 46}px;bottom:${small() ? 34 : 44}px;z-index:5`, { w: small() ? 44 : 60 }],
    randLinks: () => [document.body, `position:fixed;left:0;top:${Math.round(innerHeight * rnd01(0.3, 0.65))}px;transform-origin:0 0;z-index:6`, { edge: "left", w: small() ? 50 : 66 }],
    randRechts: () => [document.body, `position:fixed;top:${Math.round(innerHeight * rnd01(0.3, 0.6))}px;transform-origin:0 0;z-index:6`, { edge: "right", w: small() ? 50 : 66 }],
  };
  const SPOT_KEYS = Object.keys(SPOT_DEFS);
  const spotOf = (v) => SPOT_KEYS[(v.id * 7 + 3) % SPOT_KEYS.length];
  function placeEdge(h, o) {
    const bh = h.offsetHeight, w = o.w;
    if (o.edge === "left") h.style.transform = `translateX(${bh}px) rotate(90deg)`;
    else { h.style.left = innerWidth - bh + "px"; h.style.transform = `translateY(${w}px) rotate(-90deg)`; }
  }
  // Prüfhilfe: an einem bestimmten Platz ein Tier verstecken
  function debugHide(key) { const v = VARIANTS.find((x) => spotOf(x) === key && !onScreen.has(x.id)); const spot = v && SPOT_DEFS[key](); if (!spot) return false; const o = { ...spot[2] }; if (o.edge) o.py = 0; const h = makeHider(v, spot[0], spot[1], o); if (o.edge) placeEdge(h, o); return true; }
  function hideLoop() {
    if (document.hidden || document.querySelector(".gehege-overlay")) return;
    const onPage = [...hiders].filter((h) => h.isConnected && !h.dataset.modal).length;
    if (onPage >= (small() ? 3 : 4)) return;
    const v = pickVariant(); if (!v) return;
    const spot = SPOT_DEFS[spotOf(v)](); if (!spot || !spot[0]) return;
    const o = { ...spot[2], life: 90000 + Math.random() * 60000 }; // länger sichtbar
    if (o.edge) o.py = 0;
    const h = makeHider(v, spot[0], spot[1], o);
    if (o.edge) placeEdge(h, o);
  }
  // Verstecke im Rätselfenster (hinter Kalles Brief), im Shop (hinter einer Karte) und im Album (hinter den Reitern)
  function hideIn(kind, container) {
    if (!container || Math.random() > ({ modal: 0.65, shop: 0.5, album: 0.45 }[kind] || 0.5)) return;
    const v = pickVariant(); if (!v) return;
    let target = null, w = 60;
    if (kind === "modal") { target = container.querySelector(".modal-story:not(.hidden)"); w = small() ? 52 : 66; }
    else if (kind === "shop") { const cs = [...container.querySelectorAll(".shop-card")]; target = cs.length ? H.pick(cs) : null; w = 54; }
    else target = container.querySelector(".g-tabs");
    if (!target) return;
    const spot = behind(target, { w }); if (!spot) return;
    makeHider(v, spot[0], spot[1], { ...spot[2], modal: true });
  }
  function clearIn(container) {
    container?.querySelectorAll(".hider").forEach((h) => { if (!h.dataset.gone) { hiders.delete(h); onScreen.delete(h._v.id); } h.remove(); });
  }

  function updateBtn(bump) {
    btn.querySelector(".g-count").textContent = `${found.size}/${TOTAL()}`;
    if (bump) { btn.classList.remove("bump"); void btn.offsetWidth; btn.classList.add("bump"); }
  }

  /* ---------- Das Gehege ---------- */
  function openGehege(first = "pen") {
    let alive = true;
    const timers = new Set();
    const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); if (alive) fn(); }, ms); timers.add(t); };
    const ov = H.el("div", { class: "gehege-overlay", role: "dialog", "aria-label": "Tiergehege" });
    const close = () => { alive = false; timers.forEach(clearTimeout); clearIn(ov); ov.remove(); document.body.style.overflow = ""; document.removeEventListener("keydown", esc); };
    const esc = (e) => { if (e.key === "Escape") close(); };
    document.addEventListener("keydown", esc);
    const tabPen = H.el("button", { class: "g-tab active", text: "Gehege" });
    const tabAlbum = H.el("button", { class: "g-tab", text: "Sammelalbum" });
    const tabBadges = H.el("button", { class: "g-tab badge-btn", text: "Abzeichen" });
    const resting = () => found.size - lineup().length;
    const tabStall = H.el("button", { class: "g-tab", text: "Stall" });
    const area = H.el("div", { class: "g-area" });
    ov.append(H.el("div", { class: "g-head" },
      H.el("div", {}, H.el("h2", { text: "Utes Tiergehege" }), H.el("div", { class: "g-sub", text: `${found.size} von ${TOTAL()} Tieren gefunden` })),
      H.el("div", { class: "g-tabs" }, tabPen, resting() > 0 ? tabStall : null, tabAlbum, typeof Extras !== "undefined" ? tabBadges : null),
      H.el("button", { class: "modal-close", "aria-label": "Schließen", text: "✖", onclick: close })), area);
    const show = (which) => {
      timers.forEach(clearTimeout); timers.clear();
      tabPen.classList.toggle("active", which === "pen"); tabAlbum.classList.toggle("active", which === "album"); tabBadges.classList.toggle("active", which === "badges"); tabStall.classList.toggle("active", which === "stall");
      area.innerHTML = ""; area.classList.remove("pen-mode");
      if (which === "pen") pen(area, later);
      else if (which === "stall") stall(area, () => show("pen"), close);
      else if (which === "album") { album(area); (typeof Extras !== "undefined" && Extras.track("album")); }
      else area.append(Extras.badgeGrid());
    };
    tabPen.onclick = () => show("pen"); tabStall.onclick = () => show("stall"); tabAlbum.onclick = () => show("album"); tabBadges.onclick = () => show("badges");
    document.body.append(ov); document.body.style.overflow = "hidden";
    show(first === "stall" && resting() > 0 ? "stall" : "pen");
    hideIn("album", ov.querySelector(".g-head"));
    if (typeof Extras !== "undefined") Extras.markUnclaimed();
  }

  const DECOR = `<svg class="pen-decor" viewBox="0 0 1000 600" preserveAspectRatio="none" aria-hidden="true">
    <ellipse cx="780" cy="420" rx="150" ry="55" fill="#9fd3f0"/><ellipse cx="780" cy="412" rx="120" ry="38" fill="#bfe4f7"/>
    <g fill="#5d9e6d"><circle cx="90" cy="120" r="55"/><circle cx="140" cy="95" r="45"/><circle cx="910" cy="110" r="60"/><circle cx="860" cy="140" r="40"/></g>
    <g fill="#7a5537"><rect x="105" y="150" width="16" height="50"/><rect x="900" y="150" width="16" height="55"/></g>
    <g fill="#79b884"><circle cx="300" cy="520" r="30"/><circle cx="330" cy="530" r="26"/><circle cx="560" cy="120" r="22"/><circle cx="585" cy="128" r="18"/></g>
    <g fill="#fff" opacity=".8"><circle cx="420" cy="300" r="4"/><circle cx="650" cy="230" r="4"/><circle cx="220" cy="380" r="4"/><circle cx="480" cy="470" r="4"/></g>
  </svg>`;

  function pen(area, later) {
    const vp = H.el("div", { class: "pen-viewport" });
    area.classList.add("pen-mode");
    area.append(vp);
    // Die Welt bekommt das Seitenverhältnis des Bildschirms – so füllt sie ihn ganz aus
    const baseH = 900, baseW = Math.round((baseH * (typeof Zoo !== "undefined" ? Zoo.W : 1000)) / 600);
    const world = H.el("div", { class: "pen pen-world", style: `width:${baseW}px;height:${baseH}px` });
    const ctrl = H.el("div", { class: "zoom-ctrl" });
    vp.append(world, ctrl);
    mountPen(world, later);
    let z = 1, tx = 0, ty = 0, zMin = 0.2;
    const apply = () => { world.style.transform = `translate(${tx}px, ${ty}px) scale(${z})`; world.style.setProperty("--inv", (1 / z).toFixed(3)); };
    const clampPan = () => {
      const W = vp.clientWidth, Hh = vp.clientHeight, w = baseW * z, h = baseH * z;
      tx = w <= W ? (W - w) / 2 : Math.min(0, Math.max(W - w, tx));
      ty = h <= Hh ? (Hh - h) / 2 : Math.min(0, Math.max(Hh - h, ty));
    };
    const fit = () => { zMin = Math.min(vp.clientWidth / baseW, vp.clientHeight / baseH); z = zMin; clampPan(); apply(); };
    const start = () => { zMin = Math.min(vp.clientWidth / baseW, vp.clientHeight / baseH); z = Math.max(zMin, Math.min(2.6, vp.clientHeight / baseH, vp.clientWidth / (baseW * 0.3))); tx = (vp.clientWidth - baseW * z) / 2; ty = (vp.clientHeight - baseH * z) / 2; clampPan(); apply(); };
    const zoomAt = (nz, cx, cy) => { nz = Math.max(zMin, Math.min(2.6, nz)); tx = cx - ((cx - tx) * nz) / z; ty = cy - ((cy - ty) * nz) / z; z = nz; clampPan(); apply(); };
    const mid = () => [vp.clientWidth / 2, vp.clientHeight / 2];
    const btn = (t, lab, f) => { const b = H.el("button", { text: t, "aria-label": lab }); b.onclick = (e) => { e.stopPropagation(); f(); H.sfx.tick(); }; ctrl.append(b); };
    btn("+", "Hineinzoomen", () => zoomAt(z * 1.35, ...mid()));
    btn("−", "Herauszoomen", () => zoomAt(z / 1.35, ...mid()));
    btn("Alles zeigen", "Ganzes Gehege zeigen", fit);
    // Umräumen: gekaufte Sachen verschieben
    let editing = false, drag = null;
    btn("Umräumen", "Gehege umräumen", () => {
      editing = !editing; world.classList.toggle("editing", editing);
      ctrl.lastChild.textContent = editing ? "Fertig" : "Umräumen";
      if (editing) H.toast("Zieh ein leuchtendes Teil an einen anderen Platz – es rastet dort ein. Steht da schon etwas Gleichgroßes, tauschen beide.", 5500);
      else { refreshPens(); H.toast("Gespeichert – das Gehege sieht toll aus!"); }
    });
    world.addEventListener("pointerdown", (e) => {
      if (!editing) return;
      const g = e.target.closest("g.movable"); if (!g) return;
      e.stopPropagation(); e.preventDefault();
      const [dx, dy] = Zoo.off(g.dataset.k);
      drag = { k: g.dataset.k, g, sx: e.clientX, sy: e.clientY, dx, dy, nx: null, ny: null, a: Zoo.anchorOf(g.dataset.k) };
    }, true);
    world.addEventListener("pointermove", (e) => {
      if (!drag) return;
      const sc = Zoo.W / world.getBoundingClientRect().width;
      drag.nx = drag.dx + (e.clientX - drag.sx) * sc; drag.ny = drag.dy + (e.clientY - drag.sy) * sc;
      drag.g.setAttribute("transform", `translate(${drag.nx} ${drag.ny})`);
    });
    const dropIt = () => {
      if (!drag) return;
      if (drag.nx != null) {
        if (Zoo.snap(drag.k, drag.a[0] + drag.nx - drag.dx, drag.a[1] + drag.ny - drag.dy)) { if (typeof Extras !== "undefined") Extras.track("moved"); H.sfx.pop(); }
        else { Zoo.refresh(); H.toast("Dort ist kein passender Platz – das Teil steht wieder an seinem alten Ort."); }
      }
      drag = null;
    };
    world.addEventListener("pointerup", dropIt); world.addEventListener("pointercancel", dropIt);
    vp.addEventListener("wheel", (e) => { e.preventDefault(); const r = vp.getBoundingClientRect(); zoomAt(z * (e.deltaY < 0 ? 1.12 : 1 / 1.12), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
    const pts = new Map();
    let last = null, dist0 = 0, z0 = 1, moved = 0;
    vp.addEventListener("pointerdown", (e) => { if (e.target.closest(".zoom-ctrl, .feed-btn")) return; pts.set(e.pointerId, [e.clientX, e.clientY]); last = [e.clientX, e.clientY]; moved = 0; if (pts.size === 2) { const [a, b] = [...pts.values()]; dist0 = Math.hypot(a[0] - b[0], a[1] - b[1]); z0 = z; } });
    vp.addEventListener("pointermove", (e) => {
      if (!pts.has(e.pointerId)) return;
      pts.set(e.pointerId, [e.clientX, e.clientY]);
      if (pts.size === 2) { const [a, b] = [...pts.values()]; const r = vp.getBoundingClientRect(); zoomAt(z0 * (Math.hypot(a[0] - b[0], a[1] - b[1]) / dist0), (a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top); moved = 99; return; }
      const dx = e.clientX - last[0], dy = e.clientY - last[1]; last = [e.clientX, e.clientY]; moved += Math.abs(dx) + Math.abs(dy);
      if (moved > 6) { vp.classList.add("dragging"); tx += dx; ty += dy; clampPan(); apply(); }
    });
    const up = (e) => { pts.delete(e.pointerId); if (!pts.size) setTimeout(() => vp.classList.remove("dragging"), 0); };
    vp.addEventListener("pointerup", up); vp.addEventListener("pointercancel", up);
    vp.addEventListener("click", (e) => { if (moved > 6) { e.stopPropagation(); e.preventDefault(); moved = 0; } }, true);
    requestAnimationFrame(start);
  }

  /* ---------- Tagesbesetzung: höchstens 25 Tiere draußen, stündlicher Wechsel ---------- */
  const PEN_MAX = 25, PEN_NIGHT = 15;
  const hourNow = () => Math.floor(Date.now() / 3600000);
  const isNightNow = () => typeof Extras !== "undefined" && Extras.isNight();
  function lineup() {
    const mine = VARIANTS.filter((v) => found.has(v.id));
    const max = isNightNow() ? PEN_NIGHT : PEN_MAX;
    if (mine.length <= max) return mine;
    const raus = typeof Zoo !== "undefined" ? Zoo.raus() : {};
    const h = hourNow();
    const key = (v) => { let x = (v.id * 2654435761 + h * 97) % 1000003; return x / 1000003; };
    const rank = (v) => (raus[v.id] === h ? 0 : Date.now() - (since[v.id] || 0) < DAY ? 1 : hungry(v) ? 2 : v.rarity === "legendaer" || v.rarity === "mythisch" ? 3 : 4) + key(v);
    return mine.slice().sort((a, b) => rank(a) - rank(b)).slice(0, max);
  }
  const outside = () => new Set(lineup().map((v) => v.id));
  function bringOut(v) { const r = Zoo.raus(); const h = hourNow(); Object.keys(r).forEach((id) => { if (r[id] !== h) delete r[id]; }); r[v.id] = h; Zoo.saveRaus(); refreshPens(); }
  // Bereich, in dem sich jede Tierart am liebsten aufhält (Index in Zoo.ZONES)
  const HOME_ZONE = { hase: 0, igel: 0, katze: 0, hund: 1, schaf: 1, schwein: 1, waschbaer: 1, giraffe: 2, elefant: 2, panda_rot: 2, capy: 3, otter: 3, ente: 3, pinguin: 4, baer: 4, fuchs: 4 };
  const homeX = (v) => { if (typeof Zoo === "undefined") return null; const z = Zoo.ZONES[HOME_ZONE[v.sp] ?? 2]; return [(z[1] / Zoo.W) * 100, (z[2] / Zoo.W) * 100]; };

  // Akku schonen: Tiere auf der Startseite ruhen, solange das Gehege nicht zu sehen ist
  let penVisible = true;
  const penAsleep = (field) => document.hidden || (field.id === "zoo-pen" && (!penVisible || !!document.querySelector(".gehege-overlay")));

  /* ---------- Figuren aus der Geschichte ---------- */
  const savedName = (id, def) => { try { return JSON.parse(localStorage.getItem("mama-namen-" + CONFIG.year) || "{}")[id] || def; } catch (e) { return def; } };
  // Nachwuchs aus Kapitel 17 – Ute darf ihn taufen
  const BABIES = [
    { id: "baby-lamm", sp: "schaf", col: 0, acc: "schleife", accColor: "#e8a0ab", def: "Lämmchen" },
    { id: "baby-ferkel1", sp: "schwein", col: 0, acc: "", def: "Ferkelchen" },
    { id: "baby-ferkel2", sp: "schwein", col: 0, acc: "schleife", accColor: "#58b6ff", def: "Ferkelinchen" },
    { id: "baby-fuchs", sp: "fuchs", col: 0, acc: "", def: "Füchschen" },
  ].map((b) => ({ ...b, rarity: "haeufig", special: true, name: savedName(b.id, b.def) }));
  // Rocky – vom Keksdieb zum Wachmann (ab Kapitel 31)
  const ROCKY = { id: "rocky-wachmann", sp: "waschbaer", col: 0, acc: "postmuetze", accColor: "#2b3a5c", rarity: "haeufig", special: true, name: "Rocky" };
  const WACH_LINES = ["Wachmann Rocky meldet: Alles in Ordnung!", "Keine Kekse angerührt. Ehrenwort!", "Die Vorräte sind sicher – ich passe auf.", "Früher war ich ein Keksdieb. Heute bin ich Wachmann.", "Ich drehe meine Runde, Ute!", "Die Mütze steht mir, oder?"];
  const specials = () => {
    const out = [];
    if (typeof App !== "undefined" && App.isSolved(17)) BABIES.forEach((b) => out.push([b, { scale: 0.56, label: "Nachwuchs aus Kapitel 17", baby: true }]));
    if (typeof App !== "undefined" && App.isSolved(31)) out.push([ROCKY, { label: "Gehege-Wachmann – früher Keksdieb", wach: true }]);
    return out;
  };
  // Wintergäste aus Kapitel 16, Nikolaus-Stiefel am 6.12.
  const pctOf = (x, y) => [(x / (typeof Zoo !== "undefined" ? Zoo.W : 1000)) * 100, (y / 600) * 100];
  const BAT = `<svg viewBox="0 0 60 30" aria-hidden="true"><path class="bw" d="M30 14 C24 4 14 2 2 8 C8 10 9 14 6 18 C12 15 16 17 18 21 C21 16 26 16 30 18Z" fill="#2b2433"/><path class="bw r" d="M30 14 C36 4 46 2 58 8 C52 10 51 14 54 18 C48 15 44 17 42 21 C39 16 34 16 30 18Z" fill="#2b2433"/><ellipse cx="30" cy="16" rx="4.5" ry="6" fill="#3a3145"/><path d="M27 10 l1 -4 2 3 2 -3 1 4z" fill="#3a3145"/><circle cx="28.5" cy="14" r=".9" fill="#ffd27a"/><circle cx="31.5" cy="14" r=".9" fill="#ffd27a"/></svg>`;
  const TIT = (flip) => `<svg viewBox="0 0 30 24" aria-hidden="true" style="${flip ? "transform:scaleX(-1)" : ""}"><path d="M4 14 l-3 -2 l1 5z" fill="#4f7fbf"/><ellipse cx="13" cy="14" rx="9" ry="7" fill="#f2d046"/><path d="M6 12 q6 -9 15 -3 q-6 -1 -10 5z" fill="#5c8fd6"/><circle cx="21" cy="9" r="5.5" fill="#fff"/><path d="M17 5 q4 -3 8 1 l-1 2 q-3 -2 -7 -1z" fill="#3f6fb8"/><path d="M19 10.5 h6" stroke="#1d2330" stroke-width="1.6"/><circle cx="22" cy="8.5" r="1.1" fill="#1d2330"/><path d="M26 9 l3 1 -3 1z" fill="#3a2a24"/><path d="M11 20 v3 M15 20 v3" stroke="#8a6a4a" stroke-width="1.2"/></svg>`;
  const BOOT = `<svg viewBox="0 0 40 44" aria-hidden="true"><path d="M27 6 q4 -6 8 -1 l-2 1 q-3 -3 -5 1z" fill="#e85d75"/><rect x="26" y="5" width="2.5" height="14" rx="1" fill="#fff" transform="rotate(12 27 12)"/><path d="M27 7 l2.4 2 M26.5 11 l2.4 2 M26 15 l2.4 2" stroke="#e85d75" stroke-width="1.4" transform="rotate(12 27 12)"/><path d="M10 12 h17 v18 q0 3 3 4 l6 2 q3 1 3 4 v2 h-29 q-2 0 -2 -2z" fill="#b8324b"/><path d="M10 31 h17" stroke="#8e2d3b" stroke-width="1.2" opacity=".6"/><rect x="7" y="8" width="23" height="7" rx="3.5" fill="#fffaf0"/><circle cx="11" cy="11.5" r="1" fill="#e9e1d2"/><circle cx="18" cy="10.5" r="1" fill="#e9e1d2"/><circle cx="25" cy="11.5" r="1" fill="#e9e1d2"/><path d="M8 42 h31" stroke="#5a1c28" stroke-width="2.4" stroke-linecap="round"/></svg>`;
  const BOOT_KEY = () => "mama-stiefel-" + CONFIG.year;
  function storyExtras(field) {
    if (typeof App === "undefined" || typeof Zoo === "undefined") return;
    // Fledermäuse nachts, Meisen tagsüber am Vogelhäuschen
    if (App.isSolved(16)) {
      if (isNightNow()) {
        [[0, 18, 26], [1, 9, 34], [2, 24, 30]].forEach(([n, top, dur]) => field.append(H.el("div", { class: "bat", style: `top:${top}%;animation-duration:${dur}s;animation-delay:-${n * 9}s`, html: BAT })));
      } else if (Zoo.owns("vogelhaus")) {
        const [hx, hy] = Zoo.anchorOf("vogelhaus");
        [[-26, 0], [28, 1]].forEach(([dx, flip], n) => { const [lx, ty] = pctOf(hx + dx, hy - 14); field.append(H.el("div", { class: "tit", style: `left:${lx}%;top:${ty}%;animation-delay:-${n * 1.7}s`, html: TIT(flip) })); });
      }
    }
    // Nikolaus: Stiefel der Tiere stehen bereit (nur am 6. Dezember)
    const d = new Date();
    if (d.getMonth() === 11 && d.getDate() === 6) {
      let opened = []; try { opened = JSON.parse(localStorage.getItem(BOOT_KEY()) || "[]"); } catch (e) {}
      const spots = Zoo.owns("laternen") ? Zoo.LANTERNS.slice(0, 4).map(([x, y]) => [x + 26, y + 4]) : [[900, 560], [960, 575], [1040, 575], [1100, 560]];
      spots.forEach(([x, y], i) => {
        const [lx, ty] = pctOf(x, y);
        const b = H.el("button", { class: "nik-boot" + (opened.includes(i) ? " empty" : ""), "aria-label": "Nikolaus-Stiefel", style: `left:${lx}%;top:${ty}%;z-index:${Math.round(ty)}`, html: BOOT });
        b.addEventListener("click", (e) => { e.stopPropagation(); openBoot(b, i); });
        field.append(b);
      });
    }
  }
  function openBoot(b, i) {
    let opened = []; try { opened = JSON.parse(localStorage.getItem(BOOT_KEY()) || "[]"); } catch (e) {}
    b.classList.remove("wiggle"); void b.offsetWidth; b.classList.add("wiggle");
    if (opened.includes(i)) { H.toast("Dieser Stiefel ist schon leer – aber er riecht noch nach Lebkuchen."); return; }
    opened.push(i); try { localStorage.setItem(BOOT_KEY(), JSON.stringify(opened)); } catch (e) {}
    document.querySelectorAll(".nik-boot").forEach((x, k) => { if (opened.includes(k % 4)) x.classList.add("empty"); });
    const r = b.getBoundingClientRect(), at = { x: r.left + r.width / 2, y: r.top };
    H.burst(at.x, at.y, ["✨", "⭐", "🎁"], 12, 70); H.sfx.jingle && H.sfx.good();
    if (i === 0) { Zoo.addCoins(3, at); H.toast("Im Stiefel lagen 3 Taler – vom Nikolaus!"); }
    else if (i === 1) {
      const sps = Object.keys(SPECIES).filter((sp) => ownedOf(sp) > 0);
      const sp = sps.length ? H.pick(sps) : "capy";
      Zoo.setFood(sp, (Zoo.foodStock()[sp] || 0) + 3); Zoo.refresh();
      H.toast(`Im Stiefel: 3× ${Zoo.FOOD[sp][0]} für die ${SPECIES[sp].plural}!`);
    }
    else if (i === 2) { Zoo.addCoins(2, at); H.toast("Ein Schokotaler – und gleich noch 2 echte dazu!"); }
    else H.toast("Ein Zettel im Stiefel: „Lieber Nikolaus, bitte bring Ute ganz viel Freude. Deine Tiere“");
  }

  let inlineCtrls = [];
  function mountPen(field, later) {
    if (!field._tap) { field.addEventListener("click", onSceneTap); field._tap = true; }
    field.innerHTML = "";
    const host = field.closest(".pen-frame") || field;
    host.querySelector(":scope > .pen-empty")?.remove();
    field.append(H.el("div", { class: "zoo-scene", html: typeof Zoo !== "undefined" ? Zoo.scene() : DECOR }));
    const ctrls = [];
    if (field.id === "zoo-pen") inlineCtrls = ctrls;
    const mine = lineup();
    if (!mine.length) {
      if (field.id === "zoo-pen") mountProps(field);
      (typeof Extras !== "undefined" && Extras.decoratePen(field));
      host.append(H.el("div", { class: "pen-empty" }, H.el("b", { text: "Noch wohnt hier niemand." }), H.el("div", { text: "Überall auf der Seite verstecken sich Tiere. Klick sie an, dann ziehen sie hier ein!" })));
      return;
    }
    mine.forEach((v) => ctrls.push(penAnimal(field, v, later)));
    specials().forEach(([v, o]) => ctrls.push(penAnimal(field, v, later, o)));
    storyExtras(field);
    if (field.id === "zoo-pen") mountProps(field);
    (typeof Extras !== "undefined" && Extras.decoratePen(field));
  }

  function penAnimal(field, v, later, o = {}) {
    const sp = SPECIES[v.sp];
    const small = innerWidth < 600;
    const k = ((field.clientHeight || 600) / 600) * (small ? 0.9 : 0.78);
    const w = sp.W * sp.scale * k * (o.scale || 1);
    const hz = o.guest ? null : homeX(v);
    const a = H.el("div", { class: "pen-animal" + (o.guest ? " guest" : " r-" + v.rarity) + (o.baby ? " baby" : "") + (o.wach ? " wachmann" : "") });
    const wrap = H.el("div", { class: "pa-in" });
    wrap.innerHTML = svg(v, { width: w });
    a.append(wrap);
    if (!o.guest && !v.special) legendFx(wrap, v);
    const c = { v, a, busy: false, guest: !!o.guest, x: o.x ?? (hz ? hz[0] + Math.random() * (hz[1] - hz[0] - 3) : Math.random() * 88), y: o.y ?? 48 + Math.random() * 46 };
    c.setSad = (on) => { a.classList.toggle("sad", on); if (on && !a.querySelector(".tear")) a.append(H.el("div", { class: "tear" })); if (!on) a.querySelector(".tear")?.remove(); };
    if (!o.guest) c.setSad(hungry(v));
    a.style.left = c.x + "%"; a.style.top = c.y + "%"; a.style.zIndex = Math.round(c.y);
    c.walkTo = (nx, ny, done, fast) => {
      const fw = field.clientWidth, fh = field.clientHeight;
      const dist = Math.hypot(((nx - c.x) / 100) * fw, ((ny - c.y) / 100) * fh);
      const dur = (fast ? Math.min(5, Math.max(1.6, dist / 90)) : Math.max(0.6, dist / (sp.speed * 0.8))) * (a.classList.contains("sad") ? 1.8 : 1);
      a.classList.toggle("flip", nx < c.x);
      a.querySelector("svg").classList.add("walking");
      a.style.transition = `left ${dur}s linear, top ${dur}s linear`;
      a.style.left = nx + "%"; a.style.top = ny + "%"; a.style.zIndex = Math.round(ny);
      c.x = nx; c.y = ny;
      later(() => { a.querySelector("svg")?.classList.remove("walking"); done && done(); }, dur * 1000);
    };
    const move = () => {
      if (!a.isConnected) return;
      if (c.busy) { later(move, 1500); return; }
      if (penAsleep(field)) { later(move, 3000 + Math.random() * 2000); return; }
      // meist im eigenen Lieblingsbereich, ab und zu ein Ausflug in die Nachbarschaft
      const span = hz && Math.random() < 0.8 ? hz : null;
      const nx = span ? span[0] + Math.random() * (span[1] - span[0] - 3) : Math.max(0, Math.min(96, c.x + (Math.random() - 0.5) * 26));
      const ny = Math.max(46, Math.min(96, c.y + (Math.random() - 0.5) * 30));
      c.walkTo(nx, ny, () => later(move, (a.classList.contains("sad") ? 3000 : 800) + Math.random() * 3500));
    };
    c.goTo = (nx, ny, done) => { c.busy = true; c.walkTo(nx, ny, done, true); };
    c.name = v.name;
    c.say = (text, ms = 4600) => {
      a.querySelector(".pen-say")?.remove();
      const b = H.el("div", { class: "pen-say" }, H.el("b", { text: v.name }), text);
      a.append(b);
      // Sprechblase im Gehege halten
      const fr = field.getBoundingClientRect(), br = b.getBoundingClientRect();
      const shift = Math.max(0, fr.left + 6 - br.left) - Math.max(0, br.right - (fr.right - 6));
      if (shift) b.style.marginLeft = shift + "px";
      setTimeout(() => b.remove(), ms);
    };
    if (!o.guest) later(move, Math.random() * 3000);
    a.addEventListener("click", (e) => {
      e.stopPropagation();
      a.querySelector(".pen-tag")?.remove();
      let feedBtn = null;
      if (!o.guest && typeof Zoo !== "undefined") {
        const [fname] = Zoo.FOOD[v.sp], n = Zoo.foodCount(v.sp);
        feedBtn = H.el("button", { class: "feed-btn" + (n ? "" : " empty") }, H.el("span", { class: "feed-ic", html: Zoo.foodIcon(v.sp) }), n ? `Füttern (${fname} ×${n})` : `Kein Futter – ${fname} im Shop`);
        feedBtn.addEventListener("click", (ev) => { ev.stopPropagation(); tag.remove(); if (n) feed(c, field); else { document.querySelector(".gehege-overlay .modal-close")?.click(); Zoo.openShop("@futter"); } });
      }
      const renameBtn = o.guest ? null : H.el("button", { class: "rename-btn", text: "✎ Name ändern" });
      if (renameBtn) renameBtn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        const inp = H.el("input", { class: "rename-in", value: v.name, maxlength: "18", "aria-label": "Neuer Name" });
        const ok = H.el("button", { class: "feed-btn", text: "Speichern" });
        const done = () => { rename(v, inp.value); tag.remove(); H.sfx.good(); c.say(`Ich heiße jetzt ${v.name}!`, 2600); };
        ok.addEventListener("click", (e2) => { e2.stopPropagation(); done(); });
        inp.addEventListener("keydown", (e2) => { e2.stopPropagation(); if (e2.key === "Enter") done(); });
        inp.addEventListener("click", (e2) => e2.stopPropagation());
        tag.innerHTML = ""; tag.append(H.el("b", { text: "Neuer Name:" }), inp, ok); inp.focus(); inp.select();
        clearTimeout(tag._t); tag._t = setTimeout(() => tag.remove(), 20000);
      });
      const tag = H.el("div", { class: "pen-tag" }, H.el("b", { text: v.name }), H.el("span", { text: o.guest ? "zu Besuch" : o.label || desc(v) }), o.guest || v.special ? null : H.el("span", { html: rarityChip(v) }),
        o.baby && v.name === v.def ? H.el("span", { class: "baby-hint", text: "Ich hab noch keinen Namen – gib mir einen!" }) : null, o.guest || !hungry(v) ? null : H.el("span", { class: "hungry-note", text: "hat Hunger!" }), feedBtn, renameBtn);
      a.append(tag);
      wrap.animate([{ transform: "translateY(0)" }, { transform: "translateY(-18px)" }, { transform: "translateY(0)" }], { duration: 420, easing: "ease-out" });
      H.sfx.boop(300 + Math.random() * 400);
      if (o.wach) setTimeout(() => c.say(H.pick(WACH_LINES), 3200), 300);
      tag._t = setTimeout(() => tag.remove(), feedBtn ? 6000 : 2600);
    });
    field.append(a);
    return c;
  }

  /* ---------- Füttern ---------- */
  const YUM = ["Danke, Ute!", "Du bist die Beste!", "Mein Lieblingsessen!", "Mehr davon, bitte!", "Jetzt geht's mir wieder gut!", "Lecker, lecker!"];
  function feed(c, field) {
    const v = c.v;
    if (!Zoo.useFood(v.sp, v.id)) return;
    (typeof Extras !== "undefined" && Extras.track("fed"));
    const [fname] = Zoo.FOOD[v.sp];
    const food = H.el("div", { class: "food-pop", html: Zoo.foodIcon(v.sp) });
    c.a.append(food); setTimeout(() => food.remove(), 1400);
    const was = c.a.classList.contains("sad");
    c.setSad(false);
    const wrap = c.a.querySelector(".pa-in");
    setTimeout(() => {
      wrap.animate([{ transform: "translateY(0)" }, { transform: "translateY(-26px) rotate(-6deg)" }, { transform: "translateY(0)" }, { transform: "translateY(-16px) rotate(6deg)" }, { transform: "translateY(0)" }], { duration: 900, easing: "ease-out" });
      H.burstAt(c.a, ["💖", "💕", "✨"], 12, 70);
      H.sfx.good();
      c.say(`${Texts.say("futterAn", { food: fname })} ${Texts.say("futterNach")}`, 3600);
    }, 700);
    updateHunger();
  }

  /* ---------- Nach einem Kauf: drei Tiere schauen sich das Neue an – nacheinander ---------- */
  const PRAISE = [
    "Hier fühle ich mich gleich viel wohler.", "Genau das hat uns gefehlt!", "Danke, Ute – das ist wunderbar!", "Jetzt ist es richtig gemütlich hier.",
    "Wie hübsch! Das muss ich sofort Kalle zeigen.", "Ich glaube, das wird mein neuer Lieblingsplatz.", "So ein schönes Zuhause hatte ich noch nie.",
    "Ich bin ganz gerührt.", "Unser Gehege wird immer schöner!", "Ute hat wirklich Geschmack.",
  ];
  const GUESTS = [{ sp: "capy", col: 0, acc: "orange", name: "Kalle" }, { sp: "katze", col: 1, acc: "schleife", accColor: "#e85d75", name: "Mimi" }, { sp: "hund", col: 0, acc: "schal", accColor: "#4f7fe0", name: "Bello" }];
  let celebrating = false;
  const sceneMap = (field) => {
    const SW = typeof Zoo !== "undefined" ? Zoo.W : 1000;
    const W = field.clientWidth, Hh = field.clientHeight, sc = Math.max(W / SW, Hh / 600);
    const ox = (W - SW * sc) / 2, oy = (Hh - 600 * sc) / 2;
    return { W, Hh, sc, ox, oy, pct: (x, y) => [((ox + x * sc) / W) * 100, ((oy + y * sc) / Hh) * 100] };
  };
  const clampN = (v, a, b) => Math.max(a, Math.min(b, v));
  function celebrate(sx, sy, itemName) {
    const field = document.getElementById("zoo-pen");
    if (!field || !field.clientWidth) return;
    celebrating = true;
    scrollPenTo(sx);
    const M = sceneMap(field);
    const empty = (field.closest(".pen-frame") || field).querySelector(".pen-empty");
    if (empty) empty.classList.add("hidden");
    const actors = H.shuffle(inlineCtrls.filter((c) => c.a.isConnected && !c.busy)).slice(0, 3);
    while (actors.length < 3) {
      const g = GUESTS[actors.length];
      actors.push(penAnimal(field, g, inlineLater, { guest: true, x: actors.length % 2 ? 98 : -6, y: 80 }));
    }
    const lines = [Texts.say("neuesTeil", { item: itemName }), Texts.say("freude"), Texts.say("freude")];
    const offs = [[-130, 30], [0, 52], [130, 30]];
    const [ix] = M.pct(sx, sy);
    // jedes Tier geht los, sobald das vorige zu sprechen beginnt; gesprochen wird streng nacheinander
    const step = (i) => {
      if (i >= actors.length) return;
      const c = actors[i];
      const [px, py] = M.pct(sx + offs[i][0], sy + offs[i][1]);
      const aw = (c.a.offsetWidth / M.W) * 100;
      const tx = clampN(px - aw / 2, 0, 94), ty = clampN(py, 46, 98);
      c.goTo(tx, ty, () => {
        c.a.classList.toggle("flip", tx + aw / 2 > ix);
        c.say(lines[i], 3600);
        H.sfx.tone(520 + i * 110, 0.12, "triangle", 0.12);
        setTimeout(() => step(i + 1), 3900);
        setTimeout(() => {
          c.busy = false;
          if (c.guest) { c.a.style.opacity = "0"; setTimeout(() => c.a.remove(), 700); }
          if (i === actors.length - 1) { celebrating = false; if (empty) setTimeout(() => empty.classList.remove("hidden"), 600); }
        }, 3900 + (actors.length - 1 - i) * 3900 + 600);
      });
    };
    setTimeout(() => step(0), 600);
  }

  /* ---------- Tiere benutzen gekaufte Sachen ---------- */
  // [eigener Spruch, Spruch-Gruppe (texts.js), Verhalten]
  const USE = {
    teich: ["*platsch*", "trinken", "swim"], futter: ["*mampf mampf*", "essen"], laternen: ["Schön hell hier.", "waermen"],
    buehne: ["♪ La-la-la ♪", null, "sing"], huette: ["Mist, abgeschlossen!", null, "coon"], blumen: ["Die duften so gut!", "staunen"],
    hoehle: ["So kuschelig hier …", "schlafen", "inside"], bank: ["Kurz ausruhen.", "schlafen"], onsen: ["Ahhh … herrlich.", "waermen", "capy"],
    kletter: ["Ich bin ganz oben!", "spielen", "climb"], vogelhaus: ["Piep piep!", "staunen"], spielplatz: ["Juhu!", "spielen", "hop"],
    schneemann: ["Ein Schal für dich, Herr Schneemann!", "staunen"], fotowand: ["Cheese!", null, "hop"], stand: ["Ein Plätzchen, bitte!", "essen"],
    rodel: ["Huiii!", "spielen", "slide"], bruecke: ["Trockene Pfoten!", "staunen", "cross"], tanne: ["Wie schön geschmückt!", "staunen"],
    eisbahn: ["Pirouette!", "spielen", "spin"], iglu: ["Schön kühl hier drin.", "schlafen", "inside"], kakao: ["Mit extra Sahne!", "essen"],
    feuer: ["Schön warm!", "waermen"], teleskop: ["Ein Stern mit Maske?!", "staunen"], karussell: ["Noch eine Runde!", "spielen", "spin"],
    feuerwerk: ["Hurra!", "staunen", "hop"], wasserschale: ["*schlürf*", "trinken"], kissen: ["Zzz …", "schlafen"],
    briefkasten: ["Wunschzettel ist eingeworfen!", null], strohballen: ["Hopp – hier oben!", "spielen", "hop"], holz: ["Holz fürs Feuer!", null, "wood"],
    teddy: ["Mein Kuschelfreund!", null, "hug"], vogelbad: ["*schlürf*", "trinken"], schaukel: ["Höher!", "spielen", "hop"],
    zwerg: ["Herr Zwerg, haben Sie gerade gezwinkert?", null], statue: ["Verehrter Kalle …", null, "bow"],
    schlitten: ["Wer zieht mich den Hügel rauf?", "spielen", "hop"], schneeballen: ["Achtung, Schneeball!", "spielen", "hop"], weihnachtsstern: ["So schön rot!", "staunen"],
    wegweiser: ["Nur 3.000 km bis zum Nordpol …", "staunen"], zuckerstangen: ["Nur mal kurz dran lecken …", "essen"], holzrentier: ["Hallo, Kollege! … Kollege?", null],
    geschenke: ["Ist da eins für mich drin?", "staunen", "hop"], nussknacker: ["Knackst du mir eine Nuss?", null, "bow"], lebkuchenhaus: ["Nur ein ganz kleines Stück vom Dach …", "essen"],
    schwibbogen: ["Wie gemütlich die Kerzen leuchten.", "waermen"], futterkrippe: ["*mampf* – frisches Heu!", "essen"], schneeburg: ["Ich bin der König der Schneeburg!", "spielen", "hop"],
    bratapfel: ["Mit Vanillesoße, bitte!", "essen"], rentierschlitten: ["Einmal zum Nordpol, bitte!", "staunen"], pavillon: ["♪ Tralala ♪", null, "sing"],
    baumhaus: ["Ich seh das ganze Gehege!", "spielen", "climb"], riesenrad: ["Noch eine Runde!", "spielen"], bimmelbahn: ["Tschu-tschu!", "spielen", "hop"],
  };
  const LIVE = ["ball", "vogel"];
  let props = {};
  function mountProps(field) {
    props = {};
    if (typeof Zoo === "undefined") return;
    const M = sceneMap(field);
    LIVE.forEach((k) => {
      if (!Zoo.owns(k)) return;
      const [x0, y0, w, h] = Zoo.info(k)[4]; const [ox, oy] = Zoo.off(k); const x = x0 + ox, y = y0 + oy;
      const [lx, ty] = M.pct(x, y);
      const el = H.el("div", { class: "prop prop-" + k, style: `left:${lx}%;top:${ty}%;width:${((w * M.sc) / M.W) * 100}%;height:${((h * M.sc) / M.Hh) * 100}%;z-index:${Math.round(ty)}`, html: Zoo.preview(k, true) });
      el.addEventListener("click", (e) => { e.stopPropagation(); if (k === "ball") kickBall(null, true); else { H.sfx.tone(1800, 0.08, "sine", 0.1, 2400); H.sfx.tone(2100, 0.08, "sine", 0.1, 2600, 0.12); if (Zoo.owns("meisen")) birdVisit(); else H.burstAt(el, ["♪", "✨"], 4, 30); } });
      field.append(el);
      props[k] = { el, x: lx, y: ty, home: [lx, ty] };
    });
  }
  function kickBall(c, hard) {
    const b = props.ball; if (!b) return;
    const r = hard ? 30 : 16;
    const nx = clampN(b.x + (Math.random() - 0.5) * r, 2, 92), ny = clampN(b.y + (Math.random() - 0.5) * r * 0.5, 50, 92);
    b.el.style.transition = `left ${hard ? 1.4 : 1.1}s cubic-bezier(.2,.8,.3,1), top ${hard ? 1.4 : 1.1}s cubic-bezier(.2,.8,.3,1)`;
    b.el.animate([{ transform: "rotate(0) translateY(0)" }, { transform: `rotate(${nx > b.x ? 360 : -360}deg) translateY(${hard ? -40 : -10}px)`, offset: 0.4 }, { transform: `rotate(${nx > b.x ? 720 : -720}deg) translateY(0)` }], { duration: hard ? 1400 : 1100, easing: "cubic-bezier(.2,.8,.3,1)" });
    b.el.style.left = nx + "%"; b.el.style.top = ny + "%"; b.el.style.zIndex = Math.round(ny);
    b.x = nx; b.y = ny;
    H.sfx.tone(300, 0.08, "sine", 0.12, 600);
    // nach einem kräftigen Schuss rennt ein Tier hinterher
    if (hard) setTimeout(() => { const f = inlineCtrls.filter((x) => x.a.isConnected && !x.busy && !x.guest); if (!f.length) return; const cc = H.pick(f); const field = b.el.parentElement; const aw = (cc.a.offsetWidth / field.clientWidth) * 100; cc.goTo(clampN(b.x - aw / 2 + 4, 0, 94), clampN(b.y + 4, 46, 98), () => { kickBall(cc); cc.say(Texts.say("ball"), 1800); setTimeout(() => (cc.busy = false), 1800); }); }, 600);
  }
  function birdVisit() {
    const b = props.vogel; if (!b || !Zoo.owns("meisen") || b.busy) return;
    const field = b.el.parentElement; const M = sceneMap(field);
    const [mox, moy] = Zoo.off("meisen"); const [mx, my] = M.pct(472 + mox, 268 + moy);
    b.busy = true;
    const fly = (x, y, dur, done) => { b.el.classList.add("flying"); b.el.style.transition = `left ${dur}s ease-in-out, top ${dur}s ease-in-out`; b.el.style.left = x + "%"; b.el.style.top = y + "%"; setTimeout(() => { b.el.classList.remove("flying"); done(); }, dur * 1000); };
    b.el.classList.toggle("flipx", mx < b.x);
    fly(mx, my, 1.6, () => {
      b.el.classList.add("pecking");
      setTimeout(() => { b.el.classList.remove("pecking"); b.el.classList.toggle("flipx", false); fly(b.home[0], b.home[1], 1.6, () => (b.busy = false)); }, 3500);
    });
  }

  // ---- Bewegungen beim Benutzen ----
  const anim = (c, frames, ms) => c.a.querySelector(".pa-in").animate(frames, { duration: ms, easing: "ease-in-out" });
  function behave(c, key, field, M, done) {
    const kind = USE[key][2];
    const [ax, ay] = Zoo.anchorOf(key);
    const aw = (c.a.offsetWidth / M.W) * 100;
    const to = (sx, sy, cb) => { const [px, py] = M.pct(sx, sy); c.goTo(clampN(px - aw / 2, 0, 94), clampN(py, 46, 98), cb); };
    const talk = () => c.say(Math.random() < 0.4 || !USE[key][1] ? USE[key][0] : Texts.say(USE[key][1]), 2800);
    if (kind === "swim") { to(ax - 70, ay - 30, () => { c.a.classList.add("swimming"); talk(); to(ax + 70, ay - 20, () => { c.a.classList.remove("swimming"); done(); }); }); return; }
    if (kind === "coon" && typeof App !== "undefined" && App.isSolved(21)) { to(ax + 20, ay, () => { c.say(H.pick(["Ich passe auf die Vorräte auf!", "Alles sicher hier.", "Keine Kekse angerührt – wirklich!", "Seit dem Zimtstern-Fall bin ich ein neuer Waschbär."]), 2800); setTimeout(done, 3000); }); return; }
    if (kind === "cross") { to(ax - 90, ay - 30, () => to(ax + 90, ay - 30, () => { talk(); done(); })); return; }
    if (kind === "wood" && Zoo.owns("feuer")) { to(ax, ay, () => { c.say("Holz holen …", 1800); setTimeout(() => { const [fx, fy] = Zoo.anchorOf("feuer"); to(fx + 30, fy, () => { c.say("Fürs Feuer!", 2400); done(); }); }, 1200); }); return; }
    to(ax + (Math.random() - 0.5) * 60, ay + Math.random() * 18, () => {
      talk();
      if (kind === "inside") { c.a.style.transition += ", opacity .6s"; c.a.style.opacity = "0"; setTimeout(() => { c.a.style.opacity = ""; done(); }, 4500); return; }
      if (kind === "climb") anim(c, [{ transform: "translateY(0)" }, { transform: "translateY(-38px) rotate(-8deg)" }, { transform: "translateY(-38px) rotate(8deg)" }, { transform: "translateY(0)" }], 2600);
      if (kind === "hop") anim(c, [{ transform: "translateY(0)" }, { transform: "translateY(-22px)" }, { transform: "translateY(0)" }, { transform: "translateY(-14px)" }, { transform: "translateY(0)" }], 1100);
      if (kind === "slide") anim(c, [{ transform: "translate(0,0) rotate(0)" }, { transform: "translate(40px,26px) rotate(18deg)" }, { transform: "translate(0,0) rotate(0)" }], 1600);
      if (kind === "spin") anim(c, [{ transform: "scaleX(1)" }, { transform: "scaleX(-1)" }, { transform: "scaleX(1)" }, { transform: "scaleX(-1)" }, { transform: "scaleX(1)" }], 1600);
      if (kind === "hug") { anim(c, [{ transform: "rotate(0)" }, { transform: "rotate(-8deg)" }, { transform: "rotate(8deg)" }, { transform: "rotate(0)" }], 900); H.burstAt(c.a, ["💕"], 4, 30); }
      if (kind === "bow") anim(c, [{ transform: "rotate(0)" }, { transform: "rotate(18deg) translateY(6px)" }, { transform: "rotate(18deg) translateY(6px)" }, { transform: "rotate(0)" }], 1800);
      if (kind === "sing") { let n = 0; const iv = setInterval(() => { H.burstAt(c.a, ["♪", "♫"], 2, 30); if (++n > 4) clearInterval(iv); }, 500); }
      if (kind === "coon") anim(c, [{ transform: "translateX(0)" }, { transform: "translateX(-4px)" }, { transform: "translateX(4px)" }, { transform: "translateX(0)" }], 500);
      setTimeout(done, 3000);
    });
  }
  function activityLoop() {
    if (document.hidden || celebrating || typeof Zoo === "undefined") return;
    const field = document.getElementById("zoo-pen");
    if (!field || !field.clientWidth || penAsleep(field)) return;
    if (props.vogel && Math.random() < 0.35) birdVisit();
    const sadOnes = inlineCtrls.filter((c) => c.a.isConnected && !c.busy && c.a.classList.contains("sad"));
    if (sadOnes.length && Math.random() < 0.5) { H.pick(sadOnes).say(Texts.say("traurig"), 3200); return; }
    const keys = Object.keys(USE).filter((k) => Zoo.owns(k)).concat(props.ball ? ["ball", "ball"] : []);
    let free = inlineCtrls.filter((c) => c.a.isConnected && !c.busy && !c.guest && !c.a.classList.contains("sad"));
    if (!keys.length || !free.length) return;
    const key = H.pick(keys);
    // passende Tiere bevorzugen
    const prefer = { huette: "waschbaer", onsen: "capy", eisbahn: "pinguin", statue: "capy", teich: ["otter", "ente", "capy"] }[key];
    if (prefer) { const p = free.filter((c) => [].concat(prefer).includes(c.v.sp)); if (p.length) free = p; else if (key === "huette") return; }
    const c = H.pick(free);
    const M = sceneMap(field);
    if (key === "ball") {
      const aw = (c.a.offsetWidth / M.W) * 100;
      c.goTo(clampN(props.ball.x - aw / 2 + (Math.random() < 0.5 ? -4 : 4), 0, 94), clampN(props.ball.y + 4, 46, 98), () => { kickBall(c); c.say(Texts.say("ball"), 1800); setTimeout(() => (c.busy = false), 3200); });
      return;
    }
    behave(c, key, field, M, () => (c.busy = false));
  }

  /* ---------- Antippen: jedes Teil im Gehege macht etwas ---------- */
  const rectMid = (el) => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r]; };
  function bubbleAt(el, text, ms = 2800) {
    const [x, , r] = rectMid(el);
    const b = H.el("div", { class: "tap-bubble", text, style: `left:${x}px;top:${r.top}px` });
    document.getElementById("fx").append(b); setTimeout(() => b.remove(), ms);
  }
  function ringAt(el, col = "rgba(255,255,255,.9)") {
    const [x, y] = rectMid(el);
    for (let k = 0; k < 3; k++) { const d = H.el("div", { class: "tap-ring", style: `left:${x}px;top:${y}px;border-color:${col};animation-delay:${k * 0.25}s` }); document.getElementById("fx").append(d); setTimeout(() => d.remove(), 1600); }
  }
  const fxClass = (g, cls, ms) => { const z = g.querySelector(".zin") || g; z.classList.remove(cls); void z.getBoundingClientRect(); z.classList.add(cls); setTimeout(() => z.classList.remove(cls), ms); };
  const tune = (notes, step = 0.14) => notes.forEach((f, i) => H.sfx.tone(f, 0.22, "triangle", 0.13, null, i * step));
  const ZWERG = ["Pssst – ich bewache das Gehege.", "Ich bin nicht aus Gips. Glaube ich.", "Heute schon gelacht?", "Mützen sind meine Leidenschaft.", "Der Waschbär war's!", "Ich zwinkere nur bei Vollmond.", "Frohe Weihnachten, Direktorin!", "Ich hab alles im Blick."];
  const STERNBILDER = [["Der Große Kapibara", [[30, 60], [60, 40], [95, 45], [120, 70], [95, 90], [55, 88], [30, 60]]], ["Das Herz der Direktorin", [[80, 105], [40, 70], [45, 40], [80, 55], [115, 40], [120, 70], [80, 105]]], ["Der Waschbär mit Maske", [[30, 70], [55, 45], [80, 55], [105, 45], [130, 70], [80, 95], [30, 70]]], ["Die Kleine Pfote", [[80, 95], [60, 75], [100, 75], [80, 95], [50, 50], [70, 40], [90, 40], [110, 50]]]];
  function overlayCard(content, btnText = "Schließen") {
    const wrap = H.el("div", { class: "pola-wrap tap-overlay" });
    wrap.append(content, H.el("button", { class: "btn btn-green", text: btnText, onclick: () => wrap.remove() }));
    wrap.onclick = (e) => { if (e.target === wrap) wrap.remove(); };
    document.body.append(wrap); return wrap;
  }
  function telescope() {
    const [name, pts] = H.pick(STERNBILDER);
    const r = Math.random;
    const stars = Array.from({ length: 50 }, () => `<circle cx="${(r() * 160) | 0}" cy="${(r() * 140) | 0}" r="${(0.4 + r() * 1).toFixed(1)}" fill="#fff6d0" opacity="${(0.4 + r() * 0.6).toFixed(2)}"/>`).join("");
    const line = pts.map(([x, y], k) => `${k ? "L" : "M"}${x} ${y}`).join(" ");
    overlayCard(H.el("div", { class: "scope-card" },
      H.el("div", { class: "scope", html: `<svg viewBox="0 0 160 140"><rect width="160" height="140" fill="#0d1530"/>${stars}<path d="${line}" stroke="#ffd84d" stroke-width="1.2" fill="none" stroke-dasharray="3 3" class="scope-line"/>${pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#fff"/>`).join("")}</svg>` }),
      H.el("b", { text: `Sternbild: ${name}` }), H.el("span", { text: "Entdeckt durch das Gehege-Teleskop." })));
    H.sfx.tone(880, 0.6, "sine", 0.08, 1320);
  }
  function wishes() {
    const KEY = "mama-wuensche-" + (typeof CONFIG !== "undefined" ? CONFIG.year : "x");
    let list = []; try { list = JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (e) {}
    const ta = H.el("textarea", { class: "notes wish-in", id: "wunsch-text", rows: "3", maxlength: "200", placeholder: "Lieber Weihnachtsmann, ich wünsche mir …" });
    const ul = H.el("ul", { class: "wish-list" }, ...list.slice().reverse().map((w) => H.el("li", { text: w })));
    const send = H.el("button", { class: "btn", text: "Einwerfen", onclick: () => {
      const t = ta.value.trim(); if (!t) return;
      list.push(t); try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {}
      ul.prepend(H.el("li", { text: t })); ta.value = ""; H.sfx.good(); H.toast("Dein Wunsch ist im Briefkasten gelandet.");
    } });
    overlayCard(H.el("div", { class: "wish-card" }, H.el("b", { text: "Wunschzettel-Briefkasten" }), ta, send, list.length ? H.el("small", { text: "Bisher eingeworfen:" }) : null, ul));
  }
  function penPhoto() {
    const date = new Date().toLocaleDateString("de-DE", { day: "numeric", month: "long" });
    const fl = H.el("div", { class: "cam-flash" }); document.body.append(fl); fl.addEventListener("animationend", () => fl.remove());
    H.sfx.tone(2200, 0.03, "square", 0.08); H.sfx.tone(700, 0.06, "square", 0.07, null, 0.04);
    overlayCard(H.el("div", { class: "polaroid", style: "--rot:-2deg" }, H.el("div", { class: "pola-photo done pen-photo", html: Zoo.scene(null, null, true) }), H.el("div", { class: "pola-cap", text: "Unser Gehege – schöner denn je." }), H.el("div", { class: "pola-meta" }, H.el("span", { text: "Fotowand" }), H.el("span", { text: date }))));
  }
  function rocket(field) {
    const r = field.getBoundingClientRect();
    const sx = r.left + r.width * (0.2 + Math.random() * 0.6), sy = r.bottom - 20, ty = r.top + r.height * (0.08 + Math.random() * 0.2), tx = sx + (Math.random() - 0.5) * 80;
    const d = H.el("div", { class: "rocket", style: `left:${sx}px;top:${sy}px` }); document.getElementById("fx").append(d);
    H.sfx.tone(300, 0.6, "sawtooth", 0.04, 1200);
    d.animate([{ transform: "translate(0,0)" }, { transform: `translate(${tx - sx}px, ${ty - sy}px)` }], { duration: 700, easing: "ease-out" }).onfinish = () => { d.remove(); H.burst(tx, ty, ["✦", "✧", "★", "✨", "💥"].concat(["🎆"]), 22, 110); H.sfx.tone(120, 0.4, "triangle", 0.2, 60); };
  }
  function shootingStar(field) {
    const r = field.getBoundingClientRect();
    const d = H.el("div", { class: "xs-shoot tap-shoot", style: `left:${r.left + r.width * 0.1}px;top:${r.top + r.height * 0.08}px` }); document.getElementById("fx").append(d); setTimeout(() => d.remove(), 1500);
    tune([1568, 1760, 2093], 0.12); H.toast("Eine Sternschnuppe – schnell etwas wünschen!");
  }
  function sledRide(field, g) {
    const M = sceneMap(field), [dx, dy] = Zoo.posOf("rodel");
    const cs = inlineCtrls.filter((c) => c.a.isConnected);
    const v = cs.length ? H.pick(cs).v : { sp: "pinguin", col: 0, acc: "muetze" };
    const [x1, y1] = M.pct(118 + dx, 142 + dy), [x2, y2] = M.pct(225 + dx, 262 + dy);
    const w = 52 * M.sc * 1.4;
    const a = H.el("div", { class: "sled-rider", html: svg(v, { width: w }), style: `left:${x1}%;top:${y1}%` });
    field.append(a);
    a.animate([{ left: x1 + "%", top: y1 + "%", transform: "translate(-50%,-100%) rotate(0)" }, { left: x2 + "%", top: y2 + "%", transform: "translate(-50%,-100%) rotate(32deg)" }], { duration: 1500, easing: "cubic-bezier(.5,0,.8,1)", fill: "forwards" }).onfinish = () => { H.burstAt(a, ["❄", "✨"], 8, 50); setTimeout(() => a.remove(), 300); };
    H.sfx.tone(700, 1.2, "sine", 0.06, 200);
  }
  const TAP = {
    teich: (g) => { ringAt(g, "rgba(255,255,255,.95)"); H.sfx.tone(520, 0.25, "sine", 0.15, 180); },
    futter: (g) => { H.burstAt(g, ["🌾", "🥕", "🍎", "🌰"], 10, 40); H.sfx.pop(); },
    laternen: () => H.toast(Zoo.toggle("laternen") ? "Laternen an" : "Laternen aus"),
    buehne: (g) => { tune([523, 659, 784, 659, 523, 784, 1047]); let n = 0; const iv = setInterval(() => { H.burstAt(g, ["♪", "♫"], 3, 70); if (++n > 4) clearInterval(iv); }, 300); const f = inlineCtrls.filter((c) => c.a.isConnected && !c.busy && !c.guest).slice(0, 3); f.forEach((c) => { c.busy = true; behave(c, "buehne", g.closest(".pen"), sceneMap(g.closest(".pen")), () => (c.busy = false)); }); },
    huette: (g) => { fxClass(g, "fx-shake", 600); const tot = Object.values(Zoo.foodStock()).reduce((a, b) => a + b, 0); H.burstAt(g, ["📦", "🍪", "🥕"], 6, 40); bubbleAt(g, `In der Hütte: ${tot} Portionen Futter`); },
    blumen: (g) => { fxClass(g, "fx-wobble", 900); const b = H.el("div", { class: "tap-fly", html: `<svg viewBox="0 0 40 30"><ellipse cx="13" cy="11" rx="11" ry="9" fill="#ff8fa3"/><ellipse cx="27" cy="11" rx="11" ry="9" fill="#ffb347"/><ellipse cx="14" cy="22" rx="7" ry="6" fill="#c77dff"/><ellipse cx="26" cy="22" rx="7" ry="6" fill="#58b6ff"/><rect x="18.5" y="6" width="3" height="20" rx="1.5" fill="#3a2a24"/></svg>` }); const [x, y] = rectMid(g); b.style.left = x + "px"; b.style.top = y + "px"; document.getElementById("fx").append(b); b.animate([{ transform: "translate(0,0)" }, { transform: "translate(40px,-60px)" }, { transform: "translate(-20px,-120px)" }, { transform: "translate(60px,-180px)", opacity: 0 }], { duration: 2200 }).onfinish = () => b.remove(); },
    hoehle: (g) => bubbleAt(g, "Zzz … psst!"),
    onsen: (g) => { H.burstAt(g, ["💨", "○", "◦"], 10, 50); H.sfx.tone(240, 0.3, "sine", 0.1, 160); },
    kletter: (g) => { fxClass(g, "fx-wobble", 900); H.sfx.tone(200, 0.2, "triangle", 0.1); },
    vogelhaus: (g) => { H.burstAt(g, ["🐦"], 1, 50); tune([1800, 2200, 1900], 0.1); },
    spielplatz: (g) => { H.sfx.tone(900, 0.6, "sine", 0.08, 300); H.burstAt(g, ["✨"], 6, 40); },
    lichter: () => H.toast(`Lichterkette: ${Zoo.toggle("lichter")}`),
    schneemann: (g) => { const [x, , r] = rectMid(g); const h = H.el("div", { class: "particle", text: "🎩", style: `left:${x}px;top:${r.top + 10}px;font-size:26px` }); document.getElementById("fx").append(h); h.animate([{ transform: "translate(-50%,-50%) rotate(0)" }, { transform: "translate(-50%,-140px) rotate(200deg)", offset: 0.5 }, { transform: "translate(-50%,-50%) rotate(360deg)" }], { duration: 1300, easing: "ease-in-out" }).onfinish = () => h.remove(); H.sfx.boop(500); },
    fotowand: () => penPhoto(),
    stand: (g) => { H.burstAt(g, ["🍪"], 5, 60); H.sfx.pop(); },
    rodel: (g) => sledRide(g.closest(".pen"), g),
    tanne: () => { H.toast(Zoo.toggle("tanne") ? "Lichter am Baum an" : "Lichter am Baum aus"); H.sfx.tone(1568, 0.3, "sine", 0.1); },
    eisbahn: (g) => { H.sfx.tone(2400, 0.4, "sawtooth", 0.02, 1200); H.burstAt(g, ["❄", "✨"], 8, 60); },
    iglu: (g) => { const [x, , r] = rectMid(g); H.burst(x, r.top + 6, ["💨"], 4, 30); },
    kakao: (g) => { H.burstAt(g, ["☕", "💨"], 4, 40); H.sfx.pop(); },
    feuer: (g) => { const on = Zoo.toggle("feuer"); H.toast(on ? "Das Lagerfeuer brennt" : "Das Lagerfeuer ist aus"); if (on) { const [x, y] = rectMid(g); H.burst(x, y, ["✨", "🔥"], 10, 60); } },
    teleskop: () => telescope(),
    karussell: (g) => { fxClass(g, "fx-spin", 2400); tune([784, 659, 784, 880, 784, 659, 523], 0.17); },
    feuerwerk: (g) => rocket(g.closest(".pen")),
    wasserschale: (g) => { H.burstAt(g, ["💧"], 6, 30); H.sfx.tone(700, 0.12, "sine", 0.1, 400); },
    giesskanne: (g) => { H.burstAt(g, ["💧"], 8, 40); const bl = g.closest(".pen").querySelector('g.zi[data-k="blumen"]'); if (bl) { setTimeout(() => { fxClass(bl, "fx-bloom", 1200); H.burstAt(bl, ["🌸", "✨"], 8, 50); }, 500); } },
    kissen: (g) => fxClass(g, "fx-squish", 700),
    briefkasten: () => wishes(),
    strohballen: (g) => H.burstAt(g, ["🌾"], 8, 50),
    kerzen: () => H.toast(Zoo.toggle("kerzen") ? "Lichtertüten an" : "Lichtertüten aus"),
    windrad: (g) => { fxClass(g, "fx-fast", 2200); H.sfx.tone(400, 0.6, "sine", 0.05, 900); },
    teddy: (g) => { fxClass(g, "fx-wobble", 700); H.sfx.squeak(); },
    sternschnuppe: (g) => shootingStar(g.closest(".pen")),
    vogelbad: (g) => { H.burstAt(g, ["💧", "🐦"], 6, 40); tune([1900, 2300], 0.1); },
    schaukel: (g) => fxClass(g, "fx-swing", 2600),
    zwerg: (g) => { bubbleAt(g, H.pick(ZWERG), 3200); H.sfx.boop(260); },
    statue: (g) => { fxClass(g, "fx-shine", 1600); H.burstAt(g, ["✨", "⭐"], 12, 60); tune([1047, 1319, 1568], 0.1); },
    schlitten: (g) => { fxClass(g, "fx-shake", 600); H.burstAt(g, ["❄"], 6, 40); },
    schneeballen: (g) => { H.burstAt(g, ["❄", "⚪"], 8, 60); H.sfx.pop(); },
    weihnachtsstern: (g) => { fxClass(g, "fx-bloom", 1200); H.burstAt(g, ["✨"], 5, 30); },
    mistel: (g) => { fxClass(g, "fx-swing", 2600); H.burstAt(g, ["💋", "💕"], 4, 40); },
    wegweiser: (g) => { bubbleAt(g, H.pick(["Nordpol: 3.000 km", "Gehege: genau hier!", "Weihnachtsmann: bitte links abbiegen"]), 2800); H.sfx.boop(420); },
    zuckerstangen: (g) => { H.burstAt(g, ["🍬"], 6, 40); H.sfx.pop(); },
    holzrentier: (g) => { fxClass(g, "fx-wobble", 900); tune([1319, 1568], 0.12); },
    geschenke: (g) => { fxClass(g, "fx-squish", 700); H.burstAt(g, ["🎁", "✨"], 6, 50); },
    nussknacker: (g) => { fxClass(g, "fx-shake", 600); H.burstAt(g, ["🌰"], 5, 40); H.sfx.tone(180, 0.08, "square", 0.08); },
    lebkuchenhaus: (g) => { H.burstAt(g, ["🍪", "✨"], 6, 50); H.sfx.pop(); },
    schwibbogen: (g) => { H.toast(Zoo.toggle("schwibbogen") ? "Der Schwibbogen leuchtet" : "Der Schwibbogen ist aus"); H.sfx.tone(1568, 0.3, "sine", 0.1); },
    futterkrippe: (g) => H.burstAt(g, ["🌾"], 8, 50),
    schneeburg: (g) => { H.burstAt(g, ["❄", "🏰"], 8, 60); tune([784, 988, 1175], 0.12); },
    bratapfel: (g) => { H.burstAt(g, ["🍎", "💨"], 6, 50); H.sfx.pop(); },
    rentierschlitten: (g) => { fxClass(g, "fx-shake", 600); tune([1568, 1760, 1568, 1760, 1568], 0.09); H.burstAt(g, ["🔔", "✨"], 6, 50); },
    pavillon: (g) => { tune([523, 659, 784, 1047, 784, 659], 0.16); H.burstAt(g, ["🎵", "🎶"], 8, 60); },
    baumhaus: (g) => { fxClass(g, "fx-wobble", 900); H.burstAt(g, ["🍃", "✨"], 6, 50); },
    ballon: (g) => { fxClass(g, "fx-float", 3000); H.burstAt(g, ["🎈", "✨"], 5, 50); },
    riesenrad: (g) => { fxClass(g, "fx-fast", 2200); tune([784, 659, 784, 880], 0.17); },
    bimmelbahn: (g) => { fxClass(g, "fx-drive", 3000); tune([660, 880, 660], 0.18); H.burstAt(g, ["💨"], 5, 40); },
  };
  function onSceneTap(e) {
    const field = e.currentTarget;
    if (field.classList.contains("editing")) return;
    const g = e.target.closest("g.zi[data-k]");
    if (!g) { if (e.target.closest(".zoo-svg") && Zoo.owns("rasen")) { H.burst(e.clientX, e.clientY, ["✨", "🌱"], 4, 26); } return; }
    e.stopPropagation();
    const k = g.dataset.k;
    if (TAP[k]) TAP[k](g); else { H.burstAt(g, ["✨", "⭐"], 6, 40); H.sfx.tone(1200, 0.12, "sine", 0.08); if (k === "baeume") { const [x, , r] = rectMid(g); H.burst(x, r.top + 20, ["❄", "❅"], 10, 50); } }
  }

  /* ---------- Stall: hier ruhen die Tiere, die gerade nicht draußen sind ---------- */
  function stall(area, toPen, closeAll) {
    const out = outside();
    const rest = VARIANTS.filter((v) => found.has(v.id) && !out.has(v.id));
    const wrap = H.el("div", { class: "album stall" });
    wrap.append(H.el("p", { class: "rar-hint", text: `Draußen im Gehege sind gerade ${out.size} Tiere unterwegs, ${rest.length} ruhen sich im Stall aus. Jede volle Stunde wechselt die Besetzung – neue und hungrige Tiere sind immer draußen.${isNightNow() ? " Nachts schlafen mehr Tiere im Stall." : ""}` }));
    if (VARIANTS.some(hungry)) wrap.append(H.el("button", { class: "btn btn-green fr-open", text: `Futterrunde: alle ${VARIANTS.filter(hungry).length} hungrigen Tiere füttern`, onclick: () => { closeAll(); feedRound(); } }));
    const grid = H.el("div", { class: "album-grid stall-grid" });
    rest.forEach((v) => {
      const card = H.el("div", { class: "album-card stall-card r-" + v.rarity });
      const pic = H.el("div", { class: "album-pic" }); pic.innerHTML = svg(v, { fit: true });
      const info = H.el("small", { text: hungry(v) ? "hat Hunger!" : "döst im Stroh" });
      if (hungry(v)) info.classList.add("hungry-note");
      const btns = H.el("div", { class: "stall-btns" });
      if (typeof Zoo !== "undefined") {
        const [fname] = Zoo.FOOD[v.sp];
        const fb = H.el("button", { class: "feed-btn", text: Zoo.foodCount(v.sp) ? `Füttern (${fname})` : `${fname} kaufen` });
        fb.onclick = () => {
          if (!Zoo.foodCount(v.sp)) { closeAll(); Zoo.openShop("@futter"); return; }
          Zoo.useFood(v.sp, v.id); (typeof Extras !== "undefined" && Extras.track("fed"));
          H.sfx.good(); H.burstAt(pic, ["💖", "✨"], 8, 50); info.textContent = "satt und zufrieden"; info.classList.remove("hungry-note");
          fb.textContent = Zoo.foodCount(v.sp) ? `Füttern (${fname})` : `${fname} kaufen`; updateHunger();
        };
        btns.append(fb);
      }
      btns.append(H.el("button", { class: "feed-btn out-btn", text: "Ins Gehege holen", onclick: () => { bringOut(v); H.toast(`${v.name} ist jetzt draußen im Gehege.`); toPen(); } }));
      card.append(pic, H.el("b", { text: v.name }), info, btns);
      grid.append(card);
    });
    if (!rest.length) wrap.append(H.el("p", { text: "Der Stall ist leer – alle Tiere sind draußen." }));
    wrap.append(grid);
    area.append(wrap);
  }

  /* ---------- Breites Gehege auf der Startseite: Bereiche, Wischen, Stall-Knopf ---------- */
  let stallChip = null;
  function scrollPenTo(sx, instant) {
    const sc = document.querySelector("#zoo .pen-scroller"), pen = document.getElementById("zoo-pen");
    if (!sc || !pen || typeof Zoo === "undefined") return;
    const [px] = sceneMap(pen).pct(sx, 0);
    sc.scrollTo({ left: (px / 100) * pen.clientWidth - sc.clientWidth / 2, behavior: instant ? "auto" : "smooth" });
  }
  function setupInline() {
    const pen = document.getElementById("zoo-pen");
    if (!pen || typeof Zoo === "undefined" || pen.closest(".pen-scroller")) return;
    const zoo = pen.parentElement;
    const frame = H.el("div", { class: "pen-frame" });
    const sc = H.el("div", { class: "pen-scroller" });
    zoo.insertBefore(frame, pen); sc.append(pen); frame.append(sc);
    // Pfeile: immer genau einen Bereich weiter (am Rand so weit es geht)
    const zoneScroll = () => Zoo.ZONES.map(([, a, b]) => { const M = sceneMap(pen), x = M.ox + ((a + b) / 2) * M.sc; return Math.round(Math.max(0, Math.min(sc.scrollWidth - sc.clientWidth, x - sc.clientWidth / 2))); });
    const zoneNow = () => { const z = zoneScroll(); let best = 0; z.forEach((v, i) => { if (Math.abs(v - sc.scrollLeft) < Math.abs(z[best] - sc.scrollLeft)) best = i; }); return best; };
    let goal = null;
    const step = (d) => {
      const z = zoneScroll(); let i = goal ?? zoneNow();
      do { i += d; } while (i > 0 && i < z.length - 1 && z[i] === z[i - d]);
      i = Math.max(0, Math.min(z.length - 1, i)); goal = i;
      sc.scrollTo({ left: z[i], behavior: "smooth" });
      clearTimeout(step.t); step.t = setTimeout(() => (goal = null), 700);
    };
    const la = H.el("button", { class: "pen-arrow left", "aria-label": "Nach links", html: "‹", onclick: () => step(-1) });
    const ra = H.el("button", { class: "pen-arrow right", "aria-label": "Nach rechts", html: "›", onclick: () => step(1) });
    frame.append(la, ra);
    const bar = H.el("div", { class: "zone-bar" });
    const chips = Zoo.ZONES.map(([name, a, b]) => { const c = H.el("button", { class: "zone-chip", text: name, onclick: () => scrollPenTo((a + b) / 2) }); bar.append(c); return c; });
    stallChip = H.el("button", { class: "zone-chip stall-chip hidden", onclick: () => openGehege("stall") });
    bar.append(stallChip);
    zoo.insertBefore(bar, frame);
    const upd = () => {
      const now = goal ?? zoneNow();
      chips.forEach((c, i) => c.classList.toggle("active", i === now));
      la.classList.toggle("off", sc.scrollLeft < 8); ra.classList.toggle("off", sc.scrollLeft > sc.scrollWidth - sc.clientWidth - 8);
    };
    sc.addEventListener("scroll", upd, { passive: true });
    if ("IntersectionObserver" in window) new IntersectionObserver(([e]) => { penVisible = e.isIntersecting; pen.classList.toggle("offscreen", !penVisible); }, { rootMargin: "120px" }).observe(frame);
    addEventListener("resize", upd);
    requestAnimationFrame(() => { scrollPenTo(1000, true); upd(); });
  }
  function updateStallChip() {
    if (!stallChip) return;
    const n = found.size - lineup().length;
    stallChip.classList.toggle("hidden", n <= 0);
    stallChip.textContent = `Stall · ${n} ${n === 1 ? "Tier ruht" : "Tiere ruhen"}`;
  }

  function album(area) {
    const wrap = H.el("div", { class: "album" });
    const sum = H.el("div", { class: "rar-sum" });
    Object.entries(RARITY).forEach(([k, r]) => {
      const all = VARIANTS.filter((v) => v.rarity === k);
      sum.append(H.el("div", { class: "rar-box", html: `<span class="rar r-${k}">${r.label}</span><b>${all.filter((v) => found.has(v.id)).length} / ${all.length}</b>` }));
    });
    const waiting = VARIANTS.filter((v) => !available(v)).length;
    if (typeof Extras !== "undefined" && Extras.hasXmasPhoto()) wrap.append(H.el("button", { class: "album-xmas", onclick: () => Extras.showXmasPhoto() }, H.el("b", { text: `Weihnachtsfoto ${CONFIG.year}` }), H.el("span", { text: "Alle zusammen vor dem Weihnachtsbaum – antippen zum Ansehen" })));
    wrap.append(sum, H.el("p", { class: "rar-hint", text: "Tippe auf ein gefundenes Tier, um sein Foto anzusehen. Die Tiere verstecken sich überall auf der Seite, seltene leuchten ein wenig. Die legendären kommen nur ganz selten vorbei – Augen offen halten! Und an drei ganz besonderen Tagen erscheint ein mythisches Tier, aber nur an diesem einen Tag." + (waiting ? ` ${waiting} Tiere ziehen erst im Laufe des Dezembers ein.` : "") }));
    Object.keys(ALL_QUOTA).forEach((key) => {
      const sp = SPECIES[key];
      const vs = VARIANTS.filter((v) => v.sp === key);
      const n = vs.filter((v) => found.has(v.id)).length;
      const grid = H.el("div", { class: "album-grid" });
      vs.forEach((v) => {
        const has = found.has(v.id);
        const locked = !has && !available(v);
        const card = H.el("div", { class: "album-card r-" + v.rarity + (has ? "" : " missing") + (locked ? " locked" : "") });
        const pic = H.el("div", { class: "album-pic" }); pic.innerHTML = svg(v, { fit: true });
        if (has && typeof Photos !== "undefined") { card.classList.add("has-photo"); card.title = "Foto ansehen"; card.onclick = () => Photos.show(v, { replay: true }); }
        card.append(pic, H.el("b", { text: has ? v.name : "???" }), H.el("small", { text: has ? (v.title ? desc(v) : desc(v).replace(sp.name, "").replace(/^, /, "") || sp.name) : v.only && !has ? (decDay() === v.only ? "nur heute zu finden!" : decDay() > v.only || new Date() > new Date(CONFIG.year, 11, v.only, 23, 59) ? `erschien am ${v.only}. Dezember` : `erscheint nur am ${v.only}. Dezember`) : locked ? `ab ${v.from}. Dezember zu finden` : "noch nicht gefunden" }), H.el("div", { html: rarityChip(v) }));
        grid.append(card);
      });
      wrap.append(H.el("h3", {}, sp.plural, H.el("span", { text: ` ${n}/${vs.length}` })), grid);
    });
    area.append(wrap);
  }

  // Tierpaket: einmal am Tag melden, welche neuen Tiere seit dem letzten Besuch eingezogen sind
  function announcePack() {
    if (App.preview) return;
    let seen = []; try { seen = JSON.parse(localStorage.getItem(KEY + "-paket") || "[]"); } catch (e) {}
    const fresh = VARIANTS.filter((v) => v.pack && v.from > PACK_DAY && App.isUnlocked(v.from) && !seen.includes(v.id));
    if (!fresh.length) return;
    try { localStorage.setItem(KEY + "-paket", JSON.stringify([...seen, ...fresh.map((v) => v.id)])); } catch (e) {}
    const list = fresh.slice(0, 4).map((v) => `${v.name} (${SPECIES[v.sp].name})`);
    const names = fresh.length > 4 ? list.join(", ") + ` und ${fresh.length - 4} weitere` : list.length > 1 ? list.slice(0, -1).join(", ") + " und " + list[list.length - 1] : list[0];
    const verb = fresh.length === 1 ? "versteckt sich" : "verstecken sich";
    setTimeout(() => H.notify(`🔎 Neu unterwegs: ${names} ${verb} ab heute auf der Seite – kannst du ${fresh.length === 1 ? "es" : "sie"} finden?`, 7000), 4500);
  }
  // Meldung, wenn seit dem letzten Besuch eine neue Welle eingezogen ist
  function announceWaves() {
    if (App.preview) return;
    let seen = [];
    try { seen = JSON.parse(localStorage.getItem(KEY + "-wellen") || "[]"); } catch (e) {}
    const fresh = WAVES.filter((w) => w.day && App.isUnlocked(w.day) && !seen.includes(w.day));
    if (!fresh.length) return;
    try { localStorage.setItem(KEY + "-wellen", JSON.stringify([...seen, ...fresh.map((w) => w.day)])); } catch (e) {}
    setTimeout(() => { H.notify("🏡 " + fresh[fresh.length - 1].msg, 7000); H.sfx.jingle(); btn.classList.add("bump"); }, 2500);
  }

  /* ---------- Gehege auf der Startseite ---------- */
  const inlineTimers = new Set();
  const inlineLater = (fn, ms) => { const t = setTimeout(() => { inlineTimers.delete(t); fn(); }, ms); inlineTimers.add(t); };
  function refreshPens() {
    const f = document.getElementById("zoo-pen");
    if (!f) return;
    inlineTimers.forEach(clearTimeout); inlineTimers.clear();
    mountPen(f, inlineLater);
    updateStallChip();
  }

  /* ---------- Futterrunde: alle hungrigen Tiere auf einmal füttern ---------- */
  // günstigste Packungen für n Portionen (3 für 1, 7 für 2, 20 für 5 Taler)
  function cheapest(n) {
    const packs = Zoo.FOOD_PACKS, best = [[0, []]];
    for (let i = 1; i <= n; i++) { let b = null; packs.forEach(([pr, q]) => { const prev = best[Math.max(0, i - q)]; const c = prev[0] + pr; if (!b || c < b[0]) b = [c, [...prev[1], [pr, q]]]; }); best[i] = b; }
    return best[n];
  }
  function feedRound() {
    if (typeof Zoo === "undefined" || document.querySelector(".fr-wrap")) return;
    const list = VARIANTS.filter(hungry);
    if (!list.length) { H.toast("Alle Tiere sind satt und zufrieden!"); return; }
    const bySp = {}; list.forEach((v) => (bySp[v.sp] = bySp[v.sp] || []).push(v));
    const wrap = H.el("div", { class: "pola-wrap fr-wrap", role: "dialog", "aria-label": "Futterrunde" });
    const card = H.el("div", { class: "fr-card" });
    const close = () => { wrap.classList.add("closing"); setTimeout(() => wrap.remove(), 250); };
    wrap.onclick = (e) => { if (e.target === wrap) close(); };
    const render = () => {
      card.innerHTML = "";
      const rows = Object.keys(bySp).map((sp) => { const hung = bySp[sp].filter(hungry).length; return { sp, hung, stock: Zoo.foodCount(sp) }; }).filter((r) => r.hung);
      const canFeed = rows.reduce((n, r) => n + Math.min(r.hung, r.stock), 0);
      const missing = rows.filter((r) => r.stock < r.hung).map((r) => ({ ...r, need: r.hung - r.stock, buy: cheapest(r.hung - r.stock) }));
      const cost = missing.reduce((n, m) => n + m.buy[0], 0);
      const total = rows.reduce((n, r) => n + r.hung, 0);
      card.append(
        H.el("div", { class: "fr-kalle", html: svg({ sp: "capy", col: 0, acc: "orange" }, { fit: true }) + `<span class="fr-bell">🔔</span>` }),
        H.el("b", { class: "fr-title", text: "Futterrunde" }),
        H.el("p", { class: "fr-sub", text: total === 1 ? "Ein Tier hat heute noch nichts bekommen." : `${total} Tiere haben heute noch nichts bekommen.` }),
        H.el("div", { class: "fr-rows" }, ...rows.map((r) => H.el("div", { class: "fr-row" + (r.stock < r.hung ? " short" : "") },
          H.el("span", { class: "fr-ic", html: Zoo.foodIcon(r.sp) }),
          H.el("span", { class: "fr-name", text: `${SPECIES[r.sp].plural}: ${r.hung} hungrig` }),
          H.el("span", { class: "fr-stock", text: r.stock >= r.hung ? `${Zoo.FOOD[r.sp][0]} ✓` : `${r.stock} von ${r.hung} da` })))));
      const btns = H.el("div", { class: "fr-btns" });
      if (missing.length) {
        const buy = H.el("button", { class: "btn" + (Zoo.coins() >= cost ? " btn-green" : " btn-soft"), text: Zoo.coins() >= cost ? `Fehlendes Futter kaufen (${cost} Taler)` : `Für alles Futter fehlen ${cost - Zoo.coins()} Taler` });
        buy.disabled = Zoo.coins() < cost;
        buy.onclick = () => { missing.forEach((m) => m.buy[1].forEach(([pr, q]) => Zoo.buyFood(m.sp, pr, q))); H.sfx.pop(); render(); };
        btns.append(buy);
      }
      const go = H.el("button", { class: "btn " + (missing.length ? "btn-soft" : "btn-green"), text: canFeed === total ? (total === 1 ? "Füttern" : `Alle ${total} füttern`) : `${canFeed} füttern` });
      go.disabled = !canFeed;
      go.onclick = () => runRound();
      btns.append(go, H.el("button", { class: "fr-later", text: "Später", onclick: close }));
      card.insertBefore(btns, card.querySelector(".fr-rows")); // Knöpfe oben, die Liste darunter
    };
    const runRound = () => {
      const fed = [];
      Object.keys(bySp).forEach((sp) => bySp[sp].filter(hungry).forEach((v) => { if (Zoo.useFood(sp, v.id)) fed.push(v); }));
      if (!fed.length) return;
      if (typeof Extras !== "undefined") Extras.track("fed", fed.length, null, { noTask: true });
      card.innerHTML = "";
      const stage = H.el("div", { class: "fr-stage" });
      const show = fed.slice(0, 18);
      show.forEach((v, i) => {
        const a = H.el("div", { class: "fr-ani", style: `--i:${i}`, html: svg(v, { fit: true }) + `<span class="fr-food">${Zoo.foodIcon(v.sp)}</span>` });
        stage.append(a);
      });
      if (fed.length > show.length) stage.append(H.el("div", { class: "fr-more", text: `+${fed.length - show.length}` }));
      card.append(H.el("div", { class: "fr-kalle ring", html: svg({ sp: "capy", col: 0, acc: "orange" }, { fit: true }) + `<span class="fr-bell">🔔</span>` }), H.el("b", { class: "fr-title", text: "Essen ist fertig!" }), stage);
      [1319, 1568, 1319, 1568].forEach((f, i) => H.sfx.tone(f, 0.18, "triangle", 0.08, null, i * 0.16));
      setTimeout(() => {
        const r = stage.getBoundingClientRect(); H.burst(r.left + r.width / 2, r.top + r.height / 2, ["💖", "💕", "✨"], 26, 140); H.sfx.good();
        const left = VARIANTS.filter(hungry).length;
        card.append(H.el("p", { class: "fr-sub", text: fed.length === 1 ? `${fed[0].name} ist satt und glücklich!` : `${fed.length} Tiere sind satt und glücklich!` + (left ? ` ${left} warten noch auf Futter.` : "") }),
          H.el("div", { class: "fr-btns" }, H.el("button", { class: "btn btn-green", text: "Schön!", onclick: close })));
      }, 1400 + Math.min(18, fed.length) * 60);
      updateHunger(); inlineCtrls.forEach((c) => !c.guest && c.setSad(hungry(c.v)));
    };
    render();
    wrap.append(card); document.body.append(wrap);
  }

  /* ---------- Mythische Tiere: großer Auftritt nur an ihrem Tag ---------- */
  let mythEl = null, mythNext = 0, mythLeft = 0;
  const mythToday = () => VARIANTS.find((v) => v.rarity === "mythisch" && v.only === decDay() && !found.has(v.id)) || null;
  function mythTick() {
    const v = mythToday();
    if (!v || mythEl || Date.now() < mythNext || document.hidden || H.busy() || document.querySelector(".gehege-overlay, .mk-cinema, .myth-wow")) return;
    mythAppear(v);
  }
  function chime(notes, gap = 0.09, type = "sine", vol = 0.09) { notes.forEach((f, i) => H.sfx.tone(f, 0.5, type, vol, null, i * gap)); }
  function mythAppear(v) {
    const w = Math.min(150, Math.max(110, innerWidth * 0.34));
    const x = innerWidth * (0.3 + Math.random() * 0.4), y = innerHeight * (0.4 + Math.random() * 0.16);
    mythEl = H.el("div", { class: "myth-comet", html: "<i></i>✦" });
    document.body.append(mythEl);
    chime([1568, 1760, 2093, 2349], 0.07, "sine", 0.06);
    const sx = innerWidth + 60, sy = -60, ang = (Math.atan2(y - sy, x - sx) * 180) / Math.PI;
    mythEl.style.setProperty("--ang", ang + "deg");
    mythEl.animate([{ transform: `translate(${sx}px, ${sy}px)` }, { transform: `translate(${x}px, ${y}px)` }], { duration: 1400, easing: "cubic-bezier(.35,.1,.35,1)", fill: "forwards" }).onfinish = () => {
      mythEl.remove();
      const el = H.el("div", { class: "myth-appear", role: "button", "aria-label": `Mythisches Tier: ${v.name} – antippen!`, style: `left:${x}px;top:${y}px;width:${w}px;height:${w}px` });
      el.innerHTML = `<div class="my-beam"></div><div class="my-rays"></div><div class="my-halo"></div><div class="my-ani">${svg(v, { fit: true })}</div>` + [0, 1, 2, 3, 4, 5].map((k) => `<span class="my-spark" style="--k:${k}">✦</span>`).join("") + `<div class="my-label">✦ Mythisch ✦</div>`;
      document.body.append(el); mythEl = el; onScreen.add(v.id);
      H.burst(x, y, ["✦", "✧", "✨", "🌟", "💫"], 34, 170);
      chime([523, 659, 784, 1047, 1319, 1568], 0.11, "triangle", 0.09);
      H.toast("✦ Ein MYTHISCHES Tier ist erschienen! Schnell antippen!", 5500);
      el.addEventListener("click", (e) => { e.stopPropagation(); mythCatch(v, el); });
      el._t = setTimeout(() => mythLeave(v, el), 32000);
    };
  }
  function mythLeave(v, el) {
    if (el.dataset.gone) return; el.dataset.gone = "1"; onScreen.delete(v.id);
    el.animate([{ opacity: 1, transform: "translate(-50%,-50%) scale(1)" }, { opacity: 0, transform: "translate(-50%,-260%) scale(.4)" }], { duration: 1200, easing: "ease-in", fill: "forwards" }).onfinish = () => el.remove();
    mythEl = null; mythNext = Date.now() + 120000; mythLeft++;
    H.toast(mythLeft === 1 ? "Oh – es ist weitergezogen! Vielleicht kommt es heute nochmal vorbei …" : "Weitergezogen … Augen offen halten!", 4500);
  }
  function mythCatch(v, el) {
    if (el.dataset.gone) return; el.dataset.gone = "1"; clearTimeout(el._t);
    found.add(v.id); since[v.id] = Date.now(); save(); onScreen.delete(v.id); mythEl = null;
    const r = el.getBoundingClientRect();
    el.classList.add("caught"); setTimeout(() => el.remove(), 900);
    H.burst(r.left + r.width / 2, r.top + r.height / 2, ["✦", "🌟", "✨", "💫", "🌈"], 40, 200);
    if (typeof Extras !== "undefined") Extras.track("found");
    if (typeof Zoo !== "undefined") Zoo.addCoins(150, { x: r.left + r.width / 2, y: r.top + r.height / 2 });
    updateBtn(true); setTimeout(refreshPens, 1300);
    setTimeout(() => mythWow(v), 650);
  }
  function mythWow(v) {
    const ov = H.el("div", { class: "myth-wow", role: "dialog", "aria-label": "Mythisches Tier gefunden" });
    ov.innerHTML = `<div class="mw-sky"></div><div class="mw-rays"></div>`;
    const card = H.el("div", { class: "mw-card" },
      H.el("div", { class: "mw-kicker", text: "✦ Mythisches Tier ✦" }),
      H.el("div", { class: "mw-stage", html: `<div class="mw-halo"></div><div class="mw-ani">${svg(v, { fit: true })}</div>` }),
      H.el("h2", { text: v.name }),
      H.el("div", { class: "mw-title", text: v.title }),
      H.el("p", { text: `Mythische Tiere erscheinen nur an einem einzigen Tag im Jahr – ${v.name} nur am ${v.only}. Dezember. Und du hast es entdeckt!` }),
      H.el("div", { class: "mw-coins", text: "+150 Taler" }),
      H.el("button", { class: "btn mw-btn", text: "Wunderbar! Ins Album damit", onclick: () => { ov.classList.add("out"); setTimeout(() => ov.remove(), 450); if (typeof Photos !== "undefined") setTimeout(() => Photos.show(v), 500); } }));
    ov.append(card); document.body.append(ov); document.getElementById("toast")?.classList.remove("show");
    H.rain(["✦", "🌟", "✨", "💫", "⭐"], 70);
    setTimeout(() => H.confetti(["✦", "🌈", "💜", "💙", "💛"], 60), 600);
    chime([392, 523, 659, 784, 1047, 784, 1047, 1319, 1568], 0.13, "triangle", 0.12);
    setTimeout(() => chime([1047, 1319, 1568, 2093], 0.09, "sine", 0.07), 1400);
  }

  function init() {
    H = App.h;
    load();
    setInterval(mythTick, 4000); mythNext = Date.now() + 15000;
    btn = H.el("button", { id: "gehege-btn", "aria-label": "Tiergehege öffnen" });
    btn.innerHTML = `<svg viewBox="0 0 40 30" width="30" height="22" aria-hidden="true"><g fill="#8a5a3b"><rect x="3" y="6" width="5" height="22" rx="2"/><rect x="17" y="6" width="5" height="22" rx="2"/><rect x="31" y="6" width="5" height="22" rx="2"/><rect x="0" y="11" width="40" height="4" rx="2"/><rect x="0" y="20" width="40" height="4" rx="2"/></g></svg><span>Gehege</span><span class="g-count"></span>`;
    btn.addEventListener("click", (e) => { e.stopPropagation(); H.sfx.boop(500); openGehege(); });
    setTimeout(hideLoop, 2500); setTimeout(hideLoop, 6000); setInterval(hideLoop, 5000);
    setInterval(activityLoop, 7500);
    document.body.append(btn);
    updateBtn();
    announceWaves(); announcePack();
    setupInline();
    refreshPens();
    // Nachwuchs einmalig ankündigen
    try { if (typeof App !== "undefined" && App.isSolved(17) && !localStorage.getItem("mama-nachwuchs-" + CONFIG.year)) { localStorage.setItem("mama-nachwuchs-" + CONFIG.year, "1"); setTimeout(() => H.notify("Der Nachwuchs aus Kapitel 17 ist eingezogen! Tipp die Kleinen im Gehege an und gib ihnen Namen.", 7000), 3000); } } catch (e) {}
    let lastHour = hourNow();
    setInterval(() => { if (hourNow() !== lastHour && !celebrating && !document.querySelector(".gehege-overlay")) { lastHour = hourNow(); refreshPens(); } }, 60000);
    updateHunger(); setInterval(() => { updateHunger(); inlineCtrls.forEach((c) => !c.guest && c.setSad(hungry(c.v))); }, 60000);
    setTimeout(spawn, 600); setTimeout(spawn, 2500);
    setInterval(spawn, 2600);
  }

  function sayRandom(text) { const cs = inlineCtrls.filter((c) => c.a.isConnected && !c.guest); if (cs.length) H.pick(cs).say(text, 3000); }
  return { TOTAL, PACK_QUOTA, PACK_DAY, feedRound, mythAppear: () => { const v = mythToday(); if (v && !mythEl) mythAppear(v); }, BABIES, scrollPenTo, debugHide, spotOf, SPOT_KEYS, SPECIES, VARIANTS, RARITY, sayRandom, isFound: (id) => found.has(id), rename, refreshPens, hungryCount, updateHunger, ownedOf, celebrate, hideIn, clearIn, svg, inner, desc, init, openGehege, foundCount: () => found.size };
})();

/* Trailer (1:30): Leertaste startet, Leertaste oder Esc bricht ab */

// ===== SCHALTER: true = an, false = aus =====
const SCHALTER = {
  regen: true,      // Code-Regen
  wackeln: true,    // Einschlag mit Farbsplit
  balken: true,     // Kinobalken
  glow: true,       // Leuchten ums Band
  warp: true,       // Sternentunnel
  partikel: true,   // Schlusstitel setzt sich aus Partikeln zusammen
  glitch: true,     // Bildstörung vor Szenenwechseln
  welle: true,      // Schockwelle bei jedem Boom
  terminal: true,   // getippte Hacker-Zeilen
  echo: true,       // Nachleuchten hinter dem Band
  sterne: true,     // 3D-Sternenwolke, dehnt sich beim Boom
  druckwelle: true, // Kopien des Bandes fliegen nach außen
  lichtstreif: true,// Kino-Linsenreflex auf jeder Kick
  filmlook: true,   // Korn und dunkle Ränder
  vollbild: true    // Vollbild ohne Mauszeiger beim Start
};

// ===== DREHBUCH: [Sekunde, Aktion, Wert, Dauer] =====  (ein Takt = 2 s)
const DREHBUCH = [
  // Prolog
  [ 0,   "schwarz"], [ 0, "zoom", 1.9, 0], [ 0.3, "einblenden", 6], [ 0.3, "zoom", 1.15, 8],
  [ 1,   "titel", "Was, wenn ein Weg …"],
  [ 4.5, "titel", "… keine Rückseite hat?"],
  // Effekte
  [ 0, "regen", true], [ 8, "regen", false],
  [43.6, "schwarz"], [44, "einblenden", 0.05],   // kurzes Loch vor dem Drop
  [44, "regen", true], [52, "regen", false],
  [84, "regen", true],
  // Glitch: Wert = Dauer in Sekunden
  [23.5, "glitch", 0.5], [43, "glitch", 0.6], [53.5, "glitch", 0.5], [71.5, "glitch", 0.5],
  [2, "terminal", "> verbindung wird aufgebaut ..."], [7.5, "terminal", ""],
  [24.5, "terminal", "> hack_format.start()"], [30, "terminal", ""],
  [44.5, "terminal", "> zugang gewährt"], [49, "terminal", ""],
  [16, "echo", true], [24, "echo", false], [72, "echo", true], [84, "echo", false],
  // Akt 1: Möbiusband
  [ 8,   "blitz"], [ 8, "titel", "Das Möbiusband"], [ 8, "zoom", 0.85, 1], [ 8, "verdrillung", 0],
  [12,   "titel", ""], [12, "verdrillung", 3],
  [16,   "kugel", true], [16, "titel", "Eine Fläche. Kein Ende."], [16, "zoom", 0.7, 6],
  [22,   "titel", ""],
  // Akt 2: Hack-Format
  [24,   "blitz"], [24, "titel", "Unser Format: Hacken"], [24, "zoom", 1.0, 1], [24, "pulse", true],
  [28,   "titel", "Ausprobieren."], [28, "herumtollen", true],
  [32,   "titel", "Zerschneiden."], [32, "schnitt", true],
  [36,   "titel", "Neu denken."], [36, "schnitt", false], [36, "zittern", true],
  [40,   "titel", ""], [40, "klein", true], [40, "pulse", false], [40, "herumtollen", false], [40, "kugel", false], [40, "zoom", 0.6, 4],
  // Drop
  [44,   "blitz"], [44, "klein", false], [44, "zittern", false], [44, "kamerafahrt", true], [44, "titel", "Steig ein."],
  [47,   "titel", ""],
  [52,   "kamerafahrt", false], [52, "zoom", 1.0, 1],
  // Generatoren
  [54,   "blitz"], [54, "karten", true], [54, "titel", "Unsere Werkzeuge"],
  [56,   "gross", 0], [56, "titel", "Der Transformationsweg"],
  [57.5, "tasteImFrame", "s", 0],    // Taste, Fenster (0 = erstes)
  [59,   "titel", ""],
  [62,   "blitz"], [62, "gross", 1], [62, "titel", "Möbius-Generator"],
  [65,   "blitz"], [65, "gross", 2], [65, "titel", "Plakat-Generator"],
  [68,   "blitz"], [68, "gross", 3], [68, "titel", "Kompetenznachweis-Generator"],
  [70,   "karten", false], [70, "titel", ""],
  // Finale
  [72,   "blitz"], [72, "buchstaben", "RAUM"], [72, "zoom", 0.9, 2],
  [76,   "titel", "Räume für jeden"],
  [84,   "blitz"], [84, "titel", ""], [84, "partikel", "TRANSFORMATIONSWEG"], [84, "zoom", 1.2, 5],
  [87,   "ausblenden", 3],
  // Neue Effekte ("ende" entfällt: Schlussbild bleibt bis zur Leertaste stehen)
  [ 0, "balken", true], [54, "balken", false], [72, "balken", true],
  [ 8, "glow", true], [54, "glow", false], [72, "glow", true], [87, "glow", false],
  [44, "warp", true], [52, "warp", false]
];

// ===== Abspiel-Logik und Sound =====
(() => {
  const el = css => {
    const d = document.createElement("div");
    d.style.cssText = "position:fixed;display:none;pointer-events:none;" + css;
    d.addEventListener("click", e => e.stopPropagation());
    document.body.appendChild(d);
    return d;
  };
  const sperre = el("inset:0;z-index:44"); sperre.style.pointerEvents = "auto";
  const blende = el("inset:0;z-index:45;background:#000");
  const blitz = el("inset:0;z-index:47;background:#bfefff;opacity:0");
  const titel = el("left:0;right:0;bottom:8vh;z-index:46;text-align:center;padding:0 4vw;font:700 clamp(28px,6vw,76px) var(--atk);color:var(--ink);text-shadow:0 0 6px #000,0 0 14px #000,0 0 30px var(--neon)");

  const WORT = LETTER_SEQUENCE.slice();
  let laeuft = false, t0 = 0, index = 0, plan = [], fahrt = null, grundZoom = 1, takt = 0;
  let out, duck, rauschen, zerre, hall, schlaege = [];
  const toene = [playNodeSound, playDockSound]; // Klicktöne der Seite
  const benutzt = new Set(); // Fenster, die nach dem Trailer neu geladen werden

  // ----- Synthesizer -----
  const hz = n => 440 * Math.pow(2, (n - 69) / 12);
  const huelle = (t, peak, len, ziel) => {
    const g = audioCtx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    g.connect(ziel);
    return g;
  };
  function ton(t, note, len, peak, typ = "sawtooth", cutoff = 2000, ziel = duck, detune = 0) {
    const o = audioCtx.createOscillator(), f = audioCtx.createBiquadFilter();
    o.type = typ; o.frequency.value = hz(note); o.detune.value = detune;
    f.type = "lowpass"; f.frequency.value = cutoff;
    o.connect(f); f.connect(huelle(t, peak, len, ziel));
    o.start(t); o.stop(t + len + 0.05);
  }
  function noise(t, len, peak, typ, freq, bisFreq, ziel = out) {
    const s = audioCtx.createBufferSource(), f = audioCtx.createBiquadFilter();
    s.buffer = rauschen; s.loop = true; f.type = typ;
    f.frequency.setValueAtTime(freq, t);
    const g = huelle(t, peak, len, ziel);
    if (bisFreq) { // Riser: anschwellen
      f.frequency.exponentialRampToValueAtTime(bisFreq, t + len);
      g.gain.cancelScheduledValues(t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.exponentialRampToValueAtTime(peak, t + len - 0.02);
      g.gain.linearRampToValueAtTime(0, t + len);
    }
    s.connect(f); f.connect(g);
    s.start(t); s.stop(t + len + 0.05);
  }
  // Dunkel und filmisch: tiefes E, wenige Töne, viel Raum
  function kick(t, peak = 1) {
    const o = audioCtx.createOscillator();
    o.frequency.setValueAtTime(140, t);
    o.frequency.exponentialRampToValueAtTime(41, t + 0.12);
    o.connect(huelle(t, peak, 0.6, out));
    o.start(t); o.stop(t + 0.65);
    duck.gain.setValueAtTime(0.3, t); // Sidechain-Pumpen
    duck.gain.linearRampToValueAtTime(1, t + 0.35);
    schlaege.push(t);
  }
  function snare(t, peak = 0.55) {
    noise(t, 0.25, peak, "bandpass", 1500, 0, out);
    noise(t, 0.25, peak * 0.7, "bandpass", 1500, 0, hall);
    ton(t, 50, 0.15, peak * 0.5, "triangle", 900, out);
  }
  // "Braam": breiter Blechbläser-Stoß
  function braam(t, peak = 0.16) {
    [28, 40, 47].forEach(n => [-14, 0, 14].forEach(d => {
      const o = audioCtx.createOscillator(), f = audioCtx.createBiquadFilter();
      o.type = "sawtooth"; o.frequency.value = hz(n); o.detune.value = d;
      f.type = "lowpass"; f.frequency.setValueAtTime(120, t);
      f.frequency.exponentialRampToValueAtTime(1800, t + 0.25);
      f.frequency.exponentialRampToValueAtTime(150, t + 2.8);
      const g = huelle(t, peak, 3, out);
      o.connect(f); f.connect(g); g.connect(hall);
      o.start(t); o.stop(t + 3.1);
    }));
  }
  function boom(t) {
    einschlaege.push(t);
    kick(t, 1.2);
    ton(t, 28, 3, 0.7, "sine", 200, out);
    noise(t, 2, 0.3, "lowpass", 900, 0, hall);
    braam(t);
  }
  const bass = (t, n, len, cutoff) => {
    ton(t, n, len, 0.3, "sawtooth", cutoff, zerre, -10);
    ton(t, n, len, 0.3, "sawtooth", cutoff, zerre, 10);
    ton(t, n, len, 0.4, "sine", 300);
  };

  // Ein Takt = 2 s
  function spieleTakt(n, t) {
    const drop = n >= 22 && n < 36, pause = n === 20 || n === 21, finale = n >= 36 && n < 42;
    // 4) Kurze Stille direkt vor dem Drop
    if (n === 21) {
      out.gain.setTargetAtTime(0, t + 1.6, 0.02);
      out.gain.setValueAtTime(0.85, t + 1.99);
    }
    // Liegender Grundton
    if (n % 2 === 0 && n < 43) [-8, 8].forEach(d => ton(t, 28, 4.4, 0.14, "sawtooth", 220, duck, d));
    if ([4, 12, 22, 27, 31, 36, 42].includes(n)) boom(t);
    if (n < 4) { kick(t, 0.7); kick(t + 0.33, 0.4); }
    if (n === 3 || n === 11) noise(t, 2, 0.2, "bandpass", 150, 4000);
    if (n === 20) noise(t, 4, 0.45, "bandpass", 100, 6000);
    if (n === 21) [0, 0.5, 1, 1.25, 1.5, 1.625].forEach((d, i) => kick(t + d, 0.4 + i * 0.1));
    // Pulsierender Bass: fast nur E, am Taktende ein F
    if (n >= 4 && n < 36 && !pause)
      for (let i = 0; i < 8; i++) bass(t + i * 0.25, i === 7 && n % 2 ? 29 : 28, 0.23, drop ? 900 : 180 + n * 18);
    if (n >= 4 && n < 12) { kick(t); kick(t + 1.25, 0.8); }
    if (n >= 12 && n < 36 && !pause) { // gebrochener Beat
      kick(t); kick(t + 0.75, 0.7); kick(t + 1.25, 0.9); snare(t + 0.5); snare(t + 1.5);
      if (drop) for (let i = 0; i < 8; i++) noise(t + i * 0.25, 0.05, i % 2 ? 0.1 : 0.05, "highpass", 7000);
    }
    // Finale: halbes Tempo mit Streicherfläche
    if (finale) {
      kick(t); snare(t + 1, 0.7);
      const akkord = n < 38 ? [52, 55, 59] : n < 40 ? [48, 52, 55] : [50, 54, 57];
      akkord.forEach(a => [-9, 9].forEach(d => ton(t, a, 2.4, 0.05, "sawtooth", 1400, hall, d)));
      bass(t, n < 38 ? 28 : n < 40 ? 24 : 26, 1.8, 300);
    }
  }

  function soundStart() {
    const comp = audioCtx.createDynamicsCompressor();
    comp.threshold.value = -14; comp.ratio.value = 8;
    out = audioCtx.createGain(); out.gain.value = 0.85;
    duck = audioCtx.createGain(); duck.connect(out);
    out.connect(comp); comp.connect(audioCtx.destination);
    // Verzerrer: Obertöne machen den Bass auch auf Laptops spürbar
    zerre = audioCtx.createWaveShaper();
    zerre.curve = Float32Array.from({ length: 256 }, (_, i) => Math.tanh((i / 128 - 1) * 3) * 0.6);
    zerre.connect(duck);
    const rate = audioCtx.sampleRate;
    rauschen = audioCtx.createBuffer(1, rate, rate);
    const d = rauschen.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    // Großer Hall
    const impuls = audioCtx.createBuffer(2, rate * 3, rate);
    for (let c = 0; c < 2; c++) {
      const k = impuls.getChannelData(c);
      for (let i = 0; i < k.length; i++) k[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / k.length, 3);
    }
    hall = audioCtx.createConvolver(); hall.buffer = impuls; hall.connect(out);
    schlaege = [];
  }

  // ----- Effekte -----
  // 1) Code-Regen: pro Spalte fällt ein Zeichen, alte verblassen
  const regen = document.createElement("canvas");
  regen.style.cssText = "position:fixed;inset:0;z-index:44;pointer-events:none;display:none;transition:opacity .8s;opacity:0";
  document.body.appendChild(regen);
  const stift = regen.getContext("2d");
  const ZEICHEN = "アカサタナハマヤラワ0123456789∞<>/{}";
  const zufall = () => ZEICHEN[Math.random() * ZEICHEN.length | 0];
  let tropfen = [], letzterRegen = 0;
  function regenStart() {
    regen.width = innerWidth; regen.height = innerHeight;
    tropfen = Array.from({ length: Math.ceil(innerWidth / 18) }, () => -Math.random() * 40);
  }
  function regenBild(jetzt) {
    if (jetzt - letzterRegen < 0.05) return; // 20 Bilder pro Sekunde
    letzterRegen = jetzt;
    stift.globalCompositeOperation = "destination-out"; // Spur ausblenden
    stift.fillStyle = "rgba(0,0,0,.14)";
    stift.fillRect(0, 0, regen.width, regen.height);
    stift.globalCompositeOperation = "source-over";
    stift.font = "16px monospace"; stift.fillStyle = "#4cc9f0";
    tropfen.forEach((y, i) => {
      stift.fillText(zufall(), i * 18, y * 18);
      tropfen[i] = y * 18 > regen.height && Math.random() > 0.96 ? 0 : y + 1;
    });
  }
  // 2) Titel entschlüsseln sich von links nach rechts
  let text = "", textAb = 0;
  function titelBild(jetzt) {
    if (!textAb) return;
    const fertig = Math.floor((jetzt - textAb) / 0.7 * text.length);
    titel.textContent = [...text].map((z, i) => i < fertig || z === " " ? z : zufall()).join("");
    if (fertig >= text.length) textAb = 0;
  }
  // 3) Einschlag: Wackeln und Farbsplit bei jedem Boom
  let einschlaege = [];
  function einschlagBild(jetzt) {
    while (einschlaege.length > 1 && einschlaege[1] <= jetzt) einschlaege.shift();
    const k = SCHALTER.wackeln && einschlaege[0] <= jetzt ? Math.exp(-(jetzt - einschlaege[0]) * 5) : 0;
    const dx = (Math.random() - 0.5) * 30 * k, dy = (Math.random() - 0.5) * 30 * k;
    canvas.style.transform = "translate(" + dx + "px," + dy + "px)";
    titel.style.textShadow = (14 * k) + "px 0 #ff2a6d," + (-14 * k) + "px 0 #05d9e8,0 0 14px #000,0 0 30px var(--neon)";
  }

  // 5) Kinobalken
  const balken = ["top", "bottom"].map(seite => el("left:0;right:0;height:9vh;" + seite + ":0;z-index:45;background:#000;transition:transform .8s"));
  const balkenZeigen = an => balken.forEach((b, i) => { b.style.transform = an ? "none" : "translateY(" + (i ? 100 : -100) + "%)"; });

  // 6) Glow: kleines, unscharfes Abbild der 3D-Szene darübergelegt
  const ebene = css => {
    const c = document.createElement("canvas");
    c.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;display:none;" + css;
    document.body.appendChild(c);
    return c;
  };
  const glow = ebene("z-index:1;mix-blend-mode:screen;filter:blur(12px) brightness(2)");
  const glowStift = glow.getContext("2d");
  let glowAn = false;
  function glowBild() {
    glow.style.display = glowAn ? "block" : "none";
    if (!glowAn) return;
    glowStift.drawImage(canvas, 0, 0, glow.width, glow.height);
    glow.style.transform = canvas.style.transform;
  }

  // 7) Warp: Sterne rasen aus der Mitte nach außen
  const warp = ebene("z-index:3;mix-blend-mode:screen");
  const warpStift = warp.getContext("2d");
  let sterne = [];
  function warpBild() {
    if (warp.style.display === "none") return;
    const w = warp.width, h = warp.height;
    warpStift.clearRect(0, 0, w, h);
    warpStift.strokeStyle = "#bfefff";
    sterne.forEach(st => {
      const alt = st.r;
      st.r = st.r * 1.09 + 1;
      warpStift.lineWidth = st.r / w * 4;
      warpStift.beginPath();
      warpStift.moveTo(w / 2 + Math.cos(st.a) * alt, h / 2 + Math.sin(st.a) * alt);
      warpStift.lineTo(w / 2 + Math.cos(st.a) * st.r, h / 2 + Math.sin(st.a) * st.r);
      warpStift.stroke();
      if (st.r > w * 0.7) st.r = 30 + Math.random() * 80;
    });
  }

  // 8) Partikel fliegen zusammen und bilden den Schlusstitel
  const staub = ebene("z-index:46");
  const staubStift = staub.getContext("2d");
  let teilchen = [];
  function partikelText(wortlaut) {
    const w = staub.width = innerWidth, h = staub.height = innerHeight;
    // Text unsichtbar zeichnen und merken, wo Pixel liegen
    staubStift.font = "700 100px sans-serif";
    const groesse = Math.min(h * 0.2, 90 * w / staubStift.measureText(wortlaut).width);
    staubStift.font = "700 " + groesse + "px sans-serif";
    staubStift.textAlign = "center"; staubStift.textBaseline = "middle";
    staubStift.fillText(wortlaut, w / 2, h / 2);
    const pixel = staubStift.getImageData(0, 0, w, h).data;
    const schritt = Math.max(3, Math.round(groesse / 28));
    teilchen = [];
    for (let y = 0; y < h; y += schritt)
      for (let x = 0; x < w; x += schritt)
        if (pixel[(y * w + x) * 4 + 3] > 128)
          teilchen.push({ x: Math.random() * w, y: Math.random() * h, zx: x, zy: y, tempo: 0.03 + Math.random() * 0.06, punkt: schritt * 0.7 });
    staub.style.display = "block";
  }
  function partikelBild() {
    if (staub.style.display === "none") return;
    staubStift.clearRect(0, 0, staub.width, staub.height);
    staubStift.fillStyle = "#e8fbff";
    teilchen.forEach(p => {
      p.x += (p.zx - p.x) * p.tempo; // jedes Bild ein Stück näher ans Ziel
      p.y += (p.zy - p.y) * p.tempo;
      staubStift.fillRect(p.x, p.y, p.punkt, p.punkt);
    });
  }

  // 9) Glitch: verschobene Streifen der 3D-Szene
  const stoer = ebene("z-index:3");
  const stoerStift = stoer.getContext("2d");
  let stoerBis = 0;
  function glitchBild(jetzt) {
    const an = jetzt < stoerBis;
    stoer.style.display = an ? "block" : "none";
    if (!an) return;
    const w = stoer.width, h = stoer.height, f = canvas.height / h;
    stoerStift.clearRect(0, 0, w, h);
    for (let i = 0; i < 9; i++) {
      const y = Math.random() * h, hoehe = 4 + Math.random() * 40, dx = (Math.random() - 0.5) * 160;
      stoerStift.drawImage(canvas, 0, y * f, canvas.width, hoehe * f, dx, y, w, hoehe);
      stoerStift.fillStyle = i % 2 ? "rgba(255,42,109,.25)" : "rgba(5,217,232,.25)";
      stoerStift.fillRect(dx, y, w, 2);
    }
  }

  // 10) Schockwelle: ein Ring läuft vom Zentrum nach außen
  const welle = ebene("z-index:43");
  const welleStift = welle.getContext("2d");
  function welleBild(jetzt) {
    const w = welle.width, h = welle.height, alter = jetzt - einschlaege[0];
    welleStift.clearRect(0, 0, w, h);
    if (!SCHALTER.welle || !(alter >= 0 && alter < 0.9)) return;
    welleStift.strokeStyle = "rgba(160,235,255," + (1 - alter / 0.9) + ")";
    welleStift.lineWidth = 2 + 22 * (1 - alter / 0.9);
    welleStift.beginPath();
    welleStift.arc(w / 2, h / 2, alter * w * 0.8, 0, Math.PI * 2);
    welleStift.stroke();
  }

  // 11) Terminal: Text wird Zeichen für Zeichen getippt
  const konsole = el("left:4vw;top:12vh;z-index:46;font:600 clamp(14px,2vw,24px) monospace;color:#4cc9f0;text-shadow:0 0 8px #4cc9f0");
  let zeile = "", zeileAb = 0;
  function terminalBild(jetzt) {
    const n = Math.floor((jetzt - zeileAb) * 24);
    konsole.textContent = zeile ? zeile.slice(0, n) + (Math.floor(jetzt * 3) % 2 ? "█" : "") : "";
  }

  // 12) Echo: helle Pixel früherer Bilder verblassen langsam
  const echo = ebene("z-index:1;mix-blend-mode:screen");
  const echoStift = echo.getContext("2d");
  let echoAn = false;
  function echoBild() {
    echo.style.display = echoAn ? "block" : "none";
    if (!echoAn) return;
    echoStift.globalCompositeOperation = "source-over";
    echoStift.fillStyle = "rgba(0,0,0,.12)"; // kleiner = längere Spur
    echoStift.fillRect(0, 0, echo.width, echo.height);
    echoStift.globalCompositeOperation = "lighten";
    echoStift.drawImage(canvas, 0, 0, echo.width, echo.height);
  }

  // 13) 3D-Sternenwolke in der Three.js-Szene
  const orte = new Float32Array(20000 * 3);
  for (let i = 0; i < orte.length; i += 3) {
    // gleichmäßig in alle Richtungen verteilt
    const v = new THREE.Vector3().setFromSphericalCoords(2.5 + Math.random() * 12, Math.acos(2 * Math.random() - 1), Math.random() * Math.PI * 2);
    orte.set([v.x, v.y, v.z], i);
  }
  const wolkeGeo = new THREE.BufferGeometry();
  wolkeGeo.setAttribute("position", new THREE.BufferAttribute(orte, 3));
  const wolke = new THREE.Points(wolkeGeo, new THREE.PointsMaterial({ color: 0x4cc9f0, size: 0.035, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false }));
  wolke.visible = false; scene.add(wolke);

  // 14) Druckwelle: drei Kopien des Bandes wachsen und verblassen
  const geister = [0, 1, 2].map(() => {
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0x4cc9f0, wireframe: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    m.visible = false; m.frustumCulled = false; group.add(m);
    return m;
  });

  function raumBild(jetzt) {
    const alter = jetzt - einschlaege[0];
    const stoss = alter >= 0 ? Math.exp(-alter * 3) : 0;
    wolke.visible = SCHALTER.sterne;
    wolke.rotation.y = jetzt * 0.05;
    wolke.scale.setScalar(1 + 0.3 * stoss);
    geister.forEach((m, i) => {
      const a = alter - i * 0.14;
      m.visible = SCHALTER.druckwelle && a >= 0 && a < 0.9;
      if (!m.visible) return;
      m.scale.setScalar(1 + a * 1.8);
      m.material.opacity = 0.5 * (1 - a / 0.9);
    });
  }

  // 15) Lichtstreif wie bei einer Kinolinse
  const streif = el("left:0;right:0;top:50%;height:4px;z-index:43;background:linear-gradient(90deg,transparent,#4cc9f0 25%,#fff 50%,#4cc9f0 75%,transparent);box-shadow:0 0 30px 8px rgba(76,201,240,.6)");

  // 16) Filmlook: dunkle Ränder und bewegtes Korn
  const rand = el("inset:0;z-index:42;background:radial-gradient(ellipse at center,transparent 55%,rgba(0,0,0,.75))");
  const korn = el("inset:-100px;z-index:42;opacity:.07");
  const muster = document.createElement("canvas");
  muster.width = muster.height = 128;
  const bild = muster.getContext("2d").createImageData(128, 128);
  for (let i = 0; i < bild.data.length; i += 4) {
    bild.data[i] = bild.data[i + 1] = bild.data[i + 2] = Math.random() * 255;
    bild.data[i + 3] = 255;
  }
  muster.getContext("2d").putImageData(bild, 0, 0);
  korn.style.backgroundImage = "url(" + muster.toDataURL() + ")";

  function kinoBild(puls) {
    streif.style.opacity = SCHALTER.lichtstreif ? puls * 0.55 : 0;
    korn.style.transform = "translate(" + Math.random() * 90 + "px," + Math.random() * 90 + "px)";
  }

  // Größen neu setzen, z. B. beim Wechsel ins Vollbild
  addEventListener("resize", () => {
    if (!laeuft) return;
    regenStart();
    stoer.width = welle.width = warp.width = innerWidth;
    stoer.height = welle.height = warp.height = innerHeight;
    glow.width = Math.ceil(innerWidth / 4); glow.height = Math.ceil(innerHeight / 4);
    echo.width = Math.ceil(innerWidth / 2); echo.height = Math.ceil(innerHeight / 2);
  });

  function effekteStart() {
    streif.style.display = "block";
    rand.style.display = korn.style.display = SCHALTER.filmlook ? "block" : "none";
    if (SCHALTER.vollbild) {
      sperre.style.cursor = "none";
      document.documentElement.requestFullscreen?.()?.catch(() => {});
    }
    stoer.width = welle.width = innerWidth; stoer.height = welle.height = innerHeight;
    echo.width = Math.ceil(innerWidth / 2); echo.height = Math.ceil(innerHeight / 2);
    stoerBis = 0; zeile = ""; echoAn = false;
    welle.style.display = konsole.style.display = "block";
    glow.width = Math.ceil(innerWidth / 4); glow.height = Math.ceil(innerHeight / 4);
    warp.width = innerWidth; warp.height = innerHeight;
    sterne = Array.from({ length: 160 }, () => ({ a: Math.random() * Math.PI * 2, r: Math.random() * innerWidth * 0.6 }));
    balken.forEach(b => { b.style.display = "block"; });
    balkenZeigen(false);
  }
  function effekteStopp() {
    echoAn = false;
    wolke.visible = false;
    geister.forEach(m => { m.visible = false; });
    [stoer, welle, echo, konsole, streif, rand, korn].forEach(e => { e.style.display = "none"; });
    glowAn = false;
    glow.style.display = warp.style.display = staub.style.display = "none";
    balken.forEach(b => { b.style.display = "none"; });
  }

  // ----- Regie -----
  const taste = key => dispatchEvent(new KeyboardEvent("keydown", { key }));
  const blenden = (ziel, sek = 1) => { blende.style.transition = "opacity " + sek + "s"; blende.style.opacity = ziel; };
  const verdrillen = wert => { twistStart = twistValue; twistTarget = wert; twistElapsed = 0; };
  const wort = text => LETTER_SEQUENCE.splice(0, LETTER_SEQUENCE.length, ...text);

  const AKTIONEN = {
    schwarz: () => { blende.style.transition = "none"; blende.style.opacity = 1; void blende.offsetWidth; },
    einblenden: sek => blenden(0, sek),
    ausblenden: sek => { blenden(1, sek); out.gain.setTargetAtTime(0, audioCtx.currentTime, sek / 3); },
    blitz: () => blitz.animate([{ opacity: 0.8 }, { opacity: 0 }], { duration: 450, easing: "ease-out" }),
    titel: neu => {
      text = neu; textAb = neu ? audioCtx.currentTime : 0;
      titel.textContent = "";
    },
    glitch: sek => { if (SCHALTER.glitch) stoerBis = audioCtx.currentTime + sek; },
    terminal: neu => { zeile = SCHALTER.terminal ? neu : ""; zeileAb = audioCtx.currentTime; },
    echo: an => {
      if (an) echoStift.clearRect(0, 0, echo.width, echo.height);
      echoAn = an && SCHALTER.echo;
    },
    regen: an => { regen.style.opacity = an && SCHALTER.regen ? 0.55 : 0; },
    balken: an => balkenZeigen(an && SCHALTER.balken),
    glow: an => { glowAn = an && SCHALTER.glow; },
    warp: an => { warp.style.display = an && SCHALTER.warp ? "block" : "none"; },
    partikel: wortlaut => { SCHALTER.partikel ? partikelText(wortlaut) : AKTIONEN.titel(wortlaut); },
    zoom: (ziel, sek) => {
      if (!sek) { grundZoom = ziel; fahrt = null; }
      else fahrt = { von: grundZoom, ziel, ab: audioCtx.currentTime, sek };
    },
    drehung: an => { spin = an; },
    buchstaben: text => { wort(text.toUpperCase()); toggleTextSequence(true); },
    verdrillung: verdrillen,
    zittern: an => { tremorActive = an; },
    klein: an => { kleinTarget = an ? 1 : 0; if (an) textPhase = "idle"; },
    schnitt: an => { cutTarget = an ? 1 : 0; },
    kugel: an => { ball.visible = an; ballPhase = 0; },
    pulse: an => { if (pulsesActive !== an) taste("p"); },
    herumtollen: an => { if (roamActive !== an) taste("r"); },
    kamerafahrt: an => { rideTarget = an ? 1 : 0; },
    karten: an => { if (qOpen !== an) triggerQ(an); },
    gross: nr => toggleBig(nr), // 0 bis 3
    tasteImFrame: (key, nr) => {
      try { // klappt nur, wenn beide Seiten auf derselben Domain liegen
        const w = cards[nr].querySelector("iframe").contentWindow;
        const daten = { key, code: "Key" + key.toUpperCase(), keyCode: key.toUpperCase().charCodeAt(0), bubbles: true };
        w.document.body.dispatchEvent(new w.KeyboardEvent("keydown", daten));
        w.document.body.dispatchEvent(new w.KeyboardEvent("keyup", daten));
        benutzt.add(nr);
      } catch (err) {
        console.warn("Taste im Fenster nicht möglich:", err);
      }
    },
    ende: () => stoppen()
  };

  function grundzustand() {
    if (qOpen) triggerQ(false);
    AKTIONEN.pulse(false);
    ball.visible = false; cutTarget = 0; rideTarget = 0;
    wort(WORT);
    taste("w");
    verdrillen(3);
    zf = grundZoom = 1; fahrt = null; spin = true; rx = R0; ry = 0;
    canvas.style.filter = "";
    if (helpOpen) toggleHelp(false);
  }

  function starten() {
    if (!ensureAudio()) return;
    playNodeSound = playDockSound = () => {}; // im Trailer stumm
    grundzustand();
    soundStart();
    einschlaege = []; regenStart(); regen.style.opacity = 0; regen.style.display = "block";
    effekteStart();
    plan = [...DREHBUCH].sort((a, b) => a[0] - b[0]);
    index = 0; takt = 0; t0 = audioCtx.currentTime + 0.15; laeuft = true;
    sperre.style.display = blende.style.display = titel.style.display = blitz.style.display = "block";
    titel.textContent = "";
    requestAnimationFrame(tick);
  }

  function stoppen() {
    laeuft = false;
    out.disconnect();
    effekteStopp();
    regen.style.display = "none"; canvas.style.transform = ""; textAb = 0;
    benutzt.forEach(nr => { cards[nr].querySelector("iframe").src = LINKS[nr].url; });
    benutzt.clear();
    sperre.style.display = blende.style.display = titel.style.display = blitz.style.display = "none";
    grundzustand();
    [playNodeSound, playDockSound] = toene;
  }

  function tick() {
    if (!laeuft) return;
    const jetzt = audioCtx.currentTime, t = jetzt - t0; // Bild folgt der Audio-Uhr
    while (takt < 45 && takt * 2 < t + 0.3) { spieleTakt(takt, t0 + takt * 2); takt++; }
    while (laeuft && index < plan.length && plan[index][0] <= t) {
      const [, name, wert, dauer] = plan[index++];
      try { // ein Fehler in einer Aktion hält den Trailer nicht an
        AKTIONEN[name](wert, dauer);
      } catch (err) {
        console.warn("Aktion übersprungen:", name, err);
      }
    }
    if (!laeuft) return;
    if (fahrt) {
      const q = Math.min(1, Math.max(0, (jetzt - fahrt.ab) / fahrt.sek));
      grundZoom = fahrt.von + (fahrt.ziel - fahrt.von) * q * q * (3 - 2 * q);
      if (q === 1) fahrt = null;
    }
    // Bild pumpt mit jeder Kick
    while (schlaege.length > 1 && schlaege[1] <= jetzt) schlaege.shift();
    const puls = schlaege[0] <= jetzt ? Math.exp(-(jetzt - schlaege[0]) * 10) : 0;
    zf = grundZoom * (1 - 0.07 * puls);
    canvas.style.filter = "brightness(" + (1 + 0.6 * puls) + ")";
    regenBild(jetzt); titelBild(jetzt); einschlagBild(jetzt);
    glowBild(); warpBild(); partikelBild();
    glitchBild(jetzt); welleBild(jetzt); terminalBild(jetzt); echoBild();
    raumBild(jetzt); kinoBild(puls);
    requestAnimationFrame(tick);
  }

  addEventListener("keydown", e => {
    if (e.code === "Space" && !e.repeat) {
      e.preventDefault();
      laeuft ? stoppen() : starten();
    } else if (e.key === "Escape" && laeuft) stoppen();
  });
})();

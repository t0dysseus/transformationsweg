/* Trailer (1:30): Leertaste startet, Leertaste oder Esc bricht ab */
// ===== SCHALTER: true = an, false = aus =====
const SCHALTER = {
  regen: false,      // Code-Regen (bei "Hackathons")
  wackeln: true,     // Einschlag mit Wackeln
  balken: false,     // Kinobalken (Anfang und Ende)
  glow: true,        // Leuchten ums Band
  warp: true,        // Sterne rasen aus der Mitte nach außen
  partikel: true,    // Bild zerfällt, Band und Logo entstehen aus Punkten
  glitch: true,      // Bildstörung beim Einschlag
  welle: true,       // Schockwelle beim Einschlag
  terminal: false,   // getippte Hacker-Zeilen
  echo: false,       // Nachleuchten hinter dem Band
  sterne: true,      // 3D-Sterne kreisen, dehnen sich beim Einschlag aus
  druckwelle: true,  // Kopien des Bandes fliegen nach außen
  lichtstreif: true, // waagerechter Linsenreflex im Takt
  filmlook: true,    // Korn und dunkle Ränder
  vollbild: true     // Vollbild ohne Mauszeiger beim Start
};

(() => {
  // ===== WANN LÄUFT WAS: [von, bis] in Sekunden =====
  const ZEITEN = {
    regen:  [[26, 31]],
    balken: [[0, 26], [68, 90]],
    echo:   [[11, 14.5]]
  };
  // ===== STEIGERUNG =====
  // Lichtstreif: [Sekunde, Stärke von 0 bis 1]
  const LICHT = [[18, 0.45], [26.28, 0.65], [68, 0.55], [70.5, 0.7], [73, 0.85], [83, 1], [83.5, 0.6], [85.5, 0.75], [87.5, 1]];
  const ZEILEN = [[2, "> verbindung wird aufgebaut ..."], [7.5, ""], [26.5, "> hack_format.start()"], [29, ""]];

  // ===== EXTERNE DATEIEN UND TEXTE (hier eintragen, sobald sie da sind) =====
  const DATEIEN = {
    altesBild: "alt.png",        // Szene 1 und 2; fehlt sie, erscheint ein Platzhalter
    logo: "logo_w.svg",              // Szene 13; fehlt sie, steht dort "Transformationsweg"
    hack: ""                       // Adresse des Hack-Interface; leer = Fenster 4 wie bisher
  };
  const TEXTE = { "3": "[3 Hackathons]", "27": "[27 Teilnehmer]", "7": "[7 Konzepte]" };

  // ===== DREHBUCH: [Sekunde, Aktion, Wert] =====
  const DREHBUCH = [
    // Schockwellen mit [Stärke] und Sternenwolke in Stufen (0 bis 1)
    [68, "wolke", 0.25], [68, "knall", 0.4],
    [70.5, "wolke", 0.45], [70.5, "knall", 0.6],
    [73, "wolke", 0.7], [73, "knall", 0.85],
    [80, "wolke", 0],
    [83, "finale"],
    [85.5, "knall", 0.5], [87.5, "knall", 0.8],
    // Überschriften oben: [Sekunde, "kopf", Text], "" blendet aus
    [11.2, "kopf", "Neues Design: Möbiusband."], [14.5, "kopf", "Unsere drei Hebel"],
    [26,   "kopf", "Unser Format"],
    [29,   "kopf", "Unser Weg"],
    [43,   "kopf", "Möbiusband Generator"],
    [52,   "kopf", "Plakatgenerator"],
    [61,   "kopf", "Hackinterface"],
    [68,   "kopf", "Ergebnis"],
    [76,   "kopf", "Nächste Schritte"], [80, "kopf", ""],
    [0,    "altesBild"],
    [2.5,  "zerfall"],
    [5,    "bandBauen"],
    [10.8, "einrasten"],
    [11.2, "blitz"], [11.2, "titel", "Kein Innen. Kein Außen."], [11.2, "drehen", true],
    [11.6, "pulse", true],
    [14.5, "titel", ""], [14.5, "pulse", false], [14.5, "drehen", false],
    // Fahrt auf dem Band: Start 2 s bevor der Name stehen soll
    [14.5, "fahrt", 0], [17.5, "fahrt", 1], [20.5, "fahrt", 2],
    [16.5, "ankunft", 0], [19.5, "ankunft", 1], [22.5, "ankunft", 2],
    [26,   "fahrtEnde"], [26, "aufrichten"],
    [26,   "einschlag", "Hackathons"],
    [29,   "wortWeg"],
    // Fenster: Weg (14 s), Möbiusband (9 s), Plakat (9 s), Hack-Interface (7 s)
    [29,   "blitz"], [29, "fenster", 0],
    [30,   "tasteImFrame", ["d", 0]],
    [43,   "blitz"], [43, "fenster", 1],
    [44.5, "tasteImFrame", ["d", 1]],
    [52,   "blitz"], [52, "fenster", 2],
    [53,   "tasteImFrame", ["g", 2]],
    [61,   "blitz"], [61, "fenster", 3],
    [62.5, "tasteImFrame", ["f", 3]],
    [68,   "blitz"], [68, "fenster", -1], [68, "frontal"], [68, "zeichen", "3"],
    [70.5, "zeichen", "27"],
    [73,   "zeichen", "7"],
    [76,   "bandZurueck"], [76, "titel", "inszenieren"],
    [78,   "titel", "implementieren"],
    [80,   "titel", ""], [80, "logo"],
    [83.5, "slogan", 0], [85.5, "slogan", 1], [87.5, "slogan", 2],
    [88,   "ausblenden", 2],
    [90,   "ende"]
  ];

  DREHBUCH.sort((a, b) => a[0] - b[0]);

  // ===== Grundgerüst =====
  const el = (css, eltern = document.body) => {
    const d = document.createElement("div");
    d.style.cssText = "position:fixed;display:none;pointer-events:none;" + css;
    d.addEventListener("click", e => e.stopPropagation());
    eltern.appendChild(d);
    return d;
  };
  const sperre = el("inset:0;z-index:44"); sperre.style.pointerEvents = "auto";
  const blende = el("inset:0;z-index:45;background:#000");
  const blitz = el("inset:0;z-index:49;background:#bfefff;opacity:0");
  const schluss = el("inset:0;z-index:48;background:#000;opacity:0");
  const SCHRIFT = "font-family:var(--atk);font-weight:700;color:var(--ink);text-shadow:0 0 6px #000,0 0 14px #000,0 0 30px var(--neon);";
  const titel = el("left:0;right:0;bottom:8vh;z-index:46;text-align:center;padding:0 4vw;font-size:clamp(28px,6vw,76px);" + SCHRIFT);
  // Überschrift oben mittig
  const kopf = el("left:0;right:0;top:3vh;z-index:48;text-align:center;padding:0 3vw;line-height:1.2;font-size:min(6vh,5.5vw);" + SCHRIFT);
  // Solange der Trailer läuft, beginnen die großen Fenster tiefer (Platz für die Überschrift)
  const kopfStil = document.createElement("style");
  kopfStil.textContent = "body.trailer .card.big{top:13vh!important;height:84vh!important}" +
    // geschlossene Fenster sofort verstecken (sonst wandern sie sichtbar an ihren alten Platz)
    "body.trailer .card:not(.big){visibility:hidden!important;opacity:0!important;transition:none!important}";
  document.head.appendChild(kopfStil);
  const gross = el("inset:0;z-index:46;align-items:center;justify-content:center;font-size:12vw;" + SCHRIFT);
  const nebentext = el("left:56vw;right:4vw;top:45vh;z-index:46;font-size:clamp(22px,3.5vw,52px);" + SCHRIFT);
  const slogan = el("left:0;right:0;bottom:16vh;z-index:47;justify-content:center;gap:4vw;font-size:clamp(22px,4vw,56px);" + SCHRIFT);
  const worte = ["inklusiv.", "interaktiv.", "immersiv."].map(w => {
    const s = document.createElement("span"); slogan.appendChild(s); s.dataset.wort = w; return s;
  });

  let laeuft = false, t0 = 0, jetzt = 0, index = 0, takt = 0;
  let out, duck, rauschen, zerre, hall;
  const WORT = LETTER_SEQUENCE.slice();
  const toene = [playNodeSound, playDockSound];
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

  // Ein Takt = 2 s, 45 Takte
  function spieleTakt(n, t) {
    const s = n * 2; // Sekunde im Trailer
    if (s === 24) { // Riser und kurze Stille vor "Hackathons"
      noise(t, 2, 0.4, "bandpass", 100, 6000);
      out.gain.setTargetAtTime(0, t + 1.7, 0.02);
      out.gain.setValueAtTime(0.85, t + 1.99);
    }
    if (n % 2 === 0 && s < 86) [-8, 8].forEach(d => ton(t, 28, 4.4, 0.13, "sawtooth", 220, duck, d));
    if (s < 8 && n % 2 === 0) { kick(t, 0.5); kick(t + 0.33, 0.3); } // Herzschlag
    if (s === 8) noise(t, 2, 0.25, "bandpass", 150, 4000);
    if (s === 78) noise(t + 2, 3, 0.2, "bandpass", 150, 3000);
    if ((s >= 10 && s < 24) || (s >= 26 && s < 68)) {
      const drop = s >= 26;
      for (let i = 0; i < 8; i++) bass(t + i * 0.25, i === 7 && n % 2 ? 29 : 28, 0.23, drop ? 800 : 300);
      kick(t, drop ? 1 : 0.7); kick(t + 1.25, 0.6);
      if (s >= 18) { snare(t + 0.5, 0.4); snare(t + 1.5, 0.4); }
      if (drop) for (let i = 0; i < 8; i++) noise(t + i * 0.25, 0.05, i % 2 ? 0.08 : 0.04, "highpass", 7000);
    }
    if (s >= 68 && s < 80) { // halbes Tempo mit Streicherfläche
      kick(t, 0.8);
      const akkord = s < 72 ? [52, 55, 59] : s < 76 ? [48, 52, 55] : [50, 54, 57];
      akkord.forEach(a => [-9, 9].forEach(d => ton(t, a, 2.4, 0.05, "sawtooth", 1400, hall, d)));
    }
    if (s === 80) [52, 55, 59, 64].forEach(a => [-9, 9].forEach(d => ton(t, a, 9, 0.035, "sawtooth", 1200, hall, d)));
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
  }

  // ===== Bilder und Partikel =====
  const ebene = (css, eltern = document.body) => {
    const c = document.createElement("canvas");
    c.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;display:none;" + css;
    eltern.appendChild(c);
    return c;
  };
  const laden = src => { const i = new Image(); i.src = src; return i; };
  const altesBild = laden(DATEIEN.altesBild), logoBild = laden(DATEIEN.logo);
  const da = i => i.complete && i.naturalWidth > 0;

  const staub = ebene("z-index:46;transition:opacity .5s"), stift = staub.getContext("2d");
  let modus = "", modusAb = 0, teilchen = [], rechteck = null;

  // Bild (oder Ersatz) mittig einpassen, Ergebnis ist ein bildschirmgroßes Canvas
  function vorlage(bild, ersatz, breite, hoehe, mitteY) {
    const c = document.createElement("canvas");
    c.width = innerWidth; c.height = innerHeight;
    const x = c.getContext("2d");
    const bw = da(bild) ? bild.naturalWidth : 16, bh = da(bild) ? bild.naturalHeight : 9;
    const f = Math.min(c.width * breite / bw, c.height * hoehe / bh);
    const r = { x: (c.width - bw * f) / 2, y: c.height * mitteY - bh * f / 2, w: bw * f, h: bh * f };
    if (da(bild)) x.drawImage(bild, r.x, r.y, r.w, r.h); else ersatz(x, r);
    return { c, x, r };
  }
  const platzhalterAlt = (x, r) => {
    const g = x.createLinearGradient(r.x, r.y, r.x + r.w, r.y + r.h);
    g.addColorStop(0, "#2C8CBE"); g.addColorStop(0.5, "#6a4c93"); g.addColorStop(1, "#c8553d");
    x.fillStyle = g; x.fillRect(r.x, r.y, r.w, r.h);
    x.fillStyle = "#fff"; x.textAlign = "center"; x.textBaseline = "middle";
    x.font = "700 " + r.h * 0.1 + "px sans-serif";
    x.fillText("Altes Design (Platzhalter)", r.x + r.w / 2, r.y + r.h / 2);
  };
  const platzhalterLogo = (x, r) => {
    x.fillStyle = "#e8fbff"; x.textAlign = "center"; x.textBaseline = "middle";
    x.font = "700 " + r.w * 0.12 + "px sans-serif";
    x.fillText("Transformationsweg", r.x + r.w / 2, r.y + r.h / 2);
  };

  // Bildschirmposition eines Punktes der 3D-Szene
  const v3 = new THREE.Vector3();
  function schirm(x, y, z) {
    group.updateMatrixWorld(true);
    v3.set(x, y, z).applyMatrix4(group.matrixWorld).project(camera);
    return { x: (v3.x + 1) / 2 * innerWidth, y: (1 - v3.y) / 2 * innerHeight };
  }
  const anzahl = posArr.length / 3;
  const sanft = q => { q = Math.min(1, Math.max(0, q)); return q * q * (3 - 2 * q); };
  // ===== Partikel: fein, in Bildschirmauflösung =====
  const EIS = [190, 232, 255];
  const rgb = f => "rgb(" + f.map(w => Math.max(0, Math.min(255, w)) | 0).join(",") + ")";
  const sanftStufen = (a, b) => [0, 1 / 3, 2 / 3, 1].map(q => rgb(a.map((w, i) => w + (b[i] - w) * q)));
  function staubGroesse() { // scharf auch auf hochauflösenden Bildschirmen
    const d = Math.min(2, devicePixelRatio || 1);
    staub.width = innerWidth * d; staub.height = innerHeight * d;
    stift.setTransform(d, 0, 0, d, 0, 0);
  }

  // Farbe im Flug: Pastell wird satt, dunkle Schrift wird hell, Weiß bleibt zart
  function leuchtfarbe(r, g2, b) {
    const max = Math.max(r, g2, b), min = Math.min(r, g2, b);
    if (max < 90) return { f: [232, 251, 255], a: 1 };
    if (max - min > 6) {
      const mitte = (r + g2 + b) / 3;
      return { f: [r, g2, b].map(w => mitte * 0.72 + (w - mitte) * 5), a: 0.95 };
    }
    return { f: [150, 205, 235], a: 0.3 };
  }

  let bildPixel = null;
  function zeigeAltesBild() {
    rechteck = vorlage(altesBild, platzhalterAlt, 0.82, 0.82, 0.5);
    staubGroesse();
    staub.style.display = "block"; staub.style.opacity = 1;
    modus = "bild";
  }
  function punkte(v, n) {
    const { x, r } = v, schritt = Math.max(3, Math.sqrt(r.w * r.h / n));
    let daten = null;
    try { daten = x.getImageData(0, 0, v.c.width, v.c.height).data; }
    catch (e) { console.warn("Bildfarben bei lokalem Öffnen (file://) nicht lesbar, nutze Ersatzfarben."); }
    const liste = [];
    for (let y = r.y; y < r.y + r.h; y += schritt)
      for (let px = r.x; px < r.x + r.w; px += schritt) {
        let farbe = [[44, 140, 190], [76, 201, 240], [232, 251, 255]][liste.length % 3];
        let farbeWeiss = false;
        if (daten) {
          const o = ((y | 0) * v.c.width + (px | 0)) * 4;
          if (daten[o + 3] < 128 || daten[o] + daten[o + 1] + daten[o + 2] < 30) continue;
          farbe = [daten[o], daten[o + 1], daten[o + 2]];
          const dunkel = Math.min(...farbe), bunt = Math.max(...farbe) - dunkel;
          if (bunt > 8 && dunkel > 180) { // Pastell kräftiger, damit farbige Punkte entstehen
            const mitte = (farbe[0] + farbe[1] + farbe[2]) / 3;
            farbe = farbe.map(w => Math.max(0, Math.min(255, mitte + (w - mitte) * 4 - 40)) | 0);
          } else if (dunkel > 244 && Math.random() < 0.8) farbeWeiss = true;
        }
        if (farbeWeiss) continue; // vom weißen Hintergrund bleibt nur ein Teil
        liste.push({ x: px, y, farbe, groesse: Math.max(2, schritt * 0.6) });
      }
    return liste;
  }

  function zerfallStart() {
    const n = 24000; // Anzahl der Staubkörner: mehr = feiner, braucht aber mehr Leistung
    const kachel = Math.max(3, Math.sqrt(rechteck.r.w * rechteck.r.h / n));
    teilchen = punkte(rechteck, n);
    // erst lückenlos wie das Bild, beim Lösen schrumpfen die Kacheln zu feinem Staub
    teilchen.forEach(p => { p.voll = kachel + 0.5; p.fein = Math.min(2.2, kachel); p.groesse = p.voll; });
    teilchen.forEach(p => {
      const w = Math.random() * Math.PI * 2, v = 15 + Math.random() * 60;
      Object.assign(p, { vx: Math.cos(w) * v, vy: Math.sin(w) * v - 12, phase: w,
        warte: (p.x - rechteck.r.x) / rechteck.r.w * 1.2 + Math.random() * 0.3, jx: p.x, jy: p.y });
    });
    modus = "zerfall"; modusAb = jetzt;
  }
  // Die vorhandenen Partikel formen das Band, Stück für Stück entlang der Schleife
  function bandBauenStart() {
    if (!teilchen.length) return;
    const start = teilchen.map(p => ({ x: p.jx, y: p.jy, farbe: p.farbe, groesse: p.jg || p.groesse }));
    start.sort(() => Math.random() - 0.5);
    const menge = Math.max(anzahl, start.length); // gleiche Dichte wie beim Zerfall
    teilchen = Array.from({ length: menge }, (_, i) => {
      const q = start[i % start.length], o = Math.floor(i / menge * anzahl) * 3, u = i / menge;
      const z = schirm(posArr[o], posArr[o + 1], posArr[o + 2]);
      return { ...q, zx: z.x + (Math.random() - 0.5) * 3, zy: z.y + (Math.random() - 0.5) * 3, ziel: [190, 232, 255], endGroesse: 1.2,
        phase: Math.random() * Math.PI * 2, warte: u * 3.6 + Math.random() * 0.2, dauer: 1.8 };
    });
    modus = "bau"; modusAb = jetzt;
  }

  // ===== Logo: feine Linien mit Farbverlauf, Schrift in Atkinson =====
  const LOGO = { w: 4000, h: 3337 };
  let logoSvg = null;
  fetch(DATEIEN.logo).then(a => { if (!a.ok) throw new Error(a.status); return a.text(); }).then(text => {
    const doc = new DOMParser().parseFromString(text, "image/svg+xml");
    const wege = [...doc.querySelectorAll("path")].map(p => {
      const d = p.getAttribute("d"), z = d.match(/-?\d+(\.\d+)?/g).map(Number);
      const breite = parseFloat((/stroke-width:([\d.]+)/.exec(p.getAttribute("style")) || [0, 3])[1]);
      const mx = z.reduce((s, w, i) => i % 2 ? s : s + w, 0) / (z.length / 2);
      const my = z.reduce((s, w, i) => i % 2 ? s + w : s, 0) / (z.length / 2);
      return { pfad: new Path2D(d), breite, mx, my, px: z[0], py: z[1],
        lauf: (Math.atan2(my - LOGO.h * 0.55, mx - LOGO.w / 2) / (Math.PI * 2) + 1.25) % 1 }; // Reihenfolge: einmal im Kreis
    });
    if (!wege.length) return;
    const duenn = Math.min(...wege.map(w => w.breite));
    wege.forEach(w => { w.kontur = w.breite > duenn * 1.02; });
    wege.sort((a, b) => a.lauf - b.lauf);
    const schrift = [...doc.querySelectorAll("text")].map(t => {
      // alle umgebenden Gruppen verrechnen, von innen nach außen
      let gx = parseFloat(t.getAttribute("x")), gy = parseFloat(t.getAttribute("y")), g = 1;
      for (let k = t.parentNode; k && k.getAttribute; k = k.parentNode) {
        const m = /matrix\(([^)]+)\)/.exec(k.getAttribute("transform") || "");
        if (!m) continue;
        const [s, , , , dx, dy] = m[1].split(",").map(Number);
        gx = gx * s + dx; gy = gy * s + dy; g *= s;
      }
      return { text: t.textContent, x: gx, y: gy, px: 288 * g };
    });
    logoSvg = { wege, schrift };
  }).catch(() => {}); // lokal per Doppelklick: unten als Bild

  const linienBild = document.createElement("canvas"), schein = document.createElement("canvas");
  let lage0 = null, gezeichnet = 0;
  function logoStart() {
    wortSetzen(WORT); textPhase = "idle";
    rechteck = vorlage(logoBild, platzhalterLogo, 0.7, 0.58, 0.38);
    let ziele = punkte(rechteck, 5000);
    // feine Schriftzüge füllen wenig Fläche: dann dichter abtasten
    if (ziele.length && ziele.length < 3000) ziele = punkte(rechteck, 5000 * Math.min(8, 4000 / ziele.length));
    teilchen = ziele.map((z, i) => {
      const o = Math.floor(i / ziele.length * anzahl) * 3;
      const a = schirm(posArr[o], posArr[o + 1], posArr[o + 2]);
      return { x: a.x, y: a.y, zx: z.x, zy: z.y, farbe: [190, 232, 255], ziel: [255, 255, 255], groesse: 1.6,
                endGroesse: z.groesse * 1.5, phase: Math.random() * Math.PI * 2, warte: Math.random() * 0.8, dauer: 2.2 };
    });
    blenden(1, 0.8);
    staubGroesse();
    staub.style.display = "block"; staub.style.opacity = 1; modus = "logo"; modusAb = jetzt;
    // Lage des Logos auf dem Bildschirm und leere Zeichenflächen für die Linien
    const f = Math.min(innerWidth * 0.7 / LOGO.w, innerHeight * 0.58 / LOGO.h);
    lage0 = { f, x: (innerWidth - LOGO.w * f) / 2, y: innerHeight * 0.38 - LOGO.h * f / 2 };
    const d = Math.min(2, devicePixelRatio || 1);
    linienBild.width = innerWidth * d; linienBild.height = innerHeight * d;
    schein.width = innerWidth / 4; schein.height = innerHeight / 4;
    gezeichnet = 0;
    if (!SCHALTER.partikel) { teilchen = []; modusAb = jetzt - 2.8; }
  }

  function logoLinien(bis) { // neu hinzukommende Linien nur einmal zeichnen
    const { wege } = logoSvg, { f, x, y } = lage0;
    const c = linienBild.getContext("2d"), d = linienBild.width / innerWidth;
    c.setTransform(d * f, 0, 0, d * f, d * x, d * y);
    const verlauf = c.createLinearGradient(0, LOGO.h, LOGO.w, 0);
    verlauf.addColorStop(0, "#2C8CBE"); verlauf.addColorStop(0.5, "#4cc9f0"); verlauf.addColorStop(1, "#e8fbff");
    c.lineCap = c.lineJoin = "round";
    for (; gezeichnet < bis; gezeichnet++) {
      const w = wege[gezeichnet];
      c.strokeStyle = w.kontur ? "#e8fbff" : verlauf;
      c.lineWidth = (w.kontur ? 2 : 0.75) / f;
      c.stroke(w.pfad);
    }
  }
  function logoBildZeichnen(s) {
    const deck = sanft(s / 0.5);
    if (!logoSvg) { // Ersatz ohne Vektordaten
      const v = vorlage(logoBild, platzhalterLogo, 0.72, 0.66, 0.4);
      v.x.globalCompositeOperation = "source-in"; v.x.fillStyle = "#bfefff"; v.x.fillRect(0, 0, v.c.width, v.c.height);
      stift.globalAlpha = sanft(s / 3); stift.drawImage(v.c, 0, 0, innerWidth, innerHeight); stift.globalAlpha = 1;
      return;
    }
    const { wege, schrift } = logoSvg, { f, x, y } = lage0;
    logoLinien(Math.floor(wege.length * Math.min(1, Math.max(0, (s - 0.8) / 2))));
    const sc = schein.getContext("2d");
    sc.clearRect(0, 0, schein.width, schein.height);
    sc.drawImage(linienBild, 0, 0, schein.width, schein.height);
    stift.globalCompositeOperation = "lighter";
    stift.globalAlpha = 0.75 * deck; stift.drawImage(schein, 0, 0, innerWidth, innerHeight);
    stift.globalAlpha = 1; stift.drawImage(linienBild, 0, 0, innerWidth, innerHeight);
    stift.globalCompositeOperation = "source-over";
    const q = sanft((s - 2.4) / 0.8); // Schrift kommt zum Schluss, leicht aus der Tiefe
    if (q > 0) {
      const zoom = 1.12 - 0.12 * q, mx = x + LOGO.w * f / 2, my = y + LOGO.h * f * 0.57;
      stift.save();
      stift.translate(mx, my); stift.scale(zoom, zoom); stift.translate(-mx, -my);
      stift.globalAlpha = q; stift.fillStyle = "#fff"; stift.shadowColor = "#4cc9f0"; stift.shadowBlur = 22;
      schrift.forEach(t => {
        stift.font = "700 " + t.px * f + "px 'Atkinson Hyperlegible', sans-serif";
        stift.fillText(t.text, x + t.x * f, y + t.y * f);
      });
      stift.restore();
    }
  }

  const mische = (a, b, q) => "rgb(" + a.map((w, i) => (w + (b[i] - w) * q) | 0).join(",") + ")";

  function partikelBild() {
    if (!modus) return;
    const s = jetzt - modusAb;
    stift.setTransform(1, 0, 0, 1, 0, 0); stift.clearRect(0, 0, staub.width, staub.height);
    const d = staub.width / innerWidth; stift.setTransform(d, 0, 0, d, 0, 0); // scharf auf Retina
    if (modus === "bild") { stift.drawImage(rechteck.c, 0, 0); return; }
    // im Logo weichen die Punkte den Linien und der weißen Schrift
    stift.globalAlpha = modus === "logo" && logoSvg ? 1 - sanft((s - 2.4) / 0.8) : 1;
    teilchen.forEach(p => {
      let x = p.x, y = p.y, farbe = p.farbe, q = 0;
      if (modus === "zerfall") { // davontreiben, leicht wirbelnd
        const a = Math.max(0, s - p.warte);
        x = p.x + p.vx * a + Math.sin(a * 1.7 + p.phase) * 14 * sanft(a);
        y = p.y + p.vy * a + Math.cos(a * 1.3 + p.phase) * 14 * sanft(a);
      } else { // "bau" und "logo": vom Startpunkt ins Ziel
        q = sanft((s - p.warte) / p.dauer);
        const bogen = Math.sin(q * Math.PI);
        x = p.x + (p.zx - p.x) * q + Math.cos(p.phase) * 60 * bogen;
        y = p.y + (p.zy - p.y) * q + Math.sin(p.phase) * 60 * bogen;
      }
      p.jx = x; p.jy = y;
      stift.fillStyle = q ? mische(farbe, p.ziel || farbe, q) : p.css || (p.css = mische(farbe, farbe, 0));
      let gr = p.groesse + (p.endGroesse - p.groesse || 0) * q;
      if (modus === "zerfall") gr = p.jg = p.voll + (p.fein - p.voll) * sanft((s - p.warte) / 0.8);
      stift.fillRect(x, y, gr, gr);
    });
    stift.globalAlpha = 1;
    if (modus === "logo") logoBildZeichnen(s);
  }

  // ===== Glow, Einschlag, Glitch, Schockwelle =====
  const glow = ebene("z-index:1;mix-blend-mode:screen;filter:blur(12px) brightness(2)");
  const glowStift = glow.getContext("2d");
  const stoer = ebene("z-index:43"), stoerStift = stoer.getContext("2d");
  const welle = ebene("z-index:43"), welleStift = welle.getContext("2d");
  let glowAb = -9, pulsAb = -9, knallAb = -9, wucht = 1, sternStufe = 0;

  const geister = [0, 1, 2].map(() => {
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0x4cc9f0, wireframe: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    m.visible = false; m.frustumCulled = false; group.add(m);
    return m;
  });

  function effektBild() {
    const gs = Math.max(0, 1 - (jetzt - glowAb) / 1.2);
    glow.style.display = SCHALTER.glow && gs > 0 ? "block" : "none";
    if (SCHALTER.glow && gs > 0) { glow.style.opacity = gs; glowStift.drawImage(canvas, 0, 0, glow.width, glow.height); }

    const a = jetzt - knallAb;
    const k = SCHALTER.wackeln && a >= 0 ? Math.exp(-a * 5) * wucht : 0;
    canvas.style.transform = k > 0.01 ? "translate(" + (Math.random() - 0.5) * 30 * k + "px," + (Math.random() - 0.5) * 30 * k + "px)" : "";
    geister.forEach((m, i) => {
      const b = a - i * 0.14;
      m.visible = SCHALTER.druckwelle && b >= 0 && b < 0.9;
      if (m.visible) { m.scale.setScalar(1 + b * 1.8); m.material.opacity = 0.5 * wucht * (1 - b / 0.9); }
    });
    welleStift.clearRect(0, 0, welle.width, welle.height);
    if (SCHALTER.welle && a >= 0 && a < 0.9) {
      welleStift.strokeStyle = "rgba(160,235,255," + wucht * (1 - a / 0.9) + ")";
      welleStift.lineWidth = 2 + 22 * wucht * (1 - a / 0.9);
      welleStift.beginPath();
      welleStift.arc(welle.width / 2, welle.height / 2, a * welle.width * 0.8, 0, Math.PI * 2);
      welleStift.stroke();
    }
    stoerStift.clearRect(0, 0, stoer.width, stoer.height);
    if (SCHALTER.glitch && wucht >= 0.8 && a >= 0 && a < 0.35) // kurzer Glitch
      for (let i = 0; i < 9; i++) {
        stoerStift.fillStyle = i % 2 ? "rgba(255,42,109,.35)" : "rgba(5,217,232,.35)";
        stoerStift.fillRect((Math.random() - 0.5) * 160, Math.random() * stoer.height, stoer.width, 2 + Math.random() * 14);
      }
  }

  // Titel entschlüsseln sich von links nach rechts
  const ZEICHEN = "0123456789∞<>/{}";
  const zufall = () => ZEICHEN[Math.random() * ZEICHEN.length | 0];
  let schriften = new Map();
  const schreibe = (ziel, text) => { ziel.textContent = ""; text ? schriften.set(ziel, { text, ab: jetzt }) : schriften.delete(ziel); };
  function schriftBild() {
    schriften.forEach((s, ziel) => {
      const fertig = Math.floor((jetzt - s.ab) / 0.7 * s.text.length);
      ziel.textContent = [...s.text].map((z, i) => i < fertig || z === " " ? z : zufall()).join("");
      if (fertig >= s.text.length) schriften.delete(ziel);
    });
  }

  // ===== Zeichen 3, X, 7 aus dem Band =====
  const FORMEN = {
    "3": [[-.55,.75],[-.2,.95],[.3,.92],[.6,.65],[.58,.28],[.3,.02],[.62,-.25],[.62,-.62],[.32,-.92],[-.2,-.95],[-.57,-.74],[-.42,-.58],[-.15,-.72],[.22,-.7],[.36,-.45],[.22,-.18],[-.18,-.12],[-.18,.12],[.2,.18],[.33,.45],[.2,.7],[-.15,.73],[-.4,.58]],
    "27": [
      [-.72,.68], [-.52,.92], [-.22,.92], [-.06,.68], [-.14,.32],
      [-.54,-.28], [-.74,-.68], [-.74,-.90], [-.08,-.90],
      [.14,-.90], [.42,-.12], [.68,.68], [.68,.90], [.06,.90],
      [.06,.68], [.44,.68], [.22,0], [-.06,-.90], [-.50,-.90],
      [-.50,-.70], [-.24,-.24], [.06,.24], [.14,.68], [-.44,.68],
      [-.56,.45]
    ],    "7": [[-.6,.92],[0,.92],[.6,.92],[.6,.7],[.3,-.1],[.02,-.92],[-.28,-.92],[0,-.1],[.28,.66],[-.6,.66]]
  };
  const original = getLetterWaypoints;
  getLetterWaypoints = z => FORMEN[z] || original(z);
  Object.keys(FORMEN).forEach(z => { LETTER_GRIDS[z] = buildLetterGrid(z); });
  getLetterWaypoints = original;
  const wortSetzen = liste => LETTER_SEQUENCE.splice(0, LETTER_SEQUENCE.length, ...liste);

  // ===== Kamera und Drehung =====
  let fahrt = null;
  const lage = (zielX, sek) => {
    spin = false;
    ry = Math.atan2(Math.sin(ry), Math.cos(ry)); // kürzester Weg nach vorn
    fahrt = { rx, ry, zielX, ab: jetzt, sek };
  };

  // ===== Regie =====
  const taste = key => dispatchEvent(new KeyboardEvent("keydown", { key }));
  const blenden = (ziel, sek = 0) => { blende.style.transition = sek ? "opacity " + sek + "s" : "none"; blende.style.opacity = ziel; };
  const titelVon4 = () => cards[3].querySelector(".ttl");

  const AKTIONEN = {
    altesBild: () => { blenden(1); spin = false; rx = R0; ry = 0; zeigeAltesBild(); },
    zerfall: () => { if (SCHALTER.partikel) zerfallStart(); else staub.style.opacity = 0; },
    knall: staerke => {
      knallAb = jetzt; wucht = staerke; glowAb = jetzt;
      kick(audioCtx.currentTime, staerke);
    },
    wolke: stufe => { sternStufe = stufe; },
    // Logo steht: Band ausblenden, dahinter öffnet sich der Sternenraum
    finale: () => {
      group.visible = false; blenden(0, 0.4);
      sternStufe = 0.45; knallAb = jetzt; wucht = 1;
      AKTIONEN.blitz(); boom(audioCtx.currentTime);
    },
    bandBauen: () => { if (SCHALTER.partikel) bandBauenStart(); else blenden(0, 4); },
    einrasten: () => { blenden(0, 0.3); glowAb = jetzt; staub.style.opacity = 0; setTimeout(() => { if (laeuft && modus === "bau") modus = ""; }, 600); },
    blitz: () => blitz.animate([{ opacity: 0.8 }, { opacity: 0 }], { duration: 450, easing: "ease-out" }),
    titel: text => schreibe(titel, text),
    kopf: text => schreibe(kopf, text),
    drehen: an => { spin = an; },
    pulse: an => { if (pulsesActive !== an) taste("p"); },
    aufrichten: () => { fahrt = null; rx = R0; ry = 0; spin = true; }, // Band wieder von vorn
    frontal: () => {
      lage(0, 1);
      if (innerWidth > innerHeight) group.position.x = -fitDist * Math.tan(Math.PI / 8) * innerWidth / innerHeight * 0.3;
      nebentext.style.display = "block";
    },
    // Fahrt von Wirklogik zu Wirklogik (steckt in der index.html)
    fahrt: nr => { wirklogik(nr); logikEl.style.visibility = "visible"; },
    ankunft: nr => {
      schreibe(logikEl, WIRKLOGIKEN[nr].name);
      glowAb = jetzt; kick(audioCtx.currentTime, 0.7);
    },
    fahrtEnde: () => { schriften.delete(logikEl); wirklogik(-1); },
    // genau ein Fenster groß zeigen, ohne dass die anderen kurz erscheinen (-1 = keins)
    fenster: nr => cards.forEach((c, k) => {
      c.classList.toggle("open", k === nr);
      c.classList.toggle("big", k === nr);
      c.classList.remove("closing");
    }),
    tasteImFrame: ([key, nr]) => {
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
    einschlag: text => {
      gross.textContent = text; gross.style.display = "flex";
      gross.animate([{ transform: "scale(4)", opacity: 0 }, { transform: "scale(1)", opacity: 1 }], { duration: 280, easing: "cubic-bezier(.6,0,1,1)" });
      setTimeout(() => { if (!laeuft) return; knallAb = audioCtx.currentTime; wucht = 1; AKTIONEN.blitz(); }, 280);
      boom(audioCtx.currentTime + 0.28);
    },
    wortWeg: () => { gross.style.display = "none"; },
    zeichen: z => {
      if (textPhase === "idle") seqCurrentArr.set(bandBaseArr);
      wortSetzen([z]); textSeqIndex = 0; textPhaseTime = 0;
      seqFromArr.set(seqCurrentArr); seqToArr.set(LETTER_GRIDS[z]); textPhase = "morphing";
      schreibe(nebentext, TEXTE[z]);
    },
    bandZurueck: () => {
      toggleTextSequence(false);
      schreibe(nebentext, ""); nebentext.style.display = "none";
      layout(); spin = true; fahrt = null; rx = R0;
    },
    logo: logoStart,
    slogan: i => { slogan.style.display = "flex"; worte[i].style.visibility = "visible"; schreibe(worte[i], worte[i].dataset.wort); },
    ausblenden: sek => {
      schluss.style.display = "block";
      schluss.animate([{ opacity: 0 }, { opacity: 1 }], { duration: sek * 1000, easing: "ease-in", fill: "forwards" });
      out.gain.setTargetAtTime(0, audioCtx.currentTime, sek / 3);
    },
    ende: () => {
      stoppen();
      // weich zurück zur normalen Startseite
      schluss.style.display = "block";
      schluss.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 800 }).onfinish = () => { schluss.style.display = "none"; };
    }
  };

  // ===== Filmlook: dunkle Ränder und bewegtes Korn =====
  const rand = el("inset:0;z-index:47;background:radial-gradient(ellipse at center,transparent 55%,rgba(0,0,0,.75))");
  const korn = el("inset:-100px;z-index:47;opacity:.06");
  const muster = document.createElement("canvas");
  muster.width = muster.height = 128;
  const bild = muster.getContext("2d").createImageData(128, 128);
  for (let i = 0; i < bild.data.length; i += 4) {
    bild.data[i] = bild.data[i + 1] = bild.data[i + 2] = Math.random() * 255;
    bild.data[i + 3] = 255;
  }
  muster.getContext("2d").putImageData(bild, 0, 0);
  korn.style.backgroundImage = "url(" + muster.toDataURL() + ")";

  // ===== Zuschaltbare Effekte =====
  // 1) Code-Regen: pro Spalte fällt ein Zeichen, alte verblassen
  const regen = document.createElement("canvas");
  regen.style.cssText = "position:fixed;inset:0;z-index:44;pointer-events:none;display:none;transition:opacity .8s;opacity:0";
  document.body.appendChild(regen);
  const regenStift = regen.getContext("2d");
  const REGEN_ZEICHEN = "アカサタナハマヤラワ0123456789∞<>/{}";
  const regenZeichen = () => REGEN_ZEICHEN[Math.random() * REGEN_ZEICHEN.length | 0];
  let tropfen = [], letzterRegen = 0;
  function regenStart() {
    regen.width = innerWidth; regen.height = innerHeight;
    tropfen = Array.from({ length: Math.ceil(innerWidth / 18) }, () => -Math.random() * 40);
  }
  function regenBild(jetzt) {
    if (jetzt - letzterRegen < 0.05) return; // 20 Bilder pro Sekunde
    letzterRegen = jetzt;
    regenStift.globalCompositeOperation = "destination-out"; // Spur ausblenden
    regenStift.fillStyle = "rgba(0,0,0,.14)";
    regenStift.fillRect(0, 0, regen.width, regen.height);
    regenStift.globalCompositeOperation = "source-over";
    regenStift.font = "16px monospace"; regenStift.fillStyle = "#4cc9f0";
    tropfen.forEach((y, i) => {
      regenStift.fillText(regenZeichen(), i * 18, y * 18);
      tropfen[i] = y * 18 > regen.height && Math.random() > 0.96 ? 0 : y + 1;
    });
  }
  // 5) Kinobalken
  const balken = ["top", "bottom"].map(seite => el("left:0;right:0;height:9vh;" + seite + ":0;z-index:45;background:#000;transition:transform .8s"));
  const balkenZeigen = an => balken.forEach((b, i) => { b.style.transform = an ? "none" : "translateY(" + (i ? 100 : -100) + "%)"; });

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
  queueMicrotask(() => { wolke.material.map = glowTex; wolke.material.needsUpdate = true; }); // runde, weiche Sterne

  // 15) Lichtstreif wie bei einer Kinolinse
  const streif = el("left:0;right:0;top:50%;height:4px;z-index:43;background:linear-gradient(90deg,transparent,#4cc9f0 25%,#fff 50%,#4cc9f0 75%,transparent);box-shadow:0 0 30px 8px rgba(76,201,240,.6)");

  function zusatzStart() {
    regenStart(); regen.style.display = "block"; regen.style.opacity = 0;
    warp.width = innerWidth; warp.height = innerHeight;
    sterne = Array.from({ length: 320 }, () => ({ a: Math.random() * Math.PI * 2, r: Math.random() * innerWidth * 0.6 }));
    echo.width = Math.ceil(innerWidth / 2); echo.height = Math.ceil(innerHeight / 2);
    balken.forEach(b => { b.style.display = "block"; });
    balkenZeigen(false);
    konsole.style.display = streif.style.display = "block";
    streif.style.opacity = 0; zeile = "";
  }
  function zusatzStopp() {
    [regen, warp, echo, konsole, streif, ...balken].forEach(e => { e.style.display = "none"; });
    wolke.visible = false;
  }
  function zusatzBild(t) {
    const an = name => SCHALTER[name] && ZEITEN[name].some(([von, bis]) => t >= von && t < bis);
    regen.style.opacity = an("regen") ? 0.55 : 0;
    if (SCHALTER.regen) regenBild(jetzt);
    balkenZeigen(an("balken"));
    // Warp nur im Flug: je schneller die Fahrt, desto stärker
    const tempo = logikIdx >= 0 ? Math.sin(Math.PI * logikZeit / FAHRZEIT) : 0;
    warp.style.display = SCHALTER.warp && tempo > 0.05 ? "block" : "none";
    warp.style.opacity = Math.min(1, tempo * 1.4);
    warpBild();
    if (!echoAn && an("echo")) echoStift.clearRect(0, 0, echo.width, echo.height);
    echoAn = an("echo"); echoBild();
    wolke.visible = SCHALTER.sterne && sternStufe > 0;
    wolke.geometry.setDrawRange(0, Math.floor(wolke.geometry.attributes.position.count * sternStufe));
    wolke.material.size = 0.05 + 0.06 * sternStufe;
    wolke.rotation.y = jetzt * (0.05 + 0.2 * sternStufe);
    const z = SCHALTER.terminal ? ZEILEN.filter(e => e[0] <= t).pop() : null;
    zeile = z ? z[1] : "";
    if (z) zeileAb = t0 + z[0];
    terminalBild(jetzt);
    const schlag = LICHT.filter(l => l[0] <= t).pop();
    const hell = SCHALTER.lichtstreif && schlag ? schlag[1] * Math.exp(-(t - schlag[0]) * 4) : 0;
    streif.style.opacity = hell;
    streif.style.transform = "scaleY(" + (1 + 2.5 * hell) + ")";
    const k = jetzt - knallAb; // Wolke dehnt sich beim Einschlag aus
    wolke.scale.setScalar(1 + (k >= 0 ? 0.9 * wucht * Math.exp(-k * 1.6) : 0));
  }

  // ===== "Hackathons": Bild und Wort reißen in Streifen, rot-türkiser Schatten =====
  // [Sekunde, Stärke, Dauer]: Einschlag, dann zwei Nachzucker im Takt
  const RISSE = [[26.28, 1, 0.9], [27, 0.55, 0.3], [28, 0.75, 0.35]];
  const STREIFEN = 7;
  const streifen = Array.from({ length: STREIFEN }, (_, i) => {
    const d = el("inset:0;z-index:46;align-items:center;justify-content:center;font-size:12vw;" + SCHRIFT);
    d.style.clipPath = "inset(" + (i / STREIFEN * 100) + "% -20% " + (100 - (i + 1) / STREIFEN * 100) + "% -20%)";
    // Streifen nur über die Höhe des Wortes verteilen
    d.style.top = "calc(50% - 9vw)"; d.style.bottom = "calc(50% - 9vw)";
    return d;
  });
  let rissNr = 0;
  const risseWeg = () => {
    streifen.forEach(d => { d.style.display = "none"; });
    gross.style.opacity = 1; gross.style.transform = ""; gross.style.textShadow = "";
  };
  function rissBild(t) {
    if (gross.style.display === "none") { risseWeg(); return; }
    if (t < 26.28) return;
    let st = 0;
    RISSE.forEach(([ab, kraft, dauer]) => { if (t >= ab && t < ab + dauer) st = kraft * (1 - 0.6 * (t - ab) / dauer); });
    if (rissNr < RISSE.length && t >= RISSE[rissNr][0]) { // kurzes Störgeräusch je Riss
      noise(audioCtx.currentTime, 0.18, 0.3 * RISSE[rissNr][1], "bandpass", 3000, 400);
      rissNr++;
    }
    const versatz = 4 + 28 * st;
    const schatten = versatz + "px 0 #2C9BD2, " + -versatz + "px 0 #96C21B, 0 0 30px #000";    gross.style.textShadow = schatten;
    const reisst = SCHALTER.glitch && st > 0;
    const wackel = SCHALTER.wackeln ? st : 0;
    const dx = (Math.random() - 0.5) * 40 * wackel, dy = (Math.random() - 0.5) * 24 * wackel;
    gross.style.transform = wackel ? "translate(" + dx + "px," + dy + "px)" : "";
    if (wackel) canvas.style.transform = "translate(" + -dx + "px," + -dy + "px)";
    gross.style.opacity = reisst ? 0 : 1;
    streifen.forEach(d => {
      d.style.display = reisst ? "flex" : "none";
      if (!reisst) return;
      d.textContent = gross.textContent; d.style.textShadow = schatten;
      const sprung = Math.random() < 0.6 ? (Math.random() - 0.5) * innerWidth * 0.14 * st : 0;
      d.style.transform = "translate(" + (dx + sprung) + "px," + dy + "px)";
    });
    if (!reisst) return;
    const fx = canvas.width / innerWidth, fy = canvas.height / innerHeight;
    for (let i = 0; i < 9; i++) { // Bildstreifen verschieben
      const y = Math.random() * innerHeight * 0.95, h = 6 + Math.random() * innerHeight * 0.07;
      const sx = (Math.random() - 0.5) * innerWidth * 0.2 * st;
      stoerStift.fillStyle = "#000"; stoerStift.fillRect(0, y, innerWidth, h);
      stoerStift.drawImage(canvas, 0, y * fy, canvas.width, h * fy, sx, y, innerWidth, h);
      stoerStift.fillStyle = i % 2 ? "rgba(44,155,210,.28)" : "rgba(150,194,27,.28)";      stoerStift.fillRect(sx, y, innerWidth, 2 + h * 0.15);
    }
  }

  function grundzustand() {
    if (qOpen) triggerQ(false);
    AKTIONEN.fenster(-1);
    AKTIONEN.pulse(false);
    ball.visible = false; cutTarget = 0; rideTarget = 0;
    wortSetzen(WORT);
    taste("w");
    twistStart = twistValue; twistTarget = 3; twistElapsed = 0;
    zf = 1; spin = true; rx = R0; ry = 0; fahrt = null;
    layout();
    if (helpOpen) toggleHelp(false);
  }

  function groessen() {
    stoer.width = welle.width = innerWidth; stoer.height = welle.height = innerHeight;
    glow.width = Math.ceil(innerWidth / 4); glow.height = Math.ceil(innerHeight / 4);
  }
  // z. B. beim Wechsel ins Vollbild
  addEventListener("resize", () => {
    if (!laeuft) return;
    groessen(); regenStart();
    warp.width = innerWidth; warp.height = innerHeight;
    if (modus === "bild") zeigeAltesBild();
  });

  function starten() {
    if (!ensureAudio()) return;
    playNodeSound = playDockSound = () => {}; // im Trailer stumm
    grundzustand();
    soundStart();
    if (DATEIEN.hack) {
      cards[3].querySelector("iframe").src = DATEIEN.hack;
      titelVon4().textContent = "Hack-Interface";
      benutzt.add(3);
    }
    index = 0; takt = 0; rissNr = 0; laeuft = true;
    jetzt = audioCtx.currentTime; t0 = jetzt + 0.15;
    knallAb = glowAb = pulsAb = -9; teilchen = []; modus = "";
    groessen();
    svg.style.display = "none"; // Knotenpunkte ausblenden
    [sperre, blende, titel, kopf, blitz, stoer, welle].forEach(e => { e.style.display = "block"; });
    kopf.textContent = "";
    document.body.classList.add("trailer");
    rand.style.display = korn.style.display = SCHALTER.filmlook ? "block" : "none";
    zusatzStart();
    worte.forEach(w => { w.textContent = w.dataset.wort; w.style.visibility = "hidden"; }); // Platz freihalten
    blenden(1);
    if (SCHALTER.vollbild) {
      sperre.style.cursor = "none";
      document.documentElement.requestFullscreen?.()?.catch(() => {});
    }
    requestAnimationFrame(tick);
  }

  function stoppen() {
    laeuft = false;
    out.disconnect();
    zusatzStopp();
    risseWeg();
    group.visible = true; sternStufe = 0;
    drehY = 0; // NEU
    modus = ""; schriften.clear();
    wirklogik(-1); rideMix = 0; logikEl.style.transform = ""; // sofort zurück zur Gesamtansicht
    [sperre, blende, titel, kopf, blitz, rand, korn, stoer, welle, staub, glow, gross, nebentext, slogan, schluss].forEach(e => { e.style.display = "none"; });
    schluss.getAnimations().forEach(a => a.cancel());
    geister.forEach(m => { m.visible = false; });
    canvas.style.transform = ""; svg.style.display = "";
    document.body.classList.remove("trailer");
    textPhase = "idle";
    benutzt.forEach(nr => { cards[nr].querySelector("iframe").src = LINKS[nr].url; });
    benutzt.clear();
    titelVon4().textContent = LINKS[3].title;
    grundzustand();
    [playNodeSound, playDockSound] = toene;
  }

  // === NEU: Zahlen drehen sich leicht um ihre senkrechte (Nord-Süd-)Achse ===
  const DREH = { zahlen: [68, 70.5, 73], bis: 76, wechsel: 0.45, grad: 40, richtung: -1, zurueck: 1.5 }; // richtung: -1 = von oben gesehen im Uhrzeigersinn, 1 = andersrum
  let drehY = 0, drehBereit = false;
  function bandDrehen(t) {
    if (!drehBereit) { // index.html setzt die Drehung jedes Bild neu, deshalb hier einklinken
      const setzen = group.rotation.set.bind(group.rotation);
      group.rotation.set = (x, y, z) => setzen(x, y + drehY, z);
      drehBereit = true;
    }
    // jede Zahl dreht einzeln von 0 auf DREH.grad; beim Wechsel schnell zurück auf 0
    let anteil = 0;
    const nr = DREH.zahlen.findLastIndex(start => t >= start);
    if (t >= DREH.bis) anteil = 1 - sanft((t - DREH.bis) / DREH.zurueck);
    else if (nr >= 0) {
      const u = t - DREH.zahlen[nr], dauer = (DREH.zahlen[nr + 1] ?? DREH.bis) - DREH.zahlen[nr];
      const zur = nr ? DREH.wechsel : 0;
      anteil = u < zur ? 1 - sanft(u / zur) : sanft((u - zur) / (dauer - zur));
    }
    drehY = DREH.richtung * DREH.grad * Math.PI / 180 * anteil;
  }

  function tick() {
    if (!laeuft) return;
    jetzt = audioCtx.currentTime;
    const t = jetzt - t0; // Bild folgt der Audio-Uhr
    while (takt < 45 && takt * 2 < t + 0.3) { spieleTakt(takt, t0 + takt * 2); takt++; }
    while (laeuft && index < DREHBUCH.length && DREHBUCH[index][0] <= t) {
      const [, name, wert] = DREHBUCH[index++];
      try { // ein Fehler in einer Aktion hält den Trailer nicht an
        AKTIONEN[name](wert);
      } catch (err) {
        console.warn("Aktion übersprungen:", name, err);
      }
    }
    if (!laeuft) return;
    bandDrehen(t); // NEU
    if (fahrt) {
      const q = sanft((jetzt - fahrt.ab) / fahrt.sek);
      rx = fahrt.rx + (fahrt.zielX - fahrt.rx) * q;
      ry = fahrt.ry * (1 - q);
      if (q === 1) fahrt = null;
    }
    if (textPhase === "holding" && t >= 68 && t < 76) textPhaseTime = 0; // Zeichen stehen lassen
    const p = jetzt - pulsAb;
    zf = 1 - (p >= 0 ? 0.07 * Math.exp(-p * 7) : 0); // kurzer Band-Puls
    korn.style.transform = "translate(" + Math.random() * 90 + "px," + Math.random() * 90 + "px)";
    partikelBild(); schriftBild(); effektBild(); zusatzBild(t); rissBild(t);
    // nur die dritte Wirklogik wächst, bis 0:26
    logikEl.style.transform = "translate(-50%,-50%) scale(" + (1 + 0.35 * (t < 26 ? sanft((t - 22.5) / 3) : 0)) + ")";
    requestAnimationFrame(tick);
  }

  addEventListener("keydown", e => {
    if (e.code === "Space" && !e.repeat) {
      e.preventDefault();
      laeuft ? stoppen() : starten();
    } else if (e.key === "Escape" && laeuft) stoppen();
  });
})();

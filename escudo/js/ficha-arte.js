/* Ficha ilustrada: a arte de fundo é desenhada num canvas (papel velho e tinta; corvos na Ordem Paranormal,
   dragões no D&D) e os campos editáveis entram por cima. Usado por ficha-pdf.js, que entrega as ferramentas em K. */
window.ESCUDO = window.ESCUDO || {};
(function(){
  const W = 595.28, H = 841.89, ESC = 2.5, TAU = Math.PI * 2;
  /* as duas fichas são "papel velho e tinta": mudam as cores e os desenhos */
  const TEMAS = {
    dnd: {forca:1, tinta:"48,27,15", realce:"112,28,22", papel:"#e5d6b0", manchas:["248,236,204","146,106,58","108,74,40"], borda:"74,46,22", painel:"rgba(240,228,196,.76)", selo:"rgba(242,231,201,.95)"},
    t20: {forca:1, tinta:"52,16,28", realce:"190,34,40", papel:"#efe8db", manchas:["252,248,238","170,140,100","120,84,60"], borda:"96,50,36", painel:"rgba(250,246,236,.82)", selo:"rgba(190,34,40,1)"},
    op:  {forca:1, tinta:"20,17,15", realce:"20,17,15", papel:"#d9d4c6", manchas:["244,241,230","126,116,96","92,88,78"], borda:"56,50,40", painel:"rgba(233,229,215,.74)", selo:"rgba(235,231,218,.92)"}
  };
  const NANQUIM = "#1d1a16";

  /* ---------- pincéis ---------- */
  function pincel(tema, semente){
    const cv = document.createElement("canvas"); cv.width = Math.round(W * ESC); cv.height = Math.round(H * ESC);
    const g = cv.getContext("2d"); g.scale(ESC, ESC); g.lineJoin = g.lineCap = "round";
    let s = semente >>> 0;
    const rnd = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const j = a => (rnd() - .5) * 2 * a;
    const caminho = (p, fecha) => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); if (fecha) g.closePath(); };
    /* divide os segmentos e desloca os pontos, para o traço não sair de régua */
    function tremer(p, passo, amp, fecha){
      const out = [], n = fecha ? p.length : p.length - 1;
      for (let i = 0; i < n; i++){
        const [x1, y1] = p[i], [x2, y2] = p[(i + 1) % p.length], d = Math.hypot(x2 - x1, y2 - y1), k = Math.max(1, Math.round(d / passo));
        for (let t = 0; t < k; t++) out.push([x1 + (x2 - x1) * t / k + j(amp), y1 + (y2 - y1) * t / k + j(amp)]);
      }
      if (!fecha) out.push(p[p.length - 1]);
      return out;
    }
    function traco(p, larg = 1, fecha){
      g.strokeStyle = NANQUIM; g.lineWidth = larg; caminho(p, fecha); g.stroke();
      g.lineWidth = larg * .35; g.globalAlpha = .6; caminho(p.map(([x, y]) => [x + j(.9), y + j(.9)]), fecha); g.stroke(); g.globalAlpha = 1;
    }
    const pontos = (n, f, raio = .5, alfa = .55) => { g.fillStyle = "rgba(29,26,22," + alfa + ")"; for (let i = 0; i < n; i++){ const [x, y] = f(); g.beginPath(); g.arc(x, y, raio * (.4 + rnd()), 0, TAU); g.fill(); } };
    const elipse = (cx, cy, rx, ry, n = 40) => Array.from({length:n}, (_, i) => [cx + Math.cos(i / n * TAU) * rx, cy + Math.sin(i / n * TAU) * ry]);

    /* ---------- fundo em aquarela ---------- */
    function deforma(p, amp, vezes){
      for (let v = 0; v < vezes; v++){
        const out = [];
        p.forEach(([x, y], i) => { const [a, b] = p[(i + 1) % p.length], d = Math.hypot(a - x, b - y); out.push([x, y], [(x + a) / 2 + j(d * amp), (y + b) / 2 + j(d * amp)]); });
        p = out;
      }
      return p;
    }
    function mancha(cx, cy, r, cor, alfa){
      const base = deforma(elipse(cx, cy, r, r * (.6 + rnd() * .6), 11), .34, 4);
      for (let i = 0; i < 30; i++){ g.fillStyle = "rgba(" + cor + "," + alfa * .22 * tema.forca + ")"; caminho(deforma(base, .42, 3), true); g.fill(); }
    }
    /* ---------- Ordem Paranormal: papel velho e tinta preta ---------- */
    const tinta = (a = 1) => "rgba(" + tema.tinta + "," + a + ")";
    const realce = (a = 1) => "rgba(" + tema.realce + "," + a + ")";
    function borrao(cx, cy, r, alfa = .92, gotas = 14){
      g.fillStyle = tinta(alfa); caminho(deforma(elipse(cx, cy, r, r * (.6 + rnd() * .5), 9), .46, 4), true); g.fill();
      for (let i = 0; i < gotas; i++){ const t = rnd() * TAU, d = r * (1.05 + rnd() * rnd() * 1.6); g.beginPath(); g.arc(cx + Math.cos(t) * d, cy + Math.sin(t) * d, .4 + rnd() * rnd() * r * .16, 0, TAU); g.fill(); }
    }
    function papelVelho(){
      g.fillStyle = tema.papel; g.fillRect(0, 0, W, H);
      for (let i = 0; i < 70; i++) mancha(rnd() * W, rnd() * H, 20 + rnd() * 90, tema.manchas[i % 3], i % 3 ? .0045 : .07);
      for (let i = 0; i < 36; i++){ const lado = i % 4; mancha(lado === 0 ? rnd() * W : lado === 1 ? rnd() * W : lado === 2 ? 0 : W, lado === 0 ? 0 : lado === 1 ? H : rnd() * H, 12 + rnd() * 30, tema.borda, .022); }
      pontos(5200, () => [rnd() * W, rnd() * H], .45, .22);
      for (let i = 0; i < 90; i++){ const x = rnd() * W, y = rnd() * H; g.strokeStyle = tinta(.1 + rnd() * .12); g.lineWidth = .3; caminho(tremer([[x, y], [x + j(34), y + j(34)]], 6, 1.2)); g.stroke(); }
    }
    /* pincelada: grossa no meio, falhada nas pontas */
    function risco(x1, y1, x2, y2, larg = 2.4){
      const d = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / d, ny = (x2 - x1) / d, n = Math.max(3, d / 7 | 0), a = [], b = [];
      for (let i = 0; i <= n; i++){ const t = i / n, e = larg / 2 * (.35 + .65 * Math.sin(Math.PI * (.08 + .84 * t))) + j(larg * .16), x = x1 + (x2 - x1) * t + j(.5), y = y1 + (y2 - y1) * t + j(.5);
        a.push([x + nx * e, y + ny * e]); b.push([x - nx * e, y - ny * e]); }
      g.fillStyle = tinta(.93); caminho(a.concat(b.reverse()), true); g.fill();
      g.strokeStyle = tinta(.55); g.lineWidth = .4; caminho(tremer([[x1 - (x2 - x1) / d * 3, y1 + j(1.6)], [x2 + (x2 - x1) / d * 4, y2 + j(1.6)]], 9, .7)); g.stroke();
    }
    function quadro(x, y, w, h, larg = 2.4){
      risco(x - 3, y + j(1), x + w + 3, y + j(1), larg); risco(x - 2, y + h + j(1), x + w + 4, y + h + j(1), larg);
      risco(x + j(1), y - 3, x + j(1), y + h + 3, larg * .85); risco(x + w + j(1), y - 2, x + w + j(1), y + h + 3, larg * .85);
    }
    function painelTinta(x, y, w, h){
      g.fillStyle = tema.painel; g.fillRect(x, y, w, h); quadro(x, y, w, h, 2.6);
      borrao(x + (rnd() < .5 ? 2 : w - 2), y + (rnd() < .5 ? 2 : h - 2), 3.5 + rnd() * 3, .9, 8);
    }
    function corvo(x, y, e, ang, vira){
      g.save(); g.translate(x, y); g.rotate(ang); g.scale(e * (vira ? -1 : 1), e); g.fillStyle = tinta(.95); g.beginPath();
      g.moveTo(10, -1); g.lineTo(6, -2.4); g.quadraticCurveTo(4, -3, 2, -1.6); g.quadraticCurveTo(0, -9, -9, -12); g.lineTo(-6, -8.6); g.lineTo(-10, -8.8); g.lineTo(-6.4, -6); g.lineTo(-9.6, -5.4);
      g.quadraticCurveTo(-4, -2.6, -3, -.6); g.lineTo(-11, 1); g.lineTo(-8, 2); g.lineTo(-11.5, 4); g.quadraticCurveTo(-4, 3.4, -1, 2.2);
      g.quadraticCurveTo(0, 6, -4, 10); g.quadraticCurveTo(3, 7.6, 4, 2.4); g.quadraticCurveTo(6.6, 1.6, 7, .4); g.closePath(); g.fill(); g.restore();
    }
    function mariposa(x, y, e){
      g.save(); g.translate(x, y); g.scale(e, e);
      [-1, 1].forEach(l => { g.save(); g.scale(l, 1);
        const asa = () => { g.beginPath(); g.moveTo(1, -2); g.bezierCurveTo(8, -15, 22, -13, 19, -4); g.quadraticCurveTo(15, 0, 3, 1); g.bezierCurveTo(14, 2, 17, 12, 9, 12); g.quadraticCurveTo(3, 10, 1, 3); g.closePath(); };
        g.fillStyle = "rgba(60,52,42,.28)"; asa(); g.fill(); g.strokeStyle = tinta(.85); g.lineWidth = .7; asa(); g.stroke();
        for (let i = 0; i < 4; i++){ g.beginPath(); g.moveTo(2, -1 + i * .6); g.quadraticCurveTo(9, -8 + i * 4, 16 - i * 2, -9 + i * 6); g.lineWidth = .4; g.stroke(); }
        g.beginPath(); g.moveTo(.5, -6); g.quadraticCurveTo(3, -12, 7, -13); g.stroke(); g.restore(); });
      g.fillStyle = tinta(.9); g.beginPath(); g.ellipse(0, 1, 1.7, 7, 0, 0, TAU); g.fill(); g.beginPath(); g.arc(0, -6.5, 2, 0, TAU); g.fill(); g.restore();
    }
    /* coroa de espinhos em volta de cada atributo */
    function coroa(cx, cy, r){
      g.fillStyle = "rgba(235,231,218,.92)"; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill();
      for (let v = 0; v < 4; v++){
        const fase = rnd() * TAU, p = Array.from({length:44}, (_, i) => { const t = i / 44 * TAU, q = r + Math.sin(t * (3 + v) + fase) * 2.6 + j(1.1); return [cx + Math.cos(t) * q, cy + Math.sin(t) * q]; });
        g.strokeStyle = tinta(.9); g.lineWidth = v ? .7 + rnd() * .7 : 2.2; caminho(p, true); g.stroke();
      }
      for (let i = 0; i < 30; i++){ const t = rnd() * TAU, c = Math.cos(t), q = Math.sin(t), lado = rnd() < .72 ? 1 : -.5, ta = t + j(.5), len = (4 + rnd() * 7) * lado;
        g.fillStyle = tinta(.93); caminho([[cx + c * r - q * 1.2, cy + q * r + c * 1.2], [cx + c * r + Math.cos(ta) * len, cy + q * r + Math.sin(ta) * len], [cx + c * r + q * 1.2, cy + q * r - c * 1.2]], true); g.fill(); }
    }
    /* espiral própria (marca central e marca-d'água) */
    function espiral(cx, cy, r, larg, alfa, voltas = 3.2){
      g.strokeStyle = tinta(alfa);
      for (let k = 0; k < 2; k++){ let ant = null;
        for (let i = 0; i <= 150; i++){ const t = i / 150, a = t * voltas * TAU + k * Math.PI, q = r * Math.pow(t, .85), pt = [cx + Math.cos(a) * q + j(r * .012), cy + Math.sin(a) * q + j(r * .012)];
          if (ant){ g.lineWidth = larg * (.25 + t * (1 - t) * 3) * (k ? .55 : 1); g.beginPath(); g.moveTo(...ant); g.lineTo(...pt); g.stroke(); } ant = pt; } }
    }
    function marcaCentral(cx, cy, r){
      borrao(cx, cy, r * .32, .9, 10); espiral(cx, cy, r, r * .12, .92, 2.6);
      risco(cx, cy - r * .45, cx, cy + r * 1.4, r * .16); risco(cx - r * .6, cy + r * .95, cx + r * .6, cy + r * .8, r * .1);
    }
    function marcaDagua(cx, cy, r){
      espiral(cx, cy, r, r * .1, .065, 3.4);
      for (let i = 0; i < 46; i++){ const a = i / 46 * TAU + j(.05); g.strokeStyle = tinta(.07); g.lineWidth = 1 + rnd() * 4; g.beginPath(); g.moveTo(cx + Math.cos(a) * r * 1.02, cy + Math.sin(a) * r * 1.02); g.quadraticCurveTo(cx + Math.cos(a + .2) * r * 1.18, cy + Math.sin(a + .2) * r * 1.18, cx + Math.cos(a + .42) * r * (1.2 + rnd() * .18), cy + Math.sin(a + .42) * r * (1.2 + rnd() * .18)); g.stroke(); }
    }
    function costelas(x, y, e){
      g.save(); g.translate(x, y); g.scale(e, e);
      for (let i = 0; i < 8; i++){ const t = i * 6.6, w = 24 - Math.abs(i - 3) * 2.2;
        [-1, 1].forEach(l => { g.strokeStyle = tinta(.9); g.lineWidth = 3.4 - i * .18; g.beginPath(); g.moveTo(l * 3, t); g.bezierCurveTo(l * w * .8, t - 5, l * w * 1.15, t + 4, l * w * .72, t + 10); g.stroke();
          g.strokeStyle = "rgba(233,229,215,.55)"; g.lineWidth = .7; g.stroke(); }); }
      for (let i = 0; i < 12; i++){ g.fillStyle = tinta(.92); g.beginPath(); g.ellipse(j(.5), -3 + i * 5.4, 3.4, 2.2, 0, 0, TAU); g.fill(); }
      g.restore();
    }
    function coracao(x, y, e){
      g.save(); g.translate(x, y); g.scale(e, e); g.fillStyle = tinta(.92); g.beginPath(); g.moveTo(0, 14); g.bezierCurveTo(-24, -2, -14, -20, 0, -7); g.bezierCurveTo(14, -20, 24, -2, 0, 14); g.fill();
      g.strokeStyle = "rgba(233,229,215,.85)"; g.lineWidth = 1.1; caminho([[1, -7], [-3, -1], [3, 3], [-2, 8], [0, 14]]); g.stroke();
      for (let i = 0; i < 4; i++){ g.beginPath(); g.moveTo(-5 + i, -2 + i * 3.4); g.lineTo(5 - i, -3 + i * 3.4); g.lineWidth = .6; g.stroke(); } g.restore();
    }
    function gato(x, y, e){
      g.save(); g.translate(x, y); g.scale(e, e); g.fillStyle = tinta(.96); g.beginPath();
      g.moveTo(-9, 18); g.bezierCurveTo(-13, 8, -8, 0, -4, -3); g.quadraticCurveTo(-8, -7, -6, -12); g.lineTo(-7, -20); g.lineTo(-2, -15); g.quadraticCurveTo(1, -16, 3, -15); g.lineTo(8, -20); g.lineTo(7, -11); g.quadraticCurveTo(8, -6, 4, -3); g.bezierCurveTo(10, 1, 11, 11, 8, 18); g.closePath(); g.fill();
      g.strokeStyle = tinta(.96); g.lineWidth = 2.6; g.beginPath(); g.moveTo(6, 17); g.bezierCurveTo(20, 20, 21, 6, 14, 5); g.stroke();
      g.fillStyle = "#e8e2cc"; [-2.6, 3].forEach(a => { g.beginPath(); g.ellipse(a, -10, 1.6, 1, 0, 0, TAU); g.fill(); }); g.restore();
    }
    function vulto(x, y, e){
      g.save(); g.translate(x, y); g.scale(e, e); g.fillStyle = tinta(.9); g.beginPath(); g.arc(0, -13, 3.4, 0, TAU); g.fill();
      g.beginPath(); g.moveTo(-2, -10); g.quadraticCurveTo(-8, -6, -6, 8); g.lineTo(-4, 4); g.lineTo(-3.4, 16); g.lineTo(-.8, 16); g.lineTo(0, 7); g.lineTo(.8, 16); g.lineTo(3.4, 16); g.lineTo(4, 4); g.lineTo(6, 8); g.quadraticCurveTo(8, -6, 2, -10); g.closePath(); g.fill(); g.restore();
    }
    /* fumaça de tinta no topo e raízes nos cantos de baixo */
    function arabesco(x, y, ang, len, larg){
      let a = ang, px = x, py = y; const giro = j(.2);
      for (let i = 0; i < 26; i++){ a += giro + Math.sin(i / 4) * .16 + j(.08); const nx = px + Math.cos(a) * len / 26, ny = py + Math.sin(a) * len / 26;
        g.strokeStyle = tinta(.9); g.lineWidth = Math.max(.35, larg * (1 - i / 27)); g.beginPath(); g.moveTo(px, py); g.lineTo(nx, ny); g.stroke(); px = nx; py = ny; }
    }
    function bordas(){
      for (let i = 0; i < 24; i++) arabesco(rnd() * W * .82, 2 + rnd() * 7, (rnd() < .5 ? 0 : Math.PI) + j(.5), 40 + rnd() * 70, 1.4 + rnd() * 3);
      borrao(W - 3, 2, 13, .95, 18); borrao(W - 44, 0, 6, .9, 8); for (let i = 0; i < 8; i++) arabesco(W - 4 - rnd() * 14, 6 + rnd() * 16, 1.3 + rnd() * .8, 30 + rnd() * 40, 3);
      borrao(2, H - 4, 22, .95, 26); borrao(W - 4, H - 8, 15, .95, 20);
      for (let i = 0; i < 10; i++){ arabesco(4 + rnd() * 10, H - 8 - rnd() * 30, -1.5 + j(.5), 50 + rnd() * 80, 3.6); arabesco(W - 4 - rnd() * 8, H - 8 - rnd() * 20, -1.7 + j(.6), 30 + rnd() * 40, 3); }
      for (let i = 0; i < 14; i++) arabesco(30 + rnd() * 240, H - 3, j(.12), 40 + rnd() * 50, 3.4);
      for (let i = 0; i < 9; i++) borrao(rnd() < .5 ? 4 + rnd() * 9 : W - 4 - rnd() * 8, 90 + rnd() * 600, 2.5 + rnd() * 6, .9, 8);
    }

    /* ---------- D&D: dragões, selos e heráldica ---------- */
    function respingo(cx, cy, r, alfa = .8){
      g.fillStyle = realce(alfa); caminho(deforma(elipse(cx, cy, r, r * (.6 + rnd() * .5), 9), .46, 4), true); g.fill();
      for (let i = 0; i < 12; i++){ const t = rnd() * TAU, d = r * (1.05 + rnd() * rnd() * 1.7); g.beginPath(); g.arc(cx + Math.cos(t) * d, cy + Math.sin(t) * d, .4 + rnd() * rnd() * r * .17, 0, TAU); g.fill(); }
    }
    function dragao(x, y, e, ang, vira, cor){
      g.save(); g.translate(x, y); g.rotate(ang); g.scale(e * (vira ? -1 : 1), e); g.fillStyle = cor || tinta(.94);
      g.beginPath(); g.moveTo(17, -4); g.lineTo(12, -7); g.lineTo(13, -10); g.lineTo(9.5, -7.5); g.quadraticCurveTo(6, -7, 5, -3.5); g.quadraticCurveTo(3, -1.5, 0, -1.5);
      g.bezierCurveTo(-8, -1, -12, 5, -21, 3); g.lineTo(-25, 0); g.lineTo(-24, 5.5); g.lineTo(-20, 5); g.bezierCurveTo(-11, 9, -7, 3, -1, 3); g.quadraticCurveTo(5, 3.5, 8, -.5); g.quadraticCurveTo(10, -3.5, 13, -3); g.closePath(); g.fill();
      [[1, 0], [-1, .72]].forEach(([l, k]) => { g.save(); g.scale(1, 1); g.beginPath(); g.moveTo(1, -1);
        const dx = l < 0 ? 6 : 0; g.quadraticCurveTo(-3 + dx, -12, -2 + dx, -19 * (l < 0 ? k : 1));
        g.quadraticCurveTo(-7 + dx, -14, -11 + dx, -15 * (l < 0 ? k : 1)); g.quadraticCurveTo(-9 + dx, -11, -14 + dx, -9 * (l < 0 ? k : 1));
        g.quadraticCurveTo(-9 + dx, -7, -11 + dx, -3 * (l < 0 ? k : 1)); g.quadraticCurveTo(-5, -4, -3, .5); g.closePath(); g.globalAlpha = l < 0 ? .62 : 1; g.fill(); g.restore(); });
      g.restore();
    }
    function folha(x, y, ang, len){
      g.save(); g.translate(x, y); g.rotate(ang); g.fillStyle = tinta(.9); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(len * .5, -len * .38, len, 0); g.quadraticCurveTo(len * .5, len * .38, 0, 0); g.fill(); g.restore();
    }
    /* selo com louros em volta de cada atributo */
    function selo(cx, cy, r){
      g.fillStyle = tema.selo; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill();
      traco(tremer(elipse(cx, cy, r, r, 48), 6, .45, true), 2.3, true); traco(tremer(elipse(cx, cy, r - 4, r - 4, 48), 6, .35, true), .7, true);
      g.strokeStyle = realce(.9); g.lineWidth = 1.3; g.beginPath(); g.arc(cx, cy, r + 3.2, 0, TAU); g.stroke();
      [-1, 1].forEach(l => { for (let i = 0; i < 9; i++){ const t = Math.PI / 2 + l * (.3 + i * .23), x = cx + Math.cos(t) * (r + 4), y = cy + Math.sin(t) * (r + 4), a = t + l * Math.PI / 2;
        folha(x, y, a - l * .55, 8.5 - i * .45); folha(x, y, a + l * .55, 7 - i * .4); } });
      g.fillStyle = realce(.95); caminho([[cx, cy - r - 11], [cx + 4, cy - r - 3], [cx, cy - r + 1], [cx - 4, cy - r - 3]], true); g.fill(); traco([[cx, cy - r - 11], [cx + 4, cy - r - 3], [cx, cy - r + 1], [cx - 4, cy - r - 3]], .8, true);
    }
    function dado20(cx, cy, r){
      respingo(cx + 3, cy + 4, r * .95, .85);
      const v = Array.from({length:6}, (_, i) => { const a = -Math.PI / 2 + i * TAU / 6; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
      const t = [[cx, cy - r * .56], [cx + r * .5, cy + r * .3], [cx - r * .5, cy + r * .3]];
      g.fillStyle = "#efe2bd"; caminho(v, true); g.fill(); traco(v, 2, true); traco(t, 1.3, true);
      [[0, 0], [5, 0], [1, 0], [1, 1], [2, 1], [3, 1], [3, 2], [4, 2], [5, 2]].forEach(([a, b]) => traco([v[a], t[b]], .9));
      g.fillStyle = tinta(1); g.font = "bold " + r * .34 + "px serif"; g.textAlign = "center"; g.fillText("20", cx, cy + r * .12);
    }
    function marcaMapa(cx, cy, r){
      g.strokeStyle = tinta(.085);
      [1, .96, .62, .3].forEach((k, i) => { g.lineWidth = i ? 1 : 3; g.beginPath(); g.arc(cx, cy, r * k, 0, TAU); g.stroke(); });
      for (let i = 0; i < 72; i++){ const a = i / 72 * TAU; g.lineWidth = .8; g.beginPath(); g.moveTo(cx + Math.cos(a) * r * .96, cy + Math.sin(a) * r * .96); g.lineTo(cx + Math.cos(a) * r * (i % 6 ? .91 : .85), cy + Math.sin(a) * r * (i % 6 ? .91 : .85)); g.stroke(); }
      for (let i = 0; i < 8; i++){ const a = i / 8 * TAU - Math.PI / 2, k = i % 2 ? .68 : 1.14, q = (x, d) => [cx + Math.cos(a + x) * d, cy + Math.sin(a + x) * d];
        g.fillStyle = tinta(.085); caminho([q(0, r * k), q(.28, r * .2), [cx, cy]], true); g.fill(); g.lineWidth = .9; caminho([q(0, r * k), q(-.28, r * .2), [cx, cy]], true); g.stroke(); }
    }
    function escudo(cx, y, w, h){
      const forma = k => { g.beginPath(); g.moveTo(cx - w / 2 + k, y + k); g.quadraticCurveTo(cx, y + 7 + k, cx + w / 2 - k, y + k); g.bezierCurveTo(cx + w / 2 - k, y + h * .55, cx + w * .3, y + h * .8, cx, y + h - k * 1.5); g.bezierCurveTo(cx - w * .3, y + h * .8, cx - w / 2 + k, y + h * .55, cx - w / 2 + k, y + k); g.closePath(); };
      g.fillStyle = tema.selo; forma(0); g.fill(); g.strokeStyle = tinta(.95); g.lineWidth = 3.2; forma(0); g.stroke(); g.strokeStyle = realce(.9); g.lineWidth = 1.2; forma(4.5); g.stroke();
      [[-w / 2 + 8, 8], [w / 2 - 8, 8], [0, h - 11]].forEach(([a, b]) => { g.fillStyle = tinta(.95); g.beginPath(); g.arc(cx + a, y + b, 1.7, 0, TAU); g.fill(); });
    }
    function espada(x, y, e, ang){
      g.save(); g.translate(x, y); g.rotate(ang); g.scale(e, e);
      g.fillStyle = "#e9ddbb"; g.strokeStyle = tinta(.95); g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, -40); g.lineTo(4, -31); g.lineTo(3, 10); g.lineTo(-3, 10); g.lineTo(-4, -31); g.closePath(); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(0, -35); g.lineTo(0, 8); g.lineWidth = .7; g.stroke();
      g.fillStyle = tinta(.96); g.beginPath(); g.moveTo(-14, 8); g.quadraticCurveTo(0, 14, 14, 8); g.lineTo(13, 13); g.quadraticCurveTo(0, 18, -13, 13); g.closePath(); g.fill();
      g.fillRect(-2.2, 14, 4.4, 13); g.fillStyle = realce(1); g.beginPath(); g.arc(0, 30, 3.6, 0, TAU); g.fill(); g.restore();
    }
    function pocao(x, y, e){
      g.save(); g.translate(x, y); g.scale(e, e);
      const vidro = () => { g.beginPath(); g.moveTo(-4, -15); g.lineTo(-4, -6); g.bezierCurveTo(-17, 0, -15, 18, 0, 18); g.bezierCurveTo(15, 18, 17, 0, 4, -6); g.lineTo(4, -15); g.closePath(); };
      g.save(); vidro(); g.clip(); g.fillStyle = realce(.92); g.beginPath(); g.moveTo(-20, 4); g.quadraticCurveTo(-6, 0, 0, 4); g.quadraticCurveTo(8, 8, 20, 3); g.lineTo(20, 22); g.lineTo(-20, 22); g.fill();
      [[-5, 9, 1.6], [3, 13, 1], [5, -1, 1.2]].forEach(([a, b, r]) => { g.fillStyle = "rgba(244,234,206,.85)"; g.beginPath(); g.arc(a, b, r, 0, TAU); g.fill(); }); g.restore();
      g.strokeStyle = tinta(.95); g.lineWidth = 1.7; vidro(); g.stroke(); g.fillStyle = tinta(.95); g.fillRect(-5.5, -21, 11, 6); g.restore();
    }
    function cantos(){
      [[0, 0, 1, 1], [W, 0, -1, 1], [0, H, 1, -1], [W, H, -1, -1]].forEach(([x, y, sx, sy]) => {
        respingo(x + sx * 3, y + sy * 3, 9, .75);
        for (let i = 0; i < 4; i++){ const hor = i % 2; arabesco(x + sx * (hor ? 3 + rnd() * 20 : 3 + i * 2), y + sy * (hor ? 3 + i * 2 : 3 + rnd() * 20), hor ? (sx > 0 ? 0 : Math.PI) + j(.3) : sy * Math.PI / 2 + j(.3), 50 + rnd() * 90, 3.2); }
        for (let i = 0; i < 12; i++){ const hor = rnd() < .5, d = 14 + rnd() * 85; folha(x + sx * (hor ? d : 5 + rnd() * 7), y + sy * (hor ? 5 + rnd() * 7 : d), rnd() * TAU, 5 + rnd() * 6); }
      });
      for (let i = 0; i < 9; i++) respingo(rnd() < .5 ? 3 + rnd() * 9 : W - 3 - rnd() * 8, 90 + rnd() * 600, 2 + rnd() * 4.5, .6);
    }

    /* ---------- Tormenta20: faixas pontudas, selos vermelhos e cristais da Tormenta ---------- */
    function faixa(x, y, w, h){
      const p = [[x, y + h / 2], [x + 13, y], [x + w * .24, y + 2], [x + w * .26, y - 4], [x + w * .28, y + 2], [x + w * .7, y + 1], [x + w * .72, y - 3], [x + w * .74, y + 1], [x + w - 14, y], [x + w, y + h / 2], [x + w - 14, y + h], [x + w * .62, y + h - 2], [x + w * .6, y + h + 4], [x + w * .58, y + h - 2], [x + 13, y + h]];
      g.fillStyle = tinta(.97); caminho(p, true); g.fill();
      g.strokeStyle = "rgba(225,190,170,.5)"; g.lineWidth = .7; caminho([[x + 16, y + 3.5], [x + w - 17, y + 3.5]]); g.stroke(); caminho([[x + 16, y + h - 3.5], [x + w - 17, y + h - 3.5]]); g.stroke();
    }
    function gota(cx, cy, r, lados = 14){
      const forma = k => Array.from({length:lados * 2}, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / lados, q = (i % 2 ? r * .9 : r * (i % lados === 0 ? 1.22 : 1)) - k; return [cx + Math.cos(a) * q, cy + Math.sin(a) * q]; });
      g.fillStyle = realce(1); caminho(forma(0), true); g.fill();
      for (let i = 0; i < 5; i++){ g.fillStyle = "rgba(120,10,24,.14)"; g.beginPath(); g.arc(cx + j(r * .8), cy + j(r * .8), r * (.2 + rnd() * .3), 0, TAU); g.fill(); }
      g.strokeStyle = "rgba(255,230,214,.55)"; g.lineWidth = .8; g.beginPath(); g.arc(cx, cy, r * .74, 0, TAU); g.stroke();
    }
    function hexa(x, y, w, h, cor){
      g.fillStyle = cor || realce(1); caminho([[x, y + h / 2], [x + h * .3, y], [x + w * .5, y + 2], [x + w - h * .3, y], [x + w, y + h / 2], [x + w - h * .3, y + h], [x + w * .5, y + h - 2], [x + h * .3, y + h]], true); g.fill();
    }
    function cristais(x, y, e, ang){
      g.save(); g.translate(x, y); g.rotate(ang); g.scale(e, e);
      [[-17, 40, 7, -.42], [-6, 62, 9, -.14], [8, 50, 8, .2], [19, 30, 6, .52], [0, 28, 6, .02]].forEach(([px, alt, lar, a], i) => {
        g.save(); g.translate(px, 0); g.rotate(a); g.fillStyle = i % 2 ? realce(.9) : tinta(.95); caminho([[-lar, 0], [-lar * .55, -alt * .72], [0, -alt], [lar * .6, -alt * .68], [lar, 0]], true); g.fill();
        g.strokeStyle = "rgba(255,220,200,.45)"; g.lineWidth = .7; caminho([[0, -alt], [-lar * .1, 0]]); g.stroke(); g.restore(); });
      g.restore();
    }

    const jpg = () => cv.toDataURL("image/jpeg", .9);
    return {fundo:papelVelho, painel:painelTinta, borrao, risco, quadro, bordas, corvo, mariposa, coroa, marcaCentral, marcaDagua, costelas, coracao, gato, vulto,
      respingo, dragao, selo, dado20, marcaMapa, escudo, espada, pocao, cantos, faixa, gota, hexa, cristais, jpg};
  }

  /* ---------- páginas ---------- */
  ESCUDO.fichaArte = function(K){
    const {F, L, c, txt, caps, field, check, area, over, INK, SOFT, B, I, has} = K;
    const {sg, cd, mod, score, prof, skillTotal, hpMax, ac, initiative, speedOf, featOf, slotsOf, op} = F;
    const {SKILLS, ARMOR} = ESCUDO.data.dnd, {OSK, ORIG} = ESCUDO.data.op;
    const AB = {for:"Força", des:"Destreza", con:"Constituição", int:"Inteligência", sab:"Sabedoria", car:"Carisma"};
    const OA = [["agi","Agilidade"],["for","Força"],["int","Intelecto"],["pre","Presença"],["vig","Vigor"]];
    const tema = TEMAS[c.ed === "op" || c.ed === "t20" ? c.ed : "dnd"];
    let semente = 11;

    async function pagina(desenha){
      const pg = K.page(), P = pincel(tema, semente += 97);
      P.fundo(); desenha(P);
      const img = await K.doc.embedJpg(P.jpg());
      pg.drawImage(img, {x:0, y:0, width:W, height:H});
    }
    const titulo = (s, x, y, size = 8) => caps(s, x, y, size, {f:B, c:true});
    const campo = (x, y, w, h, v, size = 10, o = {}) => field(x, y, w, h, String(v ?? ""), Object.assign({size, align:"Center"}, o));
    const linha = (x1, y, x2) => K.line(x1, y, x2, y, .5, SOFT);
    /* linha do pergaminho do topo */
    const ficha = (rotulo, v, x, y, w, dir) => { campo(x, y, w, 15, v, 10.5, {align: dir ? "Right" : "Left"}); linha(x, y + 15.5, x + w); caps(rotulo, dir ? x + w : x, y + 23.5, 6.3, dir ? {r:true, col:SOFT} : {col:SOFT}); };
    /* placa pequena de pergaminho */
    const placa = (rotulo, v, x, y, w, h, size = 15) => { campo(x + 4, y + 5, w - 8, h - 17, v, size, {f:B}); caps(rotulo, x + w / 2, y + h - 6, 5.8, {c:true, col:SOFT}); };
    const emOrbe = (rotulo, v, cx, cy, r, size = 21) => { campo(cx - r + 7, cy - 15, 2 * r - 14, 27, v, size, {f:B}); caps(rotulo, cx, cy + r - 9, 5.6, {c:true, col:SOFT}); };
    /* painéis de texto em pergaminho: [título, x, y, w, h, texto] */
    /* modelo de imagem em uso: as páginas extras reaproveitam o papel, as bordas e as cores dele */
    const doModelo = () => modeloDnd ? ESCUDO.fundosDnd[modeloDnd].extra : ESCUDO.fundos && ESCUDO.fundos.extra ? ESCUDO.fundos.extra[c.ed === "t20" ? "t20" : modelo] : null;
    const fontes = {};
    const embutidas = {};   // imagens já postas NESTE documento; não podem passar de um PDF para outro
    async function letreiro(m, texto){
      if (!fontes[m.fonte]){ const ff = new FontFace("fx-" + m.fonte, "url(" + ESCUDO.fundos.fontes[m.fonte] + ")"); fontes[m.fonte] = ff.load().then(x => document.fonts.add(x)); }
      await fontes[m.fonte];
      const cv = document.createElement("canvas"), g = cv.getContext("2d"), fonte = '96px "fx-' + m.fonte + '"';
      g.font = fonte; cv.width = Math.ceil(g.measureText(texto).width) + 24; cv.height = 128;
      g.font = fonte; g.fillStyle = m.cor; g.textBaseline = "alphabetic"; g.fillText(texto, 12, 94);
      return K.doc.embedPng(cv.toDataURL("image/png"));
    }
    /* texto na fonte do modelo; x, y (topo) e largura em pontos */
    async function escreve(pg, m, texto, x, y, alt, larg, centro){
      const im = await letreiro(m, texto), k = Math.min(alt / im.height, larg / im.width), w = im.width * k, h = im.height * k;
      pg.drawImage(im, {x: centro ? x + (larg - w) / 2 : x, y: H - y - h - (alt - h) / 2, width:w, height:h});
    }
    async function emoldura(pg, m, x, y, w, h){
      if (!m.p){ const y2 = H - y - 33; pg.drawLine({start:{x:x + w * .2, y:y2}, end:{x:x + w * .8, y:y2}, thickness:.8, color:L.rgb(.72, .52, .1)}); return; }
      embutidas.moldura = embutidas.moldura || await Promise.all(m.p.map(u => u ? K.doc.embedPng(u) : null));
      const k = Math.min(m.c * m.pt, h / 2.4, w / 2.4), xs = [x, x + k, x + w - k, x + w], ys = [y, y + k, y + h - k, y + h];
      embutidas.moldura.forEach((im, i) => { if (!im) return; const a = i % 3, b = i / 3 | 0;
        pg.drawImage(im, {x:xs[a], y:H - ys[b + 1], width:xs[a + 1] - xs[a], height:ys[b + 1] - ys[b]}); });
    }
    async function paineisModelo(m, lista, extra){
      const pg = K.page(), [x0, y0, x1, y1] = m.area, kx = (x1 - x0) / 548, ky = (y1 - y0) / (H - 48);
      const mapa = (x, y, w, h) => [x0 + (x - 24) * kx, y0 + (y - 28) * ky, w * kx, h * ky];
      embutidas.papel = embutidas.papel || await K.doc.embedJpg(m.papel);
      pg.drawImage(embutidas.papel, {x:0, y:0, width:W, height:H});
      if (c.ed === "t20"){   // cabeçalho igual ao da 1ª página (medidas em pixels da imagem original)
        const kx2 = W / 1236, ky2 = H / 1642, T = F.t20;
        const f = (x, y, w, h, v, size, o = {}) => campo((x - 89) * kx2, (y - 179) * ky2, w * kx2, h * ky2, v, size, Object.assign({align:"Left"}, o));
        f(150, 206, 340, 36, c.name || "", 15, {f:K.BI}); f(170, 286, 300, 34, c.player, 12);
        f(150, 367, 305, 34, (ESCUDO.multi.tem(c) ? ESCUDO.multi.rotulo(c) : [c.cls, c.caminho].filter(has).join(" - ")), 12); f(505, 367, 100, 34, T.lvl(c), 14, {f:B, align:"Center"});
        f(985, 212, 295, 36, c.race, 13); f(1000, 291, 240, 34, c.origem, 12); f(1015, 371, 230, 34, c.deus, 12);
      }
      for (const [t, x, y, w, h, v] of lista){
        const r = mapa(x, y, w, h);
        await emoldura(pg, m, ...r);
        await escreve(pg, m, t, r[0] + 10, r[1] + 7, 23, r[2] - 20, true);
        area(null, r[0] + 13, r[1] + 33, r[2] - 26, r[3] - 44, v, {semMoldura:true, titulo:t});
      }
      const q = extra && extra.retrato;
      if (q && q.img){
        const r = mapa(q.x, q.y, q.w, q.h); await emoldura(pg, m, ...r);
        const k = Math.min((r[2] - 22) / q.img.width, (r[3] - 22) / q.img.height), w = q.img.width * k, h = q.img.height * k;
        pg.drawImage(q.img, {x:r[0] + (r[2] - w) / 2, y:H - r[1] - (r[3] + h) / 2, width:w, height:h});
      }
    }
    async function paineis(lista, extra){
      const m = doModelo(); if (m) return paineisModelo(m, lista, extra);
      await pagina(P => { lista.forEach(([, x, y, w, h]) => P.painel(x, y, w, h)); if (extra) extra.arte(P); });
      lista.forEach(([t, x, y, w, h, v]) => { titulo(t, x + w / 2, y + 19, 9.5); linha(x + w / 2 - 34, y + 23.5, x + w / 2 + 34); area(null, x + 12, y + 28, w - 24, h - 40, v, {semMoldura:true, titulo:t}); });
      if (extra) await extra.campos();
    }
    async function dnd(){
      if (modeloDnd) return dndFundo(modeloDnd);
      const d = cd(c), p = prof(c), sl = slotsOf(c), mx = hpMax(c), v24 = c.ed === "2024";
      const rot = (t, x, y, size = 13, o = {}) => txt(t, x, y, size, Object.assign({f:K.BI}, o));
      const centro = [172, 207], raio = 85;
      const HEX = ["for","des","con","car","sab","int"].map((k, i) => { const a = -Math.PI / 2 + i * Math.PI / 3; return [k, centro[0] + Math.cos(a) * raio, centro[1] + Math.sin(a) * raio]; });
      const linhas = [["CLASSE", ESCUDO.multi.rotulo(c)], ["SUBCLASSE", ESCUDO.multi.subs(c)], [v24 ? "ESPÉCIE" : "RAÇA", [c.species, c.subrace].filter(Boolean).join(", ")], ["ANTECEDENTE", c.bg], ["ALINHAMENTO", c.align]];
      const yQ = i => 335 + i * 23.5, ySk = 226, passo = 23.4, yA = 686;
      const caixas = [[48, 462], [186, 462], [48, 510], [186, 510]];

      await pagina(P => {
        P.marcaMapa(296, 424, 205); P.cantos();
        P.risco(34, 62, 252, 61, 2.2); P.risco(262, 62, 336, 61, 2);
        P.dragao(392, 91, .95, -.12, false); P.dragao(550, 96, 1.25, .1, true, "rgba(112,28,22,.95)");
        [[40, 104, .62, -.3, 0], [304, 108, .74, .22, 1], [30, 302, .55, .2, 0], [314, 296, .6, -.2, 1], [58, 130, .36, .1, 0], [292, 138, .34, -.1, 1]].forEach(a => P.dragao(...a));
        for (let i = 0; i < 6; i++){ const [, x, y] = HEX[i], [, x2, y2] = HEX[(i + 1) % 6]; P.risco(x, y, x2, y2, 1.1); P.risco((x + x2) / 2, (y + y2) / 2, centro[0], centro[1], .7); }
        HEX.forEach(([, x, y]) => P.selo(x, y, 30));
        P.dado20(centro[0], centro[1], 33);
        linhas.forEach((_, i) => P.quadro(116, yQ(i), 186, 17, 1.9));
        caixas.forEach(([x, y]) => { P.quadro(x, y, 46, 36, 2.8); P.risco(x + 52, y + 24, x + 120, y + 23, 1.3); });
        P.respingo(24, 478, 7, .85); P.respingo(24, 528, 5, .7);
        P.espada(34, 594, .86, -.62); P.espada(94, 594, .86, .62); P.escudo(64, 562, 54, 66);
        P.quadro(120, 576, 52, 28, 2.4); P.quadro(184, 576, 62, 28, 2.4); P.pocao(284, 592, 1);
        [628, 650].forEach(y => P.risco(150, y, 304, y - 1, 1.3));
        P.risco(334, 128, 566, 127, 1.8); P.risco(334, 210, 566, 209, 1.8);
        for (let i = 0; i < 3; i++) [[368, 392], [488, 512]].forEach(([a, b]) => P.risco(a, 148 + i * 20, b, 147.6 + i * 20, .8));
        SKILLS.forEach((_, i) => P.risco(536, ySk + i * passo + 12.8, 566, ySk + i * passo + 12.4, .9));
        P.risco(34, yA - 21, 566, yA - 23, 3.2); P.risco(40, yA - 3, 560, yA - 4, 1);
        for (let i = 0; i < 6; i++) [[38, 198], [210, 262], [274, 392], [404, 558]].forEach(([a, b]) => P.risco(a, yA + 14 + i * 21, b, yA + 13.4 + i * 21, 1.2));
      });

      campo(36, 42, 214, 18, c.name || "", 15, {f:K.BI, align:"Left"}); rot("Personagem", 38, 77, 11.5);
      campo(264, 42, 70, 18, c.player, 11, {align:"Left"}); rot("Jogador", 264, 77, 11.5);
      rot("MASMORRAS &", 548, 34, 14.5, {r:true}); rot("DRAGÕES", 562, 67, 36, {r:true}); rot(v24 ? "edição 5.5" : "edição 5.0", 516, 80, 9, {r:true, col:SOFT});

      HEX.forEach(([k, x, y]) => { caps(AB[k], x, y - (AB[k].length > 9 ? 14 : 15), AB[k].length > 9 ? 4.6 : 6.2, {f:K.BI, c:true}); campo(x - 18, y - 12, 36, 23, sg(mod(c, k)), 19, {f:B}); campo(x - 11, y + 13, 22, 11, score(c, k), 8.5); });
      linhas.forEach(([n, v], i) => { rot(n, 36, yQ(i) + 13, n.length > 9 ? 9.5 : 11.5); campo(120, yQ(i) + 1, 178, 15, v, 10.5, {align:"Left"}); });

      [["Vida", "máx.", mx || ""], ["Temporário", "", null], ["Dados de vida", "total", c.cls ? ESCUDO.multi.hdTexto(c) : ""]].forEach(([n, leg, v], i) => { const [x, y] = caixas[i];
        campo(x + 3, y + 4, 40, 28, "", 17, {f:B}); rot(n, x + 52, y + 17, n.length > 10 ? 10.5 : 13.5);
        if (v !== null){ caps(leg, x + 52, y + 34, 5.8, {col:SOFT}); campo(x + 74, y + 25, 44, 12, v, 10); } });
      const [mx0, my0] = caixas[3];
      rot("Contra a morte", mx0 + 52, my0 + 17, 10.5);
      [["+", c.ds], ["-", c.df]].forEach(([t, k], l) => { txt(t, mx0 + 8, my0 + 14 + l * 15, 11, {f:B}); [0, 1, 2].forEach(i => check(mx0 + 15 + i * 10, my0 + 6.5 + l * 15, (+k || 0) > i, 7.5)); });

      caps("CA", 64, 578, 8, {f:K.BI, c:true}); campo(46, 580, 36, 27, ac(c), 20, {f:B});
      rot("INICIATIVA", 146, 570, 9, {c:true}); campo(123, 579, 46, 22, sg(initiative(c)), 15, {f:B});
      rot("DESL", 215, 570, 9, {c:true}); campo(187, 579, 56, 22, speedOf(c), 11.5, {f:B});
      rot("Proficiência", 118, 626, 10); campo(180, 613, 28, 14, sg(p), 11, {f:B}); rot("Perc. passiva", 213, 626, 10); campo(276, 613, 26, 14, 10 + skillTotal(c, "per"), 11, {f:B});
      rot("Inspiração", 118, 648, 10); check(172, 640, !!c.insp, 8.5); rot("CD", 190, 648, 10); campo(204, 635, 28, 14, sl ? 8 + p + mod(c, d.cast) : "", 10.5, {f:B});
      rot("Atq. mágico", 236, 648, 10); campo(288, 635, 26, 14, sl ? sg(p + mod(c, d.cast)) : "", 10.5, {f:B});

      rot("SALVAGUARDAS", 336, 122, 13);
      ["for","des","con","int","sab","car"].forEach((k, i) => { const x = 336 + (i / 3 | 0) * 120, y = 135 + (i % 3) * 20, on = d.saves.includes(k);
        check(x, y + 3, on, 7); rot(k.toUpperCase(), x + 11, y + 10.5, 9.5); campo(x + 32, y, 24, 12.5, sg(mod(c, k) + (on ? p : 0)), 9.5, {f:B}); });
      rot("PERÍCIAS", 336, 204, 13); txt("preenchida: proficiente   (e) especialista", 566, 204, 7, {f:I, r:true});
      SKILLS.forEach(([k, n, a], i) => { const y = ySk + i * passo, g2 = +c.skills[k] || 0;
        check(336, y + 3.4, g2 > 0, 6.5); rot(n + (g2 === 2 ? " (e)" : ""), 347, y + 10.5, 9.4); caps(a, 530, y + 10.5, 5.8, {r:true, col:SOFT});
        campo(537, y, 28, 12.5, sg(skillTotal(c, k)), 9, {f:B}); });

      [["ATAQUES", 38], ["BÔNUS", 210], ["DANO E TIPO", 274], ["PROPRIEDADES", 404]].forEach(([t, x]) => rot(t, x, yA - 9, 12));
      const atks = c.attacks.filter(x => has(x.n) || has(x.dice)).map(x => { const a = x.ab === "cast" ? (d.cast || "int") : x.ab, m = mod(c, a), mg = +x.mag || 0;
        return [x.n || "", sg(m + (x.prof ? p : 0) + mg), x.dice ? x.dice.replace(/^(\S+)/, "$1" + (m + mg ? " " + sg(m + mg) : "")) : "", [x.props, x.mast ? "maestria: " + x.mast : ""].filter(has).join(" · ")]; });
      for (let i = 0; i < 6; i++) [[38, 160], [210, 52], [274, 118], [404, 156]].forEach(([x, w], k) => campo(x, yA + i * 21, w, 13, (atks[i] || [])[k], k === 3 ? 8 : 9.5, {align:"Left"}));
      if (atks.length > 6) over.push(["Outros ataques", atks.slice(6).map(a => a.join("  ")).join("\n")]);

      /* segunda página: o que o personagem sabe e carrega */
      const cabecalho = (titulo2, P) => { P.cantos(); P.dragao(520, 62, 1.7, -.12, true, "rgba(112,28,22,.95)"); P.dragao(468, 44, .8, .15, true); P.risco(34, 78, 330, 77, 2.2); };
      const armor = (ARMOR[c.armor] || ARMOR.nenhuma)[0];
      await paineis([["Características e talentos", 34, 96, 300, 700, [v24 && has(c.feat || featOf(c)) ? "Talento de origem: " + (c.feat || featOf(c)) : "", c.feats || "", K.featText(c)].filter(has).join("\n")],
        ["Equipamento", 350, 96, 212, 390, ["Armadura: " + armor + (c.shield ? " + escudo" : ""), (ESCUDO.equipTexto ? ESCUDO.equipTexto(c) : c.equip || "")].filter(has).join("\n")],
        ["Idiomas e proficiências", 350, 500, 212, 190, c.langs]],
        {arte: P => { cabecalho("", P); for (let i = 0; i < 5; i++) P.quadro(350 + i * 44, 726, 36, 34, 2.2); },
         campos: () => { rot("PERTENCES E DONS", 36, 68, 24); rot("MOEDAS", 456, 714, 12, {c:true});
           ["pc","pp","pe","po","pl"].forEach((k, i) => { campo(353 + i * 44, 731, 30, 24, +c.coins[k] || 0, 12, {f:B}); caps(k, 368 + i * 44, 775, 8, {f:K.BI, c:true}); }); }});

      if (sl){
        const top = ESCUDO.multi.topo(sl), circulos = [];
        for (let i = 0; i <= 9; i++) if (i <= top || has(c.spells[i])) circulos.push(i);
        const slots = ESCUDO.multi.espacos(sl);
        const nl = Math.ceil(circulos.length / 2), alt = 648 / nl, w = 258;
        await paineis(circulos.map((i, k) => [i ? i + "º círculo" : "Truques", 34 + (k % 2) * (w + 12), 160 + Math.floor(k / 2) * alt, w, alt - 10, c.spells[i] || ""]), {
          arte: P => { cabecalho("", P); [70, 142, 214].forEach(x => P.selo(x, 118, 24)); P.quadro(290, 94, 270, 50, 2.2); },
          campos: () => {
            rot("GRIMÓRIO", 36, 68, 28);
            [["Atributo", d.cast.toUpperCase()], ["CD", 8 + p + mod(c, d.cast)], ["Ataque", sg(p + mod(c, d.cast))]].forEach(([n, v], i) => { const x = 70 + i * 72; campo(x - 17, 106, 34, 21, v, i ? 16 : 12, {f:B}); caps(n, x, 134, 5.6, {f:K.BI, c:true}); });
            slots.forEach(([lv, q, key, pc], i) => { const x = 298 + (i % 3) * 88, t = 100 + Math.floor(i / 3) * 14; txt(lv + "º" + (pc ? " pacto" : ""), x, t + 8, 9, {f:K.BI});
              for (let n = 0; n < q; n++) check(x + (pc ? 40 : 20) + n * 12, t + 1, (+c.slotsUsed[key] || 0) > n, 8); });
          }
        });
      }
      await historia([["Personalidade", c.traits], ["Anotações", c.notes]]);
    }

    /* retrato (se houver) e textos longos */
    async function historia(outros, antes){
      let img = null;
      if (has(c.img)) try { img = await (/^data:image\/png/.test(c.img) ? K.doc.embedPng(c.img) : K.doc.embedJpg(c.img)); } catch(e){}
      const hx = img ? 220 : 24, lista = [];
      let t = 28;
      if (antes){ lista.push([antes[0], 24, t, 547, 220, antes[1]]); t += 230; }
      const topoH = t;
      lista.push(["História", hx, t, 571 - hx, 270, c.lore]); t += 280;
      outros.forEach(([n, v], i) => lista.push([n, 24 + i * 279, t, 268, 190, v])); t += 200;
      lista.push(["Anotações da sessão", 24, t, 547, H - 20 - t, ""]);
      await paineis(lista, {assunto:"História", retrato:{img, x:28, y:topoH + 6, w:178, h:256}, arte: c.ed === "op" || c.ed === "t20" ? (P => { if (img) P.painel(28, topoH + 6, 178, 256); }) : (P => { P.cantos(); if (img) P.painel(28, topoH + 6, 178, 256); }), campos: () => {
        if (!img) return;
        const bw = 156, bh = 234, k = Math.min(bw / img.width, bh / img.height), w = img.width * k, h = img.height * k;
        K.pg().drawImage(img, {x:39 + (bw - w) / 2, y:H - topoH - 17 - bh + (bh - h) / 2, width:w, height:h});
      }});
    }

    /* ---------- fichas sobre imagens (data/fichas-fundo.js) ----------
       As medidas são em pixels da imagem original; "sobre" converte para o A4. */
    async function sobre(folha, cor){   // cor: cor padrão do texto (fundos escuros)
      const pg = K.page(), [x0, y0, x1, y1] = folha.box, kx = W / (x1 - x0), ky = H / (y1 - y0);
      pg.drawImage(await K.doc.embedJpg(folha.img), {x:0, y:0, width:W, height:H});
      const r = (x, y, w, h) => [(x - x0) * kx, (y - y0) * ky, w * kx, h * ky];
      const f = (x, y, w, h, v, size = 10, o = {}) => campo(...r(x, y, w, h), v, size, cor ? Object.assign({col:cor}, o) : o);
      return {f, esq: (x, y, w, h, v, size = 9.5, o = {}) => f(x, y, w, h, v, size, Object.assign({align:"Left"}, o)),
        caixa: (x, y, w, h, v, nome) => area(null, ...r(x, y, w, h), v, {semMoldura:true, titulo:nome, col:cor}),
        marca: (x, y, on, s = 14) => { const p = r(x, y, s, s); check(p[0], p[1], on, p[2]); }};
    }
    const OPM = {
      morte: {nome:[172,100,215,30], jog:[434,102,146,28], at:{agi:[386,236],for:[254,320],int:[520,320],pre:[285,474],vig:[470,476]},
        origem:[268,606,285,30], classe:[268,658,285,30], atuais:[[188,708],[188,802],[403,802],[403,708]], max:[[262,759],[262,852],[484,852],[484,759]],
        def:[376,876,62,36], desl:[488,910,56,38], conta:[[364,972],[418,972]], prot:[286,1006,300], resist:[298,1034,290],
        pericia:[295,27.04], atkY:[1117,30], atkX:[[172,244],[462,66],[574,70],[690,244]],
        nex:[203,137,50,30], limite:[470,108,60,36], patente:[250,250,284,36], notas:[608,100,328,164], dt:[840,306,44,28], pp:[478,858,54,28],
        lim:[[196,902],[258,902],[320,902],[384,902]], cred:[526,904,212,28], carga:[[812,899],[866,899]],
        evoY:[338,25.55,20], evoX:[[122,248],[388,48],[456,49],[528,376]], itemY:[986,25.6,11], itemX:[[[138,256],[410,42],[466,48]],[[540,254],[815,42],[876,44]]]},
      sangue: {nome:[180,103,250,30], jog:[458,105,116,28], at:{agi:[381,234],for:[250,326],int:[512,334],pre:[287,486],vig:[472,488]},
        origem:[268,603,296,32], classe:[268,655,296,32], atuais:[[184,713],[172,803],[398,803],[400,713]], max:[[258,753],[258,844],[486,844],[486,753]],
        def:[142,924,62,42], desl:[474,898,70,38], conta:[[338,940],[404,940]], prot:[312,1011,276], resist:[318,1040,264],
        pericia:[287,27.0], atkY:[1115,35.8], atkX:[[162,266],[452,88],[562,88],[674,256]],
        nex:[207,146,44,28], limite:[470,128,60,36], patente:[250,251,284,34], notas:[600,106,356,160], dt:[844,309,56,26], pp:[470,866,70,26],
        lim:[[200,912],[261,912],[322,912],[383,912]], cred:[528,915,210,28], carga:[[810,913],[864,913]],
        evoY:[343,25.55,20], evoX:[[128,244],[392,48],[458,50],[532,378]], itemY:[993,25.6,11], itemX:[[[132,250],[406,42],[462,46]],[[538,252],[811,42],[871,44]]]},
      energia: {nome:[180,100,240,28], jog:[456,100,125,28], at:{agi:[381,232],for:[253,318],int:[508,320],pre:[291,478],vig:[473,478]},
        origem:[286,594,272,30], classe:[286,649,272,30], atuais:[[165,712],[165,804],[389,804],[385,712]], max:[[242,749],[242,842],[476,842],[472,749]],
        def:[176,920,62,42], desl:[480,908,52,36], conta:[[356,966],[410,966]], prot:[282,1005,300], resist:[272,1031,290],
        pericia:[295,27.04], atkY:[1118,27.4], atkX:[[182,250],[458,82],[564,96],[678,254]],
        nex:[204,148,48,30], limite:[463,112,60,36], patente:[262,251,268,32], notas:[570,124,326,150], dt:[842,305,50,26], pp:[540,851,54,30],
        lim:[[196,905],[261,905],[326,905],[391,905]], cred:[528,906,208,26], carga:[[804,905],[859,905]],
        evoY:[338,25.55,19], evoX:[[133,246],[391,50],[453,57],[522,370]], itemY:[971,25.75,10], itemX:[[[128,258],[401,47],[462,47]],[[530,260],[806,47],[866,47]]]},
      conhecimento: {nome:[180,114,230,28], jog:[456,116,128,26], at:{agi:[385,238],for:[252,325],int:[518,325],pre:[292,478],vig:[472,478]},
        origem:[266,597,288,28], classe:[266,652,288,28], atuais:[[168,722],[168,815],[386,815],[386,722]], max:[[250,748],[250,845],[466,845],[466,748]],
        def:[169,904,62,42], desl:[486,912,50,34], conta:[[336,979],[408,979]], prot:[298,1012,270], resist:[316,1045,252],
        pericia:[298,27.1], atkY:[1115,27.8], atkX:[[155,278],[440,84],[553,84],[672,262]],
        nex:[208,138,44,28], limite:[475,118,60,34], patente:[256,254,282,30], notas:[614,100,350,150], dt:[850,300,48,26], pp:[480,874,50,28],
        lim:[[205,924],[266,924],[329,924],[391,924]], cred:[530,920,208,28], carga:[[807,922],[864,922]],
        evoY:[344,25.45,20], evoX:[[146,250],[411,50],[478,52],[551,380]], itemY:[989,25.6,11], itemX:[[[132,262],[408,50],[477,48]],[[540,256],[814,46],[874,46]]]},
      medo: {nome:[240,56,290,28], jog:[466,176,136,24], at:{agi:[345,186],for:[200,277],int:[473,288],pre:[277,428],vig:[462,440]},
        origem:[272,584,290,28], classe:[272,645,290,28], atuais:[[186,704],[186,804],[417,802],[395,706]], max:[[256,751],[264,851],[498,851],[476,751]],
        def:[187,918,62,42], desl:[484,930,64,26], conta:[[362,926],[412,926]], prot:[270,1020,290], resist:[284,1053,282],
        pericia:[284,26.96], atkY:[1113,29.3], atkX:[[165,268],[452,80],[570,76],[682,258]],
        nex:[216,118,44,28], limite:[533,108,60,34], patente:[278,234,276,32], notas:[662,92,300,146], dt:[878,282,48,28], pp:[476,855,52,28],
        lim:[[195,904],[265,904],[327,904],[389,904]], cred:[528,904,208,28], carga:[[808,896],[865,896]],
        evoY:[329,25.55,20], evoX:[[125,252],[394,48],[460,48],[529,378]], itemY:[977,25.6,11], itemX:[[[119,260],[396,46],[457,46]],[[519,258],[795,46],[856,46]]]},

      /* ---- modelos de data/fichas-fundo-op2.js (só a 1ª página; a 2ª sai com a arte do site, salvo "deserto") ----
         Campos opcionais: cor (texto, RGB 0-1; fundos escuros), corTab/corAt/corDef/corAtk (cor de cada grupo), cor2 (2ª página),
         cols = centros das colunas Bônus/Treino/Outros e cw = larguras, atS/maxS = tamanho dos campos de PV atual/máx.,
         semMax (sem o texto "máx."), maxSz, atkN (nº de linhas de ataque). Sem desl/conta/jog: o campo é pulado. */
      espinhos: {cor:[.96,.88,.84], nome:[200,90,260,32], jog:[500,90,180,32], at:{agi:[363,238],for:[257,322],int:[473,318],pre:[290,452],vig:[433,449]},
        origem:[292,628,276,32], classe:[280,572,288,38], atuais:[[192,682],[190,756],[393,756],[388,680]], max:[[265,718],[265,800],[475,800],[475,720]],
        def:[198,877,60,36], desl:[495,873,75,32], conta:[[362,903,28],[398,903,30]], prot:[292,956,288], resist:[280,988,300],
        pericia:[281,24.41], cols:[855,897,936], cw:[28,32,30], atkY:[1069,37.8], atkN:5, atkX:[[180,232],[425,112],[550,92],[652,215]]},
      kemi: {cor:[.1,.1,.1], corTab:[1,1,1], corDef:[1,1,1], nome:[200,98,200,30], jog:[445,96,130,30], at:{agi:[370,225],for:[243,322],int:[505,315],pre:[277,468],vig:[485,466]},
        origem:[268,621,294,32], classe:[262,568,300,36], atuais:[[204,675],[202,764],[404,674],[387,757]], max:[[280,708],[282,786],[480,708],[460,790]],
        def:[205,868,66,44], desl:[518,846,64,38], conta:[[338,889,42],[398,889,42]], prot:[268,950,290], resist:[300,976,255],
        pericia:[264,24.33], cols:[845,882,921], cw:[30,30,30], atkY:[1051,24.2], atkN:5, atkX:[[192,246],[455,86],[558,86],[666,248]]},
      hexatombe: {cor:[.98,.92,.88], nome:[125,152,155,26], jog:[335,100,125,32], at:{agi:[355,255],for:[237,338],int:[478,335],pre:[270,475],vig:[430,470]},
        origem:[282,626,272,28], classe:[272,582,282,28], atuais:[[210,678],[208,779],[430,770],[408,678]], atS:[48,38], max:[[268,678],[267,779],[488,770],[466,678]], maxS:[48,38], semMax:true, maxSz:13,
        def:[212,890,60,36], desl:[480,858,88,42], conta:[[398,908,50],[484,908,40]], prot:[430,950,150], resist:[425,975,155],
        pericia:[308,24.44], cols:[818,862,902], cw:[28,32,30], atkY:[1058,32], atkN:5, atkX:[[190,250],[452,92],[560,92],[665,215]]},
      mutilador: {cor:[1,1,1], nome:[175,100,200,30], jog:[395,100,160,30], at:{agi:[380,228],for:[237,322],int:[510,315],pre:[283,474],vig:[473,474]},
        origem:[272,626,278,38], classe:[272,568,278,38], atuais:[[193,683],[193,768],[396,683],[396,768]], max:[[270,716],[270,808],[472,718],[472,810]],
        def:[190,872,66,40], desl:[492,872,66,38], conta:[[300,900,36],[348,900,36]], prot:[262,950,290], resist:[258,978,290],
        pericia:[299,24.59], cols:[815,854,895], cw:[26,30,30], atkY:[1068,25.4], atkN:6, atkX:[[172,246],[428,90],[528,92],[632,258]]},
      psikolera: {cor:[1,.96,.92], corAt:[.1,.05,.05], nome:[165,134,235,30], jog:[420,134,170,30], at:{agi:[372,248],for:[242,340],int:[510,342],pre:[280,496],vig:[468,490]},
        origem:[265,600,305,36], classe:[265,653,305,36], atuais:[[185,709],[189,807],[424,806],[402,707]], max:[[235,758],[238,854],[455,852],[450,754]],
        def:[160,935,64,36], prot:[390,996,160], resist:[415,1032,110],
        pericia:[307,26.4], cols:[830,880,925], cw:[30,36,30], atkY:[1109,25.8], atkN:5, atkX:[[170,262],[444,98],[555,100],[660,280]]},
      ouro: {cor:[1,.97,.9], nome:[180,96,300,32], at:{agi:[383,258],for:[250,340],int:[510,340],pre:[283,490],vig:[465,490]},
        origem:[270,602,295,34], classe:[270,651,295,32], atuais:[[185,720],[182,822],[395,822],[399,714]], max:[[262,765],[262,863],[490,858],[478,765]],
        def:[148,935,64,40], desl:[493,908,80,40], conta:[[338,955,40],[392,955,36]], prot:[240,1010,310], resist:[243,1040,305],
        pericia:[283,26.93], cols:[846,890,933], cw:[26,30,30], atkY:[1108,28], atkN:5, atkX:[[135,270],[430,90],[545,85],[660,265]]},
      dalmo: {cor:[1,1,1], nome:[125,84,270,32], jog:[415,84,150,32], at:{agi:[390,232],for:[260,322],int:[515,325],pre:[303,462],vig:[473,462]},
        origem:[276,626,278,30], classe:[286,578,278,28], atuais:[[175,670],[360,765],[380,672],[180,762]], max:[[250,715],[462,795],[535,716],[247,798]], maxS:[80,20],
        def:[300,872,60,32], desl:[512,865,60,40], conta:[[332,905,48],[392,905,52]], prot:[335,968,255], resist:[300,998,285],
        pericia:[300,24.44], cols:[820,865,904], cw:[26,32,30], atkY:[1085,30], atkN:5, atkX:[[178,250],[438,92],[542,93],[648,260]]},
      deserto: {cor:[.98,.95,.9], nome:[290,174,215,30], jog:[535,174,155,30], at:{agi:[410,285],for:[298,365],int:[520,365],pre:[335,490],vig:[483,490]},
        origem:[315,581,250,28], classe:[315,628,250,26], atuais:[[222,680],[222,762],[428,760],[415,678]], atS:[64,50], max:[[295,712],[295,790],[510,792],[490,714]],
        def:[196,866,60,34], desl:[498,853,72,48], conta:[[382,893,36],[430,893,28]], prot:[418,965,185], resist:[440,992,165],
        pericia:[356,22.37], cols:[803,845,879], cw:[26,30,28], atkY:[1066,24.8], atkN:5, atkX:[[200,215],[435,72],[525,72],[620,218]],
        nex:[272,176,56,36], limite:[548,205,60,32], patente:[318,274,215,34], notas:[668,152,262,128], dt:[757,364,52,28], pp:[530,822,200,30],
        lim:[[256,913],[313,913],[369,913],[426,913]], cred:[580,877,150,34], carga:[[783,882],[833,882]],
        evoY:[377,21.1,19], evoX:[[222,208],[444,42],[498,42],[555,320]], itemY:[965,21.3,11], itemX:[[[218,212],[443,44],[497,43]],[[553,217],[783,37],[832,38]]]}
    };
    async function ordemFundo(qual){
      const m = OPM[qual], folhas = ESCUDO.fundos[qual], pools = op.pools(c), {PAT} = ESCUDO.data.op;
      const prot = ({leve:5, pesada:10})[c.prot] || 0, def = op.def(c), esc = c.escudo ? 2 : 0;
      const dados = a => { const q = op.oat(c, a); return q > 0 ? q + "d20" : "2d20-"; };
      const rgb = a => a ? L.rgb(a[0], a[1], a[2]) : undefined, co = a => a ? {col:rgb(a)} : {};
      const cT = co(m.corTab), cA = co(m.corAt), cD = co(m.corDef), cK = co(m.corAtk);
      let P = await sobre(folhas[0], rgb(m.cor));
      P.esq(...m.nome, c.name || "", 14, {f:K.BI}); if (m.jog) P.esq(...m.jog, c.player, 11);
      Object.entries(m.at).forEach(([a, [x, y]]) => P.f(x - 27, y - 22, 54, 42, op.oat(c, a), 25, {f:B}));
      P.esq(...m.origem, c.origem, 11); P.esq(...m.classe, [c.cls, c.trilha, "NEX " + c.nex + "%"].filter(has).join(" · "), 10.5);
      const [aw, ah] = m.atS || [66, 52], [mw, mh] = m.maxS || [94, 20];
      m.atuais.forEach(([x, y]) => P.f(x, y, aw, ah, "", 19, Object.assign({f:B}, cA)));   // Vida, Esforço, Sanidade, Determinação
      [pools.pv, pools.pe, pools.san, ""].forEach((v, i) => P.f(m.max[i][0], m.max[i][1], mw, mh, v ? (m.semMax ? "" : "máx. ") + v : "", m.maxSz || 9.5));
      P.f(...m.def, def, 20, Object.assign({f:B}, cD)); if (m.desl) P.f(...m.desl, c.desl || "", 10.5);
      if (m.conta) [prot + esc || "", (def - 10 - op.oat(c, "agi") - prot - esc) || ""].forEach((v, i) => P.f(m.conta[i][0], m.conta[i][1], m.conta[i][2] || (i ? 38 : 42), 20, v, 9.5));
      P.esq(m.prot[0], m.prot[1], m.prot[2], 20, [({leve:"Leve", pesada:"Pesada"})[c.prot], c.escudo ? "Escudo" : ""].filter(Boolean).join(" + "), 10);
      P.esq(m.resist[0], m.resist[1], m.resist[2], 20, "", 10);
      const cols = m.cols || [841, 881.5, 926.5], cw = m.cw || [28, 31, 31];   // centros e larguras de Bônus, Treino, Outros
      OSK.forEach(([sk], i) => { const y = m.pericia[0] - 10 + i * m.pericia[1], total = op.osk(c, sk), tr = op.ogr(c, sk) * 5;
        P.f(cols[0] - cw[0] / 2, y, cw[0], 20, total || "", 9, Object.assign({f:B}, cT)); P.f(cols[1] - cw[1] / 2, y + 1, cw[1], 19, tr || "", 9, cT); P.f(cols[2] - cw[2] / 2, y + 1, cw[2], 19, total - tr || "", 9, cT); });
      const atks = c.opAtk.filter(x => has(x.n) || has(x.dano)).map(x => { const dm = op.atkDmg(c, x), b = op.atkBonus(c, x);
        return [x.n || "", dados(op.atkAttr(x)) + (b ? " " + sg(b) : ""), x.dano ? x.dano + (dm.mod ? " " + sg(dm.mod) : "") : "", [x.crit || "x2", x.tipo, x.info].filter(has).join(" · ")]; });
      const nAtk = m.atkN || 5;
      for (let i = 0; i < nAtk; i++) m.atkX.forEach(([x, w], j) => P.esq(x, m.atkY[0] + i * m.atkY[1], w, 21, (atks[i] || [])[j], j === 3 ? 8 : 9.5, cK));
      if (atks.length > nAtk) over.push(["Outros ataques", atks.slice(nAtk).map(a => a.join("  ")).join("\n")]);

      if (!folhas[1]) return false;   // sem imagem de 2ª página: ordemP faz a página com a arte do site
      P = await sobre(folhas[1], rgb(m.cor2 || m.cor));
      P.f(...m.nex, c.nex, 13, {f:B}); P.f(...m.limite, op.peLim(c), 16, {f:B}); P.esq(...m.patente, c.patente, 12);
      P.caixa(...m.notas, [c.opNotes, c.notes].filter(has).join("\n"), "Anotações");
      P.f(...m.dt, has(c.rituais) || c.cls === "Ocultista" ? op.ritDT(c) : "", 13, {f:B}); P.f(...m.pp, +c.pp || 0, 12, {f:B});
      const pat = PAT[c.patente] || PAT.Recruta;
      m.lim.forEach(([x, y], i) => P.f(x + 30, y + 14, 24, 21, pat[i], 11, {f:B}));
      P.f(...m.cred, pat[4], 11);
      [op.espUsed(c), op.carga(c)].forEach((v, i) => P.f(m.carga[i][0], m.carga[i][1], 42, 26, v, 13, {f:B}));
      const linhas = s => String(s || "").split("\n").map(x => x.replace(/^[-•*\s]+/, "").trim()).filter(Boolean);
      const evo = linhas(c.rituais).concat(linhas(c.poderes), linhas(K.featText(c))).map(t => {
        const nex = t.match(/^(\d+)%:\s*(.*)$/); if (nex) return [nex[2], "", "", "NEX " + nex[1] + "%"];
        const q = t.match(/^(.{2,48}?)(?::|\s[–—-]\s|,)\s*(.*)$/), custo = t.match(/(\d+)\s*PE\b/i);
        return [q ? q[1] : t, custo ? custo[1] + " PE" : "", "", q ? q[2] : ""]; });
      const [ey, ep, en] = m.evoY;
      for (let i = 0; i < en; i++) m.evoX.forEach(([x, w], j) => P.esq(x, ey + i * ep, w, 20, (evo[i] || [])[j], j === 3 ? 8 : 9));
      if (evo.length > en) over.push(["Evolução e rituais", evo.slice(en).map(e => [e[0], e[3]].filter(has).join(": ")).join("\n")]);
      const [iy, ip, ni] = m.itemY, itens = c.inv.filter(x => has(x.n));
      for (let i = 0; i < ni * 2; i++){ const col = m.itemX[i < ni ? 0 : 1], y = iy + (i % ni) * ip, x = itens[i];
        [x ? x.n : "", x ? x.cat : "", x ? x.esp : ""].forEach((v, j) => (j ? P.f : P.esq)(col[j][0], y, col[j][1], 20, v, 9)); }
      if (itens.length > ni * 2) over.push(["Outros itens", itens.slice(ni * 2).map(x => x.n + " (categoria " + x.cat + ", " + x.esp + " esp.)").join("\n")]);
      return true;
    }

    async function tormentaFundo(){
      const T = F.t20, D = ESCUDO.data.t20, p = T.pools(c), P = await sobre(ESCUDO.fundos.t20[0]);
      P.esq(150, 206, 340, 36, c.name || "", 15, {f:K.BI}); P.esq(170, 286, 300, 34, c.player, 12);
      P.esq(150, 367, 305, 34, (ESCUDO.multi.tem(c) ? ESCUDO.multi.rotulo(c) : [c.cls, c.caminho].filter(has).join(" - ")), 12); P.f(505, 367, 100, 34, T.lvl(c), 14, {f:B});
      P.esq(985, 212, 295, 36, c.race, 13); P.esq(1000, 291, 240, 34, c.origem, 12); P.esq(1015, 371, 230, 34, c.deus, 12);
      ["for","des","con","int","sab","car"].forEach((a, i) => P.f(137, [494,650,806,963,1120,1276][i], 84, 54, sg(T.at(c, a)), 24, {f:B}));
      // a folha tem duas linhas de Ofício: a segunda fica em branco
      const linhas = []; D.TSK.forEach(s => { linhas.push(s); if (s[0] === "ofic") linhas.push(null); });
      linhas.forEach((s, i) => { const y = 497 + i * 28.31; let v = ["", "", "", "", ""];
        if (s){ const [k, , a, so, pen] = s, tr = T.treinada(c, k), meio = Math.floor(T.lvl(c) / 2), at = T.at(c, a), tv = tr ? (T.lvl(c) >= 15 ? 6 : T.lvl(c) >= 7 ? 4 : 2) : 0, total = T.skill(c, k);
          v = so && !tr ? ["-", meio, at, "", ""] : [sg(total), meio, at, tv || "", total - meio - at - tv || ""]; }
        [[403,36],[460,40],[511,38],[561,36],[608,38]].forEach(([x, w], j) => P.f(x, y, w, 24, v[j], j ? 8.5 : 10, j ? {} : {f:B})); });
      P.f(752, 530, 62, 40, p.pv || "", 17, {f:B}); P.f(838, 528, 82, 40, c.tpv ?? "", 17, {f:B});
      P.f(1060, 528, 82, 40, c.tpm ?? "", 17, {f:B}); P.f(1155, 530, 62, 40, p.pm || "", 17, {f:B});
      const da = T.defAttr(c), arm = D.ARMADURAS[c.tarmor], esc = D.ESCUDOS[c.tshield];
      P.f(722, 668, 82, 70, T.defesa(c), 28, {f:B});
      [da.v, arm ? arm[0] : 0, esc ? esc[0] : 0, T.defesa(c) - 10 - da.v - (arm ? arm[0] : 0) - (esc ? esc[0] : 0)].forEach((v, i) => P.f([932,993,1055,1115][i], 704, [48,47,45,55][i], 26, v, 11));
      [[c.tarmor, arm], [c.tshield, esc]].forEach(([n, v], i) => { const y = [768, 806][i]; P.esq(894, y, 192, 26, n, 9.5); P.f(1104, y, 68, 26, v ? "+" + v[0] : "", 10); P.f(1188, y, 74, 26, v ? v[1] : "", 10); });
      const pen = (arm ? arm[1] : 0) + (esc ? esc[1] : 0) - (T.espUsed(c) > T.carga(c) ? 5 : 0);
      P.f(876, 845, 90, 26, pen || "", 11); P.f(1188, 849, 90, 24, "", 10);
      P.f(918, 902, 96, 25, (D.RACAS[c.race] || {}).tam || (c.race ? "Médio" : ""), 10); P.f(1196, 902, 88, 25, T.desl(c), 10);
      P.f(757, 1124, 98, 44, +c.tibares || 0, 15, {f:B}); P.f(766, 1197, 92, 28, T.carga(c), 13, {f:B}); P.f(766, 1281, 92, 28, T.espUsed(c), 13, {f:B});
      const itens = c.inv.filter(x => has(x.n));
      for (let i = 0; i < 18; i++){ const y = 1110 + i * 36.47, x = itens[i]; P.esq(890, y, 248, 26, x ? x.n : "", 9.5); P.f(1170, y, 42, 26, "", 9); P.f(1230, y, 42, 26, x ? x.esp : "", 9); }
      if (itens.length > 18) over.push(["Outros itens", itens.slice(18).map(x => x.n + " (" + x.esp + " esp.)").join("\n")]);
      const atks = c.tAtk.filter(x => has(x.n) || has(x.dano)).map(x => [x.n || "", sg(T.atkBonus(c, x)), T.atkDmg(c, x).expr, x.crit || "x2", x.tipo || "", ((x.info || "").match(/alcance ([^ ·]+)/) || [])[1] || ""]);
      for (let i = 0; i < 5; i++) [[150,198],[368,80],[470,80],[572,74],[662,80],[756,74]].forEach(([x, w], j) => P.f(x, [1431,1470,1509,1549,1587][i], w, 25, (atks[i] || [])[j], j === 4 ? 8 : 9.5, j ? {} : {align:"Left"}));
      if (atks.length > 5) over.push(["Outros ataques", atks.slice(5).map(a => a.join("  ")).join("\n")]);
      P.caixa(215, 1680, 520, 126, c.profs, "Proficiências e outras características");
    }

    /* ---------- D&D sobre imagens (data/fichas-fundo-dnd.js) ----------
       Fundos em branco de 1414 x 2000; os rótulos em português são desenhados na hora. */
    async function fonteDe(nome){
      if (!fontes[nome]){ const ff = new FontFace("fx-" + nome, "url(" + ESCUDO.fundos.fontes[nome] + ")"); fontes[nome] = ff.load().then(x => document.fonts.add(x)); }
      await fontes[nome];
    }
    /* devolve a folha (A4) e um "escrever campo" em pixels da imagem; rot: [texto, x, y, tamanho, graus, largura máx., alinhamento] */
    async function folhaDnd(url, fonte, cor, rot){
      await fonteDe(fonte);
      const im = new Image(); im.src = url; await im.decode();
      const cv = document.createElement("canvas"); cv.width = 1414; cv.height = 2000;
      const g = cv.getContext("2d"); g.drawImage(im, 0, 0, 1414, 2000);
      g.fillStyle = g.strokeStyle = cor; g.textBaseline = "middle";
      rot.forEach(([t, x, y, s, a, mx, al]) => {
        if (t === null){ g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(s, y); g.stroke(); return; }
        g.save(); g.translate(x, y); g.rotate((a || 0) * Math.PI / 180); g.textAlign = al || "center";
        g.font = s + 'px "fx-' + fonte + '"'; g.fillText(t, 0, 0, mx || 600); g.restore(); });
      const pg = K.page(); pg.drawImage(await K.doc.embedJpg(cv.toDataURL("image/jpeg", .9)), {x:0, y:0, width:W, height:H});
      const kx = W / 1414, ky = H / 2000;
      const r = (x, y, w, h) => [x * kx, y * ky, w * kx, h * ky];
      return {pg, r,
        c: (x, y, w, h, v, size = 10, o = {}) => campo(...r(x - w / 2, y - h / 2, w, h), v, size, o),      // centrado em (x, y)
        e: (x, y, w, h, v, size = 9.5, o = {}) => campo(...r(x, y, w, h), v, size, Object.assign({align:"Left"}, o)),
        caixa: (x, y, w, h, v, nome) => area(null, ...r(x, y, w, h), v, {semMoldura:true, titulo:nome}),
        bola: (x, y, on, s = 20) => { const q = r(x - s / 2, y - s / 2, s, s); check(q[0], q[1], on, q[2]); }};
    }

    async function dndFundo(qual){
      const M = ESCUDO.fundosDnd[qual], nv = qual === "nouveau", d = cd(c), p = prof(c), sl = slotsOf(c), mx = hpMax(c), v24 = c.ed === "2024";
      const fonte = nv ? "playfair" : "alegreya", cor = M.extra.cor;
      const NOMES = {for:"FOR", des:"DES", con:"CON", int:"INT", sab:"SAB", car:"CAR"};
      const raca = [c.species, c.subrace].filter(has).join(", "), classe = ESCUDO.multi.classeSub(c);
      const armor = (ARMOR[c.armor] || ARMOR.nenhuma)[0];
      const moedas = ["pc","pp","pe","po","pl"].map(k => +c.coins[k] ? (+c.coins[k]) + " " + k.toUpperCase() : "").filter(Boolean).join("  ");
      const inventario = ["Armadura: " + armor + (c.shield ? " + escudo" : ""), (ESCUDO.equipTexto ? ESCUDO.equipTexto(c) : c.equip || ""), moedas ? "Moedas: " + moedas : ""].filter(has).join("\n");
      const talentos = [v24 && has(c.feat || featOf(c)) ? "Talento de origem: " + (c.feat || featOf(c)) : "", c.feats || "", K.featText(c)].filter(has).join("\n");
      const atks = c.attacks.filter(x => has(x.n) || has(x.dice)).map(x => { const a = x.ab === "cast" ? (d.cast || "int") : x.ab, m = mod(c, a), mg = +x.mag || 0;
        return [x.n || "", sg(m + (x.prof ? p : 0) + mg), x.dice ? x.dice.replace(/^(\S+)/, "$1" + (m + mg ? " " + sg(m + mg) : "")) : "", [x.props, x.mast ? "maestria: " + x.mast : ""].filter(has).join(" · ")]; });
      if (atks.length > 8) over.push(["Outros ataques", atks.slice(8).map(a => a.join("  ")).join("\n")]);
      const cdm = sl ? 8 + p + mod(c, d.cast) : "", atqm = sl ? sg(p + mod(c, d.cast)) : "", extraTxt = [raca && c.bg ? "Antecedente: " + c.bg : "", c.align ? "Alinhamento: " + c.align : ""].filter(has).join(" · ");
      const vidaDados = c.cls ? ESCUDO.multi.hdTexto(c) : "";

      if (nv){
        const R = [["Nome",107,142,32,0,null,"left"],[null,206,152,435],["Classe",107,200,32,0,null,"left"],[null,204,208,420],["Nível",106,256,32,0,null,"left"],[null,232,266,427],["Raça",107,311,32,0,null,"left"],[null,183,320,407],
          ["Inventário",1144,72,32],["Iniciativa",707,556,31],["Desloc.",531,676,28,-72],["CA",884,677,30,70],["PV Máx.",531,803,28,70],["PV Temp.",881,802,27,-70],["PV Atuais",707,924,31],
          ["Salvaguardas",276,761,31],["contra a Morte",276,795,31],["Sucessos",228,843,30],["Falhas",232,886,30],["Bônus de",1050,762,22],["Proficiência",1050,786,22,0,118],["Dados de Vida",1180,766,20,0,112],
          ["Perícias",266,1027,31],["Ataques e",705,1019,31],["Conjuração",705,1053,31],["Características",1137,1019,31],["e Talentos",1137,1053,31],["Salvaguardas",286,1712,31],["Proficiências e Sentidos",1100,1714,25,0,244]];
        [["FOR",241,497],["DES",414,411],["CON",597,361],["INT",815,361],["SAB",999,411],["CAR",1172,497]].forEach(a => R.push([a[0], a[1], a[2], 30]));
        const yS = i => 1066 + i * 30.7;
        SKILLS.forEach(([k, n, a], i) => R.push([n + (+c.skills[k] === 2 ? " (e)" : "") + " (" + NOMES[a] + ")", 184, yS(i), 21.5, 0, 235, "left"], [null, 150, yS(i) + 9, 178]));
        const SV = [["for",0,0],["des",0,1],["con",0,2],["int",1,0],["sab",1,1],["car",1,2]];
        SV.forEach(([k, col, l]) => R.push([NOMES[k], col ? 296 : 181, 1752 + l * 25, 22, 0, null, "left"], [null, col ? 258 : 144, 1761 + l * 25, col ? 290 : 176]));
        const P = await folhaDnd(M.principal, fonte, cor, R);
        P.e(208, 118, 226, 33, c.name || "", 12, {f:K.BI}); P.e(208, 175, 208, 32, classe, 10.5); P.e(236, 232, 190, 32, c.lvl, 11); P.e(188, 286, 216, 32, raca, 10.5);
        P.e(107, 336, 190, 32, c.bg, 9);  P.e(107, 366, 130, 28, c.align, 8.5);
        P.caixa(1000, 98, 318, 262, inventario, "Equipamento");
        if (has(c.img)){ try { const im = await (/^data:image\/png/.test(c.img) ? K.doc.embedPng(c.img) : K.doc.embedJpg(c.img)); const q = P.r(505, 62, 410, 224), k = Math.min(q[2] / im.width, q[3] / im.height);
          P.pg.drawImage(im, {x:q[0] + (q[2] - im.width * k) / 2, y:H - q[1] - (q[3] + im.height * k) / 2, width:im.width * k, height:im.height * k}); } catch(e){} }
        else { P.c(707, 150, 400, 70, c.name || "", 20, {f:K.BI}); P.c(707, 215, 380, 36, c.player ? "Jogador: " + c.player : "", 10); }
        [["for",215,300,598],["des",386,471,512],["con",567,655,462],["int",756,846,462],["sab",942,1032,512],["car",1113,1204,598]].forEach(([k, a, b, y]) => { P.c(a, y, 74, 56, sg(mod(c, k)), 19, {f:B}); P.c(b, y, 66, 44, score(c, k), 12); });
        P.c(707, 640, 120, 56, sg(initiative(c)), 17, {f:B}); P.c(826, 694, 80, 52, ac(c), 18, {f:B}); P.c(588, 694, 80, 44, speedOf(c), 9.5);
        P.c(588, 786, 80, 46, mx || "", 15, {f:B}); P.c(826, 786, 80, 46, "", 15, {f:B}); P.c(707, 842, 130, 56, "", 18, {f:B});
        [["ds", 846], ["df", 886]].forEach(([k, y]) => [307, 340, 374].forEach((x, i) => P.bola(x, y, (+c[k] || 0) > i, 24)));
        P.c(1056, 850, 90, 60, sg(p), 19, {f:B}); P.c(1198, 840, 106, 50, vidaDados, 12, {f:B});
        SKILLS.forEach(([k], i) => { P.bola(139, yS(i), (+c.skills[k] || 0) > 0, 16); P.c(164, yS(i) - 3, 32, 24, sg(skillTotal(c, k)), 7.5, {f:B}); });
        for (let i = 0; i < 8; i++){ const y = [1134,1185,1236,1286,1337,1388,1439,1490][i] + 2, a = atks[i] || [];
          P.e(517, y, 147, 33, a[0], 8.5); P.c(720, y + 16, 66, 33, a[1], 9.5, {f:B}); P.e(776, y, 122, 33, a[2], 8.5); }
        const prop = atks.slice(0, 8).filter(a => a[3]).map(a => a[0] + ": " + a[3]);
        P.caixa(525, 1536, 365, 135, [prop.join("\n"), sl ? "CD de magia " + cdm + " · ataque mágico " + atqm : ""].filter(has).join("\n"), "Propriedades dos ataques");
        P.caixa(1000, 1085, 278, 420, talentos, "Características e talentos");
        SV.forEach(([k, col, l]) => { const on = d.saves.includes(k), y = 1752 + l * 25; P.bola(col ? 250 : 136, y, on, 15); P.c(col ? 274 : 160, y - 3, 32, 22, sg(mod(c, k) + (on ? p : 0)), 7.5, {f:B}); });
        P.caixa(515, 1802, 765, 105, [c.langs || "", "Percepção passiva " + (10 + skillTotal(c, "per")) + (c.insp ? " · com Inspiração" : "")].filter(has).join("\n"), "Proficiências e sentidos");
      } else {
        const R = [["Nome",215,48,31],["Raça",520,48,31],["Classe",858,48,31],["Nível",1170,48,31],["Proficiências e",244,263,29],["Idiomas",244,309,29],["Inventário",1170,261,30],
          ["CA",645,229,24,-22],["Iniciativa",778,236,25,22],["B. Prof.",868,331,25,68],["Dados de Vida",872,469,23,-68,150],["PV Temp.",776,566,25,-22],["PV Atuais",638,564,25,22],["PV Máx.",545,470,25,68],["Desloc.",546,318,25,-68],
          ["Sentidos",707,663,28],["Ataques e Conjuração",265,1053,28,0,320],["Perícias",707,1053,29],["Características",1154,1048,26],["e Talentos",1154,1075,26],
          ["CD de Habilidade",166,1777,28,0,250,"left"],["CD de Magia",166,1847,28,0,250,"left"],["Salvaguardas",707,1754,29],["Contra a Morte",1150,1754,29],["✔",1103,1853,38],["☠",1301,1855,40]];
        [["FOR",312],["DES",470],["CON",627],["SAB",785],["INT",942],["CAR",1102]].forEach(a => R.push([a[0], a[1], 813, 27]));
        const yS = i => 1123 + i * 33.35;
        SKILLS.forEach(([k, n], i) => R.push([n + (+c.skills[k] === 2 ? " (e)" : ""), 623, yS(i), 28, 0, 255, "left"], [null, 568, yS(i) + 11, 607]));
        const SV = [["for",0,0],["des",0,1],["con",0,2],["sab",1,0],["int",1,1],["car",1,2]];
        SV.forEach(([k, col, l]) => R.push([NOMES[k], col ? 783 : 612, 1791 + l * 34, 28, 0, null, "left"], [null, col ? 738 : 567, 1802 + l * 34, col ? 776 : 605]));
        const P = await folhaDnd(M.principal, fonte, cor, R);
        P.c(262, 112, 300, 48, c.name || "", 13, {f:K.BI}); P.c(558, 112, 280, 48, raca, 11); P.c(892, 112, 270, 48, classe, 11); P.c(1170, 112, 190, 48, c.lvl, 14, {f:B});
        P.caixa(102, 345, 285, 500, [c.langs || "", extraTxt, c.player ? "Jogador: " + c.player : "", c.insp ? "Com Inspiração" : ""].filter(has).join("\n"), "Proficiências e idiomas");
        P.caixa(1030, 300, 285, 545, inventario, "Equipamento");
        P.c(663, 297, 66, 48, ac(c), 17, {f:B}); P.c(751, 297, 66, 48, sg(initiative(c)), 16, {f:B}); P.c(808, 355, 66, 44, sg(p), 16, {f:B}); P.c(808, 441, 74, 44, vidaDados, 10, {f:B});
        P.c(751, 499, 70, 46, "", 15, {f:B}); P.c(663, 499, 70, 46, "", 15, {f:B}); P.c(606, 441, 66, 44, mx || "", 15, {f:B}); P.c(606, 355, 74, 44, speedOf(c), 8.5);
        P.c(707, 715, 340, 48, "Percepção passiva " + (10 + skillTotal(c, "per")), 10);
        [["for",312],["des",470],["con",627],["sab",785],["int",942],["car",1102]].forEach(([k, x]) => { P.c(x, 893, 94, 62, sg(mod(c, k)), 20, {f:B}); P.c(x, 944, 76, 30, score(c, k), 10); });
        for (let i = 0; i < 8; i++){ const y = 1090 + i * 77, a = atks[i] || [];
          P.e(98, y, 345, 30, a[0], 9.5, {f:B}); P.e(98, y + 31, 345, 28, a[0] ? [a[1], a[2], a[3]].filter(has).join(" · ") : "", 8); }
        SKILLS.forEach(([k], i) => { P.bola(549, yS(i), (+c.skills[k] || 0) > 0, 21); P.c(587, yS(i) - 3, 42, 28, sg(skillTotal(c, k)), 9, {f:B}); });
        P.caixa(978, 1095, 345, 610, talentos, "Características e talentos");
        P.c(125, 1778, 54, 36, "", 11, {f:B}); P.c(125, 1848, 54, 36, cdm, 12, {f:B});
        SV.forEach(([k, col, l]) => { const on = d.saves.includes(k), y = 1791 + l * 34; P.bola(col ? 720 : 549, y, on, 21); P.c(col ? 757 : 586, y - 3, 42, 26, sg(mod(c, k) + (on ? p : 0)), 8.5, {f:B}); });
        [["ds", [988,1027,1066]], ["df", [1190,1229,1268]]].forEach(([k, xs]) => xs.forEach((x, i) => P.bola(x, 1857, (+c[k] || 0) > i, 22)));
      }

      if (sl){
        const nomes = ["Truques","1º","2º","3º","4º","5º","6º","7º","8º","9º"];
        const slots = {}; if (sl.pact) slots[sl.lv] = [sl.n, "p"]; else sl.row.forEach((q, i) => slots[i + 1] = [q, String(i + 1)]);
        const bolas = (P, i, x, y, passo) => { const sv = slots[i]; if (sv) for (let n = 0; n < sv[0]; n++) P.bola(x + (n - (sv[0] - 1) / 2) * passo, y, (+c.slotsUsed[sv[1]] || 0) > n, passo - 6); };
        const R = [];
        if (nv){
          R.push(["Anotações",458,80,31],["Bônus de",1000,78,23],["Ataque Mágico",1000,103,23,0,150],["CD de Magia",1234,90,24]);
          [[163,298],[573,298],[987,298],[155,852],[571,856],[987,856],[155,1408],[576,1408],[987,1408],[1256,1695]].forEach(([x, y], i) => R.push([nomes[i], x, y, i ? 32 : 22, 0, 95]));
        } else {
          R.push(["Magias",347,95,62]);
          [[258,268],[705,262],[1157,262],[257,858],[706,858],[1158,858],[257,1450],[707,1450],[1100,1468],[1180,1718]].forEach(([x, y], i) => R.push([nomes[i], x, y, i === 9 ? 38 : 46]));
        }
        const P = await folhaDnd(M.magias, fonte, cor, R);
        if (nv){
          P.c(1002, 170, 150, 54, atqm, 17, {f:B}); P.c(1233, 170, 150, 54, cdm, 17, {f:B});
          P.caixa(180, 105, 630, 85, (sl.pact || sl.pacto ? "Magia de pacto: " + (sl.pacto || sl).n + " espaço(s) de " + (sl.pacto || sl).lv + "º círculo. " : "") + "Atributo: " + String(d.cast).toUpperCase(), "Anotações de magia");
        } else P.e(620, 70, 520, 44, "Atributo " + String(d.cast).toUpperCase() + "  ·  CD " + cdm + "  ·  ataque " + atqm + (sl.pact ? "  ·  pacto " + sl.lv + "º" : sl.pacto ? "  ·  pacto " + sl.pacto.n + "x " + sl.pacto.lv + "º" : ""), 11, {f:B});
        for (let i = 0; i <= 9; i++){
          const col = i === 9 ? 2 : i % 3, lin = i === 9 ? 2 : i / 3 | 0, txtM = c.spells[i] || "";
          if (nv){
            if (i === 9){ bolas(P, 9, 1120, 1695, 24); P.caixa(965, 1725, 300, 115, txtM, "Magias de 9º círculo"); continue; }
            const x = [176, 590, 1003][col], y = [335, 890, 1448][lin];
            bolas(P, i, x + 205, y - 37, 27);
            P.caixa(x, y, 258, i === 8 ? 215 : 400, txtM, "Magias: " + nomes[i]);
          } else {
            if (i === 9){ bolas(P, 9, 1180, 1760, 34); P.caixa(1000, 1780, 305, 150, txtM, "Magias de 9º círculo"); continue; }
            const x = [105, 552, 998][col], y = [350, 940, 1530][lin];
            bolas(P, i, x + 157, i === 8 ? 1515 : y - 30, 34);
            P.caixa(x, y, 312, i === 8 ? 150 : 400, txtM, "Magias: " + nomes[i]);
          }
        }
      }
      await historia([["Personalidade", c.traits], ["Anotações", c.notes]]);
    }

    async function ordemP(modelo){
      const pools = op.pools(c), o = ORIG[c.origem];
      const dados = a => { const q = op.oat(c, a); return q > 0 ? q + "d20" : "2d20-"; };
      const dado = (a, b) => dados(a) + (b ? " " + sg(b) : "");
      const centro = [172, 196], raio = 80;
      const PENT = [["agi","Agilidade"],["int","Intelecto"],["vig","Vigor"],["pre","Presença"],["for","Força"]].map(([k, n], i) => { const a = -Math.PI / 2 + i * Math.PI * 2 / 5; return [k, n, centro[0] + Math.cos(a) * raio, centro[1] + Math.sin(a) * raio]; });
      const prot = ({leve:5, pesada:10})[c.prot] || 0, defBase = 10 + op.oat(c, "agi");
      const protNome = [({leve:"Proteção leve", pesada:"Proteção pesada"})[c.prot], c.escudo ? "Escudo" : ""].filter(Boolean).join(" + ");
      const yS = 143, passo = 17.7, yA = 686;

      const rot = (s, x, y, size = 13, o = {}) => txt(s, x, y, size, Object.assign({f:K.BI}, o));
      /* 2ª página com a arte do site (Habilidades, Inventário, Rituais) */
      async function dossie(){
      const inv = [protNome].concat(c.inv.filter(x => has(x.n)).map(x => x.n + " (categoria " + x.cat + ", " + x.esp + " esp.)")).filter(has).join("\n");
      await paineis([["Habilidades e poderes", 34, 92, 256, 460, [c.poderes || "", K.featText(c)].filter(has).join("\n")],
        ["Inventário", 305, 150, 256, 402, inv], ["Rituais", 34, 566, 527, 232, c.rituais || ""]],
        {arte: P => { P.bordas(); P.quadro(310, 104, 70, 26, 2.2); P.quadro(398, 104, 70, 26, 2.2); P.quadro(486, 104, 70, 26, 2.2); P.corvo(530, 52, 1.5, -.25); P.corvo(500, 66, .9, .2, true); P.mariposa(300, 58, 1); },
         campos: () => { rot("DOSSIÊ DO AGENTE", 36, 66, 24);
           [["Carga", op.espUsed(c) + " / " + op.carga(c), 310], ["Patente", c.patente, 398], ["Prestígio", +c.pp || 0, 486]].forEach(([t, v, x]) => { campo(x + 3, 107, 64, 20, v, 12, {f:B}); caps(t, x + 35, 142, 6.5, {c:true}); }); }});
      }
      if (modelo){ if (!(await ordemFundo(modelo))) await dossie(); } else {
      await pagina(P => {
        P.marcaDagua(298, 420, 190); P.bordas();
        P.risco(34, 62, 252, 61, 2.2); P.risco(262, 62, 336, 61, 2); P.vulto(322, 31, .95);
        P.mariposa(372, 91, .9); P.mariposa(548, 94, 1.15);
        for (let i = 0; i < 44; i++){ const a = i * 2.4 + i * i * .13, d = 38 + (i * 37 % 91); const x = centro[0] + Math.cos(a) * d * 1.28, y = centro[1] + Math.sin(a) * d * 1.1; P.corvo(x, y, .35 + (i % 5) * .13, Math.sin(i * 1.7) * .6, i % 2); }
        PENT.forEach(([, , x, y]) => P.borrao(x + 22, y + 24, 7, .9, 12));
        PENT.forEach(([, , x, y]) => P.coroa(x, y, 33));
        P.marcaCentral(centro[0], centro[1] - 6, 24);
        P.quadro(100, 318, 200, 20); P.quadro(100, 348, 200, 20); P.quadro(100, 378, 90, 18, 2); P.quadro(232, 378, 68, 18, 2); P.borrao(305, 314, 6, .9, 12);
        [[52, 410], [188, 410], [52, 462], [188, 462]].forEach(([x, y], i) => { P.quadro(x, y, 40, 36, 2.8); if (i < 3) P.risco(x + 46, y + 25, x + 120, y + 24, 1.4); });
        P.coracao(28, 428, .85); P.mariposa(172, 436, .6); P.corvo(170, 478, .8, -.4); P.borrao(28, 486, 9, .92, 18);
        P.costelas(56, 520, .94); P.quadro(168, 518, 42, 28, 2.6); P.risco(112, 568, 300, 567, 1.4);
        P.quadro(224, 530, 50, 20, 2); P.gato(298, 531, .82);
        P.risco(110, 604, 300, 603, 1.3); P.risco(110, 630, 300, 629, 1.3);
        P.risco(334, 137, 566, 136, 1.8);
        OSK.forEach((_, i) => { const y = yS + i * passo + 12.6; [[463, 488], [492, 517], [520, 541], [545, 566]].forEach(([a, b]) => P.risco(a, y, b, y + .3, .8)); });
        P.risco(34, yA - 21, 566, yA - 23, 3.2); P.risco(40, yA - 3, 560, yA - 4, 1);
        for (let i = 0; i < 6; i++) [[38, 198], [210, 278], [290, 368], [380, 558]].forEach(([a, b]) => P.risco(a, yA + 14 + i * 21, b, yA + 13.4 + i * 21, 1.2));
      });

      campo(36, 42, 214, 18, c.name || "", 15, {f:K.BI, align:"Left"}); rot("Personagem", 38, 77, 11.5);
      campo(264, 42, 70, 18, c.player, 11, {align:"Left"}); rot("Jogador", 264, 77, 11.5);
      rot("ORDEM", 566, 60, 41, {r:true}); rot("PARANORMAL", 566, 79, 14.5, {r:true});

      PENT.forEach(([k, n, x, y]) => { campo(x - 17, y - 22, 34, 28, op.oat(c, k), 24, {f:B}); caps(n, x, y + 12, 5.8, {f:K.BI, c:true}); caps(k, x, y + 22, 9.5, {f:K.BI, c:true}); });

      rot("ORIGEM", 36, 333); campo(104, 320, 192, 16, c.origem, 11, {align:"Left"});
      rot("CLASSE", 36, 363); campo(104, 350, 192, 16, [c.cls, c.trilha].filter(Boolean).join(" · "), 11, {align:"Left"});
      rot("NEX", 62, 392); campo(104, 380, 82, 14, c.nex + "%", 11); rot("PE/turno", 194, 391, 9); campo(236, 380, 60, 14, op.peLim(c), 11);

      [["pv","Vida",52,410], ["pe","Esforço",188,410], ["san","Sanidade",52,462]].forEach(([k, n, x, y]) => { campo(x + 3, y + 4, 34, 28, "", 17, {f:B}); rot(n, x + 46, y + 14, 13.5); caps("máx.", x + 46, y + 35, 5.8, {col:SOFT}); campo(x + 68, y + 26, 40, 12, pools[k] || "", 10); });
      campo(191, 466, 34, 28, op.ritDT(c), 17, {f:B}); rot("DT de", 234, 476, 13.5); rot("rituais", 234, 489, 13.5);

      rot("DEFESA", 96, 537, 15.5); campo(171, 520, 36, 24, op.def(c), 18, {f:B});
      rot("= 10 + AGI +", 112, 563, 10); campo(174, 553, 28, 13, prot + (c.escudo ? 2 : 0) || "", 10); rot("+", 208, 563, 10);
      campo(217, 553, 28, 13, (op.def(c) - defBase - prot - (c.escudo ? 2 : 0)) || "", 10);
      rot("DESL", 226, 524, 11.5); campo(227, 532, 44, 16, c.desl || "", 10.5);
      rot("Proteção", 36, 603, 12); campo(114, 588, 182, 15, protNome, 10, {align:"Left"});
      rot("Resistências", 36, 629, 12); campo(114, 614, 182, 15, "", 10, {align:"Left"});
      rot("Condições", 36, 653, 12); campo(114, 639, 182, 15, "", 10, {align:"Left"});

      rot("PERÍCIAS", 336, 114, 13.5);
      [["Dados", 475.5], ["Bônus", 504.5], ["Treino", 530.5], ["Outros", 555.5]].forEach(([t, x]) => rot(t, x, 132, 8, {c:true}));
      OSK.forEach(([k, n, a, t], i) => {
        const y = yS + i * passo, gr = op.ogr(c, k), total = op.osk(c, k), tr = gr * 5;
        check(336, y + 3.4, gr > 0, 6.5);
        const nome = n + (["acro","crim","furt"].includes(k) ? " +" : "") + (t ? " *" : "");
        txt(nome, 347, y + 10.5, 9.4, {f:K.BI}); caps(a, 461, y + 10.5, 5.6, {r:true, col:SOFT});
        campo(464, y, 23, 12.5, dados(a), 7.8, {f:B}); campo(493, y, 23, 12.5, total ? sg(total) : "", 8.5, {f:B});
        campo(521, y, 19, 12.5, tr ? sg(tr) : "", 8); campo(546, y, 19, 12.5, total - tr ? sg(total - tr) : "", 8);
      });
      txt("+ penalidade de carga    * somente treinada    2d20-: fique com o menor", 336, yS + OSK.length * passo + 9, 7, {f:I});

      const cols = [["Ataques", 38, 160], ["Testes", 210, 68], ["Dano", 290, 78], ["Crítico / alcance / especial", 380, 178]];
      cols.forEach(([t, x]) => rot(t.toUpperCase(), x, yA - 9, t.length > 8 ? 9.5 : 12));
      const atks = c.opAtk.filter(x => has(x.n) || has(x.dano)).map(x => { const dm = op.atkDmg(c, x);
        return [x.n || "", dado(op.atkAttr(x), op.atkBonus(c, x)), x.dano ? x.dano + (dm.mod ? " " + sg(dm.mod) : "") : "", [x.crit || "x2", x.tipo, x.info].filter(has).join(" · ")]; });
      for (let i = 0; i < 6; i++) cols.forEach(([, x, w], j) => campo(x, yA + i * 21, w, 13, (atks[i] || [])[j], j === 3 ? 8 : 9.5, {align:"Left"}));
      if (atks.length > 6) over.push(["Outros ataques", atks.slice(6).map(a => a.join("  ")).join("\n")]);
      await dossie();
      }

      await historia([["Personalidade", c.traits], ["Pistas e contatos", [c.opNotes, c.notes].filter(has).join("\n")]], o ? ["Origem e poder de origem", c.origem + ": " + o[1]] : null);
    }

    async function tormenta(){
      const T = F.t20, D = ESCUDO.data.t20; T.defaults(c);
      const p = T.pools(c), da = T.defAttr(c), BR = L.rgb(1, 1, 1), VINHO = L.rgb(.2, .06, .11), VERM = L.rgb(.72, .12, .14);
      const rot = (s, x, y, size, o = {}) => txt(s, x, y, size, Object.assign({f:B}, o));
      const TA = [["for","Força"],["des","Destreza"],["con","Constituição"],["int","Inteligência"],["sab","Sabedoria"],["car","Carisma"]];
      let img = null;
      if (has(c.img)) try { img = await (/^data:image\/png/.test(c.img) ? K.doc.embedPng(c.img) : K.doc.embedJpg(c.img)); } catch(e){}
      const yA = i => 128 + i * 62, nb = v => Math.min(Math.max(v, 0), 60);
      if (ESCUDO.fundos && ESCUDO.fundos.t20) await tormentaFundo(); else {
      await pagina(P => {
        P.faixa(18, 28, 540, 50); P.risco(170, 30, 170, 78, 1.6); P.gota(535, 56, 36);
        TA.forEach((_, i) => P.gota(112, yA(i), 23));
        P.gota(215, 130, 24, 8); P.gota(215, 192, 24, 8);
        P.hexa(188, 232, 54, 38); P.gota(268, 251, 14, 10); P.hexa(188, 282, 72, 32);
        P.faixa(152, 330, 270, 22); P.faixa(18, 494, 560, 22);
        for (let i = 0; i < 5; i++) [[24, 190], [196, 250], [256, 340], [346, 572]].forEach(([a, b]) => P.risco(a, 556 + i * 22, b, 555.6 + i * 22, .8));
        P.faixa(18, 668, 560, 22);
        [208, 394].forEach(x => P.risco(x, 700, x, 826, 1));
        P.cristais(2, 850, .62, .5); P.cristais(596, 850, .6, -.5); P.cristais(592, 130, .6, -1.5);
        if (img) P.quadro(436, 104, 138, 376, 2.2); else { P.cristais(505, 470, 3.2, -.05); P.cristais(465, 478, 1.7, -.35); P.cristais(550, 478, 1.5, .4); }
      });
      if (img){ const bw = 134, bh = 372, k = Math.min(bw / img.width, bh / img.height), w = img.width * k, h = img.height * k;
        K.pg().drawImage(img, {x:438 + (bw - w) / 2, y:H - 106 - (bh + h) / 2, width:w, height:h}); }

      rot("TORMENTA20", 94, 59, 14, {c:true, col:BR});
      campo(180, 36, 190, 34, c.name || "", 21, {f:B, align:"Left", col:BR});
      campo(374, 38, 118, 15, c.race, 10, {f:B, align:"Left", col:BR}); campo(374, 55, 118, 15, (ESCUDO.multi.tem(c) ? ESCUDO.multi.rotulo(c) : [c.cls, c.caminho].filter(has).join(" - ")), 10, {f:B, align:"Left", col:BR});
      rot("NÍVEL", 535, 43, 7.5, {c:true, col:BR}); campo(515, 47, 40, 28, T.lvl(c), 24, {f:B, col:BR});
      txt("Jogador: " + (c.player || ""), 24, 94, 9, {f:I});
      txt(["Origem: " + (c.origem || "-"), "Divindade: " + (c.deus || "-")].join("    "), 424, 94, 9, {f:I, r:true});

      TA.forEach(([k, n], i) => { rot(k.toUpperCase(), 82, yA(i) - 1, 19, {r:true}); caps(n, 82, yA(i) + 11, 7, {r:true}); P_(k, i); });
      function P_(k, i){ campo(96, yA(i) - 14, 32, 28, sg(T.at(c, k)), 21, {f:B, col:BR}); }

      [["PV", "PONTOS DE VIDA", p.pv, 130, c.tpv], ["PM", "PONTOS DE MANA", p.pm, 192, c.tpm]].forEach(([s1, s2, v, y, atual]) => {
        rot(s1, 186, y - 1, 18, {r:true}); caps(s2.split(" ")[0] + " de", 186, y + 9, 6.2, {r:true}); caps(s2.split(" ")[2], 186, y + 17, 6.2, {r:true});
        campo(199, y - 13, 32, 26, v || "", 19, {f:B, col:BR});
        const n = nb(v), por = 12, s = v > 36 ? 7 : 9;
        const total = Math.min(n, 36), ja = atual == null ? total : atual;
        for (let k = 0; k < total; k++) check(248 + (k % por) * 13.8, y - 20 + (k / por | 0) * 12.5, false, s);
        caps("atual", 248, y + 27, 6, {col:SOFT}); campo(272, y + 18, 44, 12, atual == null ? "" : atual, 9);
        if (v > 36) txt("(" + v + " no total: use o campo \"atual\")", 322, y + 27, 7, {f:I}); });
      rot("DEF", 182, 251, 18, {r:true}); caps("defesa", 182, 262, 7, {r:true});
      campo(197, 237, 36, 28, T.defesa(c), 21, {f:B, col:BR}); campo(257, 244, 22, 14, "10+", 8.5, {f:B, col:BR});
      txt(da.n + " " + sg(da.v), 288, 248, 8.5); txt([c.tarmor, c.tshield].filter(has).join(" + ") || "sem armadura", 288, 260, 8, {f:I});
      campo(194, 287, 60, 22, T.desl(c), 15, {f:B, col:BR}); rot("DESLOCAMENTO", 268, 302, 9.5);
      txt("CD das magias: " + (T.cdMagia(c) || "-"), 156, 482, 9, {f:B});
      txt("Iniciativa: " + sg(T.skill(c, "inic")), 268, 482, 9, {f:B});

      rot("INVENTÁRIO RÁPIDO", 170, 345, 10.5, {col:BR});
      const itensNomes = c.inv.filter(x => has(x.n)).map(x => x.n);
      area(null, 156, 356, 262, 112, [itensNomes.join(", "), +c.tibares ? "T$ " + c.tibares : "", "Carga: " + T.espUsed(c) + " / " + T.carga(c) + " espaços"].filter(has).join("\n"), {semMoldura:true, titulo:"Equipamento"});

      rot("ATAQUES", 36, 510, 12, {col:BR});
      [["Arma", 26], ["Teste", 198], ["Dano", 258], ["Crítico / alcance / tipo", 348]].forEach(([t, x]) => caps(t, x, 531, 7, {f:B}));
      const atks = c.tAtk.filter(x => has(x.n) || has(x.dano)).map(x => [x.n || "", "1d20" + sg(T.atkBonus(c, x)).replace("−", "-"), T.atkDmg(c, x).expr, [x.crit || "x2", x.info || x.tipo].filter(has).join(" · ")]);
      for (let i = 0; i < 5; i++) [[26, 164], [198, 52], [258, 82], [348, 222]].forEach(([x, w], k) => campo(x, 541 + i * 22, w, 14, (atks[i] || [])[k], k === 3 ? 8 : 10, {align:"Left", f: k ? undefined : B}));
      if (atks.length > 5) over.push(["Outros ataques", atks.slice(5).map(a => a.join("  ")).join("\n")]);

      rot("PERÍCIAS", 36, 684, 12, {col:BR}); txt("marcadas e em negrito: treinadas   * só treinada", 562, 683, 7.5, {f:I, r:true, col:BR});
      D.TSK.forEach(([k, n, , so], i) => { const col = i / 10 | 0, x = 34 + col * 186, y = 699 + (i % 10) * 12.9, tr = T.treinada(c, k);
        check(x, y + 1, tr, 6.5); txt(n + (so ? " *" : ""), x + 11, y + 8, 9, tr ? {f:B} : {});
        campo(x + 122, y - 1, 34, 12, so && !tr ? "-" : sg(T.skill(c, k)), 9.5, {f: tr ? B : undefined}); });

      }

      const inv = c.inv.filter(x => has(x.n)).map(x => x.n);
      const faixas = lista => P => { lista.forEach(([x, y, w]) => P.faixa(x, y, w, 24)); P.cristais(2, 850, .6, .5); P.cristais(596, 850, .55, -.5); };
      const cab = (t, x, y) => rot(t, x + 20, y + 17, 13, {col:BR});
      await paineis([["Habilidades de raça e classe", 24, 70, 268, 740, T.habTexto(c)], ["Poderes", 304, 70, 268, 330, c.poderes], ["Equipamento", 304, 446, 268, 250, inv.map((n, i) => n + " (" + c.inv.filter(x => has(x.n))[i].esp + " esp.)").join("\n")], ["Idiomas e proficiências", 304, 706, 268, 104, c.profs]],
        {assunto:"Habilidades", arte: faixas([[18, 28, 274], [298, 28, 280], [298, 408, 280]]), campos: () => { cab((c.name || "").split(/[ ,]+/)[0].toUpperCase().slice(0, 20), 18, 28); cab("PODERES", 298, 28); cab("EQUIPAMENTO", 298, 408); }});
      if (T.circulo(c) || has(c.magias)){
        await paineis([[doModelo() ? ["Magias", "CD " + (T.cdMagia(c) || "-"), T.circulo(c) ? "até o " + T.circulo(c) + "º círculo" : "", T.circulo(c) ? p.pm + " PM" : ""].filter(Boolean).join("  ·  ") : "Magias conhecidas", 24, doModelo() ? 28 : 112, 548, doModelo() ? 782 : 698, c.magias]], {assunto:"Magias", arte: P => { faixas([[18, 40, 560]])(P); P.gota(500, 52, 36, 12); },
          campos: () => { rot("MAGIAS", 38, 57, 14, {col:BR}); rot("CD", 500, 40, 9, {c:true, col:BR}); campo(480, 43, 40, 28, T.cdMagia(c) || "-", 23, {f:B, col:BR});
            if (T.circulo(c)) txt("Até o " + T.circulo(c) + "º círculo. PM máximos: " + p.pm, 30, 96, 10, {f:I}); }});
      }
      await historia([["Personalidade", c.traits], ["Anotações", c.notes]], c.origem ? ["Origem: " + c.origem, "Benefícios possíveis: " + ((D.ORIGENS[c.origem] || [[], ""])[0].map(k => (D.TSK.find(s => s[0] === k) || [])[1]).concat((D.ORIGENS[c.origem] || [[], ""])[1]).join(", "))] : null);
    }

    async function continuacao(title, rest){
      await paineis([[/\(cont\.\)$/.test(title) ? title : title + " (cont.)", 24, 28, 547, H - 56, rest]]);
    }
    const modelo = c.ed === "op" && ESCUDO.fundos && OPM[c.fundo || "morte"] ? c.fundo || "morte" : "";
    const modeloDnd = c.ed !== "op" && c.ed !== "t20" && ESCUDO.fundosDnd && c.fundo !== "arte" ? (ESCUDO.fundosDnd[c.fundo] ? c.fundo : "renascenca") : "";
    return {render: () => c.ed === "t20" ? tormenta() : c.ed === "op" ? ordemP(modelo) : dnd(), continuacao};
  };
})();

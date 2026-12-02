/* PDF editável da ficha: desenha uma ficha de papel em A4 e cria campos de formulário já preenchidos.
   Usa a pdf-lib (js/vendor). Chamado por fichas.js, que passa as funções de cálculo dele. */
window.ESCUDO = window.ESCUDO || {};
ESCUDO.fichaPDF = function(F){
  const {C, sg, cd, mod, score, prof, skillTotal, hpMax, ac, initiative, speedOf, featOf, slotsOf, featHTML, op, toast} = F;
  const {SKILLS, ARMOR} = ESCUDO.data.dnd, {OSK, ORIG} = ESCUDO.data.op;
  const AB = [["for","Força"],["des","Destreza"],["con","Constituição"],["int","Inteligência"],["sab","Sabedoria"],["car","Carisma"]];
  const OA = [["agi","Agilidade"],["for","Força"],["int","Intelecto"],["pre","Presença"],["vig","Vigor"]];
  const W = 595.28, H = 841.89, M = 34, CW = W - 2 * M;
  const has = v => String(v ?? "").trim() !== "";

  /* texto automático das características, sem HTML */
  function featText(c){
    const d = document.createElement("div"); d.innerHTML = featHTML(c); d.querySelectorAll("details.lt").forEach(x => x.replaceWith(x.querySelector("summary").textContent));
    return [...d.querySelectorAll("li")].map(li => li.textContent.trim()).join("\n");
  }
  const plain = s => String(s ?? "").replace(/\*\*(.+?)\*\*/g, "$1").replace(/^#{1,6}\s+/gm, "").trim();

  async function monta(c, estilo = "ilustrada"){
    const L = window.PDFLib, doc = await L.PDFDocument.create(), form = doc.getForm();
    const R = await doc.embedFont(L.StandardFonts.TimesRoman), B = await doc.embedFont(L.StandardFonts.TimesRomanBold),
      I = await doc.embedFont(L.StandardFonts.TimesRomanItalic);
    const INK = L.rgb(.09, .08, .07), SOFT = L.rgb(.36, .34, .31), HAIR = L.rgb(.62, .59, .54);
    /* as fontes padrão do PDF só têm o alfabeto latino: troca o resto */
    const ok = new Set(R.getCharacterSet());
    const clean = v => String(v ?? "").replace(/\r/g, "").replace(/\t/g, " ").replace(/−/g, "-").replace(/→/g, "->")
      .replace(/[^\n]/gu, ch => ok.has(ch.codePointAt(0)) ? ch : "");
    let pg, n = 0; const fields = [], over = [];

    const line = (x1, y1, x2, y2, t, col) => pg.drawLine({start:{x:x1, y:H - y1}, end:{x:x2, y:H - y2}, thickness:t || .5, color:col || INK});
    const rect = (x, y, w, h, t, col) => pg.drawRectangle({x, y:H - y - h, width:w, height:h, borderWidth:t || .6, borderColor:col || INK});
    const txt = (s, x, y, size, o = {}) => {
      s = clean(s); const f = o.f || R, w = f.widthOfTextAtSize(s, size);
      pg.drawText(s, {x: o.c ? x - w / 2 : o.r ? x - w : x, y: H - y, size, font:f, color:o.col || INK});
    };
    const caps = (s, x, y, size, o) => txt(String(s).toUpperCase(), x, y, size, o);

    /* campo editável; sem moldura própria, a moldura é desenhada na página */
    function field(x, y, w, h, value, o = {}){
      const f = form.createTextField("c" + (++n)), font = o.f || R;
      let v = clean(value), size = o.size || 10;
      if (o.multi) f.enableMultiline();
      else { v = v.replace(/\n+/g, " "); const tw = font.widthOfTextAtSize(v, size); if (tw > w - 5) size = Math.max(5, size * (w - 5) / tw); }
      if (o.align) f.setAlignment(L.TextAlignment[o.align]);
      f.setText(v);
      f.addToPage(pg, {x, y:H - y - h, width:w, height:h, borderWidth:0, borderColor:undefined, backgroundColor:undefined, textColor:o.col || INK, font});
      f.setFontSize(size); fields.push([f, font]); return f;
    }
    function check(x, y, on, s = 7){
      const f = form.createCheckBox("k" + (++n));
      f.addToPage(pg, {x, y:H - y - s, width:s, height:s, borderWidth:.7, borderColor:INK, backgroundColor:L.rgb(1,1,1), textColor:INK});
      if (on) f.check(); fields.push([f]);
    }
    /* quebra o texto em linhas para saber quanto cabe numa caixa */
    function wrap(s, w, size){
      const out = [];
      clean(s).split("\n").forEach(p => {
        let cur = "";
        p.split(/ +/).forEach(word => {
          const t = cur ? cur + " " + word : word;
          if (cur && R.widthOfTextAtSize(t, size) > w){ out.push([cur, " "]); cur = word; } else cur = t;
        });
        out.push([cur, "\n"]);
      });
      return out;
    }
    const join = a => a.map((l, i) => l[0] + (i < a.length - 1 ? l[1] : "")).join("");
    /* caixa de texto longo: diminui a letra e, se ainda não couber, continua em outra página */
    function area(title, x, y, w, h, value, o = {}){
      const v = plain(value);
      if (title) head(title, x, y, w);
      const top = title ? y + 15 : y, hh = title ? h - 15 : h;
      if (!o.semMoldura) rect(x, top, w, hh, .5, HAIR);
      let size = 9.5, lines, max;
      for (;;){ lines = wrap(v, w - 10, size); max = Math.floor((hh - 6) / (R.heightAtSize(size) * 1.2)); if (lines.length <= max || size <= 8) break; size -= .5; }
      let shown = v ? join(lines) : "";
      if (lines.length > max){ shown = join(lines.slice(0, max)); over.push([o.titulo || title || "Texto", join(lines.slice(max))]); }
      field(x + 2, top + 2, w - 4, hh - 4, shown, {multi:true, size, col:o.col});
    }
    /* título de seção: versalete entre dois fios */
    function head(s, x, y, w){
      line(x, y, x + w, y, 1.1); caps(s, x + w / 2, y + 8.6, 8, {f:B, c:true}); line(x, y + 11.5, x + w, y + 11.5, .4);
    }
    /* valor grande numa moldura dupla, com legenda embaixo */
    function stat(label, x, y, w, h, value, size = 17){
      rect(x, y, w, h, 1); rect(x + 2, y + 2, w - 4, h - 4, .35);
      field(x + 4, y + 4, w - 8, h - 16, value, {f:B, size, align:"Center"});
      caps(label, x + w / 2, y + h - 5.5, 6, {c:true, col:SOFT});
    }
    /* linha de formulário: valor em cima do fio, legenda embaixo */
    function blank(label, x, y, w, value, size = 11){
      field(x, y, w, 15, value, {size});
      line(x, y + 15.5, x + w, y + 15.5, .6); caps(label, x, y + 23, 6, {col:SOFT});
    }
    function list(x, y, w, rows, step){
      rows.forEach(([on, name, sub, val], i) => {
        const t = y + i * step;
        check(x, t + 2.5, on);
        txt(name, x + 11, t + 9, 8.8); if (sub) caps(sub, x + 13 + R.widthOfTextAtSize(clean(name), 8.8), t + 9, 5.5, {col:SOFT});
        field(x + w - 42, t, 42, 11.5, val, {f:B, size:9, align:"Right"});
        line(x + 11, t + 11.5, x + w, t + 11.5, .3, HAIR);
      });
      return y + rows.length * step;
    }
    function table(x, y, w, cols, rows, min){
      let cx = x;
      cols.forEach(([t, p]) => { caps(t, cx + 2, y + 7, 6, {col:SOFT}); cx += w * p; });
      line(x, y + 10, x + w, y + 10, .7);
      const total = Math.max(min, rows.length);
      for (let i = 0; i < total; i++){
        const t = y + 11 + i * 15; cx = x;
        cols.forEach(([, p], j) => { field(cx + 1, t, w * p - 2, 13, (rows[i] || [])[j] || "", {size:9}); cx += w * p; });
        line(x, t + 14, x + w, t + 14, .3, HAIR);
      }
      return y + 11 + total * 15;
    }
    function page(){ return pg = doc.addPage([W, H]); }

    async function header(sub, rows){
      let nx = M, nw = CW;
      if (has(c.img)){
        try {
          const im = await (/^data:image\/png/.test(c.img) ? doc.embedPng(c.img) : doc.embedJpg(c.img));
          const bw = 62, bh = 78, k = Math.min(bw / im.width, bh / im.height), iw = im.width * k, ih = im.height * k;
          rect(M, 30, bw + 6, bh + 6, .8);
          pg.drawImage(im, {x:M + 3 + (bw - iw) / 2, y:H - 33 - bh + (bh - ih) / 2, width:iw, height:ih});
          nx = M + 78; nw = CW - 78;
        } catch(e){}
      }
      field(nx, 28, nw, 28, c.name || "", {f:B, size:23});
      line(nx, 57.5, nx + nw, 57.5, 1.4); line(nx, 60, nx + nw, 60, .4);
      txt(sub, nx + nw, 69, 8.5, {f:I, r:true, col:SOFT});
      rows.forEach((r, i) => {
        let x = nx; const total = r.reduce((a, f) => a + f[2], 0);
        r.forEach(([label, v, p]) => { const w = (nw - (r.length - 1) * 8) * p / total; blank(label, x, 68 + i * 27, w, v); x += w + 8; });
      });
    }

    async function dnd(){
      const d = cd(c), p = prof(c), sl = slotsOf(c), mx = hpMax(c), v24 = c.ed === "2024";
      page();
      await header(v24 ? "Dungeons & Dragons 5.5" : "Dungeons & Dragons 5.0", [
        [["Classe e nível", ESCUDO.multi.rotulo(c), 3], ["Subclasse", ESCUDO.multi.subs(c), 3], ["Jogador", c.player, 2]],
        [[v24 ? "Espécie" : "Raça", [c.species, c.subrace].filter(Boolean).join(", "), 3], ["Antecedente", c.bg, 3], ["Alinhamento", c.align, 2]]]);
      let y = 128;
      const aw = (CW - 5 * 7) / 6;
      AB.forEach(([k, name], i) => {
        const x = M + i * (aw + 7);
        rect(x, y, aw, 62, 1); rect(x + 2, y + 2, aw - 4, 58, .35);
        caps(name, x + aw / 2, y + 12, 6.5, {f:B, c:true});
        field(x + 6, y + 15, aw - 12, 28, sg(mod(c, k)), {f:B, size:22, align:"Center"});
        pg.drawEllipse({x:x + aw / 2, y:H - y - 52, xScale:17, yScale:8, borderWidth:.7, borderColor:INK, color:L.rgb(1,1,1)});
        field(x + aw / 2 - 13, y + 46, 26, 12, String(score(c, k)), {size:9, align:"Center"});
      });
      y += 70;
      const sw = (CW - 4 * 7) / 5;
      [["Classe de armadura", ac(c)], ["Iniciativa", sg(initiative(c))], ["Deslocamento", speedOf(c)], ["Bônus de proficiência", sg(p)], ["Percepção passiva", 10 + skillTotal(c,"per")]]
        .forEach(([t, v], i) => stat(t, M + i * (sw + 7), y, sw, 42, String(v)));
      y += 49;
      stat("PV máximo", M, y, 70, 42, String(mx || ""));
      stat("PV atual", M + 77, y, 120, 42, "");
      stat("PV temporário", M + 204, y, 82, 42, "");
      stat("Dados de vida (" + (c.cls ? ESCUDO.multi.hdTexto(c) : "-") + " no total)", M + 293, y, 128, 42, "", 14);
      const dx = M + 428, dw = CW - 428;
      rect(dx, y, dw, 42, 1);
      [["Sucessos", c.ds], ["Falhas", c.df]].forEach(([t, k], i) => {
        txt(t, dx + 7, y + 12 + i * 12, 8);
        for (let j = 0; j < 3; j++) check(dx + dw - 40 + j * 12, y + 5.5 + i * 12, (+k || 0) > j, 8);
      });
      caps("Testes contra a morte", dx + dw / 2, y + 36.5, 6, {c:true, col:SOFT});
      y += 52;

      const lw = 165, rx = M + lw + 14, rw = CW - lw - 14;
      head("Salvaguardas", M, y, lw);
      let ly = list(M, y + 15, lw, AB.map(([k, name]) => { const s = d.saves.includes(k); return [s, name, "", sg(mod(c,k) + (s ? p : 0))]; }), 13);
      head("Perícias", M, ly + 6, lw);
      list(M, ly + 21, lw, SKILLS.map(([k, name, a]) => [!!+c.skills[k], name + (+c.skills[k] === 2 ? " (esp.)" : ""), a, sg(skillTotal(c,k))]), 13.4);

      head("Ataques", rx, y, rw);
      const atks = c.attacks.filter(x => has(x.n) || has(x.dice)).map(x => {
        const a = x.ab === "cast" ? (d.cast || "int") : x.ab, m = mod(c,a), mg = +x.mag || 0;
        return [x.n || "", sg(m + (x.prof ? p : 0) + mg), x.dice ? x.dice.replace(/^(\S+)/, "$1" + (m + mg ? " " + sg(m + mg) : "")) : ""];
      });
      let ry = table(rx, y + 15, rw, [["Arma ou magia", .45], ["Ataque", .12], ["Dano e tipo", .43]], atks, 5);
      const bottom = H - 30;
      const eqH = 112;
      area("Características e talentos", rx, ry + 8, rw, bottom - ry - 8 - eqH - 42,
        [v24 && has(c.feat || featOf(c)) ? "Talento de origem: " + (c.feat || featOf(c)) : "", c.feats || "", featText(c)].filter(has).join("\n"));
      const ey = bottom - eqH - 28;
      const armor = (ARMOR[c.armor] || ARMOR.nenhuma)[0];
      area("Equipamento", rx, ey, rw, eqH, ["Armadura: " + armor + (c.shield ? " + escudo" : ""), (ESCUDO.equipTexto ? ESCUDO.equipTexto(c) : c.equip || "")].filter(has).join("\n"));
      const mw = (rw - 4 * 6) / 5;
      ["pc","pp","pe","po","pl"].forEach((k, i) => {
        const x = rx + i * (mw + 6), t = bottom - 22;
        rect(x, t, mw, 22, .8); caps(k, x + 5, t + 14, 7, {f:B}); field(x + 20, t + 4, mw - 24, 14, String(+c.coins[k] || 0), {size:10, align:"Right"});
      });

      if (sl){
        page();
        let t = 40;
        head("Magia", M, t, CW); t += 20;
        stat("Atributo", M, t, 90, 40, AB.find(a => a[0] === d.cast)[1], 13);
        stat("CD de resistência", M + 98, t, 90, 40, String(8 + p + mod(c, d.cast)));
        stat("Ataque mágico", M + 196, t, 90, 40, sg(p + mod(c, d.cast)));
        ESCUDO.multi.espacos(sl).forEach(([lv, q, key, pc], i) => {
          const x = M + 304 + (i % 3) * 76, ty = t + 2 + Math.floor(i / 3) * 14;
          txt(lv + "º" + (pc ? " pacto" : ""), x, ty + 8, 8.5, {f:B});
          for (let j = 0; j < q; j++) check(x + (pc ? 34 : 18) + j * 11, ty + 1.5, (+c.slotsUsed[key] || 0) > j, 8);
        });
        t += 52;
        const top = ESCUDO.multi.topo(sl);
        const circles = [];
        for (let i = 0; i <= 9; i++) if (i <= top || has(c.spells[i])) circles.push(i);
        const nr = Math.ceil(circles.length / 2), bh = Math.min(200, (H - 30 - t) / nr), cw = (CW - 14) / 2;
        circles.forEach((i, k) => area(i ? i + "º círculo" : "Truques", M + (k % 2) * (cw + 14), t + Math.floor(k / 2) * bh, cw, bh - 8, c.spells[i] || ""));
      }

      page();
      const hw = (CW - 14) / 2;
      area("História", M, 40, CW, 220, c.lore);
      area("Personalidade", M, 272, hw, 170, c.traits);
      area("Idiomas e proficiências", M + hw + 14, 272, hw, 170, c.langs);
      area("Anotações", M, 454, CW, H - 30 - 454, c.notes);
    }

    async function ordem(){
      const pools = op.pools(c), o = ORIG[c.origem];
      const dice = (a, b) => { const q = op.oat(c,a); return (q > 0 ? q + "d20" : "2d20 menor") + (b ? " " + sg(b) : ""); };
      page();
      await header("Ordem Paranormal RPG", [
        [["Classe", c.cls, 2], ["Trilha", c.trilha, 3], ["NEX", c.nex + "%", 1], ["Jogador", c.player, 2]],
        [["Origem", c.origem, 3], ["Poder de origem", o ? o[1] : "", 3], ["Patente", c.patente, 2], ["Prestígio", String(+c.pp || 0), 1]]]);
      let y = 128;
      const aw = (CW - 4 * 10) / 5;
      OA.forEach(([k, name], i) => {
        const x = M + i * (aw + 10);
        rect(x, y, aw, 54, 1); rect(x + 2, y + 2, aw - 4, 50, .35);
        field(x + 6, y + 8, aw - 12, 28, String(op.oat(c, k)), {f:B, size:23, align:"Center"});
        caps(name, x + aw / 2, y + 46, 7, {f:B, c:true});
      });
      y += 62;
      const sw = (CW - 4 * 7) / 5;
      [["Defesa", op.def(c)], ["Iniciativa", dice("agi", op.osk(c,"inic"))], ["Deslocamento", c.desl || ""], ["Limite de PE", op.peLim(c)], ["DT de rituais", op.ritDT(c)]]
        .forEach(([t, v], i) => stat(t, M + i * (sw + 7), y, sw, 42, String(v), 15));
      y += 49;
      const pw = (CW - 2 * 9) / 3;
      [["pv","Pontos de vida"], ["pe","Pontos de esforço"], ["san","Sanidade"]].forEach(([k, name], i) => {
        const x = M + i * (pw + 9);
        rect(x, y, pw, 46, 1); caps(name, x + pw / 2, y + 10, 7, {f:B, c:true}); line(x, y + 14, x + pw, y + 14, .4);
        field(x + 5, y + 18, pw * .6, 22, "", {f:B, size:16, align:"Center"});
        line(x + pw * .67, y + 14, x + pw * .67, y + 46, .4);
        field(x + pw * .69, y + 17, pw * .28, 17, String(pools[k] || ""), {size:12, align:"Center"});
        caps("atual", x + pw * .33, y + 44, 5.5, {c:true, col:SOFT}); caps("máximo", x + pw * .835, y + 42, 5.5, {c:true, col:SOFT});
      });
      y += 56;

      const lw = 165, rx = M + lw + 14, rw = CW - lw - 14, bottom = H - 30;
      head("Perícias", M, y, lw);
      const step = Math.min(14.5, (bottom - y - 28) / OSK.length);
      const ly = list(M, y + 15, lw, OSK.map(([k, name, a, t]) => { const g = op.ogr(c,k); return [g > 0, name + (t ? "*" : "") + (g > 1 ? " (" + (g === 2 ? "vet." : "exp.") + ")" : ""), "", dice(a, op.osk(c,k))]; }), step);
      txt("Marcada: treinada. * só treinada.", M, ly + 9, 7, {f:I, col:SOFT});

      head("Ataques", rx, y, rw);
      const atks = c.opAtk.filter(x => has(x.n) || has(x.dano)).map(x => { const dm = op.atkDmg(c, x);
        return [x.n || "", dice(op.atkAttr(x), op.atkBonus(c, x)), x.dano ? x.dano + (dm.mod ? " " + sg(dm.mod) : "") + (x.tipo ? " " + x.tipo.toLowerCase() : "") : "", x.crit || "x2"]; });
      let ry = table(rx, y + 15, rw, [["Arma", .37], ["Teste", .19], ["Dano", .31], ["Crítico", .13]], atks, 4);
      head("Inventário", rx, ry + 8, rw);
      const prot = ({leve:"Proteção leve", pesada:"Proteção pesada"})[c.prot] || "Nenhuma";
      txt("Espaços " + op.espUsed(c) + " / " + op.carga(c) + "  ·  Proteção: " + prot + (c.escudo ? " + escudo" : ""), rx, ry + 31, 8.5, {f:I});
      const inv = c.inv.filter(x => has(x.n)).map(x => [x.n, String(x.cat ?? ""), String(x.esp ?? "")]);
      const fit = inv.slice(0, 12);
      if (inv.length > 12) over.push(["Inventário", inv.slice(12).map(r => r[0] + " (categoria " + r[1] + ", " + r[2] + " espaços)").join("\n")]);
      ry = table(rx, ry + 35, rw, [["Item", .7], ["Categoria", .16], ["Espaços", .14]], fit, 6);
      area("Habilidades e poderes", rx, ry + 8, rw, bottom - ry - 8, [c.poderes || "", featText(c)].filter(has).join("\n"));

      page();
      const hw = (CW - 14) / 2;
      let t = 40;
      if (has(c.rituais) || c.cls === "Ocultista"){ area("Rituais", M, t, CW, 220, c.rituais); t += 232; }
      area("História", M, t, CW, 190, c.lore); t += 202;
      area("Personalidade", M, t, hw, 140, c.traits);
      area("Pistas e contatos", M + hw + 14, t, hw, 140, c.opNotes); t += 152;
      area("Anotações", M, t, CW, H - 30 - t, c.notes);
    }

    /* versão simples do Tormenta20: caixas editáveis, sem arte */
    function tormenta(){
      const T = F.t20, D = ESCUDO.data.t20; T.defaults(c); const p = T.pools(c);
      page();
      txt(c.name || "Sem nome", M, 46, 20, {f:B}); txt([c.race, ESCUDO.multi.nomes(c), "nível " + T.lvl(c), c.origem].filter(has).join(" · ") + "  ·  Tormenta20", M, 62, 10, {f:I});
      line(M, 70, W - M, 70, 1);
      [["PV", p.pv], ["PM", p.pm], ["Defesa", T.defesa(c)], ["Desloc.", T.desl(c)], ["CD magia", T.cdMagia(c) || "-"]].concat(["for","des","con","int","sab","car"].map(a => [a.toUpperCase(), sg(T.at(c, a))])).forEach(([n, v], i) => {
        const x = M + (i % 6) * 88, y = 78 + (i / 6 | 0) * 44; rect(x, y, 82, 38, .6, HAIR); field(x + 3, y + 3, 76, 22, String(v), {size:15, f:B, align:"Center"}); caps(n, x + 41, y + 34, 6.5, {c:true}); });
      D.TSK.forEach(([k, n], i) => { const y = 180 + i * 13.4; check(M, y, T.treinada(c, k), 7); txt(n, M + 12, y + 7, 9); field(M + 108, y - 2, 30, 12, sg(T.skill(c, k)), {size:9, align:"Center"}); });
      const rx = M + 156, rw = CW - 156;
      area("Ataques", rx, 178, rw, 130, c.tAtk.map(x => (x.n || "Ataque") + ": " + sg(T.atkBonus(c, x)) + ", dano " + T.atkDmg(c, x).expr + " (" + (x.crit || "x2") + ")").join("\n"));
      area("Equipamento", rx, 318, rw, 110, c.inv.filter(x => has(x.n)).map(x => x.n + " (" + x.esp + " esp.)").concat(+c.tibares ? ["T$ " + c.tibares] : []).join("\n"));
      area("Habilidades e poderes", rx, 438, rw, H - 468, [c.poderes, T.habTexto(c)].filter(has).join("\n"));
      page();
      area("Magias", M, 40, CW, 300, c.magias); area("História", M, 352, CW, 200, c.lore); area("Anotações", M, 564, CW, H - 594, [c.traits, c.profs, c.notes].filter(has).join("\n"));
    }

    const BI = await doc.embedFont(L.StandardFonts.TimesRomanBoldItalic);
    const arte = estilo === "ilustrada" && c.ed !== "dh" ? ESCUDO.fichaArte({F, L, c, doc, clean, BI, page, pg: () => pg, txt, caps, field, check, area, line, over, featText, has, INK, SOFT, B, I}) : null;
    if (arte) await arte.render(); else if (c.ed === "dh") await F.dh.pdf(c, {header, area, head, stat, check, table, caps, txt, page, field, line, rect, blank, B, SOFT, HAIR, M, CW, H, W}); else if (c.ed === "t20") tormenta(); else if (c.ed === "op") await ordem(); else await dnd();

    /* o que não coube vai para páginas de continuação */
    let guard = 0;
    while (over.length && guard++ < 20){
      const [title, rest] = over.shift();
      if (arte){ await arte.continuacao(title, rest); continue; }
      page();
      area(/\(cont\.\)$/.test(title) ? title : title + " (cont.)", M, 40, CW, H - 70, rest);
    }

    fields.forEach(([f, font]) => font ? f.updateAppearances(font) : f.updateAppearances());
    /* sem isto o leitor de PDF não acha a fonte dos campos quando alguém digita */
    form.acroForm.dict.set(L.PDFName.of("DR"), doc.context.obj({Font:{TiRo:R.ref, TiBo:B.ref, TiBI:BI.ref}}));
    fields.forEach(([f, font]) => { if (!font) return; // nomes padrão de fonte, que todo leitor reconhece
      f.acroField.setDefaultAppearance((f.acroField.getDefaultAppearance() || "").replace("/" + BI.name + " ", "/TiBI ").replace("/" + B.name + " ", "/TiBo ").replace("/" + R.name + " ", "/TiRo ")); });
    doc.setTitle(clean(c.name || "Ficha"));
    return doc.save({updateFieldAppearances:false});
  }

  async function baixar(estilo){
    const c = C(); if (!c) return;
    if (!window.PDFLib){ toast("A biblioteca de PDF não carregou. Recarregue a página."); return; }
    try {
      toast("Montando o PDF…");
      const bytes = await monta(c, estilo);
      const nome = (c.name || "Ficha").replace(/[\\/:*?"<>|]+/g, "").trim() + (estilo === "simples" ? " - ficha simples.pdf" : " - ficha.pdf");
      const blob = new Blob([bytes], {type:"application/pdf"});
      await ESCUDO.salvar(nome, blob);
      toast("PDF pronto. Os campos podem ser editados no leitor de PDF.");
    } catch(e){
      if (e && e.code === "declined") return;
      console.error(e); toast("Não deu para gerar o PDF.");
    }
  }
  return {monta, baixar};
};

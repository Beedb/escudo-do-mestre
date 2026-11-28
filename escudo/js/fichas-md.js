/* Importar fichas em Markdown (o mesmo formato do "Copiar para o Obsidian") e os modelos em branco.
   Chamado por fichas.js, que passa as funções internas dele. */
window.ESCUDO = window.ESCUDO || {};
ESCUDO.fichaMD = function(F){
  const {blank, addWeapon, WPN, T20} = F;
  const {SKILLS} = ESCUDO.data.dnd, {OSK, ORIG, PAT, OWPN} = ESCUDO.data.op;
  const AB = ["for","des","con","int","sab","car"], ABN = ["Força","Destreza","Constituição","Inteligência","Sabedoria","Carisma"];
  const OA = ["agi","for","int","pre","vig"];
  const norm = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
  const clean = s => { const t = String(s || "").trim(); return /^[—–-]?$/.test(t) ? "" : t; };
  const int = (s, d) => { const m = String(s ?? "").replace(/−/g, "-").match(/[+-]?\s*\d+/); return m ? +m[0].replace(/\s/g, "") : d; };
  const paren = s => { const m = clean(s).match(/^(.*?\(Satomi\))(?:\s*\((.*)\))?$/) || clean(s).match(/^(.*?)\s*\((.*)\)$/); return m ? [clean(m[1]), clean(m[2])] : [clean(s), ""]; };
  const modOf = v => Math.floor((v - 10) / 2);

  function read(text){
    let t = String(text).replace(/\r/g, "").replace(/%%[\s\S]*?%%/g, "").trim();
    const fm = {}, m = t.match(/^---\n([\s\S]*?)\n---/);
    if (m){ m[1].split("\n").forEach(l => { const p = l.match(/^([^\s:][^:]*):\s*(.*)$/); if (p) fm[norm(p[1])] = p[2].trim().replace(/^"(.*)"$/, "$1"); }); t = t.slice(m[0].length); }
    const secs = {}, tables = [], fields = {}; let cur = "", name = "", tab = null;
    t.split("\n").forEach(l => {
      let p;
      if ((p = l.match(/^#\s+(.*)$/))){ name = p[1].trim(); return; }
      if ((p = l.match(/^#{2,}\s+(.*)$/))){ cur = norm(p[1].replace(/\(.*\)\s*$/, "")); secs[cur] = []; tab = null; return; }
      if (/^\s*\|/.test(l)){
        const cells = l.trim().replace(/^\||\|$/g, "").split("|").map(x => x.trim());
        if (cells.every(x => /^:?-+:?$/.test(x))) return;
        if (!tab){ tab = {head: cells.map(norm), rows: [], sec: cur}; tables.push(tab); } else tab.rows.push(cells);
        return;
      }
      tab = null;
      if ((p = l.match(/^\*\*(.+?):\*\*\s*(.*)$/))){
        // "**Moedas:**" e magias podem vir dentro de uma seção
        fields[norm(p[1])] = p[2].replace(/\s+$/, ""); return;
      }
      if (cur) secs[cur].push(l);
    });
    return {fm, name, secs, fields, tables, sec: (...n) => { for (const k of n){ if (secs[k]){ const v = secs[k].join("\n").trim(); if (v) return v; } } return ""; },
      table: (...cols) => tables.find(tb => cols.every(c => tb.head.includes(c)))};
  }
  const column = (tb, col, row) => tb && tb.head.includes(col) ? clean(tb.rows[row || 0]?.[tb.head.indexOf(col)]) : "";

  function skillList(text, defs, grade){
    const out = {};
    String(text || "").split(",").forEach(part => {
      const m = part.trim().match(/^(.*?)\s*(?:[+−-]\s*\d+)?\s*(?:\(([^)]*)\))?$/); if (!m || !m[1]) return;
      const d = defs.find(x => norm(x[1]) === norm(m[1]));
      if (d) out[d[0]] = grade(norm(m[2]));
    });
    return out;
  }
  function common(c, r){
    c.name = r.name || "Personagem importado";
    c.player = clean(r.fm.jogador);
    c.lore = r.sec("historia");
    c.traits = r.sec("personalidade");
    c.notes = r.sec("anotacoes");
  }

  function dnd(r){
    const ed = /5\.0|2014/.test(r.fm.sistema) ? "2014" : "2024", c = blank(ed);
    common(c, r);
    [c.cls, c.sub] = paren(r.fm.classe);
    c.lvl = Math.min(20, Math.max(1, int(r.fm.nivel, 1)));
    ESCUDO.multi.doTexto(c, r.fm.multiclasse, ["Artífice","Bárbaro","Bardo","Bruxo","Clérigo","Druida","Feiticeiro","Guardião","Guerreiro","Ladino","Mago","Monge","Paladino","Patrulheiro"].concat(Object.keys((ESCUDO.data.xyleff || {}).classes || {})), "sub");
    if (/carisma/i.test(r.fm.conjuracao || "")) c.invCar = "car";
    [c.species, c.subrace] = paren(r.fields[ed === "2024" ? "especie" : "raca"] || r.fields.especie || r.fields.raca);
    const [bg, extra] = paren(r.fields.antecedente);
    c.bg = bg; c.feat = clean(extra.replace(/^talento:\s*/i, ""));
    c.align = clean(r.fields.alinhamento);
    const at = r.table("atributo", "valor");
    if (at) at.rows.forEach(row => { const i = ABN.findIndex(n => norm(n) === norm(row[at.head.indexOf("atributo")])); if (i >= 0) c.base[AB[i]] = int(row[at.head.indexOf("valor")], 8); });
    // o valor da tabela já é o total, então os bônus ficam zerados
    c.skills = skillList(r.fields.pericias, SKILLS, g => /especialista/.test(g) ? 2 : 1);
    const head = r.table("ca", "pv");
    const speed = column(head, "deslocamento"); if (speed) c.speed = speed;
    const atk = r.table("ataque", "dano");
    if (atk) atk.rows.forEach(row => {
      const n = clean(row[atk.head.indexOf("ataque")]), dmg = clean(row[atk.head.indexOf("dano")]).replace(/−/g, "-"); if (!n && !dmg) return;
      const p = dmg.match(/^(\S+?)(?:\s*([+-])\s*(\d+))?(?:\s+(.*))?$/) || [];
      const total = p[2] ? (p[2] === "-" ? -1 : 1) * +p[3] : null;
      if (WPN[n]){ addWeapon(c, n); const a = c.attacks[c.attacks.length - 1]; if (total !== null) a.mag = total - modOf(c.base[a.ab]); }
      else c.attacks.push({n, ab:"for", prof:true, dice: [p[1], p[4]].filter(Boolean).join(" "), mag: total === null ? 0 : total - modOf(c.base.for)});
    });
    const lines = s => s.split(/,\s*/).map(x => x.trim()).filter(Boolean).join("\n");
    if (r.fields.truques) c.spells[0] = lines(r.fields.truques);
    for (let i = 1; i <= 9; i++){ const v = r.fields[i + "º circulo"] || r.fields[i + "o circulo"] || r.fields[norm(i + "º círculo")]; if (v) c.spells[i] = lines(v); }
    c.feats = r.sec("caracteristicas e talentos");
    // as linhas de proficiência que a ficha calcula sozinha (Armaduras/Armas/Ferramentas/Multiclasse) não voltam para o campo
    c.langs = r.sec("idiomas e proficiencias").split("\n").filter(l => !/^\*\*(Armaduras|Armas|Ferramentas|Multiclasse):\*\*/.test(l.trim())).join("\n").trim();
    c.equip = r.sec("equipamento").split("\n").map(l => l.replace(/^\s*[-*]\s+/, "").trim()).filter(Boolean).join("\n");
    String(r.fields.moedas || "").split("·").forEach(x => { const m = x.trim().match(/^(\d+)\s*(pc|pp|pe|po|pl)$/i); if (m) c.coins[m[2].toLowerCase()] = +m[1]; });
    return {c, pv: int(r.fm.pv, 0) || int(column(head, "pv"), 0)};
  }

  function op(r){
    const c = blank("op");
    common(c, r);
    [c.cls, c.trilha] = paren(r.fm.classe);
    const nex = int(r.fm.nex, 5); c.nex = nex >= 99 ? 99 : Math.min(95, Math.max(5, Math.round(nex / 5) * 5));
    const origem = paren(r.fields.origem)[0]; c.origem = Object.keys(ORIG).find(o => norm(o) === norm(origem)) || origem;
    const pat = String(r.fields.patente || "").split("·");
    c.patente = Object.keys(PAT).find(p => norm(p) === norm(pat[0])) || "Recruta"; c.pp = int(pat[1], 0);
    const at = r.table("agi", "vig");
    if (at) OA.forEach(a => c.at[a] = int(column(at, a), 1));
    c.per = skillList(r.fields.pericias, OSK, g => /expert/.test(g) ? 3 : /veterano/.test(g) ? 2 : 1);
    const head = r.table("defesa", "pv");
    const desl = column(head, "deslocamento"); if (desl) c.desl = desl;
    ["pv","pe","san"].forEach(k => { const m = column(head, k).match(/^(\d+)\s*\/\s*(\d+)$/); if (m && +m[1] !== +m[2]) c[k] = +m[1]; });
    const atk = r.table("arma", "dano");
    const arms = Object.entries(OWPN).flatMap(([g, l]) => l.map(w => ({w, melee: /corpo a corpo/.test(g)})));
    if (atk) atk.rows.forEach(row => {
      const n = clean(row[atk.head.indexOf("arma")]), dmg = clean(row[atk.head.indexOf("dano")]).replace(/−/g, "-").replace(/\s/g, ""); if (!n && !dmg) return;
      const p = dmg.match(/^(.*?\d*d\d+)([+-]\d+)?$/), k = arms.find(a => a.w[0] === n), extra = p && p[2] ? +p[2] : 0;
      const forca = !!(k && k.melee);
      c.opAtk.push({n, per: k && !k.melee ? "pont" : "luta", forca, dano: p ? p[1] : dmg, dmgb: extra - (forca ? c.at.for : 0),
        crit: clean(row[atk.head.indexOf("critico")]) || "x2", tipo: k ? k.w[5] : "", bon: 0});
    });
    r.sec("inventario").split("\n").forEach(l => {
      const t = l.replace(/^\s*[-*]\s+/, "").trim(); if (!t) return;
      const p = t.split("·").map(x => x.trim());
      c.inv.push({n: p[0], cat: ((p[1] || "").match(/\b(IV|III|II|I|0)\b/) || [,"0"])[1], esp: p[2] ? int(p[2], 1) : 1});
    });
    c.poderes = r.sec("habilidades e poderes");
    c.rituais = r.sec("rituais");
    return {c, pv: 0};
  }

  function t20(r){
    const T = ESCUDO.data.t20, c = blank("t20");
    common(c, r);
    const acha = (lista, v) => lista.find(x => norm(x) === norm(v)) || clean(v);
    const [cls, caminho] = paren(r.fm.classe);
    c.cls = acha(Object.keys(T.CLASSES), cls); c.caminho = acha(["Bruxo","Feiticeiro","Mago"], caminho);
    c.lvl = Math.min(20, Math.max(1, int(r.fm.nivel, 1)));
    ESCUDO.multi.doTexto(c, r.fm.multiclasse, Object.keys(T.CLASSES), "caminho");
    const raca = clean(r.fields.raca); c.race = acha(Object.keys(T.RACAS), raca);
    c.origem = acha(Object.keys(T.ORIGENS), r.fields.origem); c.deus = acha(T.DEUSES, r.fields.divindade);
    // a tabela traz os atributos finais: tira o modificador fixo da raça
    const attrs = ["for","des","con","int","sab","car"], at = r.table("for", "car"), m = (T.RACAS[c.race] || {}).mod;
    if (at) attrs.forEach(a => c.tat[a] = int(column(at, a), 0) - (m && !m.n ? m[a] || 0 : m ? ((T.RACAS[c.race].fix || {})[a] || 0) : 0));
    String(r.fields.pericias || "").split(",").forEach(p => { const n = norm(p.replace(/\s*[+−-]\s*\d+.*$/, "").replace(/\(.*\)/, "")); const s = T.TSK.find(x => norm(x[1]) === n); if (s) c.tper[s[0]] = 1; });
    const atk = r.table("arma", "dano");
    if (atk) atk.rows.forEach(row => {
      const n = clean(row[atk.head.indexOf("arma")]), dano = clean(row[atk.head.indexOf("dano")]).replace(/\s/g, ""); if (!n && !dano) return;
      const k = Object.keys(T20.ARMAS).find(x => norm(x) === norm(n));
      if (k){ T20.addArma(c, k); const x = c.tAtk[c.tAtk.length - 1]; if (dano) x.dano = dano; }
      else c.tAtk.push({n, per:"luta", forca:true, dano, crit: clean(row[atk.head.indexOf("critico")]) || "x2", tipo:"", bon:0});
    });
    r.sec("equipamento").split("\n").forEach(l => { const t = l.replace(/^\s*[-*]\s+/, "").trim(); if (!t) return; const p = t.split("·"); c.inv.push({n:p[0].trim(), esp: p[1] ? parseFloat(p[1].replace(",", ".")) || 0 : 1}); });
    c.poderes = r.sec("habilidades e poderes"); c.magias = r.sec("magias"); c.profs = r.sec("idiomas e proficiencias");
    const head = r.table("defesa", "pv");
    ["pv","pm"].forEach(k => { const x = column(head, k).match(/^(-?\d+)\s*\/\s*(\d+)$/); if (x && +x[1] !== +x[2]) c["t" + k] = +x[1]; });
    return {c, pv: 0};
  }

  /* devolve {c, pv}; lança erro se o texto não for uma ficha */
  function parse(text){
    const r = read(text);
    if (!r.fm.sistema && !r.table("atributo", "valor") && !r.table("agi", "vig")) throw new Error("não é uma ficha");
    if (/tormenta|t20/i.test(r.fm.sistema || "")) return t20(r);
    return /ordem|paranormal/i.test(r.fm.sistema || "") || r.table("agi", "vig") ? op(r) : dnd(r);
  }

  const front = (sistema, extra) => ["---","tipo: Personagem","sistema: " + sistema,"jogador: "].concat(extra, ["status: Ativo","tags:","  - rpg","base: \"[[RPG/RPG.base]]\"","---",""]);
  const tail = ["### História","","","### Personalidade","","","### Anotações","",""];
  function template(ed){
    if (ed === "t20") return front("Tormenta20", ["classe: Arcanista (Mago)","nivel: 1"]).concat([
      "%% Preencha e importe na aba Fichas. Trechos entre dois sinais de porcentagem são ignorados.",
      "PV, PM, Defesa e perícias são calculados pelo site. %%","",
      "# Nome do personagem","","**Raça:** Elfo  ","**Origem:** Estudioso  ","**Divindade:** ","",
      "%% Atributos já com os modificadores da raça. Em raças de +1 à escolha, escolha de novo no site. %%",
      "| FOR | DES | CON | INT | SAB | CAR |","|---:|---:|---:|---:|---:|---:|","| 0 | 2 | 0 | 4 | 1 | 0 |","",
      "**Perícias:** Misticismo, Vontade, Conhecimento","",
      "### Ataques","| Arma | Teste | Dano | Crítico |","|---|---|---|---|","| Adaga |  | 1d4 | 19 |","",
      "### Equipamento","- Mochila · 0 esp.","","### Habilidades e poderes","","","### Magias","","","### Idiomas e proficiências","",""], tail).join("\n");
    if (ed === "op") return front("Ordem Paranormal", ["classe: Combatente (Aniquilador)","nex: 5%"]).concat([
      "%% Preencha e importe na aba Fichas. Trechos entre dois sinais de porcentagem são ignorados.",
      "Classe: Combatente, Especialista ou Ocultista, com a trilha entre parênteses (pode apagar a trilha).",
      "PV, PE, SAN e Defesa são calculados pelo site. %%","",
      "# Nome do agente","","**Origem:** Militar  ","**Patente:** Recruta · 0 PP","",
      "| AGI | FOR | INT | PRE | VIG |","|---:|---:|---:|---:|---:|","| 1 | 1 | 1 | 1 | 1 |","",
      "%% Perícias separadas por vírgula. Acrescente (veterano) ou (expert) quando for o caso. %%",
      "**Perícias:** Pontaria, Tática","",
      "### Ataques","| Arma | Teste | Dano | Crítico |","|---|---|---|---|","| Faca |  | 1d4 | 19 |","",
      "### Inventário","- Faca · cat. 0 · 1 esp.","",
      "### Habilidades e poderes","","","### Rituais","",""], tail).join("\n");
    const nome = ed === "2014" ? "D&D 5.0 (2014)" : "D&D 5.5 (2024)";
    return front(nome, ["classe: Guerreiro","nivel: 1","pv: "]).concat([
      "%% Preencha e importe na aba Fichas. Trechos entre dois sinais de porcentagem são ignorados.",
      "Subclasse entre parênteses depois da classe. Deixe pv vazio para o site calcular.",
      "Em Valor, ponha o total do atributo, já com os bônus. %%","",
      "# Nome do personagem","",
      "**" + (ed === "2014" ? "Raça" : "Espécie") + ":** Humano  ","**Antecedente:** Soldado  ","**Alinhamento:** Neutro","",
      "| Atributo | Valor |","|---|---:|"], ABN.map((n, i) => "| " + n + " | " + [15,14,13,8,10,12][i] + " |"), [
      "","%% Perícias separadas por vírgula. Acrescente (especialista) quando for o caso. %%",
      "**Perícias:** Atletismo, Percepção","",
      "### Ataques","| Ataque | Bônus | Dano |","|---|---:|---|","| Espada Longa |  |  |","",
      "%% Apague a seção Magia se o personagem não conjura. Magias separadas por vírgula. %%",
      "### Magia","**Truques:** ","","**1º círculo:** ","",
      "### Características e talentos","","","### Equipamento","- Mochila","","**Moedas:** 0 PC · 0 PP · 0 PE · 10 PO · 0 PL","",
      "### Idiomas e proficiências","",""], tail).join("\n");
  }
  return {parse, template};
};

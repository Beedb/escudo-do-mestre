/* Ficha impressa: monta uma ficha de mesa própria para o PDF, sem os controles da tela.
   Chamado por fichas.js, que passa as funções de cálculo dele. */
window.ESCUDO = window.ESCUDO || {};
ESCUDO.fichaImpressa = function(F){
  const {C, esc, sg, cd, mod, score, prof, skillTotal, hpMax, ac, initiative, speedOf, featOf, slotsOf, featHTML, WPN, op} = F;
  const {SKILLS, ARMOR} = ESCUDO.data.dnd, {OSK, ORIG} = ESCUDO.data.op;
  const AB = [["for","Força"],["des","Destreza"],["con","Constituição"],["int","Inteligência"],["sab","Sabedoria"],["car","Carisma"]];
  const OA = [["agi","Agilidade"],["for","Força"],["int","Intelecto"],["pre","Presença"],["vig","Vigor"]];
  const has = v => String(v ?? "").trim() !== "";
  const bub = (n, cls) => Array.from({length: n}, () => '<i class="pf-o' + (cls ? " " + cls : "") + '"></i>').join("");
  const box = (t, v, extra) => '<div class="pf-box"><b>' + v + '</b><span>' + t + '</span>' + (extra || "") + '</div>';
  const sec = (t, h, cls) => '<section class="pf-sec' + (cls ? " " + cls : "") + '"><h3>' + t + '</h3>' + h + '</section>';
  const text = (t, v) => has(v) ? sec(t, '<p class="pf-txt">' + esc(String(v).trim()) + '</p>') : "";
  const lines = n => '<div class="pf-lines">' + "<i></i>".repeat(n) + '</div>';
  const table = (head, rows, blank) => '<table><thead><tr>' + head.map(h => '<th>' + h + '</th>').join("") + '</tr></thead><tbody>' +
    rows.concat(Array.from({length: Math.max(0, blank - rows.length)}, () => head.map(() => ""))).map(r => '<tr>' + r.map(x => '<td>' + x + '</td>').join("") + '</tr>').join("") + '</tbody></table>';
  const row = (dot, nome, sub, val) => '<li><i class="pf-o' + dot + '"></i><span>' + nome + (sub ? ' <small>' + sub + '</small>' : "") + '</span><b>' + val + '</b></li>';
  const features = c => featHTML(c).replace(/<details class="lt"><summary>(.*?)<\/summary>[\s\S]*?<\/details>/g, "$1").replace(/<details class="howto"><summary>/g, '<div class="pf-feat"><p>').replace(/<\/summary>/g, '</p>').replace(/<\/details>/g, '</div>').replace(/<p class="note">.*?<\/p>/g, "");
  const head = (c, sub, fields) => '<header class="pf-head">' + (c.img ? '<img src="' + c.img + '" alt="">' : "") +
    '<div class="pf-name"><h1>' + esc(c.name || "Sem nome") + '</h1><p>' + esc(sub.filter(Boolean).join(" · ")) + '</p></div>' +
    '<dl>' + fields.map(([k, v]) => '<div><dt>' + k + '</dt><dd>' + (has(v) ? esc(v) : "&nbsp;") + '</dd></div>').join("") + '</dl></header>';

  function dnd(c){
    const d = cd(c), p = prof(c), sl = slotsOf(c), mx = hpMax(c);
    const h = head(c, [c.cls ? ESCUDO.multi.rotulo(c) : "Nível " + c.lvl, ESCUDO.multi.subs(c), c.ed === "2024" ? "D&D 5.5" : "D&D 5.0"], [
      [c.ed === "2024" ? "Espécie" : "Raça", [c.species, c.subrace].filter(Boolean).join(", ")], ["Antecedente", c.bg], ["Alinhamento", c.align], ["Jogador", c.player]]);
    const attrs = '<div class="pf-attrs six">' + AB.map(([k, n]) => '<div class="pf-attr"><span>' + n + '</span><b>' + sg(mod(c,k)) + '</b><em>' + score(c,k) + '</em></div>').join("") + '</div>';
    const combat = '<div class="pf-stats">' + box("Classe de Armadura", ac(c)) + box("Iniciativa", sg(initiative(c))) + box("Deslocamento", esc(speedOf(c))) +
      box("Proficiência", sg(p)) + box("Percepção passiva", 10 + skillTotal(c,"per")) + '</div>' +
      '<div class="pf-vida">' + box("PV máximo", mx || "—") + '<div class="pf-box"><span>PV atual</span></div><div class="pf-box"><span>PV temporário</span></div>' +
      box("Dados de Vida", c.cls ? ESCUDO.multi.hdTexto(c) : "—", '<small>gastos: ____</small>') +
      '<div class="pf-box pf-death"><div>Sucessos ' + bub(3) + '</div><div>Falhas ' + bub(3) + '</div><span>Contra morte</span></div></div>';
    const side = sec("Salvaguardas", '<ul class="pf-list">' + AB.map(([k, n]) => { const s = d.saves.includes(k); return row(s ? " on" : "", n, "", sg(mod(c,k) + (s ? p : 0))); }).join("") + '</ul>') +
      sec("Perícias", '<ul class="pf-list">' + SKILLS.map(([k, n, a]) => { const g = +c.skills[k] || 0; return row(g === 2 ? " on exp" : g ? " on" : "", n, a.toUpperCase(), sg(skillTotal(c,k))); }).join("") + '</ul>');
    const atks = c.attacks.filter(x => has(x.n) || has(x.dice)).map(x => {
      const a = x.ab === "cast" ? (d.cast || "int") : x.ab, m = mod(c,a), mg = +x.mag || 0;
      return [esc(x.n || "—"), sg(m + (x.prof ? p : 0) + mg), esc(x.dice ? x.dice.replace(/^(\S+)/, "$1" + (m + mg ? " " + sg(m + mg) : "")) : "")];
    });
    let main = sec("Ataques", table(["Arma ou magia", "Ataque", "Dano e tipo"], atks, 4));
    const armor = (ARMOR[c.armor] || ARMOR.nenhuma)[0];
    if (sl){
      const rows = ESCUDO.multi.espacos(sl);
      let mg = '<p class="pf-inline">CD <b>' + (8 + p + mod(c,d.cast)) + '</b> · Ataque <b>' + sg(p + mod(c,d.cast)) + '</b></p><div class="pf-slots">' +
        rows.map(([k, n, , pc]) => '<span>' + k + 'º' + (pc ? " (pacto)" : "") + ' ' + bub(n) + '</span>').join("") + '</div><dl class="pf-spells">';
      for (let i = 0; i <= 9; i++) if (has(c.spells[i])) mg += '<div><dt>' + (i ? i + "º" : "Truques") + '</dt><dd>' + esc(c.spells[i].trim().replace(/\n+/g, ", ")) + '</dd></div>';
      main += sec("Magia", mg + '</dl>');
    }
    const feats = features(c);
    main += sec("Características e talentos", feats + (has(c.feat || featOf(c)) && c.ed === "2024" ? '<p class="pf-inline">Talento de origem: <b>' + esc(c.feat || featOf(c)) + '</b></p>' : "") +
      (has(c.feats) ? '<p class="pf-txt">' + esc(c.feats.trim()) + '</p>' : lines(4)), "pf-flow");
    const coins = '<div class="pf-coins">' + ["pc","pp","pe","po","pl"].map(k => box(k.toUpperCase(), +c.coins[k] || 0)).join("") + '</div>';
    const eq = sec("Equipamento", '<p class="pf-inline">Armadura: <b>' + esc(armor) + (c.shield ? " + escudo" : "") + '</b></p>' + (has((ESCUDO.equipTexto ? ESCUDO.equipTexto(c) : c.equip || "")) ? '<p class="pf-txt">' + esc((ESCUDO.equipTexto ? ESCUDO.equipTexto(c) : c.equip || "").trim()) + '</p>' : lines(5)) + coins);
    const extra = eq + text("Idiomas e proficiências", c.langs) + text("História", c.lore) + text("Personalidade", c.traits) + text("Anotações", c.notes);
    return h + attrs + combat + '<div class="pf-cols"><div>' + side + '</div><div>' + main + '</div></div><div class="pf-two">' + extra + sec("Anotações da sessão", lines(8)) + '</div>';
  }

  function ordem(c){
    const pools = op.pools(c), o = ORIG[c.origem];
    const dice = (a, b) => { const n = op.oat(c,a); return (n > 0 ? n + "d20" : "2d20 menor") + (b ? " " + sg(b) : ""); };
    const h = head(c, [c.cls || "Sem classe", c.trilha, "NEX " + c.nex + "%", "Ordem Paranormal"], [
      ["Origem", c.origem], ["Patente", c.patente + " · " + (+c.pp || 0) + " PP"], ["Poder de origem", o ? o[1] : ""], ["Jogador", c.player]]);
    const attrs = '<div class="pf-attrs">' + OA.map(([k, n]) => '<div class="pf-attr"><span>' + n + '</span><b>' + op.oat(c,k) + '</b><em>' + k.toUpperCase() + '</em></div>').join("") + '</div>';
    const prot = ({leve:"Proteção leve", pesada:"Proteção pesada"})[c.prot] || "Nenhuma";
    const combat = '<div class="pf-stats">' + box("Defesa", op.def(c)) + box("Iniciativa", dice("agi", op.osk(c,"inic"))) + box("Deslocamento", esc(c.desl || "")) +
      box("Limite de PE", op.peLim(c)) + box("DT de rituais", op.ritDT(c)) + '</div><div class="pf-pools">' +
      [["pv","Pontos de vida"],["pe","Pontos de esforço"],["san","Sanidade"]].map(([k, n]) => '<div class="pf-box"><b>' + (pools[k] || "—") + '</b><span>' + n + ' (máximo)</span><small>atual:</small></div>').join("") + '</div>';
    const side = sec("Perícias", '<ul class="pf-list">' + OSK.map(([k, n, a, t]) => { const g = op.ogr(c,k); return row(g ? " on" + (g > 1 ? " exp" : "") : "", n + (t ? "*" : ""), "", dice(a, op.osk(c,k))); }).join("") + '</ul><p class="pf-leg">Bolinha cheia: treinado. Com anel: veterano ou expert. * só treinado.</p>');
    const atks = c.opAtk.filter(x => has(x.n) || has(x.dano)).map(x => { const dm = op.atkDmg(c,x);
      return [esc(x.n || "—"), dice(op.atkAttr(x), op.atkBonus(c,x)), esc(x.dano ? x.dano + (dm.mod ? " " + sg(dm.mod) : "") + (x.tipo ? " " + x.tipo.toLowerCase() : "") : ""), esc(x.crit || "x2")]; });
    const inv = c.inv.filter(x => has(x.n)).map(x => [esc(x.n), esc(x.cat), esc(x.esp)]);
    const main = sec("Ataques", table(["Arma", "Teste", "Dano", "Crítico"], atks, 4)) +
      sec("Inventário", '<p class="pf-inline">Espaços <b>' + op.espUsed(c) + " / " + op.carga(c) + '</b> · Proteção <b>' + prot + (c.escudo ? " + escudo" : "") + '</b></p>' + table(["Item", "Categoria", "Espaços"], inv, 5)) +
      sec("Habilidades e poderes", features(c) + (has(c.poderes) ? '<p class="pf-txt">' + esc(c.poderes.trim()) + '</p>' : lines(4)), "pf-flow");
    const extra = (has(c.rituais) || c.cls === "Ocultista" ? sec("Rituais", has(c.rituais) ? '<p class="pf-txt">' + esc(c.rituais.trim()) + '</p>' : lines(5)) : "") +
      text("História", c.lore) + text("Personalidade", c.traits) + text("Anotações", c.notes) + text("Pistas e contatos", c.opNotes);
    return h + attrs + combat + '<div class="pf-cols"><div>' + side + '</div><div>' + main + '</div></div><div class="pf-two">' + extra + sec("Anotações da missão", lines(5)) + '</div>';
  }

  const tormenta = c => '<h1>' + esc(c.name || "Sem nome") + '</h1><p>Tormenta20' + (c.cls ? " · " + esc(ESCUDO.multi.rotulo(c)) : "") + '</p><pre style="white-space:pre-wrap;font:10pt/1.35 serif">' + esc(F.t20md(c).replace(/^---[\s\S]*?---\n/, "")) + '</pre>';

  function limpa(){ document.body.classList.remove("print-ficha"); const el = document.getElementById("pf"); if (el) el.remove(); }
  function monta(){
    limpa();
    if ((location.hash || "") !== "#fichas" || !C()) return;
    const el = document.createElement("div"); el.id = "pf"; el.innerHTML = C().ed === "dh" ? F.dh.impressa(C(), {head, box, sec, text, table, bub}) : C().ed === "t20" ? tormenta(C()) : C().ed === "op" ? ordem(C()) : dnd(C());
    document.body.appendChild(el); document.body.classList.add("print-ficha");
  }
  window.addEventListener("beforeprint", monta);
  window.addEventListener("afterprint", limpa);
  return {monta, limpa};
};

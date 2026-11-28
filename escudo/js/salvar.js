/* Um só caminho para entregar arquivos: APK (ponte AndroidEscudo), artifact (capability downloads) ou link comum no PC. */
window.ESCUDO = window.ESCUDO || {};
ESCUDO.semImpressao = () => !!(window.AndroidEscudo || (window.claude && window.claude.use)); // window.print não funciona nesses dois
ESCUDO.salvar = async function(nome, blob){
  if (window.AndroidEscudo){
    const url = await new Promise((ok, erro) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = erro; r.readAsDataURL(blob); });
    const falha = window.AndroidEscudo.salvar(nome, blob.type || "application/octet-stream", url.slice(url.indexOf(",") + 1));
    if (falha) throw new Error(falha);
  } else if (window.claude && window.claude.use){
    const dl = await window.claude.use("downloads");
    if (!dl) throw Object.assign(new Error("sem downloads"), {code:"unavailable"});
    await dl.save({filename:nome, data:blob});
  } else {
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = nome;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
};
if (window.AndroidEscudo){
  /* área de transferência pelo Android; o WebView não importa pastas, então fica só "Importar arquivos .md" */
  try { Object.defineProperty(navigator, "clipboard", {configurable:true, value:{writeText: t => { window.AndroidEscudo.copiar(String(t)); return Promise.resolve(); }}}); } catch(e){}
  document.addEventListener("DOMContentLoaded", () => { const d = document.getElementById("nv-dir"); if (d && d.parentElement) d.parentElement.style.display = "none"; });
}

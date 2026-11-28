/* Cabeçalho: nome da campanha, frase e capa (salvos no navegador) */
(function(){
  const KEY = "escudo-campanha-v1";
  let C = {name:"Masmorra de Ysolde", sub:"", cover:""};
  try { Object.assign(C, JSON.parse(localStorage.getItem(KEY)) || {}); } catch(e){}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(C)); } catch(e){ alertless("A imagem ficou grande demais para salvar."); } };
  const alertless = m => { const t = document.getElementById("cv-msg"); if (t){ t.textContent = m; setTimeout(() => t.textContent = "", 4000); } };
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 260" preserveAspectRatio="xMidYMid slice">' +
    '<rect width="1200" height="260" fill="#252B2B"/>' +
    '<path d="M0 60 Q80 40 160 62 T320 50 T520 64 T760 46 T1000 60 T1200 48 V0 H0Z" fill="#EFDFC5" opacity=".9"/>' +
    '<path d="M0 260 L0 170 L120 90 L210 150 L330 40 L430 130 L540 70 L650 150 L770 30 L880 120 L990 60 L1100 140 L1200 90 V260Z" fill="#8F0B13"/>' +
    '<path d="M330 40 L360 74 L345 70 L330 90 L312 66Z M770 30 L800 66 L782 62 L768 84 L748 58Z M990 60 L1012 86 L996 84 L986 98 L972 80Z" fill="#EFDFC5"/>' +
    '<path d="M0 260 L0 200 L150 130 L260 190 L380 110 L470 180 L600 120 L720 200 L840 100 L960 180 L1080 130 L1200 190 V260Z" fill="#DC2011"/>' +
    '<path d="M0 260 L0 225 L90 190 L200 232 L310 196 L420 236 L560 200 L700 238 L830 204 L960 236 L1090 206 L1200 230 V260Z" fill="#380F17"/>' +
    Array.from({length:26}, (_, i) => { const x = i * 47 + (i % 3) * 9, h = 60 + (i * 37 % 50); return '<path d="M' + x + ' 260 L' + (x + 14) + ' ' + (260 - h) + ' L' + (x + 28) + ' 260Z" fill="#1b1f1f"/>'; }).join("") +
    '</svg>';
  const DEF = 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")';
  const $ = id => document.getElementById(id);
  function draw(){
    $("cover").style.backgroundImage = C.cover ? 'url("' + C.cover + '")' : DEF;
    $("cv-del").hidden = !C.cover;
    $("camp-name").value = C.name; $("camp-sub").value = C.sub;
  }
  $("camp-name").addEventListener("input", e => { C.name = e.target.value; save(); });
  $("camp-sub").addEventListener("input", e => { C.sub = e.target.value; save(); });
  $("cv-del").onclick = () => { C.cover = ""; save(); draw(); };
  $("cv-file").addEventListener("change", e => {
    const f = e.target.files[0]; if (!f || !/^image\//.test(f.type)) return;
    const r = new FileReader();
    r.onload = () => { const im = new Image(); im.onload = () => {
      const k = Math.min(1, 1600 / im.width); const cv = document.createElement("canvas");
      cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k);
      cv.getContext("2d").drawImage(im, 0, 0, cv.width, cv.height);
      C.cover = cv.toDataURL("image/jpeg", .82); save(); draw();
    }; im.src = r.result; };
    r.readAsDataURL(f); e.target.value = "";
  });
  draw();
})();

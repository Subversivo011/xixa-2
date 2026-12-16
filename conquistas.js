// Conquistas no site: o emblema, a celebração de "conquista desbloqueada", a vitrine do perfil e a lista completa.
// Quem decide o que foi ganho é o servidor (api/conquistas). Aqui:
// - depois de ações que podem dar conquista (visita do dia, pacote, troca, recado, publicação, jujuba, salvar perfil),
//   e das marcas de exploração (meme assistido, verbete lido, ano da linha do tempo, perfil visitado, 404, código secreto),
//   pergunta ao servidor. As que ainda não foram vistas entram numa fila, da menos rara para a mais rara.
// - comum e rara: aviso que desce no topo (sem parar a navegação). Épica, lendária e mítica: cena em tela cheia,
//   cada vez mais caprichada. A cena espera pacote, vídeo ou diálogo aberto fechar.
// - som pelo módulo dos pacotes (sons-pacote.js, respeita o 🔊 desligado); "reduzir movimento" tira as animações.
(function(){
  "use strict";
  const RAR=["comum","rara","epica","lendaria","mitica"];
  const NOME_RAR={comum:"Comum",rara:"Rara",epica:"Épica",lendaria:"Lendária",mitica:"Mítica"};
  const GRUPO={album:"Álbum e pacotes",trocas:"Trocas",comunidade:"Perfil e comunidade",exploracao:"Exploração",frequencia:"Frequência",secretas:"Secretas",especial:"O topo do museu"};
  const ORDEM_GRUPO=["especial","album","trocas","comunidade","exploracao","frequencia","secretas"];
  // moldura (3 tons), miolo (2 tons) e brilho de cada raridade
  const COR={
    comum:{f:["#f4f7fb","#aeb9c7","#5d6878"],m:["#5f708a","#27303f"],g:"#9fb0c8"},
    rara:{f:["#eaf6ff","#59b0ff","#1756b8"],m:["#2f86ff","#0a2766"],g:"#4aa3ff"},
    epica:{f:["#f6ecff","#b77bff","#5b1fb8"],m:["#8a4dff","#22074f"],g:"#b07cff"},
    lendaria:{f:["#fff6c2","#f0b429","#8a5300"],m:["#ff9f1c","#5a1a00"],g:"#ffc83d"},
    mitica:{f:["#ffd1f0","#8fe9ff","#b58cff"],m:["#3b1580","#05010f"],g:"#ff7ae6"}
  };
  const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const reduz=()=>{try{return matchMedia("(prefers-reduced-motion: reduce)").matches}catch(e){return false}};
  const som=(k,a)=>{try{if(window.SOM&&SOM[k])SOM[k](a)}catch(e){}};
  const dataBR=d=>{try{return new Date(d).toLocaleDateString("pt-BR",{day:"2-digit",month:"2-digit",year:"numeric"})}catch(e){return ""}};
  const logado=()=>typeof nsLogado==="function"&&nsLogado();
  const rarOk=r=>RAR.includes(r)?r:"comum";
  const plural=(p,n)=>n===1?p:p==="comum"?"comuns":p+"s";
  let uid=0;

  // ---------- o emblema (SVG próprio): hexágono lapidado; quanto mais rara, mais adornos ----------
  const estrela=(cx,cy,R,r)=>{let d="";for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r:R;d+=(i?"L":"M")+(cx+q*Math.cos(a)).toFixed(1)+" "+(cy+q*Math.sin(a)).toFixed(1)}return d+"Z"};
  const HEX="M60 5 L108 32 Q110 33 110 35 L110 85 Q110 87 108 88 L60 115 L12 88 Q10 87 10 85 L10 35 Q10 33 12 32 Z";
  const HEXI="M60 17 L98 38 L98 82 L60 103 L22 82 L22 38 Z";
  function emblema(x,o){o=o||{};const tam=o.tam||72,bloq=!!o.bloqueada,r=rarOk(x.raridade),C=COR[r],k="cq"+(++uid);
    const centro=bloq?(x.secreta?"?":"🔒"):(x.emoji||"★"),letra=bloq&&x.secreta;
    const holo=r==="mitica";
    const frame=holo?`<linearGradient id="${k}f" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff7ae6"/><stop offset=".25" stop-color="#ffe27a"/><stop offset=".5" stop-color="#7affc8"/><stop offset=".75" stop-color="#7ab8ff"/><stop offset="1" stop-color="#c07aff"/></linearGradient>`
      :`<linearGradient id="${k}f" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="${C.f[0]}"/><stop offset=".5" stop-color="${C.f[1]}"/><stop offset="1" stop-color="${C.f[2]}"/></linearGradient>`;
    // adornos por raridade (atrás do hexágono)
    let atras="",frente="";
    if(r==="epica"||r==="lendaria"||r==="mitica"){ // asas laterais
      const a=r==="epica"?C.f[1]:r==="lendaria"?"#f0b429":`url(#${k}f)`;
      atras+=`<path d="M12 46 L-6 38 L2 52 L-8 56 L4 64 L-4 72 L12 74 Z" fill="${a}" opacity=".9"/><path d="M108 46 L126 38 L118 52 L128 56 L116 64 L124 72 L108 74 Z" fill="${a}" opacity=".9"/>`}
    if(r==="lendaria"||r==="mitica"){ // louros embaixo
      const l=r==="lendaria"?"#d99a00":"#9fffe0";
      for(let i=0;i<5;i++){const y=108-i*9,dx=18+i*6;atras+=`<ellipse cx="${60-dx}" cy="${y}" rx="7" ry="3.4" fill="${l}" transform="rotate(${-35+i*8} ${60-dx} ${y})"/><ellipse cx="${60+dx}" cy="${y}" rx="7" ry="3.4" fill="${l}" transform="rotate(${35-i*8} ${60+dx} ${y})"/>`}}
    if(r==="mitica")frente+=`<path d="M42 4 L48 -10 L54 0 L60 -14 L66 0 L72 -10 L78 4 Z" fill="url(#${k}f)" stroke="#fff" stroke-opacity=".7" stroke-width="1"/><circle cx="60" cy="-10" r="2.6" fill="#fff"/>`;
    if(r==="rara"||r==="epica"||r==="lendaria")frente+=`<path d="${estrela(60,112,8,3.4)}" fill="${r==="lendaria"?"#fff3a8":"#fff"}" stroke="${C.f[2]}" stroke-width="1"/>`;
    const estrelas=holo?Array.from({length:9},(_,i)=>`<circle cx="${30+((i*37)%60)}" cy="${34+((i*23)%52)}" r="${i%3?0.9:1.4}" fill="#fff" opacity="${.5+(i%3)*.2}"/>`).join(""):"";
    return `<svg class="cq-emb cq-${r}${bloq?" cq-bloq":""}" viewBox="-12 -16 144 146" width="${tam}" height="${Math.round(tam*146/144)}" aria-hidden="true" focusable="false">
      <defs>${frame}<linearGradient id="${k}m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.m[0]}"/><stop offset="1" stop-color="${C.m[1]}"/></linearGradient>
        <clipPath id="${k}c"><path d="${HEXI}"/></clipPath></defs>
      <g class="cq-adorno">${atras}</g>
      <path d="${HEX}" fill="url(#${k}f)"/>
      <path d="${HEX}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.5"/>
      <path d="${HEXI}" fill="url(#${k}m)"/>
      <g clip-path="url(#${k}c)">${estrelas}<path d="M22 38 L60 17 L60 60 Z" fill="#fff" opacity=".10"/><path d="M98 82 L60 103 L60 60 Z" fill="#000" opacity=".16"/>
        <rect class="cq-brilho" x="-60" y="0" width="26" height="130" fill="#fff" opacity=".35" transform="skewX(-20)"/></g>
      <path d="${HEXI}" fill="none" stroke="${holo?"#fff":C.f[0]}" stroke-opacity=".5" stroke-width="1.2"/>
      <text x="60" y="${letra?73:74}" text-anchor="middle" font-size="${letra?40:36}" font-weight="800" font-family="Baloo 2,Inter,sans-serif" fill="${letra?"#fff":"#000"}">${esc(centro)}</text>
      ${frente}</svg>`}

  // ---------- marcas de exploração (meme assistido, verbete lido, ano, perfil, 404, segredo) ----------
  const MARCADAS=new Set(),ESPERA=[];
  try{(JSON.parse(sessionStorage.getItem("ns_cq_marcas")||"[]")).forEach(x=>MARCADAS.add(x))}catch(e){}
  function guardar(){try{sessionStorage.setItem("ns_cq_marcas",JSON.stringify([...MARCADAS].slice(-600)))}catch(e){}}
  async function evento(tipo,ref){ref=ref==null?tipo:String(ref);const ch=tipo+":"+ref;if(MARCADAS.has(ch))return;
    if(!window.Api||!Api.conquistaEvento)return;
    if(!logado()){if(ESPERA.length<50&&!ESPERA.includes(ch))ESPERA.push(ch);return}
    MARCADAS.add(ch);guardar();
    try{const r=await Api.conquistaEvento(tipo,ref,{silencioso:true});if(r&&r.nova)agendar(1500)}catch(e){if(!(e&&e.status===429))MARCADAS.delete(ch)}}
  // a sessão chega depois: solta as marcas que estavam esperando
  setInterval(()=>{if(ESPERA.length&&logado())ESPERA.splice(0).forEach(ch=>{const i=ch.indexOf(":");evento(ch.slice(0,i),ch.slice(i+1))})},1500);
  // código secreto dos videogames: ↑ ↑ ↓ ↓ ← → ← → B A
  (()=>{const K=["arrowup","arrowup","arrowdown","arrowdown","arrowleft","arrowright","arrowleft","arrowright","b","a"];let i=0;
    document.addEventListener("keydown",e=>{const t=e.target;if(t&&(t.isContentEditable||/^(input|textarea|select)$/i.test(t.tagName)))return;
      const k=String(e.key||"").toLowerCase();i=k===K[i]?i+1:(k===K[0]?1:0);if(i===K.length){i=0;evento("konami","konami");som("conquistaPassa")}})})();

  // ---------- fila de celebração ----------
  const FILA=[],VISTAS=new Set();let tocando=false,tAg=0,ULTIMO=null;
  const ocupado=()=>!!document.querySelector("#modal.open,dialog[open]:not(.cq-dlg):not(.cq-zoom),.mbox.pa-on,.vw-open");
  async function verificar(){
    if(!window.Api||!Api.conquistas||!logado())return null;
    let r;try{r=await Api.conquistas({silencioso:true})}catch(e){return null}
    ULTIMO=r;
    const novas=(r.nao_vistas||[]).map(id=>r.itens.find(x=>x.id===id)).filter(x=>x&&!FILA.some(f=>f.id===x.id)&&!VISTAS.has(x.id));
    if(novas.length){FILA.push(...novas);FILA.sort((a,b)=>RAR.indexOf(a.raridade)-RAR.indexOf(b.raridade));tocar()}
    return r}
  function agendar(ms){clearTimeout(tAg);tAg=setTimeout(verificar,ms==null?1200:ms)}
  function marcar(id){VISTAS.add(id);try{Api.conquistasVistas([id],{silencioso:true}).catch(()=>{})}catch(e){}}
  const grande=x=>RAR.indexOf(x.raridade)>=2;
  function tocar(){if(tocando||!FILA.length)return;const x=FILA[0];
    if(document.hidden||(grande(x)&&ocupado())){setTimeout(tocar,700);return}
    tocando=true;FILA.shift();(grande(x)?cena:aviso)(x)}
  function proxima(){tocando=false;if(FILA.length)setTimeout(tocar,250)}

  // comum e rara: aviso que desce no topo
  function aviso(x){const r=rarOk(x.raridade);marcar(x.id);
    let host=document.getElementById("cqAvisos");if(!host){host=document.createElement("div");host.id="cqAvisos";host.className="cq-avisos";host.setAttribute("aria-live","polite");document.body.appendChild(host)}
    const a=document.createElement("a");a.className="cq-aviso cq-av-"+r;a.href="perfil.html#conquistas";
    a.innerHTML=`<span class="cq-av-e">${emblema(x,{tam:58})}</span><span class="cq-av-t"><small>Conquista desbloqueada · ${esc(NOME_RAR[r])}</small><b>${esc(x.nome)}</b><span>${esc(x.desc)}</span></span>`;
    host.appendChild(a);requestAnimationFrame(()=>a.classList.add("on"));som("conquista",r);
    const dur=r==="rara"?5600:4600;
    const sai=()=>{a.classList.add("sai");setTimeout(()=>a.remove(),reduz()?0:420)};
    let t=setTimeout(sai,dur);a.addEventListener("mouseenter",()=>clearTimeout(t));a.addEventListener("mouseleave",()=>{t=setTimeout(sai,1800)});
    setTimeout(proxima,reduz()?600:1300)}

  function particulas(host,r){if(reduz())return;
    const cores={epica:["#b77bff","#e3c8ff","#ffffff","#7ab8ff"],lendaria:["#ffd23f","#fff3b0","#ff9f1c","#ffffff"],mitica:["#ff7ae6","#ffe27a","#7affc8","#7ab8ff","#c07aff","#ffffff"]}[r];
    const n={epica:40,lendaria:70,mitica:110}[r];
    for(let i=0;i<n;i++){const c=document.createElement("i");const sobe=r==="lendaria"&&i%2;
      c.className=sobe?"cq-brasa":"cq-conf";
      c.style.cssText=`left:${Math.random()*100}%;background:${cores[i%cores.length]};--r:${Math.random()*720-360}deg;--x:${Math.random()*160-80}px;animation-delay:${.35+Math.random()*1.1}s;animation-duration:${2.4+Math.random()*1.8}s;width:${sobe?4:6+Math.random()*6}px;height:${sobe?4:8+Math.random()*8}px`;
      host.appendChild(c)}}

  // épica, lendária e mítica: cena em tela cheia
  function cena(x){const r=rarOk(x.raridade),ant=document.activeElement,resto=FILA.filter(grande).length;
    const ov=document.createElement("div");ov.className="cq-ov cq-ov-"+r;ov.setAttribute("role","dialog");ov.setAttribute("aria-modal","true");ov.setAttribute("aria-labelledby","cqT");ov.setAttribute("aria-describedby","cqD");
    const rot={epica:"Conquista épica desbloqueada!",lendaria:"Conquista lendária desbloqueada!",mitica:"Conquista mítica desbloqueada!"}[r];
    ov.innerHTML=`<div class="cq-fundo" aria-hidden="true"></div><div class="cq-raios" aria-hidden="true"></div><div class="cq-onda" aria-hidden="true"></div><div class="cq-flash" aria-hidden="true"></div>
      <div class="cq-cena"><div class="cq-palco">${r==="mitica"?`<span class="cq-orb" aria-hidden="true"><i></i><i></i><i></i><i></i></span>`:""}${emblema(x,{tam:180})}</div>
        <div class="cq-tx"><p class="cq-rot">${x.secreta?"Segredo descoberto! · ":""}${esc(rot)}</p>
          <h2 id="cqT" class="cq-nome">${esc(x.nome)}</h2><p id="cqD" class="cq-desc">${esc(x.desc)}</p>
          <p class="cq-meta"><span class="cq-pill cq-pill-${r}">${esc(NOME_RAR[r])}</span><span>${esc(GRUPO[x.grupo]||"")}</span>${typeof x.pct==="number"&&x.pct>0&&x.pct<100?`<span>${String(x.pct).replace(".",",")}% dos colecionadores têm</span>`:""}</p>
          <div class="cq-bts"><button type="button" class="cq-bt pri" data-a="ok">${resto?`Próxima (${resto})`:"Continuar"}</button>
            <a class="cq-bt" href="perfil.html#conquistas" data-a="perfil">Ver minhas conquistas</a>${resto?`<button type="button" class="cq-bt gh" data-a="todas">Pular todas</button>`:""}</div>
          ${x.meme?`<a class="cq-meme" href="memepedia.html#${encodeURIComponent(x.meme)}">De onde vem esse nome? Ver na Memepédia</a>`:""}</div></div>`;
    document.body.appendChild(ov);document.documentElement.classList.add("cq-trava");
    particulas(ov,r);marcar(x.id);som("conquista",r);
    requestAnimationFrame(()=>ov.classList.add("on"));
    const bt=ov.querySelector('[data-a="ok"]');setTimeout(()=>bt.focus({preventScroll:true}),reduz()?0:900);
    function fechar(todas){document.removeEventListener("keydown",tecla,true);ov.classList.add("sai");
      if(todas)FILA.splice(0).forEach(f=>marcar(f.id));
      setTimeout(()=>{ov.remove();document.documentElement.classList.remove("cq-trava");if(!FILA.length&&ant&&ant.focus&&ant.isConnected)try{ant.focus({preventScroll:true})}catch(e){}proxima()},reduz()?0:300)}
    function tecla(e){if(e.key==="Escape"){e.preventDefault();fechar(true)}else if(e.key==="Tab"){const f=[...ov.querySelectorAll("button,a")];const i=f.indexOf(document.activeElement);
      if(e.shiftKey&&i<=0){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&i===f.length-1){e.preventDefault();f[0].focus()}}}
    document.addEventListener("keydown",tecla,true);
    ov.addEventListener("click",e=>{const a=e.target.closest("[data-a]");if(!a)return;
      if(a.dataset.a==="ok")fechar(false);else if(a.dataset.a==="todas")fechar(true);
      else if(a.dataset.a==="perfil"&&/perfil\.html/.test(location.pathname)&&window.abrirMinhasConquistas){e.preventDefault();fechar(true);setTimeout(()=>abrirMinhasConquistas(),320)}});
  }

  // ---------- anel de progresso ----------
  function anel(ganhas,total,tam){const p=total?ganhas/total:0,R=42,L=2*Math.PI*R,k="cqa"+(++uid);
    return `<svg class="cq-anel" viewBox="0 0 100 100" width="${tam}" height="${tam}" role="img" aria-label="${ganhas} de ${total} conquistas">
      <defs><linearGradient id="${k}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd23f"/><stop offset=".5" stop-color="#ff7ae6"/><stop offset="1" stop-color="#4aa3ff"/></linearGradient></defs>
      <circle cx="50" cy="50" r="${R}" fill="none" stroke="currentColor" stroke-opacity=".14" stroke-width="9"/>
      <circle cx="50" cy="50" r="${R}" fill="none" stroke="url(#${k})" stroke-width="9" stroke-linecap="round" stroke-dasharray="${(L*p).toFixed(1)} ${L.toFixed(1)}" transform="rotate(-90 50 50)"/>
      ${tam<80 /* anel pequeno: só o troféu no meio; o número fica no contador do título, legível */
        ?`<text x="50" y="63" text-anchor="middle" font-size="40" aria-hidden="true">🏆</text>`
        :`<text x="50" y="50" text-anchor="middle" font-size="27" font-weight="800" font-family="Baloo 2,Inter,sans-serif" fill="currentColor">${ganhas}</text>
      <text x="50" y="69" text-anchor="middle" font-size="${Math.ceil(12.5*100/tam)}" font-weight="600" font-family="Inter,sans-serif" fill="currentColor">de ${total}</text>`}</svg>`}

  // ---------- vitrine do perfil (embaixo da patente, em todos os visuais) ----------
  // cada visual do perfil fala do seu jeito: título, contador e "ver todas" no idioma da rede (o estilo fica no CSS)
  const VOZ={
    homepage:{t:"★ Minhas Conquistas ★",v:"Clique aqui!"},icq:{t:"Conquistas",v:"Ver todas"},orkut:{t:"conquistas",v:"ver todas"},
    fotolog:{t:"conquistas",v:"ver todas »"},msn:{t:"Conquistas",v:"Ver todas"},twitter:{t:"Conquistas",v:"ver todas"},
    facebook:{t:"Conquistas",v:"Ver todas"},ask:{t:"Conquistas",v:"Ver todas"},vine:{t:"Conquistas",v:"Ver todas"},
    instagram:{t:"Conquistas",v:"Ver todas"},batepapo:{t:"Conquistas",v:"ver todas"},winamp:{t:"CONQUISTAS.M3U",v:"▶ PLAY"},
    kazaa:{t:"Conquistas",v:"Abrir pasta"},flogao:{t:"conquistas",v:"ver todas"},myspace:{t:"Conquistas",v:"[ver todas]"},
    blog:{t:"Minhas conquistas",v:"Ver todas »"},tumblr:{t:"conquistas",v:"ver todas"},pinterest:{t:"Pasta: Conquistas",v:"Ver pasta"}};
  function vitrineHTML(cq,eu,o){o=o||{};if(!cq||!cq.itens)return "";
    const por=new Map(cq.itens.map(x=>[x.id,x])),dest=(cq.destaque||[]).map(id=>por.get(id)).filter(Boolean);
    const cont={};cq.itens.forEach(x=>{if(x.ganha_em)cont[x.raridade]=(cont[x.raridade]||0)+1});
    const voz=VOZ[o.layout]||{t:"Conquistas",v:"Ver todas ›"};
    // a caixa toda abre a lista; cada emblema abre o detalhe ampliado da conquista
    return `<div class="cq-vit"><div class="cq-vit-bt" data-cq-todas>
      <button type="button" class="cq-vit-topo" data-cq-todas aria-label="Conquistas: ${cq.ganhas} de ${cq.total}. Ver todas"><b class="cq-vit-tit">${esc(voz.t)}</b><span class="cq-vit-n">${cq.ganhas}/${cq.total}</span><span class="cq-vit-ver">${esc(voz.v)}</span></button>
      <span class="cq-vit-corpo"><span class="cq-vit-anel">${anel(cq.ganhas,cq.total,52)}</span>
        ${cq.ganhas?`<span class="cq-vit-m">${dest.map(x=>`<button type="button" class="cq-vit-i" data-cq-ver="${esc(x.id)}" title="${esc(x.nome)} (${esc(NOME_RAR[rarOk(x.raridade)])})" aria-label="Ver a conquista ${esc(x.nome)}">${emblema(x,{tam:44})}</button>`).join("")}</span>`
          :`<span class="cq-vit-v">${eu?"Abra pacotes, explore o museu e participe para desbloquear a primeira!":"Ainda sem conquistas."}</span>`}</span>
      ${cq.ganhas?`<span class="cq-vit-r">${RAR.slice().reverse().filter(r=>cont[r]).map(r=>`<span><i class="cq-dot cq-dot-${r}"></i>${cont[r]} ${esc(plural(NOME_RAR[r].toLowerCase(),cont[r]))}</span>`).join("")}</span>`:""}</div></div>`}

  // ---------- detalhe: a conquista "cresce" do lugar onde foi tocada até o meio da tela ----------
  function detalhe(x,origem){if(!x)return;const r=rarOk(x.raridade),g=!!x.ganha_em,pg=x.progresso;
    document.querySelector("dialog.cq-zoom")?.remove();
    const d=document.createElement("dialog");d.className="cq-zoom cq-zoom-"+r+(g?"":" bloq");d.setAttribute("aria-labelledby","cqZT");
    d.innerHTML=`<div class="cq-zoom-in"><button type="button" class="cq-x" data-x aria-label="Fechar">✕</button>
      <div class="cq-zoom-palco"><span class="cq-zoom-luz" aria-hidden="true"></span><span class="cq-zoom-e">${emblema(x,{tam:200,bloqueada:!g})}</span></div>
      <p class="cq-zoom-r"><span class="cq-pill cq-pill-${r}">${esc(NOME_RAR[r])}</span><span>${esc(GRUPO[x.grupo]||"")}</span></p>
      <h2 id="cqZT">${esc(x.nome)}</h2><p class="cq-zoom-d">${esc(x.desc)}</p>
      ${!g&&pg?`<div class="cq-zoom-pg"><span class="cq-barra" role="progressbar" aria-label="Progresso" aria-valuenow="${pg.atual}" aria-valuemin="0" aria-valuemax="${pg.meta}"><i style="width:${Math.max(2,Math.round(pg.atual/pg.meta*100))}%"></i></span><small>${pg.atual.toLocaleString("pt-BR")} de ${pg.meta.toLocaleString("pt-BR")}</small></div>`:""}
      <p class="cq-zoom-q">${g?`✓ Desbloqueada em ${esc(dataBR(x.ganha_em))}`:"🔒 Ainda bloqueada"}${typeof x.pct==="number"?(x.pct>0?` · ${String(x.pct).replace(".",",")}% dos colecionadores têm`:" · ninguém tem ainda"):""}</p>
      ${x.meme?`<a class="cq-bt" href="memepedia.html#${encodeURIComponent(x.meme)}">De onde vem o nome? Ver na Memepédia</a>`:""}</div>`;
    document.body.appendChild(d);d.showModal();som("conquistaPassa");
    // FLIP: o emblema sai do tamanho e da posição de onde foi tocado
    const alvo=d.querySelector(".cq-zoom-e"),caixa=d.querySelector(".cq-zoom-in");
    if(origem&&origem.getBoundingClientRect&&!reduz()){const a=origem.getBoundingClientRect(),b=alvo.getBoundingClientRect();
      if(a.width&&b.width){const sx=a.width/b.width,dx=(a.left+a.width/2)-(b.left+b.width/2),dy=(a.top+a.height/2)-(b.top+b.height/2);
        alvo.style.transform=`translate(${dx}px,${dy}px) scale(${sx})`;caixa.classList.add("entrando");
        requestAnimationFrame(()=>requestAnimationFrame(()=>{alvo.classList.add("voa");alvo.style.transform="";caixa.classList.remove("entrando")}))}}
    const fechar=()=>{if(!d.open)return;d.classList.add("sai");setTimeout(()=>d.close(),reduz()?0:180)};
    d.addEventListener("click",e=>{if(e.target===d||e.target.closest("[data-x]"))fechar()});
    d.addEventListener("cancel",e=>{e.preventDefault();fechar()});
    d.addEventListener("close",()=>{setTimeout(()=>d.remove(),30);if(origem&&origem.isConnected&&origem.focus)try{origem.focus({preventScroll:true})}catch(e){}});
    d.querySelector("[data-x]").focus({preventScroll:true})}

  // ---------- lista completa (diálogo) ----------
  // ícone de cada grupo e "moldura" de cada rede na lista completa (texto da barra de janela/site; sem logos)
  const IC_GRUPO={especial:"👑",album:"📒",trocas:"🔄",comunidade:"💬",exploracao:"🧭",frequencia:"📅",secretas:"🕵️"};
  const JANELA={homepage:a=>`conquistas.htm - Netscape Navigator`,icq:a=>`Conquistas de ${a} · Online`,msn:a=>`Conquistas — ${a} (Online)`,winamp:()=>`CONQUISTAS.M3U · PLAYLIST EDITOR`,
    kazaa:()=>`Meus arquivos compartilhados › Conquistas`,batepapo:a=>`Sala: Conquistas de ${a}`,orkut:a=>`Início › ${a} › conquistas`,fotolog:a=>`${a} › conquistas`,
    twitter:a=>`@${a} › Conquistas`,facebook:a=>`${a} › Conquistas`,ask:a=>`@${a} › Conquistas`,vine:a=>`${a} › Conquistas`,instagram:a=>`${a} · conquistas`,
    flogao:a=>`flog de ${a} › conquistas`,myspace:a=>`${a}'s Conquistas`,blog:a=>`Blog de ${a} › Conquistas`,tumblr:a=>`${a} › conquistas`,pinterest:a=>`${a} › Pasta: Conquistas`};
  function abrirLista(cq,o){o=o||{};if(!cq||!cq.itens)return;
    const eu=!!o.eu,max=3;let dest=(cq.destaque_escolhido?cq.destaque:[]).slice(0,max),filtro="todas";
    const lay=(o.layout||"").replace(/[^a-z]/g,""),apel=esc(o.apelido||"você");
    let d=document.querySelector("dialog.cq-dlg");if(d)d.remove();
    d=document.createElement("dialog");d.className="cq-dlg"+(lay?" cq-lay-"+lay:"");d.setAttribute("aria-labelledby","cqLT");
    const pct=cq.total?Math.round(cq.ganhas/cq.total*100):0;
    const cont={},tot={};cq.itens.forEach(x=>{const r=rarOk(x.raridade);tot[r]=(tot[r]||0)+1;if(x.ganha_em)cont[r]=(cont[r]||0)+1});
    const pctPg=x=>x.progresso&&x.progresso.meta?Math.min(1,x.progresso.atual/x.progresso.meta):0;
    let n=0;
    const card=x=>{const g=!!x.ganha_em,r=rarOk(x.raridade),pg=x.progresso;
      return `<li class="cq-card cq-c-${r}${g?" ganha":" bloq"}" data-g="${esc(x.grupo)}" style="--i:${Math.min(n++,18)}">
        <span class="cq-card-fita" aria-hidden="true">${esc(NOME_RAR[r])}</span>
        <button type="button" class="cq-card-e" data-cq-ver="${esc(x.id)}" aria-label="Ampliar ${esc(x.nome)}">${emblema(x,{tam:64,bloqueada:!g})}</button>
        <span class="cq-card-t"><span class="cq-card-r">${esc(NOME_RAR[r])}</span><b>${esc(x.nome)}</b><span class="cq-card-d">${esc(x.desc)}</span>
          ${!g&&pg?`<span class="cq-barra" role="progressbar" aria-label="Progresso" aria-valuenow="${pg.atual}" aria-valuemin="0" aria-valuemax="${pg.meta}"><i style="width:${Math.max(2,Math.round(pg.atual/pg.meta*100))}%"></i></span><small>${pg.atual.toLocaleString("pt-BR")} de ${pg.meta.toLocaleString("pt-BR")}</small>`:""}
          <small class="cq-card-q">${g?`✓ Desbloqueada em ${esc(dataBR(x.ganha_em))}`:"🔒 Bloqueada"}${typeof x.pct==="number"?(x.pct>0?` · ${String(x.pct).replace(".",",")}% têm`:" · ninguém tem ainda"):""}</small>
          ${g&&x.meme?`<a class="cq-card-m" href="memepedia.html#${encodeURIComponent(x.meme)}">Ver o meme na Memepédia</a>`:""}</span>
        ${eu&&g?`<button type="button" class="cq-est" data-est="${esc(x.id)}" aria-pressed="${dest.includes(x.id)}" title="Mostrar na vitrine do perfil">${dest.includes(x.id)?"★":"☆"}<span class="cq-sr">Destacar no perfil</span></button>`:""}</li>`};
    const ordenar=l=>l.slice().sort((a,b)=>(!!b.ganha_em-!!a.ganha_em)||RAR.indexOf(b.raridade)-RAR.indexOf(a.raridade));
    // "quase lá": as bloqueadas com mais progresso (só o dono vê progresso)
    const quase=cq.itens.filter(x=>!x.ganha_em&&pctPg(x)>0&&x.id!=="platina").sort((a,b)=>pctPg(b)-pctPg(a)).slice(0,3);
    const quaseHTML=()=>filtro!=="todas"||!quase.length?"":`<section class="cq-quase" aria-label="Quase lá"><h3><span aria-hidden="true">🔥</span> Quase lá</h3><ul>${quase.map(x=>{const p=Math.round(pctPg(x)*100);
      return `<li class="cq-c-${rarOk(x.raridade)}"><span class="cq-quase-e">${emblema(x,{tam:40,bloqueada:true})}</span><span class="cq-quase-t"><b>${esc(x.nome)}</b><span class="cq-barra" role="progressbar" aria-label="Progresso de ${esc(x.nome)}" aria-valuenow="${p}" aria-valuemin="0" aria-valuemax="100"><i style="width:${Math.max(3,p)}%"></i></span><small>${p}% · ${x.progresso.atual.toLocaleString("pt-BR")} de ${x.progresso.meta.toLocaleString("pt-BR")}</small></span></li>`}).join("")}</ul></section>`;
    const grupos=()=>{n=0;return quaseHTML()+ORDEM_GRUPO.filter(gk=>filtro==="todas"||filtro===gk).map(gk=>{const l=cq.itens.filter(x=>x.grupo===gk);if(!l.length)return "";const t=l.filter(x=>x.ganha_em).length;
      return `<section class="cq-gr"><h3><span class="cq-gr-ic" aria-hidden="true">${IC_GRUPO[gk]||"🏅"}</span><span class="cq-gr-n">${esc(GRUPO[gk])}</span><small>${t} de ${l.length}</small><span class="cq-gr-b" aria-hidden="true"><i style="width:${Math.round(t/l.length*100)}%"></i></span></h3><ul>${ordenar(l).map(card).join("")}</ul></section>`}).join("")};
    const abas=["todas",...ORDEM_GRUPO.filter(gk=>cq.itens.some(x=>x.grupo===gk))];
    // vitrine em destaque no cabeçalho: as escolhidas ou, sem escolha, as mais raras
    const vit=(dest.length?dest.map(id=>cq.itens.find(x=>x.id===id)).filter(Boolean):ordenar(cq.itens.filter(x=>x.ganha_em))).slice(0,3);
    // barra por raridade: cada fatia é do tamanho do total daquela raridade; o preenchido é o que já tem
    const rbar=`<span class="cq-rbar" aria-hidden="true">${RAR.slice().reverse().filter(r=>tot[r]).map(r=>`<span class="cq-rbar-s cq-c-${r}" style="flex:${tot[r]}"><i style="width:${Math.round((cont[r]||0)/tot[r]*100)}%"></i></span>`).join("")}</span>`;
    const jan=JANELA[lay]?JANELA[lay](apel):"";
    d.innerHTML=`<div class="cq-dlg-in">
      ${jan?`<div class="cq-jan"><span class="cq-jan-t">${jan}</span><span class="cq-jan-bts" aria-hidden="true"><i>_</i><i>□</i></span><button type="button" class="cq-jan-x" data-x aria-label="Fechar">✕</button></div>`:""}
      <header class="cq-dlg-h">
        <div class="cq-dlg-anel">${anel(cq.ganhas,cq.total,96)}</div>
        <div class="cq-dlg-tit"><h2 id="cqLT">${eu?"Minhas conquistas":`Conquistas de ${apel}`}</h2>
          <p><b>${pct}%</b> do museu completo${eu?` · <span id="cqDestN">${dest.length} de ${max} na vitrine</span>`:""}</p>
          ${rbar}
          <p class="cq-dlg-rar">${RAR.slice().reverse().map(r=>`<span class="cq-chip cq-chip-${r}"><i class="cq-dot cq-dot-${r}"></i>${cont[r]||0}/${tot[r]||0} ${esc(NOME_RAR[r])}</span>`).join("")}</p></div>
        ${vit.length?`<div class="cq-dlg-vit" role="group" aria-label="Em destaque"><span class="cq-dlg-vit-t">Em destaque</span><span class="cq-dlg-vit-m">${vit.map(x=>`<span title="${esc(x.nome)}">${emblema(x,{tam:58})}</span>`).join("")}</span></div>`:""}
        <button type="button" class="cq-x" data-x aria-label="Fechar">✕</button></header>
      <nav class="cq-abas" role="tablist" aria-label="Filtrar conquistas">${abas.map(a=>`<button type="button" role="tab" aria-selected="${a===filtro}" data-aba="${a}">${a==="todas"?"✨ Todas":`<span aria-hidden="true">${IC_GRUPO[a]||""}</span> ${esc(GRUPO[a])}`}</button>`).join("")}</nav>
      ${eu?`<p class="cq-dica">Toque na ☆ para escolher até ${max} conquistas para a vitrine. Sem escolha, aparecem as mais raras.</p>`:""}
      <div class="cq-grs">${grupos()}</div>
      ${eu?`<footer><span class="cq-msg" role="status" aria-live="polite"></span><button type="button" class="cq-bt pri" data-salvar>Salvar vitrine</button></footer>`:""}</div>`;
    document.body.appendChild(d);
    const msg=d.querySelector(".cq-msg"),nEl=d.querySelector("#cqDestN"),grs=d.querySelector(".cq-grs");
    d.addEventListener("click",async e=>{
      if(e.target===d||e.target.closest("[data-x]")){d.close();return}
      const zv=e.target.closest("[data-cq-ver]");if(zv){detalhe(cq.itens.find(x=>x.id===zv.dataset.cqVer),zv);return}
      const ab=e.target.closest("[data-aba]");
      if(ab){filtro=ab.dataset.aba;d.querySelectorAll("[data-aba]").forEach(b=>b.setAttribute("aria-selected",String(b===ab)));grs.innerHTML=grupos();grs.scrollTop=0;return}
      const b=e.target.closest("[data-est]");
      if(b){const id=b.dataset.est,on=dest.includes(id);
        if(!on&&dest.length>=max){msg.textContent=`Você já escolheu ${max}. Tire uma estrela antes.`;return}
        dest=on?dest.filter(x=>x!==id):dest.concat(id);b.setAttribute("aria-pressed",String(!on));b.firstChild.textContent=on?"☆":"★";
        if(nEl)nEl.textContent=`${dest.length} de ${max} na vitrine`;msg.textContent="";som("vitrine",dest.length);return}
      const s=e.target.closest("[data-salvar]");
      if(s){s.disabled=true;msg.textContent="Salvando…";
        try{await Api.conquistasDestaque(dest,{silencioso:true});msg.textContent="Vitrine salva!";som("conquistaPassa");if(o.aoSalvar)o.aoSalvar(dest);setTimeout(()=>d.open&&d.close(),500)}
        catch(err){msg.textContent=(err&&err.erro)||"Não deu para salvar agora.";s.disabled=false}}});
    d.addEventListener("close",()=>setTimeout(()=>d.remove(),50));
    d.showModal();const f=[...d.querySelectorAll("[data-x]")].find(b=>b.offsetParent);f&&f.focus({preventScroll:true})}

  // ---------- pergunta ao servidor depois das ações que podem dar conquista ----------
  function ligarApi(){if(!window.Api||Api.__conquistas)return;Api.__conquistas=true;
    ["visita","abrir","trocaAceitar","recadar","publicar","jujuba","perfil"].forEach(k=>{const f=Api[k];if(typeof f!=="function")return;
      Api[k]=function(){return f.apply(this,arguments).then(r=>{agendar(k==="visita"?1600:900);return r})}})}
  ligarApi();
  // a visita do dia pode ter saído antes deste arquivo carregar: confere uma vez quando a sessão estiver pronta
  (()=>{let n=0;const t=setInterval(()=>{if(logado()){clearInterval(t);agendar(1800)}else if(++n>40)clearInterval(t)},500)})();

  window.Conquistas={emblema,evento,verificar,agendar,vitrineHTML,abrirLista,detalhe,ultimo:()=>ULTIMO};
})();

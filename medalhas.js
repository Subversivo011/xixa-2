// Medalhas (conquistas) no site: desenho da medalha, celebração de "nova medalha" e a lista completa.
// O servidor decide quem ganha o quê (api/medalhas): aqui só desenhamos e tocamos a animação.
// - Depois de ações que podem dar medalha (visita do dia, abrir pacote, aceitar troca, recado, publicação, jujuba),
//   pergunta ao servidor (GET /api/medalhas). As que ainda não foram vistas entram numa fila e aparecem uma de cada vez.
// - Espera o pacote/diálogo aberto fechar antes de celebrar, para não cobrir a abertura de figurinhas.
// - Som pelo mesmo módulo do pacote (sons-pacote.js, respeita o 🔊 desligado). Sem animação com "reduzir movimento".
(function(){
  "use strict";
  const CORES={bronze:["#ffd8ae","#c27a3b","#6e3812"],prata:["#ffffff","#b3bfcc","#56616e"],ouro:["#fff3b0","#e8ab00","#7f5300"],lenda:["#f0e4ff","#9257ff","#35106e"]};
  const FITAS={"álbum":["#1597d3","#0b5f8a"],"trocas":["#22a06b","#11683f"],"comunidade":["#f08c00","#a35a00"],"frequência":["#e64980","#9c1f4f"],"secretas":["#6741d9","#3a1f8f"]};
  const NIVEL={bronze:"Bronze",prata:"Prata",ouro:"Ouro",lenda:"Lendária"};
  const GRUPOS=["álbum","trocas","comunidade","frequência","secretas"];
  const TIT_GRUPO={"álbum":"Álbum e pacotes","trocas":"Trocas","comunidade":"Comunidade","frequência":"Frequência","secretas":"Secretas"};
  const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const reduz=()=>{try{return matchMedia("(prefers-reduced-motion: reduce)").matches}catch(e){return false}};
  const som=(k,a)=>{try{if(window.SOM&&SOM[k])SOM[k](a)}catch(e){}};
  const dataBR=d=>{try{return new Date(d).toLocaleDateString("pt-BR",{day:"2-digit",month:"2-digit",year:"numeric"})}catch(e){return ""}};
  let uid=0;

  // ---------- a medalha (SVG próprio: fita do grupo + moeda do nível + emoji no centro) ----------
  function svg(m,o){o=o||{};const tam=o.tam||64,bloq=!!o.bloqueada,n=CORES[m.nivel]?m.nivel:"bronze",[c1,c2,c3]=CORES[n],[f1,f2]=FITAS[m.grupo]||FITAS["álbum"],g="mdg"+(++uid);
    const centro=bloq?(m.secreta?"?":"🔒"):(m.emoji||"★"),texto=bloq&&m.secreta;
    return `<svg class="md-svg md-${n}${bloq?" md-bloq":""}" viewBox="0 0 100 124" width="${tam}" height="${Math.round(tam*1.24)}" aria-hidden="true" focusable="false">
      <defs><radialGradient id="${g}" cx="34%" cy="30%" r="78%"><stop offset="0" stop-color="${c1}"/><stop offset=".55" stop-color="${c2}"/><stop offset="1" stop-color="${c3}"/></radialGradient></defs>
      <path d="M27 0h17l12 44H38z" fill="${f2}"/><path d="M56 0h17L62 44H44z" fill="${f1}"/><path d="M33 0h5l9 33-4 4z" fill="#fff" fill-opacity=".25"/>
      <circle cx="50" cy="80" r="41" fill="url(#${g})" stroke="${c3}" stroke-width="3"/>
      <circle cx="50" cy="80" r="32" fill="none" stroke="${c1}" stroke-opacity=".75" stroke-width="2" stroke-dasharray="3 4"/>
      <text x="50" y="${texto?92:91}" text-anchor="middle" font-size="${texto?36:31}" font-weight="800" font-family="Baloo 2,Inter,sans-serif" fill="${texto?c3:"#000"}">${esc(centro)}</text>
      <path class="md-luz" d="M25 66 Q33 47 55 44" stroke="#fff" stroke-opacity=".6" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`}

  // ---------- fila de celebração ----------
  const FILA=[],VISTAS=[];let tocando=false,tAg=0,ULTIMO=null;
  const logado=()=>typeof nsLogado==="function"&&nsLogado();
  // pacote abrindo, modal do álbum ou diálogo aberto: espera
  const ocupado=()=>!!document.querySelector("#modal.open,dialog[open]:not(.md-dlg),.mbox.pa-on");
  async function verificar(){
    if(!window.Api||!Api.medalhas||!logado())return null;
    let r;try{r=await Api.medalhas({silencioso:true})}catch(e){return null}
    ULTIMO=r;
    const novas=(r.nao_vistas||[]).map(id=>r.itens.find(x=>x.id===id)).filter(x=>x&&!FILA.some(f=>f.id===x.id)&&!VISTAS.includes(x.id));
    if(novas.length){FILA.push(...novas);tocar()}
    return r}
  function agendar(ms){clearTimeout(tAg);tAg=setTimeout(verificar,ms==null?1200:ms)}
  function tocar(){if(tocando||!FILA.length)return;if(ocupado()||document.hidden){setTimeout(tocar,700);return}tocando=true;mostrar()}
  function marcar(id){VISTAS.push(id);try{Api.medalhasVistas([id],{silencioso:true}).catch(()=>{})}catch(e){}}

  function confete(host,n,cores){if(reduz())return;for(let i=0;i<n;i++){const c=document.createElement("i");c.className="md-conf";
    c.style.cssText=`left:${Math.random()*100}%;background:${cores[i%cores.length]};--r:${Math.random()*720-360}deg;--x:${Math.random()*160-80}px;animation-delay:${Math.random()*.9}s;animation-duration:${2.2+Math.random()*1.6}s;width:${6+Math.random()*6}px;height:${8+Math.random()*8}px`;
    host.appendChild(c)}}

  function mostrar(){
    const m=FILA.shift();if(!m){tocando=false;return}
    const resto=FILA.length,n=CORES[m.nivel]?m.nivel:"bronze",ant=document.activeElement;
    const ov=document.createElement("div");ov.className="md-ov md-n-"+n;ov.setAttribute("role","dialog");ov.setAttribute("aria-modal","true");ov.setAttribute("aria-labelledby","mdT");ov.setAttribute("aria-describedby","mdD");
    ov.innerHTML=`<div class="md-cena"><div class="md-raios" aria-hidden="true"></div><div class="md-halo" aria-hidden="true"></div>
      <div class="md-moeda">${svg(m,{tam:150})}</div>
      <div class="md-tx"><p class="md-rot">${m.secreta?"Medalha secreta desbloqueada!":"Nova medalha!"}</p>
        <h2 id="mdT" class="md-nome">${esc(m.nome)}</h2><p id="mdD" class="md-desc">${esc(m.desc)}</p>
        <p class="md-nv"><span class="md-pill">${esc(NIVEL[n])}</span><span>${esc(TIT_GRUPO[m.grupo]||m.grupo)}</span></p>
        <div class="md-bts"><button type="button" class="md-bt pri" data-a="ok">${resto?`Próxima medalha (${resto})`:"Continuar"}</button>
          <a class="md-bt" href="perfil.html#medalhas" data-a="perfil">Ver no meu perfil</a>${resto?`<button type="button" class="md-bt gh" data-a="todas">Pular todas</button>`:""}</div>
        ${m.meme?`<a class="md-meme" href="memepedia.html#${encodeURIComponent(m.meme)}">De onde vem esse nome? Ver na Memepédia</a>`:""}</div></div>`;
    document.body.appendChild(ov);document.documentElement.classList.add("md-trava");
    const cores=[...CORES[n],...(FITAS[m.grupo]||FITAS["álbum"]),"#ffd23f","#ffffff"];
    confete(ov,n==="lenda"?90:n==="ouro"?70:45,cores);
    marcar(m.id);
    // som no momento em que a medalha "bate" (a animação de chegada dura ~0,45 s)
    som("medalha",n);
    requestAnimationFrame(()=>ov.classList.add("on"));
    const bt=ov.querySelector('[data-a="ok"]');setTimeout(()=>bt.focus({preventScroll:true}),reduz()?0:600);
    function fechar(todas){document.removeEventListener("keydown",tecla,true);ov.classList.add("sai");
      if(todas){FILA.splice(0).forEach(x=>marcar(x.id))}
      setTimeout(()=>{ov.remove();document.documentElement.classList.remove("md-trava");tocando=false;
        if(FILA.length){som("medalhaPassa");tocar()}else if(ant&&ant.focus&&ant.isConnected)try{ant.focus({preventScroll:true})}catch(e){}},reduz()?0:260)}
    function tecla(e){if(e.key==="Escape"){e.preventDefault();fechar(true)}else if(e.key==="Tab"){const f=[...ov.querySelectorAll("button,a")];const i=f.indexOf(document.activeElement);
      if(e.shiftKey&&i<=0){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&i===f.length-1){e.preventDefault();f[0].focus()}}}
    document.addEventListener("keydown",tecla,true);
    ov.addEventListener("click",e=>{const a=e.target.closest("[data-a]");if(!a)return;
      if(a.dataset.a==="ok")fechar(false);else if(a.dataset.a==="todas")fechar(true);
      else if(a.dataset.a==="perfil"){FILA.splice(0).forEach(x=>marcar(x.id));if(/perfil\.html/.test(location.pathname)){e.preventDefault();fechar(true);setTimeout(()=>{if(window.abrirMinhasMedalhas)abrirMinhasMedalhas()},300)}}});
  }

  // ---------- vitrine do perfil (fica embaixo da patente, em todos os visuais) ----------
  function vitrineHTML(md,eu){if(!md||!md.itens)return "";
    const por=new Map(md.itens.map(x=>[x.id,x])),dest=(md.destaque||[]).map(id=>por.get(id)).filter(Boolean);
    const vazio=!md.ganhas;
    return `<div class="md-vit"><button type="button" class="md-vit-bt" data-md-todas aria-label="Medalhas: ${md.ganhas} de ${md.total}. Ver todas as medalhas">
      <span class="md-vit-l"><b>Medalhas</b><small>${md.ganhas} de ${md.total}</small></span>
      <span class="md-vit-m">${vazio?`<span class="md-vit-v">${eu?"Abra pacotes, troque e participe para ganhar a primeira!":"Ainda sem medalhas."}</span>`:dest.map(x=>`<span class="md-vit-i" title="${esc(x.nome)}">${svg(x,{tam:40})}</span>`).join("")}</span>
      <span class="md-vit-ver" aria-hidden="true">Ver todas ›</span></button></div>`}

  // ---------- lista completa (diálogo): ganhas, bloqueadas, secretas; o dono escolhe até 3 para a vitrine ----------
  function abrirLista(md,o){o=o||{};if(!md||!md.itens)return;
    const eu=!!o.eu,max=3;let dest=(md.destaque_escolhido?md.destaque:[]).slice(0,max);
    let d=document.querySelector("dialog.md-dlg");if(d)d.remove();
    d=document.createElement("dialog");d.className="md-dlg";d.setAttribute("aria-labelledby","mdLT");
    const item=x=>{const g=!!x.ganha_em;return `<li class="md-it${g?" ganha":""}">
        <span class="md-it-s">${svg(x,{tam:56,bloqueada:!g})}</span>
        <span class="md-it-t"><b>${esc(x.nome)}</b><span>${esc(x.desc)}</span>
          <small>${g?`Ganha em ${esc(dataBR(x.ganha_em))}`:"Bloqueada"} · ${esc(NIVEL[x.nivel]||"")}${typeof x.pct==="number"?(x.pct>0?` · ${String(x.pct).replace(".",",")}% dos colecionadores têm`:" · ninguém tem ainda"):""}</small>
          ${g&&x.meme?`<a class="md-it-m" href="memepedia.html#${encodeURIComponent(x.meme)}">Ver o meme na Memepédia</a>`:""}</span>
        ${eu&&g?`<button type="button" class="md-est" data-est="${esc(x.id)}" aria-pressed="${dest.includes(x.id)}" title="Mostrar na vitrine do perfil">${dest.includes(x.id)?"★":"☆"}<span class="sr">Destacar no perfil</span></button>`:""}</li>`};
    const grupos=GRUPOS.map(gk=>{const l=md.itens.filter(x=>x.grupo===gk);if(!l.length)return "";const t=l.filter(x=>x.ganha_em).length;
      return `<section class="md-gr"><h3>${esc(TIT_GRUPO[gk])} <small>${t} de ${l.length}</small></h3><ul>${l.map(item).join("")}</ul></section>`}).join("");
    d.innerHTML=`<div class="md-dlg-in"><header><h2 id="mdLT">${eu?"Minhas medalhas":`Medalhas de ${esc(o.apelido||"")}`}</h2>
        <p class="md-dlg-n"><b>${md.ganhas}</b> de ${md.total} medalhas${eu?` · <span id="mdDestN">${dest.length} de ${max} na vitrine</span>`:""}</p>
        <button type="button" class="md-x" data-x aria-label="Fechar">✕</button></header>
      ${eu?`<p class="md-dica">Toque na estrela para escolher até ${max} medalhas para a vitrine do seu perfil. Sem escolha, aparecem as mais recentes.</p>`:""}
      <div class="md-grs">${grupos}</div>
      ${eu?`<footer><span class="md-msg" role="status" aria-live="polite"></span><button type="button" class="md-bt pri" data-salvar>Salvar vitrine</button></footer>`:""}</div>`;
    document.body.appendChild(d);
    const msg=d.querySelector(".md-msg"),nEl=d.querySelector("#mdDestN");
    d.addEventListener("click",async e=>{
      if(e.target===d||e.target.closest("[data-x]")){d.close();return}
      const b=e.target.closest("[data-est]");
      if(b){const id=b.dataset.est,on=dest.includes(id);
        if(!on&&dest.length>=max){msg.textContent=`Você já escolheu ${max}. Tire uma estrela antes.`;return}
        dest=on?dest.filter(x=>x!==id):dest.concat(id);b.setAttribute("aria-pressed",String(!on));b.firstChild.textContent=on?"☆":"★";
        if(nEl)nEl.textContent=`${dest.length} de ${max} na vitrine`;msg.textContent="";som("vitrine",dest.length);return}
      const s=e.target.closest("[data-salvar]");
      if(s){s.disabled=true;msg.textContent="Salvando…";
        try{await Api.medalhasDestaque(dest,{silencioso:true});msg.textContent="Vitrine salva!";som("medalhaPassa");if(o.aoSalvar)o.aoSalvar(dest);setTimeout(()=>d.open&&d.close(),500)}
        catch(err){msg.textContent=(err&&err.erro)||"Não deu para salvar agora.";s.disabled=false}}});
    d.addEventListener("close",()=>setTimeout(()=>d.remove(),50));
    d.showModal();
    const f=d.querySelector("[data-x]");f&&f.focus({preventScroll:true})}

  // ---------- pergunta ao servidor depois das ações que podem dar medalha ----------
  function ligarApi(){if(!window.Api||Api.__medalhas)return;Api.__medalhas=true;
    ["visita","abrir","trocaAceitar","recadar","publicar","jujuba"].forEach(k=>{const f=Api[k];if(typeof f!=="function")return;
      Api[k]=function(){return f.apply(this,arguments).then(r=>{agendar(k==="visita"?1600:900);return r})}})}
  ligarApi();

  window.Medalhas={svg,verificar,agendar,vitrineHTML,abrirLista,ultimo:()=>ULTIMO};
})();

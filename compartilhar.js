// Compartilhar como imagem (feito para o Discord): conquista ou figurinha vira uma arte PNG personalizável.
// A pessoa escolhe o layout (Cartão, Quadrado, Faixa), o fundo (Raridade, Céu do Não Salvo, Noite, Retrô) e o que aparece
// (apelido, gatinho, data, % de colecionadores, legenda própria). Depois: copiar a imagem (cola no Discord com Ctrl+V),
// baixar o PNG, mandar pelo compartilhar do celular (o app do Discord aparece na lista) ou copiar um texto com o link.
// Tudo é desenhado num <canvas> no próprio navegador (nada vai para o servidor). Carregado sob demanda.
(function(){
  "use strict";
  if(window.Compartilhar)return;
  const PREF_K="ns_share_pref";
  const LAYOUTS={cartao:{n:"Cartão",w:1200,h:630,d:"Bom para o chat do Discord"},quadrado:{n:"Quadrado",w:1080,h:1080,d:"Bom para avatar e post"},faixa:{n:"Faixa",w:1500,h:500,d:"Banner largo e compacto"}};
  const FUNDOS={raridade:"Cor da raridade",ceu:"Céu do Não Salvo",noite:"Noite",retro:"Retrô (anos 90)"};
  const COR_CQ={comum:"#9fb0c8",rara:"#4aa3ff",epica:"#b07cff",lendaria:"#ffc83d",mitica:"#ff7ae6"};
  const NOME_CQ={comum:"Comum",rara:"Rara",epica:"Épica",lendaria:"Lendária",mitica:"Mítica"};
  const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const pref=()=>{try{return Object.assign({layout:"cartao",fundo:"raridade",apelido:true,gato:true,data:true,pct:true},JSON.parse(localStorage.getItem(PREF_K)||"{}"))}catch(e){return {layout:"cartao",fundo:"raridade",apelido:true,gato:true,data:true,pct:true}}};
  const salvarPref=p=>{try{const {legenda,...r}=p;localStorage.setItem(PREF_K,JSON.stringify(r))}catch(e){}};
  const hex2rgb=h=>{h=String(h).trim().replace("#","");if(h.length===3)h=h.split("").map(c=>c+c).join("");const n=parseInt(h,16);return [n>>16&255,n>>8&255,n&255]};
  const mix=(a,b,t)=>{const x=hex2rgb(a),y=hex2rgb(b);return "#"+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,"0")).join("")};
  const lum=h=>{const [r,g,b]=hex2rgb(h).map(v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*r+.7152*g+.0722*b};
  const svgImg=(svg)=>new Promise(ok=>{const s=svg.replace(/^<svg(?![^>]*xmlns=)/,'<svg xmlns="http://www.w3.org/2000/svg"');const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(s)});
  const urlImg=(u)=>new Promise(ok=>{if(!u)return ok(null);const i=new Image();i.crossOrigin="anonymous";i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=u});
  async function imgSegura(u){ // imagem que pode ir para o canvas sem travar a exportação (mesmo site ou com CORS)
    if(!u)return null;const i=await urlImg(u);if(!i)return null;
    try{const c=document.createElement("canvas");c.width=c.height=2;const x=c.getContext("2d");x.drawImage(i,0,0,2,2);x.getImageData(0,0,1,1);return i}catch(e){return null}}
  const fontes=async()=>{try{await Promise.all(['800 40px "Baloo 2"','700 20px Inter','500 20px Inter','800 20px Inter'].map(f=>document.fonts.load(f)));}catch(e){}};
  function quebrar(ctx,txt,max,linhas){const ps=String(txt||"").split(/\s+/).filter(Boolean),out=[];let l="";
    for(const p of ps){const t=l?l+" "+p:p;if(ctx.measureText(t).width<=max)l=t;else{if(l)out.push(l);l=p;if(out.length===linhas)break}}
    if(out.length<linhas&&l)out.push(l);
    if(out.length===linhas&&ps.join(" ")!==out.join(" ")){let u=out[linhas-1];while(u&&ctx.measureText(u+"…").width>max)u=u.slice(0,-1);out[linhas-1]=u.replace(/[\s,.;:]+$/,"")+"…"}
    return out}
  function rr(ctx,x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}

  // ---------- fundo ----------
  function fundo(ctx,W,H,f,cor,arq){
    if(f==="retro"){ctx.fillStyle="#008080";ctx.fillRect(0,0,W,H);
      // janelinha do Windows 95 por trás de tudo
      const m=Math.round(Math.min(W,H)*.045);ctx.fillStyle="#c0c0c0";ctx.fillRect(m,m,W-2*m,H-2*m);
      ctx.fillStyle="#fff";ctx.fillRect(m,m,W-2*m,3);ctx.fillRect(m,m,3,H-2*m);ctx.fillStyle="#404040";ctx.fillRect(m,H-m-3,W-2*m,3);ctx.fillRect(W-m-3,m,3,H-2*m);
      const g=ctx.createLinearGradient(m,0,W-m,0);g.addColorStop(0,"#000080");g.addColorStop(1,"#1084d0");ctx.fillStyle=g;ctx.fillRect(m+6,m+6,W-2*m-12,Math.round(H*.06)+10);
      ctx.fillStyle="#fff";ctx.font=`700 ${Math.round(H*.035)+6}px Tahoma, Verdana, sans-serif`;ctx.textBaseline="middle";ctx.fillText(arq||"conquista.exe",m+18,m+11+Math.round(H*.03));
      ["_","□","×"].forEach((t,i)=>{const b=Math.round(H*.05),x=W-m-14-(3-i)*(b+4),y=m+10;ctx.fillStyle="#c0c0c0";ctx.fillRect(x,y,b,b);ctx.fillStyle="#000";ctx.textAlign="center";ctx.fillText(t,x+b/2,y+b/2);ctx.textAlign="left"});
      ctx.textBaseline="alphabetic";return {txt:"#000",sub:"#202020",fx:m+20,fy:m+Math.round(H*.06)+28}}
    let a,b;
    if(f==="ceu"){a="#0a6a9a";b="#25aae3"}else if(f==="noite"){a="#0b1020";b="#1d2550"}else{a=mix(cor,"#05060c",.72);b=mix(cor,"#05060c",.38)}
    const g=ctx.createLinearGradient(0,0,W,H);g.addColorStop(0,a);g.addColorStop(1,b);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    // raios girando a partir do centro do destaque
    ctx.save();ctx.translate(W*.28,H*.5);ctx.fillStyle=f==="noite"?"#ffffff08":"#ffffff10";
    for(let i=0;i<24;i++){ctx.rotate(Math.PI/12);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.max(W,H)*1.4,-Math.max(W,H)*.09);ctx.lineTo(Math.max(W,H)*1.4,Math.max(W,H)*.09);ctx.fill()}
    ctx.restore();
    if(f==="noite"){for(let i=0;i<90;i++){const x=(i*397)%W,y=(i*211)%H,r=i%7===0?2.2:1.1;ctx.fillStyle=`rgba(255,255,255,${.25+(i%5)*.12})`;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()}}
    return {txt:"#fff",sub:"#ffffffdd",fx:0,fy:0}}

  // ---------- figurinha desenhada (moldura da raridade, arte, nome) ----------
  async function carta(ctx,x,y,w,h,c){
    const rc=c.corRar||"#9fb0c8";
    ctx.save();ctx.shadowColor=rc+"aa";ctx.shadowBlur=w*.12;rr(ctx,x,y,w,h,w*.07);
    const gb=ctx.createLinearGradient(x,y,x+w,y+h);gb.addColorStop(0,mix(rc,"#fff",.35));gb.addColorStop(.5,rc);gb.addColorStop(1,mix(rc,"#000",.35));ctx.fillStyle=gb;ctx.fill();ctx.restore();
    const p=w*.05,ax=x+p,ay=y+p+h*.07,aw=w-2*p,ah=h*.62;
    ctx.fillStyle="#fff";rr(ctx,x+p*.6,y+p*.6,w-p*1.2,h-p*1.2,w*.05);ctx.fill();
    const bg=c.bg||["#334","#112"];const ga=ctx.createLinearGradient(ax,ay,ax+aw,ay+ah);ga.addColorStop(0,bg[0]);ga.addColorStop(1,bg[1]);
    ctx.save();rr(ctx,ax,ay,aw,ah,w*.03);ctx.clip();ctx.fillStyle=ga;ctx.fillRect(ax,ay,aw,ah);
    const im=await imgSegura(c.img);
    if(im){const s=Math.max(aw/im.width,ah/im.height),iw=im.width*s,ih=im.height*s;ctx.drawImage(im,ax+(aw-iw)/2,ay+(ah-ih)/2,iw,ih)}
    else{ctx.fillStyle="#ffffffcc";ctx.font=`800 ${Math.round(ah*.42)}px "Baloo 2", Inter, sans-serif`;ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(String(+c.num||"?"),ax+aw/2,ay+ah/2);ctx.textAlign="left";ctx.textBaseline="alphabetic"}
    ctx.restore();
    ctx.fillStyle="#111";ctx.font=`800 ${Math.round(h*.045)}px Inter, sans-serif`;ctx.fillText("Nº "+c.num,ax,y+p+h*.05);
    ctx.textAlign="right";ctx.fillStyle=mix(rc,"#000",.45);ctx.fillText(String(c.raridade||"").toUpperCase(),ax+aw,y+p+h*.05);ctx.textAlign="left";
    ctx.fillStyle="#111";ctx.font=`800 ${Math.round(h*.06)}px "Baloo 2", Inter, sans-serif`;
    quebrar(ctx,c.nome,aw,2).forEach((l,i)=>ctx.fillText(l,ax,ay+ah+h*.09+i*h*.065));
    ctx.fillStyle="#555";ctx.font=`600 ${Math.round(h*.035)}px Inter, sans-serif`;ctx.fillText(quebrar(ctx,c.colecao||"",aw,1)[0]||"",ax,y+h-p*1.6)}

  // ---------- a arte inteira ----------
  // os textos são medidos antes de desenhar: o bloco fica centralizado na área livre e encolhe se não couber
  function blocos(ctx,d,o,tw,S,F,cor,retro){
    const ehCarta=d.tipo==="figurinha",B=[];
    const kick=ehCarta?`FIGURINHA Nº ${d.num} · ${String(d.raridade||"").toUpperCase()}`:`CONQUISTA DESBLOQUEADA · ${String(d.raridade||"").toUpperCase()}`;
    const corK=retro?"#000080":mix(cor,"#fff",o.fundo==="raridade"?.55:.6);
    const add=(font,color,txt,max,lh,gap)=>{ctx.font=font;const L=quebrar(ctx,txt,tw,max);if(L.length)B.push({font,color,L,lh,gap})};
    add(`800 ${Math.round(S*.04)}px Inter, sans-serif`,corK,kick,1,S*.05,0);
    add(`800 ${Math.round(S*.1)}px "Baloo 2", Inter, sans-serif`,F.txt,d.titulo,2,S*.098,S*.012);
    if(d.desc)add(`500 ${Math.round(S*.044)}px Inter, sans-serif`,F.sub,d.desc,2,S*.058,S*.016);
    if(o.legenda&&o.legenda.trim())add(`italic 600 ${Math.round(S*.046)}px Inter, sans-serif`,F.txt,"“"+o.legenda.trim()+"”",2,S*.06,S*.022);
    const meta=[o.data&&d.data,o.pct&&d.pct].filter(Boolean);
    meta.forEach((m,i)=>add(`700 ${Math.round(S*.036)}px Inter, sans-serif`,F.sub,m,1,S*.048,i?0:S*.026));
    const h=B.reduce((t,b)=>t+b.gap+b.L.length*b.lh,0);return {B,h}}
  function escrever(ctx,B,x,y,cent){ctx.textAlign=cent?"center":"left";ctx.textBaseline="alphabetic";
    for(const b of B){y+=b.gap;ctx.font=b.font;ctx.fillStyle=b.color;for(const l of b.L){y+=b.lh;ctx.fillText(l,x,y-b.lh*.22)}}ctx.textAlign="left"}
  async function desenhar(cv,d,o){
    const L=LAYOUTS[o.layout]||LAYOUTS.cartao,W=L.w,H=L.h;cv.width=W;cv.height=H;const ctx=cv.getContext("2d");await fontes();
    const cor=d.cor||"#4aa3ff",F=fundo(ctx,W,H,o.fundo,cor,d.tipo==="figurinha"?"figurinha.exe":"conquista.exe"),retro=o.fundo==="retro",ehCarta=d.tipo==="figurinha";
    const S=o.layout==="quadrado"?W*.86:o.layout==="faixa"?H*1.3:H; // escala dos textos
    const pad=Math.round(Math.min(W,H)*.06),fr=Math.round(S*.038),rodH=Math.round(S*.1); // rodapé (gatinho, apelido e marca)
    const topo=(retro?F.fy:0)+pad*.6,base=H-(retro?F.fx:0)-pad-rodH; // área livre entre o topo e o rodapé
    let hx,hy,hs,tx,tw,cent=false,T;
    if(o.layout==="quadrado"){tw=W*.8;tx=W/2;cent=true;
      let k=1;for(;;){T=blocos(ctx,d,o,tw,S*k,F,cor,retro);hs=Math.min(H*.42,base-topo-T.h-pad*.6);if(hs>=H*.26||k<.7)break;k-=.06}
      hs=Math.max(hs,H*.22);const tot=hs+pad*.6+T.h,y0=topo+(base-topo-tot)/2;hx=(W-hs)/2;hy=y0;T.y=y0+hs+pad*.6}
    else{const fx=retro?F.fx:0;hs=Math.min(base-topo,o.layout==="faixa"?H*.74:H*.64);hx=fx+pad*(o.layout==="faixa"?.9:1.1);hy=topo+(base-topo-hs)/2;
      tx=hx+hs+pad*(o.layout==="faixa"?1:1.1);tw=W-tx-pad-fx;
      let k=1;for(;;){T=blocos(ctx,d,o,tw,S*k,F,cor,retro);if(T.h<=base-topo||k<.6)break;k-=.06}
      T.y=topo+(base-topo-T.h)/2}
    // brilho atrás do destaque
    if(!retro){const r=ctx.createRadialGradient(hx+hs/2,hy+hs/2,hs*.1,hx+hs/2,hy+hs/2,hs*.75);r.addColorStop(0,cor+"77");r.addColorStop(1,cor+"00");ctx.fillStyle=r;ctx.fillRect(hx-hs,hy-hs,hs*3,hs*3)}
    if(ehCarta){const cw=hs*.74;await carta(ctx,hx+(hs-cw)/2,hy,cw,hs,d)}
    else{const im=await svgImg(d.emblema||"");if(im){ctx.save();if(!retro){ctx.shadowColor=cor;ctx.shadowBlur=hs*.12}const eh=hs,ew=hs*148/150;ctx.drawImage(im,hx+(hs-ew)/2,hy,ew,eh);ctx.restore()}}
    escrever(ctx,T.B,tx,T.y,cent);
    // rodapé: gatinho + apelido e a marca do site
    const fx=retro?F.fx:0,rodY=H-fx-pad-(retro?6:0);let rx=fx+pad;
    if(o.gato&&d.gato){const g=await svgImg(d.gato);if(g){const sz=Math.round(fr*2.2);ctx.save();ctx.beginPath();ctx.arc(rx+sz/2,rodY-sz/2+fr*.3,sz/2,0,7);ctx.clip();ctx.drawImage(g,rx,rodY-sz+fr*.3,sz,sz);ctx.restore();rx+=sz+fr*.5}}
    if(o.apelido&&d.apelido){ctx.fillStyle=F.txt;ctx.font=`800 ${fr}px Inter, sans-serif`;ctx.fillText(d.apelido,rx,rodY)}
    const marca="naosalvo.fishlab.com.br";ctx.font=`800 ${fr}px Inter, sans-serif`;const mw=ctx.measureText(marca).width;
    const logo=await imgSegura("/avatar-ns.png");const ls=Math.round(fr*1.6),mx=W-fx-pad-mw;
    if(logo)ctx.drawImage(logo,mx-ls-fr*.4,rodY-ls+fr*.3,ls,ls);
    ctx.fillStyle=retro?"#000":"#ffffffe6";ctx.fillText(marca,mx,rodY);
    return cv}

  // ---------- diálogo ----------
  let dlg=null;
  function abrir(d){
    dlg?.remove();const o=Object.assign(pref(),{legenda:""});
    dlg=document.createElement("dialog");dlg.className="shr-dlg";dlg.setAttribute("aria-labelledby","shrT");
    const chips=(nome,obj,atual)=>Object.entries(obj).map(([k,v])=>`<label class="shr-chip"><input type="radio" name="${nome}" value="${k}"${k===atual?" checked":""}><span>${esc(typeof v==="string"?v:v.n)}${typeof v==="object"?`<small>${esc(v.d)}</small>`:""}</span></label>`).join("");
    const tg=(k,t,dis)=>`<label class="shr-tg"${dis?" hidden":""}><input type="checkbox" name="${k}"${o[k]?" checked":""}><span>${t}</span></label>`;
    dlg.innerHTML=`<form method="dialog" class="shr-in">
      <header class="shr-cab"><div><p class="shr-k">Compartilhar como imagem</p><h2 id="shrT">${esc(d.titulo)}</h2></div><button type="button" class="shr-x" data-x aria-label="Fechar">✕</button></header>
      <div class="shr-corpo">
        <figure class="shr-prev"><canvas class="shr-cv" role="img" aria-label="Prévia da imagem: ${esc(d.tipo==="figurinha"?"figurinha":"conquista")} ${esc(d.titulo)}"></canvas><figcaption class="shr-dica">${matchMedia("(pointer:coarse)").matches?"No celular: toque em <b>Compartilhar…</b> e escolha o Discord, ou baixe o PNG e envie pelo app.":"Copie e cole no Discord com <kbd>Ctrl</kbd>+<kbd>V</kbd> (no Mac, <kbd>⌘</kbd>+<kbd>V</kbd>)."}</figcaption></figure>
        <div class="shr-op">
          <fieldset><legend>Layout</legend><div class="shr-chips">${chips("layout",LAYOUTS,o.layout)}</div></fieldset>
          <fieldset><legend>Fundo</legend><div class="shr-chips">${chips("fundo",FUNDOS,o.fundo)}</div></fieldset>
          <fieldset><legend>Mostrar</legend><div class="shr-tgs">${tg("apelido","Meu apelido",!d.apelido)}${tg("gato","Meu gatinho",!d.gato)}${tg("data",d.tipo==="figurinha"?"Quantas eu tenho":"A data",!d.data)}${tg("pct","% de colecionadores",!d.pct)}</div></fieldset>
          <label class="shr-leg"><span>Legenda (opcional)</span><input type="text" name="legenda" maxlength="80" placeholder="Ex.: finalmente!!!" autocomplete="off"></label>
        </div>
      </div>
      <p class="shr-msg" role="status" aria-live="polite"></p>
      <footer class="shr-acts">
        <button type="button" class="shr-b pri" data-acao="copiar">Copiar imagem</button>
        <button type="button" class="shr-b" data-acao="baixar">Baixar PNG</button>
        <button type="button" class="shr-b" data-acao="nativo" hidden>Compartilhar…</button>
        <button type="button" class="shr-b" data-acao="texto">Copiar texto com link</button>
      </footer></form>`;
    document.body.appendChild(dlg);dlg.showModal();
    const cv=dlg.querySelector("canvas"),msg=t=>{dlg.querySelector(".shr-msg").textContent=t};
    let fila=0;const redesenhar=async()=>{const n=++fila;const tmp=document.createElement("canvas");await desenhar(tmp,d,o);if(n!==fila)return;cv.width=tmp.width;cv.height=tmp.height;cv.getContext("2d").drawImage(tmp,0,0);cv.style.aspectRatio=tmp.width+"/"+tmp.height};
    redesenhar();
    dlg.querySelector("form").addEventListener("input",e=>{const t=e.target;if(!t.name)return;o[t.name]=t.type==="checkbox"?t.checked:t.value;if(t.name!=="legenda")salvarPref(o);clearTimeout(dlg._t);dlg._t=setTimeout(redesenhar,t.name==="legenda"?180:0)});
    const blob=()=>new Promise(ok=>cv.toBlob(b=>ok(b),"image/png"));
    const nomeArq=()=>"naosalvo-"+(d.tipo==="figurinha"?"figurinha":"conquista")+"-"+String(d.id||"arte").replace(/[^a-z0-9-]+/gi,"-").toLowerCase()+".png";
    const nativo=dlg.querySelector('[data-acao="nativo"]');
    try{if(navigator.canShare&&navigator.canShare({files:[new File([new Blob(["x"],{type:"image/png"})],"a.png",{type:"image/png"})]})&&matchMedia("(pointer:coarse)").matches)nativo.hidden=false}catch(e){}
    dlg.querySelector(".shr-acts").addEventListener("click",async e=>{const b=e.target.closest("[data-acao]");if(!b)return;const a=b.dataset.acao;
      if(a==="copiar"){
        try{if(!window.ClipboardItem||!navigator.clipboard||!navigator.clipboard.write)throw 0;
          await navigator.clipboard.write([new ClipboardItem({"image/png":blob()})]);msg("Imagem copiada! Agora é só colar no Discord (Ctrl+V).");b.textContent="Copiada!";setTimeout(()=>b.textContent="Copiar imagem",2500)}
        catch(er){msg("Este navegador não deixa copiar imagem. Use \"Baixar PNG\" e arraste para o Discord.")}}
      if(a==="baixar"){const bl=await blob();if(!bl)return msg("Não consegui gerar a imagem.");const u=URL.createObjectURL(bl);const l=document.createElement("a");l.href=u;l.download=nomeArq();document.body.appendChild(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);msg("PNG baixado. Arraste o arquivo para o Discord.")}
      if(a==="nativo"){try{const bl=await blob();await navigator.share({files:[new File([bl],nomeArq(),{type:"image/png"})],text:d.texto||""})}catch(er){if(er&&er.name!=="AbortError")msg("Não deu para abrir o compartilhar. Use \"Baixar PNG\".")}}
      if(a==="texto"){const t=(d.texto||d.titulo)+(d.link?"\n"+d.link:"");try{await navigator.clipboard.writeText(t);msg("Texto copiado: "+t.replace(/\n/g," "))}catch(er){msg(t)}}
    });
    const fechar=()=>{if(dlg&&dlg.open)dlg.close()};
    dlg.addEventListener("click",e=>{if(e.target===dlg||e.target.closest("[data-x]"))fechar()});
    dlg.addEventListener("close",()=>{const x=dlg;setTimeout(()=>x&&x.remove(),30);if(d.origem&&d.origem.isConnected)try{d.origem.focus({preventScroll:true})}catch(e){}});
    dlg.querySelector('[data-acao="copiar"]').focus({preventScroll:true});
    return dlg}

  // dados prontos para a conquista e para a figurinha (quem chama só passa o que tem)
  const dataBR=v=>{try{return new Date(v).toLocaleDateString("pt-BR",{day:"2-digit",month:"2-digit",year:"numeric"})}catch(e){return ""}};
  const gatoDe=g=>{try{return g&&typeof catSVG==="function"&&typeof gatoValido==="function"&&gatoValido(g)?catSVG(g):null}catch(e){return null}};
  const origemSite=()=>location.origin;
  function conquista(x,o){o=o||{};const r=COR_CQ[x.raridade]?x.raridade:"comum";
    return abrir({tipo:"conquista",id:x.id,titulo:x.nome,desc:x.desc,raridade:NOME_CQ[r],cor:COR_CQ[r],emblema:window.Conquistas?Conquistas.emblema(x,{tam:600}):"",
      data:x.ganha_em?"Desbloqueada em "+dataBR(x.ganha_em):"",pct:typeof x.pct==="number"&&x.pct>0?String(x.pct).replace(".",",")+"% dos colecionadores têm":"",
      apelido:o.apelido||"",gato:gatoDe(o.gato),origem:o.origem,
      texto:`${o.eu===false&&o.apelido?o.apelido+" desbloqueou":"Desbloqueei"} a conquista "${x.nome}" (${NOME_CQ[r]}) no Não Salvo!`,
      link:o.apelido?origemSite()+"/api/og/perfil/"+encodeURIComponent(o.apelido):origemSite()})}
  function figurinha(c,o){o=o||{};
    return abrir({tipo:"figurinha",id:c.id,titulo:c.nome,desc:[c.colecao,c.ano].filter(Boolean).join(" · "),raridade:c.raridade,num:c.num,nome:c.nome,colecao:c.colecao,
      cor:c.corRar||"#4aa3ff",corRar:c.corRar,bg:c.bg,img:c.img,data:c.copias>1?`Tenho ${c.copias} cópias`:c.copias===1?"Tenho esta figurinha":"",pct:"",
      apelido:o.apelido||"",gato:gatoDe(o.gato),origem:o.origem,
      texto:`Consegui a figurinha Nº ${c.num} "${c.nome}" (${c.raridade}) no álbum do Não Salvo!`,
      link:o.apelido?origemSite()+"/api/og/perfil/"+encodeURIComponent(o.apelido):origemSite()})}
  window.Compartilhar={conquista,figurinha,desenhar,LAYOUTS,FUNDOS};
})();

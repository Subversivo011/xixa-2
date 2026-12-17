// Compartilhar como imagem (feito para o Discord): conquista, figurinha ou o próprio perfil viram uma arte PNG.
// A pessoa escolhe o formato (Cartão, Quadrado, Faixa), o fundo e o que aparece (apelido, gatinho, data, % de
// colecionadores, legenda própria). O perfil usa as cores e a letra da rede que a pessoa escolheu no perfil.
// Depois: copiar a imagem (cola no Discord com Ctrl+V), baixar o PNG, mandar pelo compartilhar do celular ou copiar
// um texto com o link. Tudo é desenhado num <canvas> no próprio navegador (nada vai para o servidor). Carregado sob demanda.
(function(){
  "use strict";
  if(window.Compartilhar)return;
  const PREF_K="ns_share_pref";
  const LAYOUTS={cartao:{n:"Cartão",w:1200,h:630,d:"Chat do Discord"},quadrado:{n:"Quadrado",w:1080,h:1080,d:"Post e avatar"},faixa:{n:"Faixa",w:1500,h:500,d:"Banner largo"}};
  const FUNDOS={rede:"Do meu perfil",raridade:"Raridade",ceu:"Céu do site",noite:"Noite",retro:"Retrô"};
  const COR_CQ={comum:"#9fb0c8",rara:"#4aa3ff",epica:"#b07cff",lendaria:"#ffc83d",mitica:"#ff7ae6"};
  const NOME_CQ={comum:"Comum",rara:"Rara",epica:"Épica",lendaria:"Lendária",mitica:"Mítica"};
  // cara de cada rede do perfil (as mesmas cores e letras do perfil; o nome da rede é escrito em letra comum, sem logo)
  const REDE={
    homepage:{n:"Minha Home Page",bg:["#008080","#004d4d"],barra:"#c0c0c0",bt:"#000",marca:"#000080",txt:"#ffffff",sub:"#ffff66",card:"#000000",borda:"#ffff00",acc:"#00ffff",f:'"Times New Roman", Times, serif',r:0},
    icq:{n:"ICQ",bg:["#139a9a","#006b6b"],barra:"#3a8ee6",bt:"#fff",marca:"#fff",txt:"#0b2010",sub:"#2f4f2f",card:"#f0f0f0",borda:"#7f9db9",acc:"#2f9a2a",f:"Tahoma, Verdana, sans-serif",r:4},
    orkut:{n:"orkut",bg:["#e5ecf4","#c9d7ea"],barra:"#ffffff",bt:"#3b5998",marca:"#e3007a",txt:"#222222",sub:"#3b5998",card:"#ffffff",borda:"#bfd0ea",acc:"#e3007a",f:"Verdana, Tahoma, sans-serif",r:8},
    fotolog:{n:"fotolog",bg:["#e9e9e9","#cfcfcf"],barra:"#222222",bt:"#fff",marca:"#ffffff",txt:"#222222",sub:"#555555",card:"#ffffff",borda:"#cccccc",acc:"#ff6600",f:"Verdana, Tahoma, sans-serif",r:0},
    msn:{n:"Messenger",bg:["#5a9be8","#c9e4fb"],barra:"#1d5fbf",bt:"#fff",marca:"#ffffff",txt:"#10233f",sub:"#2c4a7a",card:"#ffffff",borda:"#7a96b8",acc:"#2f9a2a",f:'"Segoe UI", Tahoma, sans-serif',r:6},
    twitter:{n:"twitter",bg:["#9ae4e8","#c0f0f2"],barra:"#ffffff",bt:"#0084b4",marca:"#33ccff",txt:"#333333",sub:"#0084b4",card:"#ffffff",borda:"#c0deed",acc:"#0084b4",f:'"Lucida Grande", Arial, sans-serif',r:6},
    facebook:{n:"facebook",bg:["#ffffff","#e9ebee"],barra:"#3b5998",bt:"#fff",marca:"#ffffff",txt:"#333333",sub:"#3b5998",card:"#f7f7f7",borda:"#d8dfea",acc:"#3b5998",f:'"Lucida Grande", Tahoma, sans-serif',r:3},
    ask:{n:"ask.fm",bg:["#6fd0f5","#3aa3d6"],barra:"#277caa",bt:"#fff",marca:"#ffffff",txt:"#222222",sub:"#277caa",card:"#ffffff",borda:"#cfe0ea",acc:"#277caa",f:'"Helvetica Neue", Arial, sans-serif',r:14},
    vine:{n:"vine",bg:["#f0f0f0","#dcdcdc"],barra:"#008564",bt:"#fff",marca:"#ffffff",txt:"#333333",sub:"#006b4e",card:"#ffffff",borda:"#e2e2e2",acc:"#008564",f:'"Helvetica Neue", Helvetica, Arial, sans-serif',r:12},
    instagram:{n:"Instagram",bg:["#e4e4e4","#d2d2d2"],barra:"#ffffff",bt:"#262626",marca:"#262626",txt:"#262626",sub:"#555555",card:"#ffffff",borda:"#dbdbdb",acc:"#0078c7",f:'"Helvetica Neue", Helvetica, Arial, sans-serif',r:10},
    batepapo:{n:"Bate-papo",bg:["#eef2f8","#d6deec"],barra:"#1b2a44",bt:"#ffcc00",marca:"#ffcc00",txt:"#1b2a44",sub:"#3b4660",card:"#fffbe6",borda:"#f0c060",acc:"#1b2a44",f:"Verdana, Tahoma, sans-serif",r:4},
    winamp:{n:"WINAMP",bg:["#14141c","#23232f"],barra:"#2b2b3a",bt:"#e6e6ee",marca:"#d4a017",txt:"#e6e6ee",sub:"#00e600",card:"#000000",borda:"#4a4a5a",acc:"#00e600",f:"Tahoma, Arial, sans-serif",r:2},
    kazaa:{n:"Kazaa",bg:["#5a8fd8","#69b14a"],barra:"#0a246a",bt:"#fff",marca:"#ffffff",txt:"#000000",sub:"#0a246a",card:"#ece9d8",borda:"#0a246a",acc:"#0a246a",f:"Tahoma, Verdana, sans-serif",r:3},
    flogao:{n:"flogão",bg:["#fff3e6","#ffd9b3"],barra:"#b34a00",bt:"#fff",marca:"#ffffff",txt:"#222222",sub:"#a34800",card:"#ffffff",borda:"#ffb27a",acc:"#c45100",f:"Verdana, Tahoma, sans-serif",r:3},
    myspace:{n:"myspace",bg:["#e5e5e5","#cfcfcf"],barra:"#5078a0",bt:"#fff",marca:"#ffffff",txt:"#000000",sub:"#003399",card:"#ffffff",borda:"#6698cb",acc:"#003399",f:"Verdana, Arial, sans-serif",r:0},
    blog:{n:"Meu blog",bg:["#ffffff","#f3efe6"],barra:"#b55c00",bt:"#fff",marca:"#ffffff",txt:"#333333",sub:"#666666",card:"#fdfcf9",borda:"#d3cbbb",acc:"#b55c00",f:'Georgia, "Times New Roman", serif',r:2},
    tumblr:{n:"tumblr",bg:["#2c4762","#36465d"],barra:"#1c3044",bt:"#fff",marca:"#ffffff",txt:"#ffffff",sub:"#c3d0dd",card:"#ffffff",borda:"#1c3044",acc:"#529ecc",f:'"Helvetica Neue", Helvetica, Arial, sans-serif',r:8},
    pinterest:{n:"Pinterest",bg:["#f2f0f0","#e2dede"],barra:"#ffffff",bt:"#cb2027",marca:"#cb2027",txt:"#333333",sub:"#666666",card:"#ffffff",borda:"#e2dede",acc:"#cb2027",f:'"Helvetica Neue", Helvetica, Arial, sans-serif',r:12}
  };
  const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const PREF0={layout:"cartao",fundo:"raridade",apelido:true,gato:true,data:true,pct:true};
  const pref=()=>{try{return Object.assign({},PREF0,JSON.parse(localStorage.getItem(PREF_K)||"{}"))}catch(e){return Object.assign({},PREF0)}};
  const salvarPref=p=>{try{const {legenda,...r}=p;localStorage.setItem(PREF_K,JSON.stringify(r))}catch(e){}};
  const hex2rgb=h=>{h=String(h).trim().replace("#","");if(h.length===3)h=h.split("").map(c=>c+c).join("");const n=parseInt(h.slice(0,6),16);return [n>>16&255,n>>8&255,n&255]};
  const mix=(a,b,t)=>{const x=hex2rgb(a),y=hex2rgb(b);return "#"+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,"0")).join("")};
  const lum=h=>{const [r,g,b]=hex2rgb(h).map(v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*r+.7152*g+.0722*b};
  const contra=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
  const legivel=(fg,bg)=>contra(fg,bg)>=4.5?fg:(lum(bg)>.4?"#111111":"#ffffff");
  const svgImg=(svg)=>new Promise(ok=>{if(!svg)return ok(null);const s=svg.replace(/^<svg(?![^>]*xmlns=)/,'<svg xmlns="http://www.w3.org/2000/svg"');const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(s)});
  const urlImg=(u)=>new Promise(ok=>{if(!u)return ok(null);const i=new Image();i.crossOrigin="anonymous";i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=u});
  async function imgSegura(u){ // imagem que pode ir para o canvas sem travar a exportação (mesmo site ou com CORS)
    if(!u)return null;let i=await urlImg(u);
    if(!i&&/\/memes\/p\//.test(u)&&typeof MINI_ORIG!=="undefined"&&MINI_ORIG[u])i=await urlImg(MINI_ORIG[u]); // sem o build: a original
    if(!i)return null;
    try{const c=document.createElement("canvas");c.width=c.height=2;const x=c.getContext("2d");x.drawImage(i,0,0,2,2);x.getImageData(0,0,1,1);return i}catch(e){return null}}
  const fontes=async()=>{try{await Promise.all(['800 40px "Baloo 2"','700 20px Inter','500 20px Inter','800 20px Inter'].map(f=>document.fonts.load(f)));}catch(e){}};
  function quebrar(ctx,txt,max,linhas){const ps=String(txt||"").split(/\s+/).filter(Boolean),out=[];let l="";
    for(const p of ps){const t=l?l+" "+p:p;if(ctx.measureText(t).width<=max)l=t;else{if(l)out.push(l);l=p;if(out.length===linhas)break}}
    if(out.length<linhas&&l)out.push(l);
    if(out.length===linhas&&ps.join(" ")!==out.join(" ")){let u=out[linhas-1];while(u&&ctx.measureText(u+"…").width>max)u=u.slice(0,-1);out[linhas-1]=u.replace(/[\s,.;:]+$/,"")+"…"}
    return out}
  function rr(ctx,x,y,w,h,r){r=Math.min(r,w/2,h/2);ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
  function capa(ctx,im,x,y,w,h){const s=Math.max(w/im.width,h/im.height),iw=im.width*s,ih=im.height*s;ctx.drawImage(im,x+(w-iw)/2,y+(h-ih)/2,iw,ih)}

  // ---------- fundo ----------
  function fundo(ctx,W,H,f,cor,arq,rede){
    if(f==="retro"){ctx.fillStyle="#008080";ctx.fillRect(0,0,W,H);
      const m=Math.round(Math.min(W,H)*.045);ctx.fillStyle="#c0c0c0";ctx.fillRect(m,m,W-2*m,H-2*m);
      ctx.fillStyle="#fff";ctx.fillRect(m,m,W-2*m,3);ctx.fillRect(m,m,3,H-2*m);ctx.fillStyle="#404040";ctx.fillRect(m,H-m-3,W-2*m,3);ctx.fillRect(W-m-3,m,3,H-2*m);
      const g=ctx.createLinearGradient(m,0,W-m,0);g.addColorStop(0,"#000080");g.addColorStop(1,"#1084d0");ctx.fillStyle=g;ctx.fillRect(m+6,m+6,W-2*m-12,Math.round(H*.06)+10);
      ctx.fillStyle="#fff";ctx.font=`700 ${Math.round(H*.035)+6}px Tahoma, Verdana, sans-serif`;ctx.textBaseline="middle";ctx.fillText(arq||"conquista.exe",m+18,m+11+Math.round(H*.03));
      ["_","□","×"].forEach((t,i)=>{const b=Math.round(H*.05),x=W-m-14-(3-i)*(b+4),y=m+10;ctx.fillStyle="#c0c0c0";ctx.fillRect(x,y,b,b);ctx.fillStyle="#000";ctx.textAlign="center";ctx.fillText(t,x+b/2,y+b/2);ctx.textAlign="left"});
      ctx.textBaseline="alphabetic";return {txt:"#000",sub:"#202020",fx:m+20,fy:m+Math.round(H*.06)+28,claro:true}}
    let a,b;
    if(f==="ceu"){a="#0a6a9a";b="#25aae3"}else if(f==="noite"){a="#0b1020";b="#1d2550"}
    else if(f==="rede"&&rede){a=rede.bg[0];b=rede.bg[1]}else{a=mix(cor,"#05060c",.72);b=mix(cor,"#05060c",.38)}
    const g=ctx.createLinearGradient(0,0,W,H);g.addColorStop(0,a);g.addColorStop(1,b);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    const claro=lum(mix(a,b,.5))>.45;
    if(f!=="rede"){ // raios a partir do destaque
      ctx.save();ctx.translate(W*.28,H*.5);ctx.fillStyle=f==="noite"?"#ffffff08":"#ffffff10";
      for(let i=0;i<24;i++){ctx.rotate(Math.PI/12);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.max(W,H)*1.4,-Math.max(W,H)*.09);ctx.lineTo(Math.max(W,H)*1.4,Math.max(W,H)*.09);ctx.fill()}
      ctx.restore()}
    if(f==="noite"){for(let i=0;i<90;i++){const x=(i*397)%W,y=(i*211)%H,r=i%7===0?2.2:1.1;ctx.fillStyle=`rgba(255,255,255,${.25+(i%5)*.12})`;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()}}
    const txt=f==="rede"&&rede?legivel(rede.txt,mix(a,b,.5)):claro?"#111":"#fff";
    return {txt,sub:f==="rede"&&rede?legivel(rede.sub,mix(a,b,.5)):claro?"#333":"#ffffffdd",fx:0,fy:0,claro}}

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
    if(im)capa(ctx,im,ax,ay,aw,ah);
    else{ctx.fillStyle="#ffffffcc";ctx.font=`800 ${Math.round(ah*.42)}px "Baloo 2", Inter, sans-serif`;ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(String(+c.num||"?"),ax+aw/2,ay+ah/2);ctx.textAlign="left";ctx.textBaseline="alphabetic"}
    ctx.restore();
    ctx.fillStyle="#111";ctx.font=`800 ${Math.round(h*.045)}px Inter, sans-serif`;ctx.fillText("Nº "+c.num,ax,y+p+h*.05);
    ctx.textAlign="right";ctx.fillStyle=mix(rc,"#000",.45);ctx.fillText(String(c.raridade||"").toUpperCase(),ax+aw,y+p+h*.05);ctx.textAlign="left";
    ctx.fillStyle="#111";ctx.font=`800 ${Math.round(h*.06)}px "Baloo 2", Inter, sans-serif`;
    quebrar(ctx,c.nome,aw,2).forEach((l,i)=>ctx.fillText(l,ax,ay+ah+h*.09+i*h*.065));
    ctx.fillStyle="#555";ctx.font=`600 ${Math.round(h*.035)}px Inter, sans-serif`;ctx.fillText(quebrar(ctx,c.colecao||"",aw,1)[0]||"",ax,y+h-p*1.6)}

  // ---------- conquista e figurinha ----------
  // os textos são medidos antes de desenhar: o bloco fica centralizado na área livre e encolhe se não couber
  function blocos(ctx,d,o,tw,S,F,cor,retro){
    const ehCarta=d.tipo==="figurinha",B=[];
    const kick=ehCarta?`FIGURINHA Nº ${d.num} · ${String(d.raridade||"").toUpperCase()}`:`CONQUISTA DESBLOQUEADA · ${String(d.raridade||"").toUpperCase()}`;
    const corK=retro?"#000080":F.claro?mix(cor,"#000",.55):mix(cor,"#fff",o.fundo==="raridade"?.55:.6);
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
  async function rodape(ctx,W,H,d,o,F,fr,pad,retro){
    const fx=retro?F.fx:0,rodY=H-fx-pad-(retro?6:0);let rx=fx+pad;
    if(o.gato&&d.gato){const g=await svgImg(d.gato);if(g){const sz=Math.round(fr*2.2);ctx.save();ctx.beginPath();ctx.arc(rx+sz/2,rodY-sz/2+fr*.3,sz/2,0,7);ctx.clip();ctx.drawImage(g,rx,rodY-sz+fr*.3,sz,sz);ctx.restore();rx+=sz+fr*.5}}
    if(o.apelido&&d.apelido){ctx.fillStyle=F.txt;ctx.font=`800 ${fr}px Inter, sans-serif`;ctx.fillText(d.apelido,rx,rodY)}
    const marca="naosalvo.fishlab.com.br";ctx.font=`800 ${fr}px Inter, sans-serif`;const mw=ctx.measureText(marca).width;
    const logo=await imgSegura("/avatar-ns.png");const ls=Math.round(fr*1.6),mx=W-fx-pad-mw;
    if(logo)ctx.drawImage(logo,mx-ls-fr*.4,rodY-ls+fr*.3,ls,ls);
    ctx.fillStyle=retro||F.claro?"#111":"#ffffffe6";ctx.fillText(marca,mx,rodY)}
  async function desenharItem(cv,d,o){
    const L=LAYOUTS[o.layout]||LAYOUTS.cartao,W=L.w,H=L.h;cv.width=W;cv.height=H;const ctx=cv.getContext("2d");await fontes();
    const fd=o.fundo==="rede"?"raridade":o.fundo;
    const cor=d.cor||"#4aa3ff",F=fundo(ctx,W,H,fd,cor,d.tipo==="figurinha"?"figurinha.exe":"conquista.exe"),retro=fd==="retro",ehCarta=d.tipo==="figurinha";
    const S=o.layout==="quadrado"?W*.86:o.layout==="faixa"?H*1.3:H;
    const pad=Math.round(Math.min(W,H)*.06),fr=Math.round(S*.038),rodH=Math.round(S*.1);
    const topo=(retro?F.fy:0)+pad*.6,base=H-(retro?F.fx:0)-pad-rodH;
    let hx,hy,hs,tx,tw,cent=false,T;
    if(o.layout==="quadrado"){tw=W*.8;tx=W/2;cent=true;
      let k=1;for(;;){T=blocos(ctx,d,o,tw,S*k,F,cor,retro);hs=Math.min(H*.42,base-topo-T.h-pad*.6);if(hs>=H*.26||k<.7)break;k-=.06}
      hs=Math.max(hs,H*.22);const tot=hs+pad*.6+T.h,y0=topo+(base-topo-tot)/2;hx=(W-hs)/2;hy=y0;T.y=y0+hs+pad*.6}
    else{const fx=retro?F.fx:0;hs=Math.min(base-topo,o.layout==="faixa"?H*.74:H*.64);hx=fx+pad*(o.layout==="faixa"?.9:1.1);hy=topo+(base-topo-hs)/2;
      tx=hx+hs+pad*(o.layout==="faixa"?1:1.1);tw=W-tx-pad-fx;
      let k=1;for(;;){T=blocos(ctx,d,o,tw,S*k,F,cor,retro);if(T.h<=base-topo||k<.6)break;k-=.06}
      T.y=topo+(base-topo-T.h)/2}
    if(!retro){const r=ctx.createRadialGradient(hx+hs/2,hy+hs/2,hs*.1,hx+hs/2,hy+hs/2,hs*.75);r.addColorStop(0,cor+"77");r.addColorStop(1,cor+"00");ctx.fillStyle=r;ctx.fillRect(hx-hs,hy-hs,hs*3,hs*3)}
    if(ehCarta){const cw=hs*.74;await carta(ctx,hx+(hs-cw)/2,hy,cw,hs,d)}
    else{const im=await svgImg(d.emblema||"");if(im){ctx.save();if(!retro){ctx.shadowColor=cor;ctx.shadowBlur=hs*.12}const ew=hs*148/150;ctx.drawImage(im,hx+(hs-ew)/2,hy,ew,hs);ctx.restore()}}
    escrever(ctx,T.B,tx,T.y,cent);
    await rodape(ctx,W,H,d,o,F,fr,pad,retro);
    return cv}

  // ---------- perfil: um "print" do perfil na rede que a pessoa escolheu ----------
  async function desenharPerfil(cv,d,o){
    const L=LAYOUTS[o.layout]||LAYOUTS.cartao,W=L.w,H=L.h;cv.width=W;cv.height=H;const ctx=cv.getContext("2d");await fontes();
    const R=REDE[d.rede]||REDE.orkut,fd=o.fundo==="raridade"?"rede":o.fundo,retro=fd==="retro";
    const F=fundo(ctx,W,H,fd,R.acc,"perfil.exe",R),S=o.layout==="quadrado"?W*.86:o.layout==="faixa"?H*1.3:H;
    const pad=Math.round(Math.min(W,H)*.05),fx=retro?F.fx:0;
    let y0=(retro?F.fy:0)+pad*.4;
    // barra da rede (nome em letra comum, sem logo) com o "endereço" do perfil
    const bh=Math.round(S*.085);
    if(fd==="rede"){ctx.fillStyle=R.barra;ctx.fillRect(0,0,W,bh);ctx.fillStyle="#0000001a";ctx.fillRect(0,bh-2,W,2);
      ctx.fillStyle=legivel(R.marca,R.barra);ctx.font=`800 ${Math.round(bh*.5)}px ${R.f}`;ctx.textBaseline="middle";ctx.fillText(R.n,pad,bh/2);
      const url=`perfil de ${d.apelido}`;ctx.font=`600 ${Math.round(bh*.3)}px ${R.f}`;ctx.fillStyle=legivel(R.bt,R.barra);ctx.textAlign="right";ctx.fillText(url,W-pad,bh/2);ctx.textAlign="left";ctx.textBaseline="alphabetic";y0=bh+pad*.7}
    const card=fd==="rede"?R.card:F.claro?"#ffffffcc":"#00000055",borda=fd==="rede"?R.borda:F.claro?"#00000022":"#ffffff33";
    const tc=legivel(fd==="rede"?R.txt:F.txt,fd==="rede"?R.card:(F.claro?"#ffffff":"#202436")),sc=legivel(fd==="rede"?R.sub:F.sub,fd==="rede"?R.card:(F.claro?"#ffffff":"#202436"));
    const rad=fd==="rede"?R.r*(S/630):Math.round(S*.03),fonte=fd==="rede"?R.f:"Inter, sans-serif";
    const painel=(x,y,w,h)=>{ctx.save();ctx.shadowColor="#0003";ctx.shadowBlur=S*.02;rr(ctx,x,y,w,h,rad);ctx.fillStyle=card;ctx.fill();ctx.restore();rr(ctx,x,y,w,h,rad);ctx.strokeStyle=borda;ctx.lineWidth=2;ctx.stroke()};
    const rodH=Math.round(S*.09),baseY=H-fx-pad-rodH;
    const gato=o.gato?await svgImg(d.gato):null;
    // blocos de informação
    const stats=[[d.figurinhas,"figurinhas"],[d.conquistas,"conquistas"],[d.colecoes??"0","coleções"]];
    const emb=[];for(const e of (d.emblemas||[]).slice(0,3)){const i=await svgImg(e);if(i)emb.push(i)}
    const meme=d.meme?await imgSegura(d.meme.capa):null;
    const pt=F.txt,ps=F.sub; // texto direto sobre o fundo da página (fora dos quadros)
    async function blocoNome(x,y,w,cent){ // apelido, patente e "desde"
      ctx.textAlign=cent?"center":"left";const cx=cent?x+w/2:x;
      ctx.fillStyle=pt;ctx.font=`800 ${Math.round(S*.085)}px "Baloo 2", ${fonte}`;const nm=quebrar(ctx,o.apelido?d.apelido:"Colecionador",w,1)[0]||"";ctx.fillText(nm,cx,y+S*.075);
      let yy=y+S*.075;
      if(d.patente){ctx.font=`800 ${Math.round(S*.032)}px Inter, sans-serif`;const t=d.patente,pw=ctx.measureText(t).width+S*.05,ph=S*.05,px=cent?cx-pw/2:x;yy+=S*.03;
        rr(ctx,px,yy,pw,ph,ph/2);ctx.fillStyle=d.corPatente||R.acc;ctx.fill();ctx.fillStyle=legivel("#ffffff",d.corPatente||R.acc);ctx.textAlign="center";ctx.fillText(t,px+pw/2,yy+ph*.7);ctx.textAlign=cent?"center":"left";yy+=ph}
      if(o.data&&d.desde){ctx.fillStyle=ps;ctx.font=`600 ${Math.round(S*.03)}px ${fonte}`;yy+=S*.05;ctx.fillText(d.desde,cx,yy)}
      if(o.legenda&&o.legenda.trim()){ctx.fillStyle=pt;ctx.font=`italic 600 ${Math.round(S*.034)}px ${fonte}`;for(const l of quebrar(ctx,"“"+o.legenda.trim()+"”",w,2)){yy+=S*.048;ctx.fillText(l,cx,yy)}}
      ctx.textAlign="left";return yy}
    function blocoStats(x,y,w,h){const n=stats.length,g=S*.015,bw=(w-g*(n-1))/n;
      stats.forEach(([v,r],i)=>{const bx=x+i*(bw+g);painel(bx,y,bw,h);ctx.textAlign="center";ctx.fillStyle=tc;ctx.font=`800 ${Math.round(Math.min(h*.36,String(v).length>8?h*.22:h*.36))}px "Baloo 2", ${fonte}`;
        ctx.fillText(quebrar(ctx,String(v),bw*.9,1)[0]||"",bx+bw/2,y+h*.52);ctx.fillStyle=sc;ctx.font=`700 ${Math.round(h*.19)}px ${fonte}`;ctx.fillText(r,bx+bw/2,y+h*.82);ctx.textAlign="left"})}
    function blocoEmblemas(x,y,w,h){painel(x,y,w,h);ctx.fillStyle=sc;ctx.font=`800 ${Math.round(S*.026)}px Inter, sans-serif`;ctx.fillText("CONQUISTAS EM DESTAQUE",x+S*.025,y+S*.045);
      if(!emb.length){ctx.fillStyle=sc;ctx.font=`600 ${Math.round(S*.03)}px ${fonte}`;ctx.fillText("Ainda sem conquistas",x+S*.025,y+h*.62);return}
      const es=Math.min(h-S*.075,(w-S*.05)/3.2),gx=(w-es*emb.length)/(emb.length+1);emb.forEach((im,i)=>ctx.drawImage(im,x+gx+i*(es+gx),y+S*.06,es*148/150,es))}
    function blocoMeme(x,y,w,h){painel(x,y,w,h);const p2=S*.022;ctx.fillStyle=sc;ctx.font=`800 ${Math.round(S*.026)}px Inter, sans-serif`;ctx.fillText("MEME FAVORITO",x+p2,y+S*.045);
      const iy=y+S*.065,ih=h-S*.065-p2,vert=w<h*1.1; // caixa estreita: capa em cima e título embaixo; larga: capa à esquerda e título ao lado
      let iw,th,tx2,ty2,tw2;if(vert){iw=w-2*p2;th=Math.min(ih*.7,iw*9/16);tx2=x+p2;ty2=iy+th+S*.045;tw2=iw}else{th=ih;iw=Math.min(th*16/9,w*.58);tx2=x+p2+iw+S*.02;ty2=iy+S*.035;tw2=w-iw-2*p2-S*.02}
      ctx.save();rr(ctx,x+p2,iy,iw,th,rad*.6);ctx.clip();ctx.fillStyle="#1b2433";ctx.fillRect(x+p2,iy,iw,th);if(meme)capa(ctx,meme,x+p2,iy,iw,th);ctx.restore();
      ctx.fillStyle=tc;const ft=Math.round(S*.032);ctx.font=`800 ${ft}px ${fonte}`;quebrar(ctx,d.meme.titulo,tw2,vert?2:4).forEach((l,i)=>ctx.fillText(l,tx2,ty2+i*ft*1.25))}
    if(o.layout==="quadrado"){
      const av=S*.26,ax=(W-av)/2;
      if(gato){ctx.save();rr(ctx,ax,y0,av,av,rad);ctx.clip();ctx.drawImage(gato,ax,y0,av,av);ctx.restore();rr(ctx,ax,y0,av,av,rad);ctx.strokeStyle=borda;ctx.lineWidth=4;ctx.stroke()}
      let yy=await blocoNome(pad+fx,y0+(gato?av:0)+S*.005,W-2*pad-2*fx,true);
      yy+=S*.035;const sh=S*.13;blocoStats(pad+fx,yy,W-2*pad-2*fx,sh);yy+=sh+S*.02;
      const resto=baseY-yy;if(resto>S*.2){const half=d.meme?(W-2*pad-2*fx-S*.02)/2:W-2*pad-2*fx;blocoEmblemas(pad+fx,yy,half,resto);if(d.meme)blocoMeme(pad+fx+half+S*.02,yy,half,resto)}}
    else if(o.layout==="faixa"){
      const av=baseY-y0,ax=pad+fx;
      if(gato){ctx.save();rr(ctx,ax,y0,av,av,rad);ctx.clip();ctx.drawImage(gato,ax,y0,av,av);ctx.restore();rr(ctx,ax,y0,av,av,rad);ctx.strokeStyle=borda;ctx.lineWidth=4;ctx.stroke()}
      const x1=ax+(gato?av+pad*.8:0),w1=W*.32;await blocoNome(x1,y0-S*.01,w1,false);
      const sh=S*.17;blocoStats(x1,baseY-sh,w1,sh);
      const x2=x1+w1+pad*.8,w2=W-x2-pad-fx;if(d.meme){const wm=w2*.38;blocoEmblemas(x2,y0,w2-wm-S*.02,av);blocoMeme(x2+w2-wm,y0,wm,av)}else blocoEmblemas(x2,y0,w2,av)}
    else{
      const av=S*.36,ax=pad+fx;
      if(gato){ctx.save();rr(ctx,ax,y0,av,av,rad);ctx.clip();ctx.drawImage(gato,ax,y0,av,av);ctx.restore();rr(ctx,ax,y0,av,av,rad);ctx.strokeStyle=borda;ctx.lineWidth=4;ctx.stroke()}
      const x1=ax+(gato?av+pad*.8:0),w1=W-x1-pad-fx;await blocoNome(x1,y0-S*.01,w1*.62,false);
      const sh=S*.13;blocoStats(x1,y0+av-sh,w1,sh);
      const y2=y0+av+S*.03,h2=baseY-y2;if(h2>S*.18){if(d.meme){const half=(W-2*pad-2*fx-S*.02)/2;blocoEmblemas(ax,y2,half,h2);blocoMeme(ax+half+S*.02,y2,half,h2)}else blocoEmblemas(ax,y2,W-2*pad-2*fx,h2)}}
    // rodapé: só a marca do site (o apelido e o gatinho já estão no perfil)
    const fr=Math.round(S*.034);await rodape(ctx,W,H,{apelido:""},{apelido:false,gato:false},F.claro||fd==="rede"&&lum(mix(R.bg[0],R.bg[1],.5))>.45?Object.assign({},F,{claro:true,txt:"#111"}):F,fr,pad,retro);
    return cv}

  const desenhar=(cv,d,o)=>d.tipo==="perfil"?desenharPerfil(cv,d,o):desenharItem(cv,d,o);

  // ---------- diálogo ----------
  // miniaturas desenhadas em CSS para escolher o formato e o fundo (sem texto em imagem)
  const ICO={apelido:'<path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0"/>',gato:'<path d="M5 20V9l3-5 3 4h2l3-4 3 5v11zM9 14h.01M15 14h.01M10.5 17h3"/>',
    data:'<path d="M4 6h16v15H4zM4 10h16M8 3v5M16 3v5"/>',pct:'<path d="M5 19 19 5M7 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z"/>'};
  const svgIco=k=>`<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICO[k]}</svg>`;
  function amostra(k,d){const R=REDE[d.rede]||null;
    if(k==="rede"&&R)return `linear-gradient(135deg,${R.bg[0]},${R.bg[1]})`;
    if(k==="raridade")return `linear-gradient(135deg,${mix(d.cor||"#4aa3ff","#05060c",.72)},${mix(d.cor||"#4aa3ff","#05060c",.3)})`;
    if(k==="ceu")return "repeating-conic-gradient(from 0deg at 25% 50%,#ffffff1c 0 8deg,transparent 8deg 16deg),linear-gradient(135deg,#0a6a9a,#25aae3)";
    if(k==="noite")return "radial-gradient(circle at 30% 30%,#fff 0 1px,transparent 2px),radial-gradient(circle at 70% 60%,#fff 0 1px,transparent 2px),linear-gradient(135deg,#0b1020,#1d2550)";
    return "linear-gradient(#000080 0 30%,#c0c0c0 30% 100%)"}
  let dlg=null;
  function abrir(d){
    dlg?.remove();const o=Object.assign(pref(),{legenda:""});
    const fundos=Object.keys(FUNDOS).filter(k=>d.tipo==="perfil"?k!=="raridade":k!=="rede");
    if(!fundos.includes(o.fundo))o.fundo=fundos[0];
    const temOp={apelido:!!d.apelido,gato:!!d.gato,data:!!d.data||!!d.desde,pct:!!d.pct};
    const rotOp={apelido:d.tipo==="perfil"?"Apelido":"Meu apelido",gato:"Meu gatinho",data:d.tipo==="figurinha"?"Quantas eu tenho":d.tipo==="perfil"?"Desde quando":"A data",pct:"% de colecionadores"};
    dlg=document.createElement("dialog");dlg.className="shr-dlg";dlg.setAttribute("aria-labelledby","shrT");
    const agora=new Date().toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"});
    dlg.innerHTML=`<form method="dialog" class="shr-in">
      <header class="shr-cab"><div><p class="shr-k">${d.tipo==="perfil"?"Compartilhar o meu perfil":"Compartilhar como imagem"}</p><h2 id="shrT">${esc(d.titulo)}</h2></div><button type="button" class="shr-x" data-x aria-label="Fechar"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></header>
      <div class="shr-corpo">
        <div class="shr-prev">
          <div class="shr-chat" aria-hidden="true"><span class="shr-chat-av">${d.gatoHTML||""}</span><div class="shr-chat-c"><p class="shr-chat-h"><b>${esc(d.apelido||"Você")}</b><small>hoje às ${esc(agora)}</small></p>
            <p class="shr-chat-t">${esc(d.texto||"")}</p><canvas class="shr-cv"></canvas></div></div>
          <p class="shr-dica">${matchMedia("(pointer:coarse)").matches?"No celular: toque em <b>Compartilhar…</b> e escolha o Discord, ou baixe o PNG e envie pelo app.":"Prévia de como fica no chat. Copie e cole no Discord com <kbd>Ctrl</kbd>+<kbd>V</kbd> (no Mac, <kbd>⌘</kbd>+<kbd>V</kbd>)."}</p>
        </div>
        <div class="shr-op">
          <fieldset class="shr-sec"><legend>Formato</legend><div class="shr-lays">${Object.entries(LAYOUTS).map(([k,v])=>`<label class="shr-lay"><input type="radio" name="layout" value="${k}"${k===o.layout?" checked":""}><span class="shr-lay-c"><i class="shr-mini shr-mini-${k}" aria-hidden="true"><b></b><em></em><em></em><em></em></i><span class="shr-lay-t"><b>${v.n}</b><small>${v.d}</small></span></span></label>`).join("")}</div></fieldset>
          <fieldset class="shr-sec"><legend>Fundo</legend><div class="shr-fds">${fundos.map(k=>`<label class="shr-fd"><input type="radio" name="fundo" value="${k}"${k===o.fundo?" checked":""}><span class="shr-fd-c"><i class="shr-sw${k==="retro"?" shr-sw-retro":""}" style="background:${amostra(k,d)}" aria-hidden="true"></i><small>${FUNDOS[k]}</small></span></label>`).join("")}</div></fieldset>
          <fieldset class="shr-sec"><legend>O que aparece</legend><div class="shr-sws">${Object.keys(temOp).filter(k=>temOp[k]).map(k=>`<label class="shr-swl"><span class="shr-swl-ic">${svgIco(k)}</span><span class="shr-swl-t">${rotOp[k]}</span><input type="checkbox" role="switch" name="${k}"${o[k]?" checked":""}><i class="shr-sw-k" aria-hidden="true"></i></label>`).join("")}</div></fieldset>
          <label class="shr-sec shr-leg"><span class="shr-leg-t">Legenda <small>opcional</small></span><span class="shr-leg-c"><input type="text" name="legenda" maxlength="80" placeholder="${d.tipo==="perfil"?"Ex.: vem trocar figurinha comigo!":"Ex.: finalmente!!!"}" autocomplete="off"><small class="shr-leg-n" aria-live="polite">80</small></span></label>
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
    let fila=0;const redesenhar=async()=>{const n=++fila;const tmp=document.createElement("canvas");await desenhar(tmp,d,o);if(n!==fila)return;cv.width=tmp.width;cv.height=tmp.height;cv.getContext("2d").drawImage(tmp,0,0);cv.style.aspectRatio=tmp.width+"/"+tmp.height;cv.dataset.layout=o.layout};
    redesenhar();
    dlg.querySelector("form").addEventListener("input",e=>{const t=e.target;if(!t.name)return;o[t.name]=t.type==="checkbox"?t.checked:t.value;
      if(t.name==="legenda")dlg.querySelector(".shr-leg-n").textContent=String(80-[...t.value].length);else salvarPref(o);
      clearTimeout(dlg._t);dlg._t=setTimeout(redesenhar,t.name==="legenda"?180:0)});
    const blob=()=>new Promise(ok=>cv.toBlob(b=>ok(b),"image/png"));
    const nomeArq=()=>"naosalvo-"+d.tipo+"-"+String(d.id||"arte").replace(/[^a-z0-9-]+/gi,"-").toLowerCase()+".png";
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

  // dados prontos para cada tipo (quem chama só passa o que tem)
  const dataBR=v=>{try{return new Date(v).toLocaleDateString("pt-BR",{day:"2-digit",month:"2-digit",year:"numeric"})}catch(e){return ""}};
  const gatoDe=g=>{try{return g&&typeof catSVG==="function"&&typeof gatoValido==="function"&&gatoValido(g)?catSVG(g):null}catch(e){return null}};
  const origemSite=()=>location.origin;
  const linkPerfil=ap=>ap?origemSite()+"/api/og/perfil/"+encodeURIComponent(ap):origemSite();
  function conquista(x,o){o=o||{};const r=COR_CQ[x.raridade]?x.raridade:"comum",g=gatoDe(o.gato);
    return abrir({tipo:"conquista",id:x.id,titulo:x.nome,desc:x.desc,raridade:NOME_CQ[r],cor:COR_CQ[r],emblema:window.Conquistas?Conquistas.emblema(x,{tam:600}):"",
      data:x.ganha_em?"Desbloqueada em "+dataBR(x.ganha_em):"",pct:typeof x.pct==="number"&&x.pct>0?String(x.pct).replace(".",",")+"% dos colecionadores têm":"",
      apelido:o.apelido||"",gato:g,gatoHTML:g||"",origem:o.origem,
      texto:`${o.eu===false&&o.apelido?o.apelido+" desbloqueou":"Desbloqueei"} a conquista "${x.nome}" (${NOME_CQ[r]}) no Não Salvo!`,link:linkPerfil(o.apelido)})}
  function figurinha(c,o){o=o||{};const g=gatoDe(o.gato);
    return abrir({tipo:"figurinha",id:c.id,titulo:c.nome,desc:[c.colecao,c.ano].filter(Boolean).join(" · "),raridade:c.raridade,num:c.num,nome:c.nome,colecao:c.colecao,
      cor:c.corRar||"#4aa3ff",corRar:c.corRar,bg:c.bg,img:c.img,data:c.copias>1?`Tenho ${c.copias} cópias`:c.copias===1?"Tenho esta figurinha":"",pct:"",
      apelido:o.apelido||"",gato:g,gatoHTML:g||"",origem:o.origem,
      texto:`Consegui a figurinha Nº ${c.num} "${c.nome}" (${c.raridade}) no álbum do Não Salvo!`,link:linkPerfil(o.apelido)})}
  // p = { apelido, gato, rede, patente, corPatente, figurinhas: "12/120", conquistas: "5/64", desde, emblemas: [svg], meme: {titulo, capa} }
  function perfil(p,o){o=o||{};const g=gatoDe(p.gato);
    return abrir({tipo:"perfil",id:p.apelido,titulo:p.apelido,apelido:p.apelido,gato:g,gatoHTML:g||"",rede:p.rede,patente:p.patente,corPatente:p.corPatente,
      figurinhas:p.figurinhas,conquistas:p.conquistas,colecoes:p.colecoes,desde:p.desde?"No Não Salvo desde "+p.desde:"",emblemas:p.emblemas||[],meme:p.meme||null,cor:(REDE[p.rede]||REDE.orkut).acc,
      origem:o.origem,texto:`Vem ver o meu perfil no Não Salvo! ${p.figurinhas} figurinhas e ${p.conquistas} conquistas.`,link:linkPerfil(p.apelido)})}
  window.Compartilhar={conquista,figurinha,perfil,desenhar,LAYOUTS,FUNDOS,REDE};
})();

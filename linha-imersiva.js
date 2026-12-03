// Linha do tempo completa: modo "Imersivo" (chave no topo da página, a mesma da home).
// Ligado, cada ano vira a rede social da época: o ICQ manda mensagem, o Orkut deixa scrap, o MSN chama a atenção,
// o Facebook tem cutucada e FarmVille, o YouTube pede para ativar o sininho...
// Os comentários, nicks e números são "de cenário": frases genéricas escritas por nós, nunca de pessoas reais.
// Tudo o que é enfeite (botões falsos, comentários) vai com aria-hidden: o leitor de tela lê só o meme.
(function(){
  const hs=s=>{let h=7;for(const c of String(s))h=(h*31+c.charCodeAt(0))>>>0;return h};
  // escolhe n itens do banco, sempre os mesmos para o mesmo meme
  const pega=(arr,m,j,n)=>{const out=[],h=hs(m.id)+j*7;for(let i=0;out.length<Math.min(n,arr.length);i++){const x=arr[(h+i)%arr.length];if(!out.includes(x))out.push(x)}return out};
  const um=(arr,m,j)=>arr[(hs(m.id)+j)%arr.length];
  const T=(txt,m,H)=>H.esc(txt.replace("{t}",m.t));
  const ab=(m,H)=>`<button class="lt-ab" data-id="${H.esc(m.id)}">${H.esc(m.t)}</button>`;
  const ds=(m,H)=>m.d?`<p class="ii-dsc">${H.esc(m.d)}</p>`:"";
  const num=(m,a,b)=>a+hs(m.id)%b;
  const vid=m=>m.tipo!=="foto";
  const art=(e,m,html,extra="")=>`<article class="lt-it ii ii-${e}${extra}">${html}</article>`;
  const mesmos=(c,n)=>c.todos.slice(0,n);

  // ---------- comentários de cenário (nicks inventados) ----------
  const C={
    "95":[["Webmaster_Ze","Adorei sua página!!! Já coloquei no meu webring"],["Kaká","Muito legal!!! Visita a minha também"],["Surfista_SC","Melhor home page da internet, passei aqui"],["Ana_Paula","A música de fundo é muito linda"],["Marcos","Primeira vez aqui, assinando o livro de visitas"]],
    uol:["kkkkkkkk","alguém de Campinas??","que isso kkkk","quem tc de floripa?","to rindo d+","rsrsrsrs","alguém tem o link?","manda no meu e-mail!!","passou ontem no SBT","eu vi isso no Domingo Legal","kkkkkk muito bom","alguém afim de tc?","cadê o resto do vídeo?","isso é montagem né","demorou 20 min pra carregar kkk","hahahaha","meu irmão adora isso","to baixando no kazaa"],
    icq:[],
    ork:[["Carol","vc já viu esse? to rindo até agora kkkkkk"],["Dudu","manda pra todo mundo da comunidade kkkk"],["~Ju~","aiii q mto bom, add nos favoritos"],["Rafa","passando pra deixar um scrap, olha isso!!!"],["Tati","jah viu {t}? kkkkkk"],["Léo","isso aqui é muito bom kkkkk"]],
    flog:[["~*mAh*~","aiii q liindu, passa no meu flog!! bjuss"],["dudu_skt","kkkkkkk melhor coisa, add nos favoritos"],["ka_emo","1º a comentar!!! visita o meu tb"],["Jéh","morri kkkkk passa lá no meu"],["gabi_xD","flog lindo, add!! bjoks"]],
    msn:["olha isso KKKKKKKKKK","vc tem q ver isso","manda pra galera do colégio","to chorando de rir","jah viu???"],
    msnEu:["ahuahuahuahuahua","KKKKKKKKKK mto bom","nossa que isso kkkk","vou mandar pro meu primo","to passando mal kkkk"],
    msnNick:["BLOG NOVO","to off","só alegria","vem pro msn","fds chegando"],
    fb:[["Ana Clara","kkkkkkkkk"],["Pedro Henrique","marquei vc aqui embaixo"],["Juliana Souza","não aguento kkkk"],["Lucas Oliveira","compartilhei"],["Fernanda Lima","eu vi ao vivo isso!"],["Rafael Costa","clássico"]],
    fbAt:["curtiu","comentou em","compartilhou"],
    ask:["vc conhece {t}??","qual seu meme favorito?","já mostrou {t} pra sua mãe?","o que vc acha de {t}?","conta um vídeo que vc assistiu mil vezes","se vc fosse um meme, qual seria?"],
    ig:[["ana.clara","kkkkkkkk"],["pedrinho_02","marca quem é assim kkkk"],["ju.souza","clássico demais"],["lucas.oli","melhor conta"],["fer_lima","eu vendo isso de novo"]],
    yt:[["Lucas Gamer","quem veio pelo grupo da família deixa o like"],["Ana Clara","2026 e ainda assistindo kkkkk"],["Pedro Henrique","quem tá vendo em 2026?"],["Julia S.","eu sei de cor e mesmo assim rio"],["Marcos Vinícius","o algoritmo me trouxe de volta"],["Bia","só eu que assisto isso todo dia?"]],
    tw19:["ninguém:\nabsolutamente ninguém:\neu às 3 da manhã vendo {t}:","o twitter não está pronto pra essa conversa: {t}","me desculpem mas {t} ainda me quebra","patrimônio da internet brasileira: {t}","eu explicando {t} pra quem não é daqui:","bom dia só pra quem lembra de {t}"],
    live:[["ju_silva","alguém mais assistindo de pijama?"],["marcos.r","BOA NOITE DE PIRACICABA"],["dona_cida","manda um salve pra minha mãe"],["pedro_ap","quem tá vendo de casa dá um oi"],["lu.ferraz","fica em casa gente"],["bia_22","o som cortou aqui"],["tio_beto","que saudade de um barzinho"],["carol.m","alguém sabe que horas acaba?"],["rafa.10","mais uma, mais uma!"],["ana_b","assistindo com a família toda"]],
    tt:["som original · Não Salvo","áudio viral · Não Salvo","remix · Não Salvo"],
    thr:["primeiro fio aqui: {t}","alguém mais veio do outro app? {t}","testando o Threads com {t}","fio de memes, começando por {t}"],
    bsky:["chegando no céu azul com {t}","o X saiu do ar e eu trouxe {t}","primeira postagem aqui: {t}","alguém mais fugiu pra cá? {t}"],
    koo:["Kooando: {t}","alguém mais entrou no Koo por causa do nome? {t}","meu primeiro Koo: {t}","Koo do dia: {t}"]
  };
  const cms=(e,m,j,n,H,cls="ii-cms")=>`<div class="${cls}" aria-hidden="true">${pega(C[e],m,j,n).map(([q,t])=>`<p><b>${H.esc(q)}</b> ${T(t,m,H)}</p>`).join("")}</div>`;
  // canal e duração do vídeo do YouTube (/api/yt-info): o Orkut mostra quem publicou, o ICQ e o Winamp o tempo do vídeo
  const YT={};
  const dur=m=>{const x=m.yt&&YT[m.yt];return (x&&x.duracao)||m.dur||null};
  const mmss=s=>s>=3600?`${Math.floor(s/3600)}:${String(Math.floor(s%3600/60)).padStart(2,"0")}:${String(s%60).padStart(2,"0")}`:`${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`;
  const canal=m=>m.yt&&YT[m.yt]&&YT[m.yt].canal||null;
  const hora=(m,j)=>`${String(8+(hs(m.id)+j)%15).padStart(2,"0")}:${String((hs(m.id)>>>3)%60).padStart(2,"0")}`;

  // lista de contatos (ICQ e MSN): os memes do ano são os contatos, e abrem o meme
  const contatos=(c,cls,tit)=>{const H=c.H,g={};c.L.forEach(m=>{const d=m.date?new Date(m.date+"T12:00:00"):null;const k=d&&!isNaN(d)?["janeiro","fevereiro","março","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro"][d.getMonth()]:String(m.y);(g[k]=g[k]||[]).push(m)});
    return`<div class="ii-ct ${cls}"><div class="ii-ctt" aria-hidden="true">${tit}</div>${Object.entries(g).map(([k,its])=>`<div class="ii-ctg">${H.esc(k)} (${its.length})</div>${its.map(m=>`<button class="ii-cti" data-ver="${H.esc(m.id)}"><i class="ii-st" aria-hidden="true"></i>${H.esc(m.t)}</button>`).join("")}`).join("")}<div class="ii-ctg ii-off" aria-hidden="true">Offline (12)</div></div>`};

  // post de rede de texto (Twitter 2019, Koo, Threads, Bluesky)
  const post=(e,m,j,c,o)=>{const H=c.H,lk=m.saves||100;
    return art(e,m,`<i class="ii-av" aria-hidden="true"></i><div class="ii-pb"><div class="ii-nm" aria-hidden="true"><b>Não Salvo</b> <span>${o.arroba} · ${num(m,1,23)}h</span></div>
      ${o.pill&&j%5===0?`<span class="ii-pill" aria-hidden="true">${o.pill}</span>`:""}<p class="ii-txt" aria-hidden="true">${T(um(C[e],m,j),m,H).replace(/\n/g,"<br>")}</p>
      <div class="ii-card">${H.th(m)}<div class="ii-cx"><h3>${ab(m,H)}</h3>${ds(m,H)}</div></div>
      <div class="ii-acs" aria-hidden="true"><span>${H.icon("comment")}${H.short(Math.round(lk/7))}</span><span class="rt">${H.icon("reblog")}${H.short(Math.round(lk/2))}</span><span class="lk">${H.icon("heart")}${H.short(lk)}</span><span>${H.icon("share")}</span></div></div>`)};

  const LTI={
    // anos que só existem no imersivo (desligado, continuam como estão)
    anos:{"2018":"yt","2019":"tw19","2020":"live","2023":"thr"},
    rodape:{yt:m=>`${m.views||1000} visualizações`,tw19:()=>"",live:()=>"",thr:()=>""},
    esq:{ork:1},
    topo:{},lado:{},fim:{},item:{},apos:{},
    // cabeçalho do ano com o assunto da rede do layout (o texto padrão do ano pode falar de outra rede)
    cab:{yt:{lema:"A era dos youtubers",txt:"Vlog, react e desafio de canal: \u201cdeixa o like e ativa o sininho\u201d virou bordão e qualquer vídeo caseiro podia virar meme."}},
    precisaYt:{icq:1,wamp:1,ork:1},
    // canal e duração dos vídeos do ano: um pedido por ano (até 50 vídeos), redesenha quando chega
    carregarYt(L,pronto){const ids=[...new Set(L.map(m=>m.yt).filter(y=>y&&!(y in YT)))].slice(0,50);if(!ids.length||typeof apiGet!=="function")return;
      ids.forEach(y=>YT[y]=null);apiGet("/api/yt-info?ids="+ids.join(",")).then(d=>{if(!d||typeof d!=="object")return;let n=0;for(const y of ids)if(d[y]){YT[y]=d[y];n++}if(n)pronto()})},
    yt:YT
  };

  // ===== anos 90: home page pessoal =====
  LTI.topo["95"]=()=>`<div class="ii-90top" aria-hidden="true"><div class="ii-mq"><span>Bem-vindo à minha home page!!! Melhor visualizado em 800x600 com o Netscape</span></div><div class="ii-90c">Você é o visitante nº <b>000.031.415</b></div><div class="ii-obra">Página em construção</div></div>`;
  LTI.item["95"]=(m,j,c)=>{const H=c.H,[q,t]=um(C["95"],m,j);return art("95",m,`<h3><span class="ii-novo" aria-hidden="true">NOVO!</span>${ab(m,H)}</h3>${H.th(m)}${ds(m,H)}<div class="ii-90d">${H.esc(H.data(m))}</div><div class="ii-gb" aria-hidden="true"><b>Livro de visitas:</b> “${T(t,m,H)}” assinado por <u>${H.esc(q)}</u></div>`)};

  // ===== 2000: bate-papo =====
  const NICKS_UOL=["Gatinha_RJ","Moreno_SP","Garota_Linda","Surfista_23","Carioca_Zl","Princesa_15","Gato_Mineiro","Timidinha","Coroa_Enxuto","Japa_SP"];
  // 2 falas por meme: quem fala sai da lista de quem está na sala, cada um com uma fala diferente (o mesmo meme sempre com as mesmas)
  const falasUol=(m,j)=>{const h=hs(m.id+"|"+j),a=h%NICKS_UOL.length,b=(a+1+(h>>>4)%(NICKS_UOL.length-1))%NICKS_UOL.length,f=h>>>9;
    return [[NICKS_UOL[a],C.uol[f%C.uol.length]],[NICKS_UOL[b],C.uol[(f+1+(h>>>3)%(C.uol.length-1))%C.uol.length]]]};
  LTI.lado.uol=()=>`<div class="ii-sala" aria-hidden="true"><b>Pessoas na sala (49)</b>${["NãoSalvo",...NICKS_UOL].map(n=>`<span>${n}</span>`).join("")}</div>`;
  LTI.item.uol=(m,j,c)=>{const H=c.H;return art("uol",m,`<div class="ii-fl"><span class="ii-hr" aria-hidden="true">(${hora(m,j)})</span> <b class="ii-ns">NãoSalvo</b> <span aria-hidden="true">fala para</span> <b aria-hidden="true">Todos</b>:</div><h3>${ab(m,H)}</h3>${ds(m,H)}${H.th(m)}
    <div class="ii-rs" aria-hidden="true">${falasUol(m,j).map(([q,t],i)=>`<p>(${hora(m,j+i+1)}) <b>${q}</b> fala para <b>NãoSalvo</b>: ${H.esc(t)}</p>`).join("")}</div>`)};
  LTI.fim.uol=()=>`<div class="ii-falar" aria-hidden="true"><span>Falar para: <b>Todos ▾</b></span><span class="ii-in">Digite sua mensagem…</span><span class="ii-bt">ENVIAR</span></div>`;

  // ===== 2001: ICQ =====
  LTI.lado.icq=c=>contatos(c,"ii-icqct",`<i class="ii-flor"></i>ICQ · #31415926`);
  LTI.item.icq=(m,j,c)=>{const H=c.H,ext=vid(m)?"avi":"jpg";return art("icq",m,`<div class="ii-tb" aria-hidden="true"><i class="ii-flor"></i>Mensagem de NãoSalvo (#31415926)<span class="ii-uh">uh-oh!</span></div>
    <div class="ii-cp"><div class="ii-de">Recebida em ${H.esc(H.data(m))}, ${hora(m,j)}</div><div class="ii-txt"><h3>${ab(m,H)}</h3>${ds(m,H)}</div>
     <div class="ii-arq">${H.th(m)}<div aria-hidden="true">Arquivo recebido: <b>${H.esc(m.id)}.${ext}</b> (${num(m,1,9)},${num(m,0,10)} MB)<br>${dur(m)?`<span class="ii-mut">Tempo do vídeo: ${mmss(dur(m))}</span>`:""}</div></div>
     <div class="ii-bts" aria-hidden="true"><span>Responder</span><span>Aceitar</span><span>Fechar</span></div></div>`)};

  // ===== 2002: Winamp =====
  LTI.topo.wamp=c=>{const m=c.L[0];return`<div class="ii-wa" aria-hidden="true"><div class="ii-wat">WINAMP</div><div class="ii-lcd"><div><div class="ii-tm">${m&&dur(m)?mmss(dur(m)):"0:00"}</div><div class="ii-esp">${"<i></i>".repeat(14)}</div></div><div class="ii-scr"><span>${m?`1. ${c.H.esc(m.t)}${dur(m)?` (${mmss(dur(m))})`:""} *** `.repeat(2):"musica_nova.mp3"}</span></div><div class="ii-kb">128 kbps · 44 kHz · estéreo</div></div><div class="ii-wb"><b>⏮</b><b>▶</b><b>▮▮</b><b>■</b><b>⏭</b></div></div><div class="ii-plt" aria-hidden="true">WINAMP PLAYLIST EDITOR</div>`};
  LTI.item.wamp=(m,j,c)=>{const H=c.H;return art("wamp",m,`<span class="ii-n" aria-hidden="true">${j+1}.</span>${H.th(m)}<div class="ii-pt"><h3>${ab(m,H)}</h3>${ds(m,H)}</div><span class="ii-dur" aria-hidden="true">${dur(m)?mmss(dur(m)):""}</span>`)};
  // tempo total: a soma dos vídeos do ano (os que ainda não têm duração ficam de fora, com "+")
  LTI.fim.wamp=c=>{const ds=c.L.map(dur),soma=ds.reduce((a,x)=>a+(x||0),0),falta=ds.some(x=>!x);
    return`<div class="ii-pf" aria-hidden="true"><span>+ ADD</span><span>- REM</span><span>SEL</span><span>MISC</span>${soma?`<span class="ii-tot">tempo total: ${mmss(soma)}${falta?"+":""}</span>`:""}</div>`};

  // ===== 2003: Kazaa =====
  LTI.topo.xp=c=>`<div class="ii-kz" aria-hidden="true">Procurar: <span class="ii-in">memes ${c.H.esc(c.lab)}</span><span class="ii-bt">Procurar agora</span><span class="ii-mut">${c.L.length} resultados · 238 usuários</span></div><div class="ii-kzh" aria-hidden="true"><span>Nome do arquivo</span><span>Tamanho</span><span>Usuários</span><span>Status</span></div>`;
  LTI.item.xp=(m,j,c)=>{const H=c.H,p=j===0?100:Math.max(8,100-num(m,0,90));return art("xp",m,`${H.th(m)}<div class="ii-kn"><span class="ii-arqn" aria-hidden="true">${H.esc(m.id)}.${vid(m)?"mpg":"jpg"}</span><h3>${ab(m,H)}</h3>${ds(m,H)}</div><span class="ii-kt" aria-hidden="true">${num(m,1,9)},${num(m,0,10)} MB</span><span class="ii-ku" aria-hidden="true">${"★".repeat(1+hs(m.id)%4)} ${num(m,2,140)}</span><span class="ii-kb2" aria-hidden="true"><i><em style="width:${p}%"></em></i><small>${p}%</small></span>`)};
  LTI.fim.xp=c=>c.L[0]?`<div class="ii-fake" aria-hidden="true"><span>${c.H.esc(c.L[0].id)}_VERSAO_COMPLETA.mpg.exe</span><span>48 KB</span><span>★ 2</span><span>vírus?</span></div>`:"";

  // ===== 2004 e 2006: Orkut =====
  LTI.topo.ork=c=>`<div class="ii-okt" aria-hidden="true"><b>orkut</b><span>Início</span><span>Scraps</span><span>Amigos</span><span>Comunidades</span></div><div class="ii-okh">Página de recados de Não Salvo (${c.L.length})</div>`;
  LTI.lado.ork=()=>`<div class="ii-okp" aria-hidden="true"><i class="ii-okav"></i><b>Não Salvo</b><span>masculino, Brasil</span><dl><dt>fãs</dt><dd>★★★</dd><dt>confiável</dt><dd>●●●</dd><dt>legal</dt><dd>●●●</dd><dt>sexy</dt><dd>●○○</dd></dl><b>Comunidades (4)</b><span>Eu odeio acordar cedo</span><span>Eu nunca terminei uma borracha</span><span>Eu odeio segunda-feira</span><span>Memes que ninguém salvou</span></div>`;
  // o scrap vem do canal que publicou o vídeo no YouTube (nome e foto de verdade, quando a API responde)
  LTI.item.ork=(m,j,c)=>{const H=c.H,[q,t]=um(C.ork,m,j),x=m.yt&&YT[m.yt],quem=canal(m)||q,foto=x&&x.foto;
    return art("ork",m,`<i class="ii-av" aria-hidden="true">${foto?`<img src="${H.esc(foto)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">`:""}</i><div><div class="ii-de" aria-hidden="true"><b>${H.esc(quem)}</b> ${H.esc(H.data(m))}</div><p class="ii-fala" aria-hidden="true">${T(t,m,H)}</p><h3>${ab(m,H)}</h3>${H.th(m)}${ds(m,H)}<div class="ii-ft" aria-hidden="true">responder · excluir · ★ fã do recado</div></div>`)};

  // ===== 2005: Fotolog =====
  LTI.topo.flog=()=>`<div class="ii-flh" aria-hidden="true"><b>fotolog.net/naosalvo</b><span>membro grátis · 1 foto por dia</span></div>`;
  LTI.item.flog=(m,j,c)=>{const H=c.H,n=num(m,4,30);return art("flog",m,`${H.th(m)}<h3>${ab(m,H)}</h3><div class="ii-pd">postado em ${H.esc(H.data(m))} · <span aria-hidden="true">${n} comentários</span></div>${ds(m,H)}
    <div class="ii-gb" aria-hidden="true">${pega(C.flog,m,j,3).map(([q,t])=>`<p><b>${q}:</b> ${H.esc(t)}</p>`).join("")}${j%3===2?`<div class="ii-cheio">Livro de visitas cheio por hoje · volte amanhã ou vire Gold Camera</div>`:""}</div>`)};

  // ===== 2007 e 2008: MSN =====
  LTI.lado.msn=c=>contatos(c,"ii-msnct",`<i class="ii-boneco"></i>Contatos`);
  LTI.item.msn=(m,j,c)=>{const H=c.H,atn=j%4===0;return art("msn",m,`<div class="ii-tb" aria-hidden="true"><i class="ii-boneco"></i><div><b>~*~ NãoSalvo ~*~ •°o.O ${um(C.msnNick,m,j)} O.o°•</b><span>${H.icon("music")}Ouvindo: ${H.esc(m.t)}</span></div></div>
    <div class="ii-cp">${atn?`<div class="ii-atn" aria-hidden="true">NãoSalvo enviou-lhe um pedido de atenção!</div>`:""}<div class="ii-diz" aria-hidden="true"><b>~*~ NãoSalvo ~*~</b> diz:</div><p class="ii-fala" aria-hidden="true">${H.esc(um(C.msn,m,j))}</p><h3 class="ii-fala">${ab(m,H)}</h3>${H.th(m)}${ds(m,H)}
     <div class="ii-diz" aria-hidden="true"><b>você</b> diz:</div><p class="ii-fala ii-eu" aria-hidden="true">${H.esc(um(C.msnEu,m,j+1))}</p></div><div class="ii-dig" aria-hidden="true">NãoSalvo está digitando uma mensagem…</div>`,atn?" ii-atnw":"")};

  // ===== 2009 e 2010: Twitter do passarinho (os itens já são tweets; ganha a caixa "O que você está fazendo?") =====
  LTI.topo.tw=()=>`<div class="ii-twq" aria-hidden="true"><b>O que você está fazendo?</b><span class="ii-in"></span><div><span class="ii-cnt">140</span><span class="ii-bt">atualizar</span></div></div>`;

  // ===== 2011 e 2012: Facebook =====
  LTI.lado.fb=c=>{const H=c.H,L=mesmos(c,6);return`<div class="ii-tk"><b aria-hidden="true">Atividade</b>${L.map((m,i)=>`<p><span aria-hidden="true">${H.esc(C.fb[i%C.fb.length][0])} ${C.fbAt[i%3]} </span><button class="ii-lk" data-ver="${H.esc(m.id)}">${H.esc(m.t)}</button></p>`).join("")}</div><div class="ii-chat" aria-hidden="true">Bate-papo (12)</div>`};
  LTI.item.fb=(m,j,c)=>{const H=c.H,lk=m.saves||100,cut=c.k==="2011";return art("fb",m,`<div class="ii-who"><i class="ii-av" aria-hidden="true"></i><div><b aria-hidden="true">Não Salvo</b><span aria-hidden="true"> compartilhou ${vid(m)?"um vídeo":"uma foto"}.</span><br><span class="ii-mut">${H.esc(H.data(m))}</span></div></div>
    <h3>${ab(m,H)}</h3>${ds(m,H)}${H.th(m)}<div class="ii-ac" aria-hidden="true">${cut?"Cutucar":"Curtir"} · Comentar · Compartilhar</div>
    <div class="ii-cur" aria-hidden="true">${H.icon("thumbUp")}Você e outras ${H.fmt(lk)} pessoas curtiram isso.</div>${cms("fb",m,j,2,H)}<div class="ii-esc" aria-hidden="true"><span>Escreva um comentário…</span></div>`)};
  LTI.apos.fb=()=>"";
  const farm=(m,j)=>j%4===3?`<div class="ii-farm" aria-hidden="true"><i></i><div><b>${um(C.fb,m,j)[0]}</b> precisa da sua ajuda na fazenda!<br><span class="ii-lkf">Enviar regador</span> · <span>Ignorar todos os pedidos do FarmVille</span></div></div>`:"";
  {const base=LTI.item.fb;LTI.item.fb=(m,j,c)=>base(m,j,c)+farm(m,j)}

  // ===== 2013: Ask.fm =====
  LTI.topo.ask=c=>{const H=c.H;return`<div class="ii-askp" aria-hidden="true"><i class="ii-av"></i><div><b>@naosalvo</b><span>${c.L.length*37+1302} respostas · 9.870 curtidas</span></div></div><div class="ii-askq" aria-hidden="true"><span class="ii-in">Faça uma pergunta para @naosalvo…</span><span class="ii-chk">${H.icon("check")}Perguntar anonimamente</span><span class="ii-bt">Perguntar</span></div>`};
  LTI.item.ask=(m,j,c)=>{const H=c.H;return art("ask",m,`<p class="ii-q" aria-hidden="true">${T(um(C.ask,m,j),m,H)}</p><div class="ii-anon" aria-hidden="true">Pergunta anônima · respondida há ${num(m,1,9)} horas</div><h3>${ab(m,H)}</h3>${H.th(m)}${ds(m,H)}<div class="ii-ft" aria-hidden="true">${H.icon("heart")}${H.short(m.saves||100)} curtidas · Responder · Compartilhar</div>`)};

  // ===== 2014: WhatsApp (os vídeos já são as mensagens no grupo da família) =====
  LTI.topo.zap=()=>`<div class="ii-zh" aria-hidden="true"><i class="ii-av"></i><div><b>Família</b><span>Tia chata, Primo caloteiro, Vó do bom dia, Tio do pavê, Mãe coruja, você</span></div></div>`;
  LTI.fim.zap=()=>`<div class="ii-zin" aria-hidden="true"><span class="ii-in">Digite uma mensagem</span><span class="ii-mic">${icon("mic")}</span></div>`;

  // ===== 2015: Vine =====
  LTI.item.vine=(m,j,c)=>{const H=c.H;return art("vine",m,`${H.th(m)}<span class="ii-loop" aria-hidden="true">↻ 6s</span><h3>${ab(m,H)}</h3><div class="ii-ft" aria-hidden="true"><span>@naosalvo</span><b>↻ ${H.short((m.views||1000)*12)} loops</b></div>`)};

  // ===== 2016: Snapchat =====
  LTI.topo.snap=()=>`<div class="ii-snh" aria-hidden="true"><b>Bate-papo</b><span>Toque para ver · os snaps somem depois de vistos</span></div>`;
  LTI.item.snap=(m,j,c)=>{const H=c.H,visto=j%3===2;return art("snap",m,`<i class="ii-sq${vid(m)?"":" foto"}${visto?" visto":""}" aria-hidden="true"></i><div class="ii-sn"><h3>${ab(m,H)}</h3><span class="ii-mut" aria-hidden="true">${visto?"Visto · some em 24h":`Toque para ver · há ${num(m,1,59)} min`}</span></div>${H.th(m)}`,visto?" visto":"")};

  // ===== 2017: Instagram =====
  LTI.topo.ig=c=>{const H=c.H;return`<div class="ii-sts">${mesmos(c,12).map(m=>`<button class="ii-st" data-ver="${H.esc(m.id)}" title="${H.esc(m.t)}"><i style="background-image:url('${H.esc(m.img||(m.yt?`https://i.ytimg.com/vi/${m.yt}/mqdefault.jpg`:""))}')"></i><span>${H.esc(m.t)}</span></button>`).join("")}</div>`};
  LTI.item.ig=(m,j,c)=>{const H=c.H,lk=m.saves||100;return art("ig",m,`<div class="ii-igh" aria-hidden="true"><i class="ii-av"></i><b>naosalvo</b><span>Brasil</span></div>${H.th(m)}
    <div class="ii-iga" aria-hidden="true">${H.icon("heart")}${H.icon("comment")}${H.icon("send")}<span></span>${H.icon("bookmark")}</div><div class="ii-igl" aria-hidden="true">${H.fmt(lk)} curtidas</div>
    <h3>${ab(m,H)}</h3>${ds(m,H)}<div class="ii-igv" aria-hidden="true">Ver todos os ${num(m,12,300)} comentários</div>${cms("ig",m,j,2,H)}<div class="ii-igd">${H.esc(H.data(m))}</div>`)};

  // ===== 2018: YouTube (a era dos youtubers) =====
  // o logo é o desenhado do player do site (TV com antena), não o do YouTube
  LTI.topo.yt=c=>`<div class="ii-ytb" aria-hidden="true"><b class="ii-ytl"><svg viewBox="0 0 34 30" aria-hidden="true"><path d="M11 2l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><rect x="1.5" y="8" width="31" height="20.5" rx="5" fill="currentColor"/><rect x="5" y="11.5" width="24" height="13.5" rx="3" fill="#fff"/><path d="M14.5 14.5v7.5l6.5-3.75z" fill="currentColor"/></svg>YouTube</b><span class="ii-in">memes ${c.H.esc(c.lab)}</span></div>`;
  LTI.lado.yt=c=>{const H=c.H;return`<div class="ii-ytn"><b aria-hidden="true">A seguir</b>${c.L.slice(-5).map(m=>`<button class="ii-ytr" data-ver="${H.esc(m.id)}">${H.th(m)}<span><b>${H.esc(m.t)}</b><small>Não Salvo · ${H.short(m.views||1000)} visualizações</small></span></button>`).join("")}</div>`};
  LTI.item.yt=(m,j,c)=>{const H=c.H;return art("yt",m,`${H.th(m)}<div class="ii-ytx"><h3>${ab(m,H)}</h3><div class="ii-ytv"><span>${H.fmt(m.views||1000)} visualizações</span><span>${H.esc(H.data(m))}</span><span aria-hidden="true">${H.icon("thumbUp")}${H.short(m.saves||100)}</span></div>
    <div class="ii-ytc" aria-hidden="true"><i class="ii-av"></i><div><b>Não Salvo</b><small>1,2 mi de inscritos</small></div><span class="ii-insc">INSCRITO</span><span class="ii-sino">${H.icon("bell")}</span></div>${ds(m,H)}</div>`)};

  // ===== 2019: Twitter BR (tema escuro) =====
  LTI.topo.tw19=()=>`<div class="ii-pgh" aria-hidden="true">Página inicial</div><div class="ii-wq" aria-hidden="true"><i class="ii-av"></i><span>O que está acontecendo?</span><span class="ii-bt">Tweetar</span></div>`;
  LTI.item.tw19=(m,j,c)=>post("tw19",m,j,c,{arroba:"@naosalvo"});
  LTI.lado.tw19=c=>{const H=c.H;return`<div class="ii-trd"><b aria-hidden="true">O que está acontecendo</b>${mesmos(c,6).map((m,i)=>`<button class="ii-trb" data-ver="${H.esc(m.id)}"><small aria-hidden="true">${i+1} · Assunto do momento no Brasil</small><span>${H.esc(m.t)}</span><small aria-hidden="true">${H.short((m.saves||100)*40)} Tweets</small></button>`).join("")}</div>`};
  // ===== 2022: Koo · 2023: Threads · 2024: Bluesky =====
  LTI.item.koo=(m,j,c)=>post("koo",m,j,c,{arroba:"@naosalvo",pill:"Koo em português"});
  LTI.topo.thr=()=>`<div class="ii-thn" aria-hidden="true">Não Salvo é novo no Threads</div>`;
  LTI.item.thr=(m,j,c)=>post("thr",m,j,c,{arroba:"naosalvo"});
  LTI.topo.bsky=()=>`<div class="ii-bst" aria-hidden="true"><b>Descobrir</b><span>Seguindo</span><span>Vídeos</span></div>`;
  LTI.item.bsky=(m,j,c)=>post("bsky",m,j,c,{arroba:"@naosalvo.bsky.social",pill:"chegou do X"});

  // ===== 2020: a era das lives =====
  LTI.item.live=(m,j,c)=>{const H=c.H,ch=pega(C.live,m,j,7);return art("live",m,`<div class="ii-lv">${H.th(m)}<span class="ii-ao" aria-hidden="true"><b>AO VIVO</b><span>${H.icon("eye")}${H.short((m.views||1000)*31)} assistindo</span></span></div>
    <div class="ii-lch" aria-hidden="true"><b>Chat ao vivo</b><div class="ii-lr">${[...ch,...ch].map(([q,t])=>`<p><b>${q}</b> ${H.esc(t)}</p>`).join("")}</div></div><div class="ii-lx"><h3>${ab(m,H)}</h3>${ds(m,H)}</div>`)};

  // ===== 2021: Kwai e 2025/2026: vídeo curto (TikTok) =====
  const curto=(e,m,j,c,extra)=>{const H=c.H,lk=m.saves||100;return art(e,m,`${H.th(m)}<div class="ii-rail" aria-hidden="true"><i class="ii-av"></i><span>${H.icon("heart")}${H.short(Math.round((m.views||1000)/3))}</span><span>${H.icon("comment")}${H.short(lk)}</span><span>${H.icon("share")}${H.short(Math.round(lk/2))}</span></div>
    <div class="ii-cap"><b aria-hidden="true">@naosalvo</b><h3>${ab(m,H)}</h3>${ds(m,H)}<span class="ii-som" aria-hidden="true">${H.icon("music")}${extra}</span></div>`)};
  // moedas: as da conta de quem está vendo (convidado não tem)
  LTI.topo.kwai=()=>{const eco=typeof ECO!=="undefined"&&ECO.pronto&&!ECO.convidado?ECO:null;
    return`<div class="ii-kwt" aria-hidden="true"><span>Seguindo</span><b>Descobrir</b><span>Perto</span>${eco?`<span class="ii-coin">${icon("coin")}${fmt(eco.moedas)} moeda${eco.moedas===1?"":"s"}</span>`:""}</div>`};
  LTI.item.kwai=(m,j,c)=>curto("kwai",m,j,c,"+10 moedas por assistir");
  LTI.topo.tt=()=>`<div class="ii-ttt" aria-hidden="true"><span>Seguindo</span><b>Para você</b></div>`;
  LTI.item.tt=(m,j,c)=>curto("tt",m,j,c,um(C.tt,m,j));

  window.LTI=LTI;
})();

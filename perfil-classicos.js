// ===== Perfil: as 15 redes clássicas, cada uma com a cara inteira da época =====
// Cada rede mostra as figurinhas no "jeito" dela: amigos no Orkut, arquivos no ICQ e no Kazaa, faixas no Winamp,
// tweets no Twitter, perguntas respondidas no Ask.fm, vídeos em loop no Vine... Logos não são copiados: o nome é
// escrito em letra comum e os ícones são desenhados em CSS. Os enfeites (barras, menus, relógio) são aria-hidden.
// Peças que funcionam (recados, vitrine de trocas, publicações, carta favorita, lápis do dono) vêm prontas do perfil.html.
function perfilClassicos(x){
  const {p,L,ap,desde,nRec,a,figs,cols,rec,pat,fav,posts,vit,caixa,grade,ordem}=x;
  const eu=p.eh_meu,fv=P.carta_favorita;
  const lista=n=>MOSTRAR_TODAS?ordem:ordem.slice(0,n);
  const mais=(n,t)=>ordem.length>n&&!MOSTRAR_TODAS?`<button type="button" class="pf-bt pf-mais" data-todas>${esc(t)}</button>`:"";
  const semFig=t=>`<p class="pf-vazio">${eu?"Você ainda não tem figurinhas. Abra um pacote no <a href=\"album.html\">álbum</a>!":esc(t||"Ainda sem figurinhas.")}</p>`;
  const hs=s=>{let h=7;for(const c of String(s))h=(h*31+c.charCodeAt(0))>>>0;return h};
  const colN=id=>{const c=colecao(id);return c?c.n:id};
  const colIc=id=>{const c=colecao(id);return c?c.ic:"📒"};
  const NIV={Comum:1,Relevante:2,Raro:3,"Relíquia":4,"Lendário":5,"Mítico":6};
  const estrelas=r=>"★".repeat(NIV[r]||1)+"☆".repeat(6-(NIV[r]||1));
  const dur=c=>{const s=95+hs(c.id)%190;return `${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`};
  const kb=c=>24+hs(c.id)%170;
  const mini=c=>quadro(c,"q qm");
  const favNome=fv?esc(fv.nome):"";
  const nick=String(p.apelido).replace(/[^A-Za-z0-9_]/g,"");
  const hoje=new Date();
  const pctCol=k=>k.total?Math.round(k.tenho/k.total*100):0;
  const stCol=k=>k.completa?"on":k.tenho?"aus":"off";
  const T={};

  // ---------------- HOME PAGE (1998): navegador da época, página de estrelinhas, contador, livro de visitas ----------------
  T.homepage=()=>`<div class="hp-nav">
    <div class="hp-tit" aria-hidden="true"><span>Navegador - [Home Page de ${ap}]</span><i><b>_</b><b>□</b><b>×</b></i></div>
    <div class="hp-menu" aria-hidden="true"><span>Arquivo</span><span>Editar</span><span>Exibir</span><span>Ir</span><span>Favoritos</span><span>Opções</span><span>Janela</span><span>Ajuda</span></div>
    <div class="hp-tool" aria-hidden="true">${["Voltar","Avançar","Início","Recarregar","Imagens","Imprimir","Localizar","Parar"].map((t,i)=>`<span><i class="hp-ic hp-i${i}"></i>${t}</span>`).join("")}<b class="hp-globo"></b></div>
    <div class="hp-loc" aria-hidden="true"><span>Endereço:</span><code>http://www.paginas.naosalvo.com.br/~${ap.toLowerCase()}/index.htm</code></div>
    <div class="hp-pg">
      <aside class="hp-frame" aria-hidden="true"><b class="hp-fl">~ MENU ~</b><span>» Página inicial</span><span>» Sobre mim</span><span>» Minhas fotos <em>NOVO!</em></span><span>» Livro de visitas</span><span>» Links legais</span><span>» Trocas</span>
        <span class="hp-mail"><i></i>Me mande um e-mail!</span><span class="hp-88">FEITO NO<br>BLOCO DE NOTAS</span><span class="hp-88 b">800 x 600<br>MELHOR VISTO</span></aside>
      <div class="hp-main">
        <div class="hp-mq" aria-hidden="true"><span>*** Seja bem-vindo à minha home page!!! Assine o livro de visitas e volte sempre!!! *** Troco figurinhas!!! ***</span></div>
        <h1 class="pf-nome hp-h1"><span>Bem-vindo à home page de ${ap}!!!</span></h1>
        <p class="hp-cont">Você é o visitante nº <span class="hp-odo" aria-label="${7000+a.tenho*13+nRec}">${String(7000+a.tenho*13+nRec).padStart(7,"0").split("").map(d=>`<b>${d}</b>`).join("")}</span></p>
        <div class="hp-obra" aria-hidden="true"><b>EM CONSTRUÇÃO</b><span>desculpe a bagunça!</span></div>
        <table class="hp-tab"><caption><span class="hp-h2">Sobre mim</span></caption><tr><td class="hp-foto">${fotoPerfil(p)}<p class="hp-leg">Este sou eu!!! :)</p></td>
          <td class="hp-sobre"><p><b>Apelido:</b> ${ap}</p><p><b>Figurinhas:</b> ${a.tenho} de ${a.total}</p><p><b>Coleções completas:</b> ${a.colecoes_completas}</p><p><b>No Não Salvo desde:</b> ${esc(desde)}</p>${pat}</td></tr></table>
        <hr class="hp-hr">
        <section class="hp-sec"><h2 class="pf-h hp-h2">Livro de visitas (${nRec})</h2>${rec}</section>
        ${posts?`<hr class="hp-hr"><section class="hp-sec">${posts}</section>`:""}${vit?`<hr class="hp-hr"><section class="hp-sec">${vit}</section>`:""}
        <hr class="hp-hr">
        <section class="hp-sec"><h2 class="pf-h hp-h2">Minha galeria de fotos (${a.tenho})</h2>${ordem.length?`<div class="hp-gal">${lista(12).map(c=>`<figure class="hp-fig">${quadro(c,"q")}<figcaption>${esc(c.nome)}</figcaption></figure>`).join("")}</div>${mais(12,"Ver todas as fotos!!!")}`:semFig()}</section>
        <div class="hp-duas"><section class="hp-sec"><h2 class="pf-h hp-h2">Minha figurinha favorita</h2>${fav}</section>
          <section class="hp-sec"><h2 class="pf-h hp-h2">Meus links legais (coleções)</h2>${cols}</section></div>
        <div class="hp-ring" aria-hidden="true"><span>« anterior</span><b>WebRing dos Colecionadores</b><span>próximo »</span><span>aleatório</span></div>
      </div>
    </div>
    <div class="hp-status" aria-hidden="true"><span>Documento: Concluído</span><span>100%</span></div>
  </div>`;

  // ---------------- ICQ (1999): área de trabalho, lista de contatos com florzinhas, informações e arquivos recebidos ----------------
  const uin=String(10000000+a.tenho*991+hs(p.apelido)%900000);
  const flor=s=>`<i class="iq-flor ${s}" aria-hidden="true"></i>`;
  T.icq=()=>`<div class="iq-desk">
    <div class="iq-wins">
      <section class="iq-win iq-lista"><div class="iq-tit" aria-hidden="true"><span>${flor("on")} ${uin}</span><i><b>_</b><b>×</b></i></div>
        <div class="iq-me">${fotoPerfil(p)}<div><h1 class="pf-nome">${ap}</h1><div class="iq-uin">UIN ${uin}</div><span class="iq-st">${flor("on")}Disponível</span></div></div>
        <h2 class="iq-gr">Online (${a.colecoes.filter(k=>k.tenho).length})</h2>
        <ul class="iq-cts">${a.colecoes.filter(k=>k.tenho).map(k=>`<li>${flor(k.completa?"on":"aus")}<span>${esc(k.nome)}</span><small>${k.tenho}/${k.total}</small></li>`).join("")||`<li class="iq-nada">ninguém online</li>`}</ul>
        ${a.colecoes.some(k=>!k.tenho)?`<h2 class="iq-gr">Offline (${a.colecoes.filter(k=>!k.tenho).length})</h2><ul class="iq-cts off">${a.colecoes.filter(k=>!k.tenho).map(k=>`<li>${flor("off")}<span>${esc(k.nome)}</span><small>0/${k.total}</small></li>`).join("")}</ul>`:""}
        <div class="iq-bts" aria-hidden="true"><span class="iq-main">${flor("on")}ICQ</span><span>Serviços</span><span>Disponível</span></div>
      </section>
      <div class="iq-col">
        <section class="iq-win"><div class="iq-tit" aria-hidden="true"><span>Informações do usuário - ${ap}</span><i><b>×</b></i></div>
          <div class="iq-abas" aria-hidden="true"><span class="on">Principal</span><span>Mais</span><span>Sobre</span><span>Interesses</span></div>
          <div class="iq-info"><dl class="iq-campos"><div><dt>Apelido</dt><dd>${ap}</dd></div><div><dt>UIN</dt><dd>${uin}</dd></div><div><dt>Figurinhas</dt><dd>${a.tenho} de ${a.total}</dd></div><div><dt>Coleções completas</dt><dd>${a.colecoes_completas}</dd></div><div><dt>Membro desde</dt><dd>${esc(desde)}</dd></div><div class="iq-pat"><dt>Patente</dt><dd>${pat}</dd></div></dl>
            <div class="iq-fav"><h2 class="pf-h">Foto</h2>${fav}</div></div></section>
        <section class="iq-win iq-msg"><div class="iq-tit" aria-hidden="true"><span>Mensagem para ${ap}</span><i><b>×</b></i></div><div class="iq-corpo"><h2 class="pf-h">${esc(L.recados)} (${nRec})</h2>${rec}</div></section>
        ${vit?`<section class="iq-win"><div class="iq-tit" aria-hidden="true"><span>Transferência de arquivos - troca</span><i><b>×</b></i></div><div class="iq-corpo">${vit}</div></section>`:""}
        ${posts?`<section class="iq-win"><div class="iq-tit" aria-hidden="true"><span>Arquivos enviados</span><i><b>×</b></i></div><div class="iq-corpo">${posts}</div></section>`:""}
        <section class="iq-win"><div class="iq-tit" aria-hidden="true"><span>Arquivos recebidos</span><i><b>×</b></i></div><div class="iq-corpo"><h2 class="pf-h">Arquivos recebidos: figurinhas (${a.tenho})</h2>
          ${ordem.length?`<ul class="iq-arqs">${lista(10).map(c=>`<li>${mini(c)}<span class="iq-nm"><b>${esc(c.nome)}.jpg</b><small>${esc(colN(c.colecao_id))} · ${esc(c.raridade)}</small></span><span class="iq-bar" aria-hidden="true"><i></i></span><em>${kb(c)} KB</em></li>`).join("")}</ul>${mais(10,"Mostrar todos os arquivos")}`:semFig("Nenhum arquivo recebido ainda.")}</div></section>
      </div>
    </div>
    <div class="iq-task" aria-hidden="true"><span class="iq-start">Iniciar</span><span class="iq-tb">${flor("on")}ICQ - ${ap}</span><span class="iq-tray">${flor("on")}21:42</span></div>
  </div>`;

  // ---------------- ORKUT (2006): perfil em 3 colunas, amigos = figurinhas, comunidades = coleções ----------------
  T.orkut=()=>`<div class="ok-top"><b class="ok-logo" aria-hidden="true">orkut</b><nav aria-hidden="true"><span>Início</span><span>Perfil</span><span>Scraps</span><span>Amigos</span><span>Comunidades</span></nav><span class="ok-busca" aria-hidden="true">pesquisa do orkut</span><span class="ok-sair" aria-hidden="true">${ap.toLowerCase()}@naosalvo · Sair</span></div>
   <div class="pf-g ok-g"><div class="pf-c ok-esq"><div class="ok-card ok-eu">${fotoPerfil(p)}<div class="pf-nome">${ap}</div><div class="pf-cap">Brasil</div>
       <ul class="ok-menu" aria-hidden="true"><li><i class="ok-i ok-i1"></i>perfil</li><li><i class="ok-i ok-i2"></i>scraps (${nRec})</li><li><i class="ok-i ok-i3"></i>fotos (${a.tenho})</li><li><i class="ok-i ok-i4"></i>depoimentos (0)</li><li><i class="ok-i ok-i5"></i>comunidades (${a.colecoes.length})</li></ul></div></div>
    <div class="pf-c ok-meio"><div class="ok-card"><h1 class="ok-ola">${ap}</h1><p class="ok-sorte"><b>Sorte do dia:</b> ${esc(sorte(p.apelido))}</p>
       <div class="ok-stats" aria-hidden="true"><span><i class="ok-i ok-i2"></i>scraps <b>${nRec}</b></span><span><i class="ok-i ok-i3"></i>fotos <b>${a.tenho}</b></span><span><i class="ok-i ok-i6"></i>fãs <b>${a.colecoes_completas*7+nRec}</b></span></div>
       <div class="ok-qual" aria-hidden="true"><span><b>confiável</b><i class="ok-c"></i><i class="ok-c"></i><i class="ok-c"></i></span><span><b>legal</b><i class="ok-l"></i><i class="ok-l"></i><i class="ok-l"></i></span><span><b>sexy</b><i class="ok-s"></i><i class="ok-s off"></i><i class="ok-s off"></i></span></div>
       <h2 class="ok-sub">social</h2><table class="ok-tab"><tr><th scope="row">relacionamento:</th><td>colecionando figurinhas</td></tr><tr><th scope="row">patente:</th><td>${pat}</td></tr><tr><th scope="row">figurinhas:</th><td>${a.tenho} de ${a.total}</td></tr><tr><th scope="row">coleções completas:</th><td>${a.colecoes_completas}</td></tr><tr><th scope="row">quem sou eu:</th><td>colecionador da internet brasileira desde ${esc(desde)}</td></tr></table></div>
     <div class="ok-card"><h2 class="pf-h">${esc(L.recados)} de ${ap} (${nRec})</h2>${rec}</div>${caixa("ok-card",posts)}${caixa("ok-card",vit)}</div>
    <div class="pf-c ok-dir"><div class="ok-card"><h2 class="pf-h">amigos (${a.tenho})</h2>${ordem.length?`<div class="ok-amgs">${lista(9).map(c=>`<div class="ok-amg">${quadro(c,"q")}<span>${esc(c.nome)}</span></div>`).join("")}</div>${mais(9,"ver todos")}`:semFig("nenhum amigo ainda")}</div>
     <div class="ok-card"><h2 class="pf-h">comunidades (${a.colecoes.length})</h2><div class="ok-coms">${a.colecoes.slice(0,9).map(k=>{const c=colecao(k.id);return `<div class="ok-com"><span class="ok-ci" style="--cc:${esc(c?c.c:"#c4006a")}" aria-hidden="true">${esc(c?c.ic:"📒")}</span><span>${esc(k.nome)} (${k.tenho})</span></div>`}).join("")}</div></div>
     <div class="ok-card"><h2 class="pf-h">carta favorita</h2>${fav}</div></div></div>`;

  // ---------------- FOTOLOG (2004): foto do dia, livro de visitas, calendário e fotos antigas ----------------
  const cal=()=>{const y=hoje.getFullYear(),m=hoje.getMonth(),d1=new Date(y,m,1).getDay(),n=new Date(y,m+1,0).getDate(),h=hs(p.apelido);
    let c="";for(let i=0;i<d1;i++)c+="<i></i>";for(let d=1;d<=n;d++)c+=`<i class="${d===hoje.getDate()?"hj":(d<hoje.getDate()&&(h>>d)%3===0)?"ft":""}">${d}</i>`;
    return `<div class="fl-cal" aria-hidden="true"><b>${hoje.toLocaleDateString("pt-BR",{month:"long",year:"numeric"})}</b><div class="fl-sem">${["D","S","T","Q","Q","S","S"].map(z=>`<span>${z}</span>`).join("")}${c}</div></div>`};
  T.fotolog=()=>`<div class="fl-top"><b class="fl-logo" aria-hidden="true">fotolog</b><nav aria-hidden="true"><span>início</span><span>explorar</span><span>grupos</span><span>membros</span></nav><span class="fl-gold" aria-hidden="true">★ Gold Camera</span></div>
   <div class="fl-cab"><h1 class="pf-nome">${ap}</h1><span>${esc(visitasTxt())}</span></div>
   <div class="pf-g fl-g"><div class="pf-c"><div class="fl-post"><div class="fl-moldura">${fav}</div>
       <h2 class="fl-tit">${fv?favNome:"minha figurinha favorita"}</h2><p class="fl-txt">${fv?`a figurinha favorita de ${ap}. ${esc(fv.raridade)}! comentem :D`:"ainda sem foto do dia... escolhe uma figurinha favorita!"}</p><p class="fl-data">${esc(hoje.toLocaleDateString("pt-BR"))}</p>
       <div class="fl-nav" aria-hidden="true"><span>« foto anterior</span><span>próxima foto »</span></div>
       <div class="fl-livro"><h2 class="pf-h">${esc(L.recados)} · ${nRec} ${nRec===1?"pessoa assinou":"pessoas assinaram"}</h2>${rec}</div></div>
     ${caixa("fl-post",vit)}${caixa("fl-post",posts)}</div>
    <div class="pf-c"><div class="fl-side fl-eu">${fotoPerfil(p)}<p class="fl-bio">${ap} · no Não Salvo desde ${esc(desde)}</p>${pat}</div>
     <div class="fl-side">${cal()}</div>
     <div class="fl-side"><h2 class="pf-h">fotos antigas (${a.tenho})</h2>${ordem.length?`<div class="fl-tira">${lista(12).map(c=>quadro(c,"q")).join("")}</div>${mais(12,"ver todas")}`:semFig("nenhuma foto ainda")}</div>
     <div class="fl-side"><h2 class="pf-h">flogs amigos (coleções)</h2>${cols}</div></div></div>`;
  function visitasTxt(){return `${x.visitas} visitas hoje · desde ${desde}`}

  // ---------------- MSN (2005): área de trabalho, lista de contatos, janela de conversa e pasta compartilhada ----------------
  const mnJan=(t,corpo,cls)=>`<section class="mn-win ${cls||""}"><div class="mn-tit" aria-hidden="true"><span>${t}</span><i><b></b><b></b><b></b></i></div>${corpo}</section>`;
  T.msn=()=>`<div class="mn-desk">
    ${mnJan("Não Salvo Messenger",`<div class="mn-menu" aria-hidden="true"><span>Arquivo</span><span>Contatos</span><span>Ações</span><span>Ferramentas</span><span>Ajuda</span></div>
      <div class="mn-eu"><div class="mn-dp">${fotoPerfil(p)}</div><div><h1 class="pf-nome">~*~ ${ap} ~*~</h1><span class="mn-st">(Online)</span><p class="mn-pm">${fv?`♫ ouvindo: ${favNome}`:"(sem mensagem pessoal)"}</p></div></div>
      <div class="mn-busca" aria-hidden="true">Localizar um contato ou número...</div>
      <h2 class="mn-gr">Coleções (${a.colecoes_completas}/${a.colecoes.length})</h2>
      <ul class="mn-cts">${a.colecoes.map(k=>`<li class="${stCol(k)}"><i aria-hidden="true"></i><span><b>${esc(k.nome)}</b><small>${k.completa?"completa!":k.tenho?`${k.tenho}/${k.total} figurinhas`:"(Offline)"}</small></span></li>`).join("")}</ul>
      <div class="mn-pat">${pat}</div>
      <div class="mn-ad" aria-hidden="true"><b>Dica:</b> mande um “chamar a atenção” e a janela de ${ap} vai tremer. (Aqui não, que isso é um museu.)</div>`,"mn-lista")}
    <div class="mn-dir">
      ${mnJan(`${ap} - Conversa`,`<div class="mn-tool" aria-hidden="true">${["Convidar","Enviar arquivos","Vídeo","Voz","Atividades","Jogos"].map((t,i)=>`<span><i class="mn-ti mn-t${i}"></i>${t}</span>`).join("")}</div>
        <div class="mn-corpo"><div class="mn-papo"><p class="mn-para" aria-hidden="true">Para: <b>${ap}</b> &lt;${ap.toLowerCase()}@naosalvo&gt;</p><h2 class="pf-h">${esc(L.recados)} (${nRec})</h2>${rec}<div class="mn-emo" aria-hidden="true"><span>☺</span><span>;)</span><span>(Y)</span><span>♫</span><span>(K)</span><b>Chamar a atenção</b></div></div>
        <div class="mn-dps" aria-hidden="true"><div class="mn-dp">${gato(p.avatar_gato,p.apelido)}</div><div class="mn-dp mn-dp2"><span>você</span></div></div></div>`,"mn-conv")}
      ${vit?mnJan("Compartilhando para troca",`<div class="mn-pasta">${vit}</div>`):""}
      ${posts?mnJan("Compartilhados",`<div class="mn-pasta">${posts}</div>`):""}
      ${mnJan(`Pasta compartilhada com ${ap}`,`<div class="mn-pasta"><h2 class="pf-h">Figurinhas (${a.tenho})</h2>${figs}</div>`)}
      ${mnJan("Carta favorita",`<div class="mn-pasta mn-favw">${fav}</div>`)}
    </div>
    <div class="mn-toast" aria-hidden="true">${gato(p.avatar_gato,p.apelido,"pf-mini")}<span><b>${ap}</b> acabou de entrar.</span></div>
  </div>`;

  // ---------------- TWITTER (2009): céu com nuvens, "O que você está fazendo?", figurinhas viram tweets ----------------
  T.twitter=()=>`<div class="tw-topo" aria-hidden="true"><b class="tw-logo">twitter</b><nav><span>Início</span><span>Perfil</span><span>Encontrar pessoas</span><span>Configurações</span><span>Ajuda</span><span>Sair</span></nav></div>
   <div class="pf-g tw-g"><div class="pf-c main"><div class="tcab">${fotoPerfil(p)}<h1 class="pf-nome">${ap}</h1></div>
     ${eu?"":`<div class="tw-men">${rec.split("</form>")[0]}${rec.includes("</form>")?"</form>":""}</div>`}
     <div class="tw-abas" aria-hidden="true"><span class="on">Atualizações</span><span>Favoritos</span></div>
     ${ordem.length?`<ol class="tw-tl">${lista(8).map(c=>`<li class="tw-tw">${mini(c)}<p><b class="tw-u">${ap}</b> consegui a figurinha <b>${esc(c.nome)}</b> (${esc(c.raridade)}) no álbum! <span class="tw-h">#naosalvo</span> <span class="tw-meta">via álbum do Não Salvo</span></p></li>`).join("")}</ol>${mais(8,"mais")}`:semFig("Nenhuma atualização ainda.")}
     ${posts}${vit}<div class="pf-box tw-mencoes"><h2 class="pf-h">${esc(L.recados)} (${nRec})</h2>${eu?rec:rec.slice(rec.indexOf("</form>")+7)}</div></div>
    <div class="pf-c lado"><div class="tw-bio"><p><b>Nome</b> ${ap}</p><p><b>Local</b> Brasil</p><p><b>Bio</b> Colecionando figurinhas da internet brasileira desde ${esc(desde)}.</p></div>
     <div class="nums"><span><b>${a.colecoes_completas}</b><span>coleções</span></span><span><b>${a.tenho}</b><span>figurinhas</span></span><span><b>${fmt(P.xp)}</b><span>XP</span></span></div>
     <div class="pf-box">${pat}</div><div class="pf-box"><h2 class="pf-h">Favorito</h2>${fav}</div>
     <div class="pf-box"><h2 class="pf-h">Seguindo (coleções)</h2><div class="tw-seg">${a.colecoes.map(k=>`<span title="${esc(k.nome)} ${k.tenho}/${k.total}" style="--cc:${esc((colecao(k.id)||{}).c||"#888")}">${esc(colIc(k.id))}<em class="sr-only">${esc(k.nome)} ${k.tenho}/${k.total}</em></span>`).join("")}</div></div>
     <div class="pf-box tw-tt" aria-hidden="true"><h2 class="pf-h">Trending Topics</h2><span>#naosalvo</span><span>#TrocoFigurinha</span><span>#${esc(nick||"colecionador")}NoTwitter</span><span>Lendas do Orkut</span></div></div></div>`;

  // ---------------- FACEBOOK (2008): barra azul, foto grande, mural, amigos e fotos ----------------
  T.facebook=()=>`<div class="pf-top fb-top"><b class="fb-logo" aria-hidden="true">facebook</b><nav aria-hidden="true"><span>Início</span><span>Perfil</span><span>Amigos</span><span>Caixa de entrada</span></nav><span class="fb-conta" aria-hidden="true">${ap} · Configurações · Sair</span></div>
   <div class="pf-g fb-g"><div class="pf-c fb-esq">${fotoPerfil(p)}<div class="fb-acoes" aria-hidden="true"><span>Enviar mensagem para ${ap}</span><span>Cutucar ${ap}</span></div>
     <div class="caixa info" id="fb-info"><h2 class="pf-h">Informações</h2><p><b>Patente:</b> ${P.patente?esc(P.patente.nome):"-"}</p><p><b>Membro desde:</b> ${esc(desde)}</p><p><b>Figurinhas:</b> ${a.tenho} de ${a.total}</p></div>
     <div class="caixa"><h2 class="pf-h">Amigos (coleções)</h2><div class="fb-amgs">${a.colecoes.slice(0,9).map(k=>{const c=colecao(k.id);return `<div class="fb-amg"><span class="fb-ai" style="--cc:${esc(c?c.c:"#3b5998")}" aria-hidden="true">${esc(c?c.ic:"📒")}</span><span>${esc(k.nome)}</span></div>`}).join("")}</div></div></div>
    <div class="pf-c fb-meio"><h1 class="pf-nome">${ap}</h1><p class="fb-status"><b>${ap}</b> está completando o álbum. <span>${a.tenho} de ${a.total} figurinhas</span></p>
     <nav class="abas" aria-label="Seções do perfil"><a href="#fb-mural" aria-current="location" data-ir="fb-mural">Mural</a><a href="#fb-info" data-ir="fb-info">Informações</a><a href="#fb-fotos" data-ir="fb-fotos">Fotos</a></nav>
     <div class="caixa" id="fb-mural"><h2 class="pf-h">${esc(L.recados)} (${nRec})</h2>${rec}</div>${caixa("caixa",posts)}${caixa("caixa",vit)}
     <div class="caixa" id="fb-fotos"><h2 class="pf-h">Fotos de ${ap} (${a.tenho})</h2>${ordem.length?`<div class="fb-fotos">${lista(12).map(c=>`<figure>${quadro(c,"q")}<figcaption>${esc(c.nome)}</figcaption></figure>`).join("")}</div>${mais(12,"Ver todas as fotos")}`:semFig("Nenhuma foto ainda.")}</div></div>
    <div class="pf-c fb-dir"><div class="caixa"><h2 class="pf-h">Patente</h2>${pat}</div><div class="caixa"><h2 class="pf-h">Curtiu (carta favorita)</h2>${fav}</div>
     <div class="caixa fb-ad" aria-hidden="true"><h2 class="pf-h">Anúncio</h2><b>Complete seu álbum!</b><p>Pacotes novos todo dia no Não Salvo. Abra o seu e descubra quem vem.</p></div></div></div>`;

  // ---------------- ASK.FM (2012): caixa "pergunte", figurinhas respondidas como perguntas, curtidas ----------------
  const PERG=["Qual a figurinha mais rara que você tem?","Mostra uma figurinha que você ama!","Qual foi a última que saiu no pacote?","Troca essa comigo?","De qual coleção é essa?","Qual figurinha você nunca trocaria?","Quem é essa na figurinha?","Qual a sua coleção preferida?"];
  T.ask=()=>`<div class="ak-top"><b class="ak-logo" aria-hidden="true">ask.fm</b><span class="ak-lema" aria-hidden="true">Pergunte qualquer coisa para ${ap}</span></div>
   <div class="ak-capa" aria-hidden="true"></div>
   <div class="ak-cab">${fotoPerfil(p)}<div class="ak-tx"><h1 class="pf-nome">${ap}</h1><div class="ak-ar">@${ap.toLowerCase()} · desde ${esc(desde)}</div>${pat}</div>
     <div class="ak-nums"><span><b>${ordem.length+nRec}</b>respostas</span><span><b>${fmt(a.tenho*9+nRec*3)}</b>curtidas</span><span><b>${a.tenho}</b>figurinhas</span></div></div>
   <div class="pf-g ak-g"><div class="pf-c"><div class="ak-caixa ak-perg"><h2 class="pf-h">${esc(L.recados)} (${nRec})</h2>${rec}</div>
     ${ordem.length?`<h2 class="ak-h">Respostas</h2><div class="ak-resps">${lista(6).map((c,i)=>`<article class="ak-resp"><p class="ak-q">${esc(PERG[(hs(p.apelido)+i)%PERG.length])}</p><div class="ak-a">${quadro(c,"q")}<p><b>${esc(c.nome)}</b>, da coleção ${esc(colN(c.colecao_id))}. ${esc(c.raridade)}!</p></div><p class="ak-rod" aria-hidden="true"><span class="ak-cor">♥ ${3+hs(c.id)%40}</span><span>${ap}</span></p></article>`).join("")}</div>${mais(6,"Ver mais respostas")}`:semFig("Nenhuma resposta ainda.")}
     ${caixa("ak-caixa",posts)}${caixa("ak-caixa",vit)}</div>
    <div class="pf-c"><div class="ak-caixa"><h2 class="pf-h">Carta favorita</h2>${fav}</div><div class="ak-caixa"><h2 class="pf-h">Interesses (coleções)</h2>${cols}</div></div></div>`;

  // ---------------- VINE (2013): figurinhas como vídeos de 6 segundos em loop ----------------
  T.vine=()=>`<div class="vn-top" aria-hidden="true"><b class="vn-logo">vine</b><span>Em alta</span><span>Explorar</span><span>Canais</span></div>
   <div class="vn-cab">${fotoPerfil(p)}<div class="tx"><h1 class="pf-nome">${ap}</h1><div class="arroba">@${ap.toLowerCase()}</div><div class="bio">Colecionando a internet brasileira desde ${esc(desde)}.</div>${detalheHTML(p,a,nRec)}${pat}</div>
     <div class="vn-nums"><span><b>${esc(short(a.tenho*1370+nRec*91))}</b>loops</span><span><b>${a.tenho}</b>figurinhas</span><span><b>${a.colecoes_completas}/${a.colecoes.length}</b>coleções</span></div></div>
   ${destaquesHTML()}
   <div class="vn-abas" aria-hidden="true"><span class="on">Posts</span><span>Curtidas</span></div>
   <div class="pf-g vn-g"><div class="pf-c">${ordem.length?`<h2 class="pf-h">Figurinhas (${a.tenho})</h2><div class="vn-grade">${lista(9).map(c=>`<div class="vn-vid">${quadro(c,"q")}<span class="vn-lp" aria-hidden="true">↻ ${esc(short(200+hs(c.id)%9000))}</span><span class="vn-bar" aria-hidden="true"><i></i></span></div>`).join("")}</div>${mais(9,"Ver todos")}`:`<h2 class="pf-h">Figurinhas</h2>${semFig()}`}${posts}${vit}</div>
    <div class="pf-c"><div class="pf-box fav"><h2 class="pf-h">Carta favorita</h2>${fav}</div><div class="pf-box rcx"><h2 class="pf-h">${esc(L.recados)} (${nRec})</h2>${rec}</div></div></div>`;

  // ---------------- INSTAGRAM (2012): barra azul, números em caixinhas, grade de fotos com filtro e barra de abas ----------------
  const FILTROS=["Amaro","Valencia","Nashville","X-Pro II","Lo-fi","Earlybird","Sutro","Toaster","Hudson","Walden","Kelvin","Inkwell"];
  T.instagram=()=>`<div class="ig-bar"><span>${ap}</span></div>
   <div class="pf-g ig-g"><div class="pf-c ig-tela"><div class="ig-cab">${fotoPerfil(p)}<div class="ig-num"><span><b>${PUBS().length+a.tenho}</b>fotos</span><span><b>${a.colecoes_completas}/${a.colecoes.length}</b>coleções</span><span><b>${esc(short(P.xp))}</b>XP</span></div></div>
     <div class="ig-bio"><h1 class="pf-nome">${ap}</h1><div class="bio">Colecionando a internet brasileira desde ${esc(desde)}. <span class="tag">#naosalvo</span></div>${detalheHTML(p,a,nRec)}${pat}</div>
     <div class="ig-abas" aria-hidden="true"><span class="on">▦</span><span>☰</span><span>⌖</span><span>♥</span></div>
     ${PUBS().length||eu?`<h2 class="pf-h">Fotos</h2>${grade("ig-grade","Compartilhe uma figurinha no <a href=\"album.html\">álbum</a> e ela aparece aqui como uma foto no seu feed.")}`:""}
     <h2 class="pf-h">Figurinhas (${a.tenho})</h2>${ordem.length?`<div class="ig-fotos">${lista(12).map(c=>`<div class="ig-f f${hs(c.id)%4}">${quadro(c,"q")}<span class="ig-fil" aria-hidden="true">${FILTROS[hs(c.id)%FILTROS.length]}</span></div>`).join("")}</div>${mais(12,"Carregar mais")}`:semFig()}
     <div class="ig-tab" aria-hidden="true"><span>⌂</span><span>✦</span><b>◉</b><span>♥</span><span class="on">☺</span></div></div>
    <div class="pf-c">${vit}<div class="pf-box fav"><h2 class="pf-h">Carta favorita</h2>${fav}</div><div class="pf-box rcx"><h2 class="pf-h">${esc(L.recados)} (${nRec})</h2>${rec}</div></div></div>`;

  // ---------------- BATE-PAPO (2000): a sala é o perfil, figurinhas são fotos mostradas para Todos ----------------
  const hora=i=>`(21:${String(2+i*3).padStart(2,"0")})`;
  T.batepapo=()=>`<div class="bp-top"><span><b class="bp-logo" aria-hidden="true">bate-papo</b> Sala: Colecionadores de ${ap} · ${nRec+12} pessoas</span><b class="bp-sair" aria-hidden="true">SAIR DA SALA</b></div>
   <div class="bp-ban" aria-hidden="true"><b>ATENÇÃO:</b> não passe seus dados pessoais na sala. Nem a senha do Kazaa.</div>
   <div class="pf-g bp-g"><div class="pf-c"><div class="bp-sala"><div class="bp-eu">${fotoPerfil(p)}<div><h1 class="pf-nome">${ap}</h1><p class="bp-ent">no Não Salvo desde ${esc(desde)}</p>${pat}</div></div>
       <div class="bp-conv"><h2 class="sr-only">${esc(L.recados)} (${nRec})</h2><p class="bp-sis"><span class="bp-h" aria-hidden="true">${hora(0)}</span> <b>${ap}</b> entra na sala...</p>
        ${lista(6).map((c,i)=>`<div class="bp-ln"><span class="bp-h" aria-hidden="true">${hora(i+1)}</span> <b class="bp-nick">${ap}</b> mostra a foto para <b>Todos</b>: <i>${esc(c.nome)}</i>${mini(c)}</div>`).join("")}${mais(6,"Mostrar todas as fotos")}
        ${rec}</div></div>
     ${caixa("bp-sala",vit)}${caixa("bp-sala",posts)}</div>
    <div class="pf-c"><div class="bp-lado"><h2 class="pf-h">Na sala (${a.colecoes.length+1})</h2><ul class="bp-quem"><li class="eu">${ap}</li>${a.colecoes.map(k=>`<li class="${k.tenho?"":"aus"}">${esc(k.nome.replace(/\s+/g,""))}<small>${k.tenho}/${k.total}</small></li>`).join("")}</ul></div>
     <div class="bp-lado"><h2 class="pf-h">Foto do perfil de ${ap}</h2>${fav}</div>
</div></div>`;

  // ---------------- WINAMP (2002): visor com espectro, equalizador = coleções, playlist = figurinhas ----------------
  const totDur=()=>{let s=0;ordem.forEach(c=>{const z=95+hs(c.id)%190;s+=z});const h=Math.floor(s/3600),m=Math.floor(s%3600/60),ss=s%60;return `${h?h+":":""}${String(m).padStart(h?2:1,"0")}:${String(ss).padStart(2,"0")}`};
  T.winamp=()=>`<div class="pf-g wa-g"><div class="pf-c">
     <section class="wa-win wa-main"><div class="wa-t" aria-hidden="true"><span>WINAMP</span></div>
       <div class="wa-lcd"><div class="wa-vis">${fotoPerfil(p)}</div>
        <div class="wa-esq" aria-hidden="true"><span class="wa-play">▶</span><span class="wa-tempo">0:42</span><div class="wa-spec">${Array.from({length:14},(_,i)=>`<i style="--h:${20+((hs(p.apelido)>>i)%70)}%;--d:${(i%5)*.13}s"></i>`).join("")}</div></div>
        <div class="wa-inf"><div class="wa-mq"><h1 class="pf-nome"><span>1. ${ap} - ${fv?favNome:"Coleção completa"} (${a.tenho}/${a.total}) ***</span></h1></div>
         <div class="wa-kb" aria-hidden="true"><b>128</b> kbps <b>44</b> kHz <span>mono</span> <span class="on">estéreo</span></div></div></div>
       <div class="wa-seek" aria-hidden="true"><i></i></div>
       <div class="wa-bt" aria-hidden="true"><b>⏮</b><b>▶</b><b>❚❚</b><b>■</b><b>⏭</b><b>⏏</b><span class="wa-sw">SHUFFLE</span><span class="wa-sw on">REPEAT</span></div>
       <div class="wa-pat">${pat}<small>no Não Salvo desde ${esc(desde)}</small></div></section>
     <section class="wa-win wa-eq"><div class="wa-t" aria-hidden="true"><span>WINAMP EQUALIZER</span></div><h2 class="pf-h">Coleções</h2>
       <div class="wa-sl">${a.colecoes.map(k=>`<div class="wa-s"><span class="wa-tr" aria-hidden="true"><i style="height:${Math.max(6,pctCol(k))}%"></i></span><span class="wa-si" aria-hidden="true">${esc(colIc(k.id))}</span><span class="sr-only">${esc(k.nome)}: ${k.tenho} de ${k.total}</span></div>`).join("")}</div>${cols}</section>
     <section class="wa-win wa-fav"><div class="wa-t" aria-hidden="true"><span>CAPA DO ÁLBUM</span></div><h2 class="pf-h">Faixa favorita</h2>${fav}</section></div>
    <div class="pf-c"><section class="wa-win wa-pl"><div class="wa-t" aria-hidden="true"><span>WINAMP PLAYLIST EDITOR</span></div><h2 class="pf-h">Playlist: figurinhas (${a.tenho})</h2>
       ${ordem.length?`<ol class="wa-lista">${lista(16).map((c,i)=>`<li class="${i===0?"on":""}">${mini(c)}<span class="n">${i+1}.</span><span class="t">${esc(c.nome)} - ${esc(colN(c.colecao_id))}</span><span class="d">${dur(c)}</span></li>`).join("")}</ol>${mais(16,"Mostrar a playlist inteira")}`:semFig("Playlist vazia.")}
       <div class="wa-plrod" aria-hidden="true"><b>ADD</b><b>REM</b><b>SEL</b><b>MISC</b><span>${ordem.length?`0:42/${totDur()}`:"0:00/0:00"}</span><b>LIST</b></div></section>
     ${vit?`<section class="wa-win wa-pl2"><div class="wa-t" aria-hidden="true"><span>REPETIDAS.M3U</span></div>${vit}</section>`:""}${posts?`<section class="wa-win wa-pl2"><div class="wa-t" aria-hidden="true"><span>FAIXAS ADICIONADAS</span></div>${posts}</section>`:""}</div>
    <div class="pf-c"><section class="wa-win wa-br"><div class="wa-t" aria-hidden="true"><span>WINAMP MINIBROWSER</span></div><h2 class="pf-h">${esc(L.recados)} (${nRec})</h2>${rec}</section></div></div>`;

  // ---------------- KAZAA (2003): biblioteca em tabela, pastas por coleção, tráfego, teatro ----------------
  T.kazaa=()=>`<div class="kz-win"><div class="kz-tit" aria-hidden="true"><span>Kazaa Media Desktop · ${ap}</span><i><b>_</b><b>□</b><b>×</b></i></div>
    <div class="kz-menu" aria-hidden="true"><span>Arquivo</span><span>Exibir</span><span>Ferramentas</span><span>Ajuda</span></div>
    <nav class="kz-abas" aria-hidden="true"><span>Página inicial</span><span>Pesquisar</span><span class="on">Minha Kazaa</span><span>Tráfego</span><span>Teatro</span></nav>
    <div class="kz-ban" aria-hidden="true"><b>GANHE PACOTES DE FIGURINHAS!</b><span>Clique aqui!!! (não clique)</span></div>
    <div class="kz-corpo"><aside class="kz-arv"><div class="kz-eu">${fotoPerfil(p)}<h1 class="pf-nome">${ap}</h1><div class="pf-cap">Usuário desde ${esc(desde)}</div><div class="kz-nv">Nível de participação: <b>${a.colecoes_completas>2?"Supernó":a.tenho>50?"Alto":"Médio"}</b></div>${pat}</div>
       <h2 class="pf-h">Minha biblioteca</h2><ul class="kz-tree"><li class="on"><span class="kz-pa" aria-hidden="true"></span>Figurinhas (${a.tenho})<ul>${a.colecoes.map(k=>`<li><span class="kz-pa" aria-hidden="true"></span>${esc(k.nome)} (${k.tenho})</li>`).join("")}</ul></li>${vitL().length?`<li><span class="kz-pa" aria-hidden="true"></span>Repetidas para troca (${vitL().reduce((n,c)=>n+c.sobra,0)})</li>`:""}</ul></aside>
     <div class="kz-main"><h2 class="pf-h">Figurinhas (${a.tenho})</h2>${ordem.length?`<div class="kz-tw"><table class="kz-tab"><thead><tr><th scope="col">Título</th><th scope="col">Coleção</th><th scope="col">Raridade</th><th scope="col" class="kz-op">Tamanho</th><th scope="col" class="kz-op">Status</th></tr></thead>
        <tbody>${lista(14).map((c,i)=>`<tr class="${i%2?"":"z"}"><td><span class="kz-ti">${mini(c)}<span>${esc(c.nome)}.jpg</span></span></td><td>${esc(colN(c.colecao_id))}</td><td><span class="kz-es" aria-label="${esc(c.raridade)}" title="${esc(c.raridade)}">${estrelas(c.raridade)}</span></td><td class="kz-op">${kb(c)} KB</td><td class="kz-op">Compartilhado</td></tr>`).join("")}</tbody></table></div>${mais(14,"Mostrar todos os arquivos")}`:semFig("Biblioteca vazia.")}
       ${caixa("kz-box",vit)}${caixa("kz-box",posts)}</div>
     <aside class="kz-lado"><div class="kz-box"><h2 class="pf-h">Teatro: arquivo em destaque</h2>${fav}</div><div class="kz-box"><h2 class="pf-h">${esc(L.recados)} (${nRec})</h2>${rec}</div></aside></div>
    <div class="kz-st" aria-hidden="true"><span>Conectado</span><span>${fmt(3120000+hs(p.apelido)%90000)} usuários online</span><span>compartilhando ${vitL().reduce((n,c)=>n+c.sobra,0)} arquivo(s)</span><span>${a.tenho} na biblioteca</span></div></div>`;

  return T;
}

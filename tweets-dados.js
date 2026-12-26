// nãotwitter em qualquer página: a lista de tweets do servidor (GET /api/tweets) e os pedaços de tela que se repetem
// (pombinha, foto do perfil, cartão pequeno). Usado na página dos tweets, na busca, no Hoje na história, no meme e na Memepédia.
const Tweets=(()=>{
  let itens=[],pedido=null,chegou=false;
  const POMBA='<svg class="tw-pb" viewBox="0 0 48 40" aria-hidden="true"><ellipse cx="33.5" cy="4.6" rx="7" ry="2.5" fill="none" stroke="#a86400" stroke-width="2.8"/><ellipse cx="33.5" cy="4.6" rx="7" ry="2.5" fill="none" stroke="#ffc62e" stroke-width="1.6"/><path d="M4 33c5 1 9-.2 12-2.6C9.500 28 6 21 5.500 12.500 11 17.500 17 19.500 24.500 19.700 24 13.500 28.500 9 34 9c3.300 0 5.600 1.400 7 3.600l5 1.200-4.200 2.700C41.500 28 32.500 36.500 20.500 36.500 14 36.500 8.500 35.500 4 33Z" fill="#fff" stroke="#0b6a99" stroke-width="2.2" stroke-linejoin="round"/><circle cx="35.5" cy="14" r="1.5" fill="#0b3f5e"/></svg>';
  const esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const dobra=x=>String(x||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
  function carregar(denovo){
    if(pedido&&!denovo)return pedido;
    return pedido=fetch("/api/tweets",{headers:{accept:"application/json"},cache:denovo?"no-store":"default"}).then(r=>r.ok?r.json():Promise.reject(r.status))
      .then(d=>{if(!d||!Array.isArray(d.itens))throw 0;itens=d.itens;chegou=true;document.dispatchEvent(new Event("ns:tweets"));return itens}).catch(()=>{pedido=null;return itens})}
  const link=t=>"/tweet/"+t.id;
  const dia=(iso,curto)=>new Date(iso+"T12:00:00Z").toLocaleDateString("pt-BR",{day:"numeric",month:curto?"short":"long",year:"numeric",timeZone:"UTC"});
  // print sem data: só o mês, ou "por volta de" o ano
  const quando=t=>t.precisao==="ano"?"por volta de "+t.data.slice(0,4):t.precisao==="mes"?new Date(t.data+"T12:00:00Z").toLocaleDateString("pt-BR",{month:"long",year:"numeric",timeZone:"UTC"}):dia(t.data);
  const foto=(t,cls)=>`<span class="tw-av${cls?" "+cls:""}" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="8.5" r="4.4"/><path d="M3 24c.6-6 4.2-8.500 9-8.500s8.400 2.500 9 8.500z"/></svg>${t.foto?`<img src="/${esc(t.foto)}" alt="" loading="lazy" decoding="async" onerror="this.remove()">`:""}</span>`;
  // @, # e links viram cor de link, sem clique: um link curto de 2010 pode levar hoje a qualquer lugar
  const texto=t=>esc(t.texto).replace(/(^|[\s(“"])([@#][\p{L}\p{N}_]+)/gu,'$1<span class="tw-l">$2</span>').replace(/https?:\/\/[^\s<]+/g,'<span class="tw-l tw-u">$&</span>').replace(/\n/g,"<br>");
  const resumo=(t,n=90)=>{if(t.adulto)return"Conteúdo +18";const s=String(t.texto||"").replace(/\s+/g," ").trim()||"Tweet com imagem";return s.length>n?s.slice(0,n-1).trimEnd()+"…":s};
  // cartão pequeno, na cor da página em que está
  const cartao=t=>`<a class="tw-card" href="${link(t)}"><span class="tw-q">${foto(t)}<span><b>${esc(t.nome)}</b><small>@${esc(t.usuario)}</small></span>${POMBA}</span><span class="tw-t">${t.adulto?"Conteúdo +18. Toque para saber mais antes de ver.":texto(t)}</span><small class="tw-d">${quando(t)}${t.nao_oficial?" · perfil não oficial":""}${t.apagado?" · apagado":""}</small></a>`;
  /** Busca: todas as palavras no texto, no nome, no @ ou no nome da pessoa ligada (sem acento). */
  function buscar(q){const ps=dobra(q).split(/[^a-z0-9_]+/).filter(Boolean);if(!ps.length)return[];
    return itens.filter(t=>{const p=t.pessoa&&typeof Pers!=="undefined"?Pers.achar(t.pessoa):null,s=dobra([t.adulto?"":t.texto,t.citado&&!t.adulto?t.citado.texto+" "+t.citado.usuario:"",t.nome,t.usuario,p&&p.nome,t.data.slice(0,4)].join(" "));return ps.every(w=>s.includes(w))})}
  return{carregar,POMBA,link,dia,quando,foto,texto,resumo,cartao,buscar,esc,dobra,daPessoa:id=>itens.filter(t=>t.pessoa===id),doMeme:id=>itens.filter(t=>t.memes.some(m=>m.id===id)),get itens(){return itens},get chegou(){return chegou}}
})();

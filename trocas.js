// Trocas de figurinhas repetidas: peças compartilhadas por trocas.html, perfil.html e album.html.
// Carregue depois de common.js e data.js (usa Api, COLLECTIONS, RARITIES, escapeHtml, fmt, toast, icon).
// O servidor decide tudo (regras, limites, reserva, moedas); aqui só se desenha e se explica o motivo de um bloqueio.
(function () {
  var esc = function (s) { return escapeHtml(String(s == null ? "" : s)); };
  var IDX = {};

  // ---- catálogo de cartas: id "<colecao>-<i>" (igual ao servidor), nome, emoji, raridade e arte ----
  function indexar() {
    COLLECTIONS.forEach(function (c, ci) {
      c.cards.forEach(function (x, i) {
        var id = c.id + "-" + i;
        IDX[id] = { id: id, ci: ci, i: i, num: String(i + 1).padStart(3, "0"), name: x.name, e: x.e || "⭐", r: x.r, meme: x.meme, img: x.img };
      });
    });
  }
  indexar();
  // nome, emoji, raridade e imagem do banco (painel). Falhou: fica o data.js.
  function sincronizar() {
    return fetch("/api/cartas", { credentials: "same-origin" }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      if (!d || !Array.isArray(d.itens)) return false;
      d.itens.forEach(function (s) {
        var ci = COLLECTIONS.findIndex(function (k) { return k.id === s.colecao_id; });
        if (ci < 0 || !s.numero) return;
        var c = IDX[s.id] || IDX[s.colecao_id + "-" + (s.numero - 1)];
        if (!c) { c = IDX[s.id] = { id: s.id, ci: ci, i: s.numero - 1, num: String(s.numero).padStart(3, "0") }; }
        c.name = s.nome; if (s.emoji) c.e = s.emoji; c.r = s.raridade;
        c.img = s.imagem || null; c.meme = s.meme_id || null;
      });
      return true;
    }).catch(function () { return false; });
  }
  var idDe = function (x) { return x && typeof x === "object" ? x.id : x; };
  function info(x) {
    var id = idDe(x), c = IDX[id];
    if (c) return c;
    var o = x && typeof x === "object" ? x : {};
    return { id: id, ci: 0, num: "???", name: o.nome || "Carta", e: o.emoji || "⭐", r: o.raridade || "Comum" };
  }
  function arte(c) {
    if (c.img) return "/" + String(c.img).replace(/^\/+/, "");
    var m = c.meme && typeof MEMES !== "undefined" && MEMES.find(function (x) { return x.id === c.meme; });
    return m && m.yt && /^[A-Za-z0-9_-]{11}$/.test(m.yt) ? "https://i.ytimg.com/vi/" + m.yt + "/mqdefault.jpg" : "";
  }
  // miniatura de figurinha (borda na cor da raridade). opt.qt: "×3", opt.tag: etiqueta embaixo
  function mini(x, opt) {
    opt = opt || {};
    var c = info(x), col = COLLECTIONS[c.ci] || COLLECTIONS[0], img = arte(c);
    return '<span class="tc ' + esc(c.r) + (opt.dim ? " dim" : "") + '" style="--rc:var(--' + esc(c.r) + ')">' +
      '<span class="tc-art" style="background:linear-gradient(150deg,' + esc(col.bg[0]) + ',' + esc(col.bg[1]) + ')">' +
      (img ? '<img src="' + esc(img) + '" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="var e=this.nextElementSibling;if(e)e.hidden=false;this.remove()">' : "") +
      '<b' + (img ? " hidden" : "") + '>' + esc(c.e) + '</b></span>' +
      '<span class="tc-nm">' + esc(c.name) + '</span><span class="tc-r">' + esc(c.r) + '</span>' +
      (opt.qt ? '<span class="tc-qt">' + esc(opt.qt) + '</span>' : "") + '</span>';
  }

  // ---- motivos de bloqueio: a API manda { erro, codigo }; a tela tem o texto (uma frase + o que fazer) ----
  var MOTIVOS = {
    carta_unica: "Carta única: ela fica no seu álbum. Só dá pra trocar cópia repetida.",
    sem_a_carta: "Você não tem essa carta.",
    carta_reservada: "Essa cópia já está numa oferta sua.",
    raridade_bloqueada: "Cartas Míticas não entram em troca por enquanto. Elas são as mais raras do álbum.",
    raridade_diferente: "A troca é sempre entre cartas da mesma raridade.",
    mesma_carta: "Escolha duas cartas diferentes.",
    ja_tem_a_carta: "Você já tem essa carta. A troca só vale quando você recebe carta nova.",
    destinatario_ja_tem: "Essa pessoa já tem a carta que você ofereceria. Troca só vale quando os dois recebem carta nova.",
    proponente_ja_tem: "Quem fez a oferta já tem a carta que receberia. A troca não vale mais.",
    destinatario_sem_a_carta: "Essa pessoa não tem a carta que você pediu.",
    destinatario_carta_unica: "Essa pessoa só tem uma dessa carta, e carta única não sai do álbum.",
    proponente_sem_repetida: "Quem fez a oferta não tem mais essa repetida para dar.",
    limite_diario: "Você já fez 3 trocas hoje. Volta amanhã à meia-noite (horário de Brasília).",
    limite_diario_outro: "A outra pessoa já fez as trocas de hoje. Tente amanhã.",
    limite_ofertas: "Você tem 5 ofertas abertas. Cancele uma ou espere alguém aceitar.",
    limite_par: "Vocês dois já atingiram o limite de trocas entre si (1 por dia, 3 por semana).",
    conta_inapta: "Sua conta ainda não pode trocar.",
    destinatario_inapto: "Essa pessoa ainda não pode trocar.",
    proponente_inapto: "Quem fez a oferta ainda não pode trocar.",
    destinatario_invalido: "Não encontrei essa pessoa. Confira o apelido.",
    oferta_inexistente: "Essa troca acabou de ser aceita, cancelada ou venceu.",
    oferta_expirada: "Essa troca acabou de ser aceita, cancelada ou venceu.",
    oferta_encerrada: "Essa troca acabou de ser aceita, cancelada ou venceu.",
    propria_oferta: "Você não pode aceitar a sua própria oferta.",
    troca_desativada: "As trocas estão desligadas no momento. Volte mais tarde.",
    carta_inexistente: "Essa carta não existe mais."
  };
  var OFERTA_SUMIU = { oferta_inexistente: 1, oferta_expirada: 1, oferta_encerrada: 1 };
  // texto para um erro da API ({status, erro, codigo}) ou para um código solto (bloqueio.codigo)
  function textoMotivo(e, codigo) {
    var m = codigo || (e && e.codigo);
    if (m === "conta_inapta" && e && e.erro) return e.erro.charAt(0).toUpperCase() + e.erro.slice(1) + ".";
    if (m && MOTIVOS[m]) return MOTIVOS[m];
    if (e && e.status === 0) return "Não consegui falar com o servidor. Nenhuma carta saiu do seu álbum.";
    if (e && e.status === 410) return "Essa função foi desligada. Agora as repetidas se trocam entre colecionadores.";
    if (e && e.erro) return e.erro.charAt(0).toUpperCase() + e.erro.slice(1) + (/[.!?]$/.test(e.erro) ? "" : ".");
    return "Não foi possível concluir a troca agora. Nenhuma carta saiu do seu álbum.";
  }

  // ---- limites do dia: achata o formato do servidor (GET /api/trocas/limites) no que as telas usam ----
  var num = function (v) { return typeof v === "number" && isFinite(v); };
  function normLimites(l) {
    if (!l) return null;
    var t = l.trocas || {}, o = l.ofertas_abertas || {}, m = l.moedas_hoje || {}, s = l.sequencia || {}, c = l.conta_apta || {}, b = s.proximo_bonus || {};
    return {
      trocas_hoje: t.feitas_hoje, trocas_max: t.max_por_dia, ofertas_abertas: o.usadas, ofertas_max: o.max,
      moedas_hoje: m.total, comentarios_restantes: m.comentario && m.comentario.restantes, votos_restantes: m.voto && m.voto.restantes,
      sequencia_dias: s.dias, proxima_meta: num(s.dias) && num(b.em_dias) ? s.dias + b.em_dias : null, proxima_recompensa: b.moedas,
      apta: c.apta !== false, motivos: c.motivos || [], dias_min: c.idade_minima_dias, ativa: l.ativa !== false,
      moedas_por_troca: l.moedas_por_troca || {}, reservadas: l.reservadas || {}
    };
  }
  function medidor(rot, v, max, cls) {
    var p = max > 0 ? Math.max(0, Math.min(100, Math.round(v / max * 100))) : 0;
    return '<div class="mt"><small>' + esc(rot) + '</small><b>' + fmt(v) + (max ? ' <span>de ' + fmt(max) + '</span>' : "") + '</b>' +
      (max ? '<div class="meter ' + (cls || "") + '" role="progressbar" aria-label="' + esc(rot) + '" aria-valuemin="0" aria-valuemax="' + max + '" aria-valuenow="' + v + '"><i style="width:' + p + '%"></i></div>' : "") + '</div>';
  }
  function limitesHTML(l) {
    if (!l) return "";
    var h = "";
    if (num(l.trocas_hoje) && num(l.trocas_max)) h += medidor("Trocas hoje", l.trocas_hoje, l.trocas_max);
    if (num(l.moedas_hoje)) h += medidor("Moedas hoje", l.moedas_hoje, l.moedas_max, "gd");
    if (num(l.ofertas_abertas) && num(l.ofertas_max)) h += medidor("Ofertas abertas", l.ofertas_abertas, l.ofertas_max);
    return h ? '<div class="hoje">' + h + '</div>' : "";
  }
  // quanto ainda dá para ganhar hoje com comentário e voto (o servidor manda o que resta)
  function restantesTexto(l) {
    if (!l) return "";
    var p = [];
    if (num(l.comentarios_restantes)) p.push("comentários que pagam: " + l.comentarios_restantes);
    if (num(l.votos_restantes)) p.push("votos que pagam: " + l.votos_restantes);
    return p.length ? "Ainda hoje: " + p.join(" · ") + "." : "";
  }
  // sequência de login: 7 casinhas; a folga (1 dia de tolerância) está explicada no texto
  function sequenciaHTML(l) {
    if (!l || !num(l.sequencia_dias)) return "";
    var d = l.sequencia_dias, cheias = d <= 0 ? 0 : ((d - 1) % 7) + 1, dias = ["1", "2", "3", "4", "5", "6", "7"];
    var casas = dias.map(function (n, i) { return '<i class="' + (i < cheias ? "f" : "") + '" aria-hidden="true">' + n + '</i>'; }).join("");
    var falta = num(l.proxima_meta) ? Math.max(0, l.proxima_meta - d) : null;
    var txt = d <= 0 ? "Entre amanhã de novo para começar uma sequência." :
      d + " dia" + (d > 1 ? "s" : "") + " seguido" + (d > 1 ? "s" : "") + "." +
      (falta ? " Mais " + falta + " para ganhar" + (num(l.proxima_recompensa) ? " +" + l.proxima_recompensa + " moedas" : " um bônus") + "." : "");
    var folga = " Se faltar um dia, a sequência espera: perder 1 dia não zera.";
    return '<div class="seq"><div class="seq-c" role="img" aria-label="Sequência de login: ' + d + ' dia' + (d === 1 ? "" : "s") + '">' + casas + '</div><p>' + esc(txt + folga) + '</p></div>';
  }
  // por que a conta ainda não troca (conta nova, sem gato, suspensa): o servidor manda as frases
  function inaptaTexto(l) {
    if (!l || l.apta !== false) return "";
    var m = (l.motivos || []).join("; ");
    return "Sua conta ainda não pode trocar" + (m ? ": " + m : "") + ".";
  }
  var SEM_GATO = /gato/i;
  var viraEm = function () { return "Os contadores do dia zeram à meia-noite (horário de Brasília)."; };

  // ---- textos de ajuda ----
  var AJUDA = [
    ["Como funciona a troca?", "Você oferece uma figurinha repetida e pede outra da mesma raridade que ainda não tem. Quando alguém aceita, as duas trocam de álbum na hora e cada um ganha moedas."],
    ["Quais cartas posso trocar?", "Só as cópias extras. A primeira cópia de cada carta nunca sai do seu álbum. Cartas Míticas ficam fora das trocas por enquanto."],
    ["Por que não posso pedir qualquer carta?", "A troca é 1 por 1, entre cartas da mesma raridade, e quem recebe precisa ainda não ter a carta. Assim os dois sempre ganham figurinha nova."],
    ["Quantas trocas posso fazer?", "3 trocas concluídas por dia (o dia vira à meia-noite de Brasília), até 5 ofertas abertas ao mesmo tempo e, com a mesma pessoa, 1 troca por dia e 3 por semana."],
    ["O que acontece com a carta que ofereci?", "Ela fica reservada até alguém aceitar, até você cancelar ou até a oferta vencer em 48 horas. Depois volta a ficar livre no seu álbum."],
    ["Quanto ganho com uma troca?", "Nas 3 primeiras trocas do dia, cada lado ganha moedas pela raridade: Comum 2, Relevante 3, Raro 5, Relíquia 8, Lendário 12."],
    ["De onde mais vêm as moedas?", "Login diário (5), sequência de 7 e 30 dias (+15 e +50), comentários (2, até 3 por dia), votos (1, até 5 por dia), envio aprovado (25), link antigo e coleção completa. O medidor “Moedas hoje” mostra quanto falta para o teto."],
    ["E se eu esquecer um dia de entrar?", "A sequência tem um dia de folga: perder um dia não zera. Perder dois seguidos recomeça a contagem, mas nada do que você já ganhou é tirado."],
    ["Quem pode trocar?", "Contas com 3 dias ou mais, com o gato criado e sem bloqueio."]
  ];
  function ajudaHTML(aberta) {
    return AJUDA.map(function (f, i) {
      return '<details' + (aberta && i === 0 ? " open" : "") + '><summary>' + esc(f[0]) + '</summary><p>' + esc(f[1]) + '</p></details>';
    }).join("");
  }

  // ---- diálogo (<dialog> nativo, foco preso e Esc fechando pelo navegador) ----
  var dlg = null;
  function dialogo(html, cls) {
    if (!dlg) {
      dlg = document.createElement("dialog");
      dlg.className = "tr-dlg"; dlg.setAttribute("aria-modal", "true");
      dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
      document.body.appendChild(dlg);
    }
    dlg.className = "tr-dlg " + (cls || "");
    dlg.innerHTML = html;
    dlg.setAttribute("aria-labelledby", "trDlgT");
    if (!dlg.open) dlg.showModal();
    var f = dlg.querySelector("[autofocus]") || dlg.querySelector("button,input,select");
    if (f) f.focus();
    return dlg;
  }
  function fechar() { if (dlg && dlg.open) dlg.close(); }

  // ---- proposta direta a partir do perfil: o que ela tem e falta pra você / o que você tem e falta pra ela ----
  // match: { ela_tem: [carta], voce_tem: [carta] } (calculado pelo perfil com o álbum de quem visita; o servidor confere de novo). Escolher um de cada lado (mesma raridade) monta a proposta.
  // opt.pedir: id da figurinha dela já escolhida (veio da vitrine de trocas do perfil)
  function propor(apelido, match, depois, opt) {
    var A = ((match && match.ela_tem) || []).map(info), B = ((match && match.voce_tem) || []).map(info);
    var pedir = (opt && opt.pedir && A.filter(function (c) { return c.id === opt.pedir; })[0]) || null, dar = null;
    function lado(lista, nome, sel, outro, titulo, vazio) {
      var ok = function (c) { return !outro || outro.r === c.r; };
      return '<fieldset class="tr-lado"><legend>' + esc(titulo) + '</legend>' + (lista.length ?
        '<div class="tr-grade" role="radiogroup" aria-label="' + esc(titulo) + '">' + lista.map(function (c) {
          var on = sel && sel.id === c.id, dis = !ok(c);
          return '<label class="tr-opt' + (on ? " on" : "") + (dis ? " off" : "") + '"><input type="radio" name="' + nome + '" value="' + esc(c.id) + '"' + (on ? " checked" : "") + (dis ? " disabled" : "") + '>' +
            mini(c, { dim: dis }) + (dis ? '<small>Outra raridade</small>' : "") + '</label>';
        }).join("") + '</div>' : '<p class="tr-vazio-i">' + esc(vazio) + '</p>') + '</fieldset>';
    }
    function desenhar(erro) {
      var pronto = pedir && dar;
      dialogo('<form method="dialog" class="tr-f" id="trF"><h2 id="trDlgT">Propor troca para ' + esc(apelido) + '</h2>' +
        '<p class="tr-sub">Escolha uma carta de cada lado. A troca é 1 por 1, da mesma raridade' + (pedir || dar ? ": <b>" + esc((pedir || dar).r) + "</b>" : "") + '.</p>' +
        lado(A, "pedir", pedir, dar, "Ela tem e falta pra você", "Ela não tem repetida que falte pra você agora.") +
        lado(B, "dar", dar, pedir, "Você tem e falta pra ela", "Você não tem repetida que falte pra ela agora.") +
        (pronto ? '<p class="tr-resumo">Você dá <b>' + esc(dar.name) + '</b> e recebe <b>' + esc(pedir.name) + '</b>. A sua carta fica reservada por 48 h; se ela não aceitar, volta sozinha.</p>' : "") +
        '<p class="tr-erro" role="alert">' + esc(erro || "") + '</p>' +
        '<div class="tr-rod"><button type="button" class="tr-bt" id="trCancela">Cancelar</button><button type="submit" class="tr-bt pri" id="trEnvia"' + (pronto ? "" : " disabled") + '>Enviar proposta</button></div></form>');
      dlg.querySelectorAll("input[type=radio]").forEach(function (r) {
        r.onchange = function () { var c = IDX[r.value] || info(r.value); if (r.name === "pedir") pedir = c; else dar = c; desenhar(); };
      });
      dlg.querySelector("#trCancela").onclick = fechar;
      dlg.querySelector("#trF").onsubmit = function (ev) {
        ev.preventDefault(); if (!pedir || !dar) return;
        var bt = dlg.querySelector("#trEnvia"); bt.disabled = true;
        Api.trocaCriar({ carta_oferecida: dar.id, carta_pedida: pedir.id, destinatario: apelido }, { silencioso: true }).then(function () {
          fechar(); toast("Proposta enviada para " + apelido + ". Ela vale por 48 h.", 3600); if (depois) depois();
        }, function (e) { desenhar(textoMotivo(e)); });
      };
    }
    desenhar();
  }

  window.Trocas = {
    MOTIVOS: MOTIVOS, OFERTA_SUMIU: OFERTA_SUMIU, normLimites: normLimites, restantesTexto: restantesTexto, SEM_GATO: SEM_GATO, info: info, idDe: idDe, mini: mini, sincronizar: sincronizar,
    textoMotivo: textoMotivo, limitesHTML: limitesHTML, sequenciaHTML: sequenciaHTML, inaptaTexto: inaptaTexto, viraEm: viraEm,
    ajudaHTML: ajudaHTML, dialogo: dialogo, fechar: fechar, propor: propor, IDX: IDX
  };
})();

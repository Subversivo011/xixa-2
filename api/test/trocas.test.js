// Economia de troca (issue #159) contra Postgres descartável (pulado sem TEST_DB_NAME): troca atômica, carta única,
// limites (dia, par, ofertas abertas), expiração, conta apta e moeda por participação (login, sequência, comentário, voto).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { servidor, bancoDeTeste, semBanco } from './helpers.js';
import { criarAutenticadorStub } from '../auth-stub.js';
import { diaNoFuso } from '../economia/servico.js';
import { excluirConta } from '../lib/lgpd.js';

const skip = semBanco();
let db, s, cartas;
const como = (apelido) => ({ headers: { 'X-Test-User': apelido } });
const GET = (c, u) => s.get(c, como(u));
const POST = (c, corpo, u) => s.post(c, corpo, como(u));
const q = async (sql, v) => (await db.pool.query(sql, v)).rows;
const FUSO = 'America/Sao_Paulo';
const diaAtras = (n) => diaNoFuso(new Date(Date.now() - n * 86400e3), FUSO);

before(async () => {
  if (skip) return;
  db = await bancoDeTeste({ seed: true });
  s = await servidor(db.pool, { autenticar: criarAutenticadorStub({ AUTH_STUB: '1', DB_NAME: 'naosalvo_test' }) });
  const por = async (r, n) => (await q('SELECT id FROM cartas WHERE raridade = $1 ORDER BY id LIMIT $2', [r, n])).map((c) => c.id);
  cartas = { Comum: await por('Comum', 40), Raro: await por('Raro', 4), 'Mítico': await por('Mítico', 2) };
});
after(async () => { if (skip) return; await s.fechar(); await db.fechar(); });

// ---- apoio ----
/** usuário pronto para trocar (conta de 10 dias, gato salvo); apta:false deixa como conta nova. */
async function pessoa(apelido, { apta = true } = {}) {
  await GET('/api/carteira', apelido);
  const [{ id }] = await q('SELECT id FROM usuarios WHERE lower(apelido) = lower($1)', [apelido]);
  if (apta) await q("UPDATE usuarios SET criado_em = now() - interval '10 days', cadastro_completo_em = now() WHERE id = $1", [id]);
  return Number(id);
}
const dar = (id, carta, qtd) => q(
  `INSERT INTO inventario_cartas (usuario_id, carta_id, quantidade) VALUES ($1,$2,$3)
   ON CONFLICT (usuario_id, carta_id) DO UPDATE SET quantidade = $3`, [id, carta, qtd]);
const qtd = async (id, carta) => (await q('SELECT quantidade FROM inventario_cartas WHERE usuario_id = $1 AND carta_id = $2', [id, carta]))[0]?.quantidade ?? 0;
const criar = (u, oferecida, pedida, destinatario) => POST('/api/trocas', { carta_oferecida: oferecida, carta_pedida: pedida, ...(destinatario ? { destinatario } : {}) }, u);
const aceitar = (u, id) => POST(`/api/trocas/${id}/aceitar`, {}, u);
async function conferirRazao(apelido) {
  const [r] = await q(
    `SELECT u.xp::int AS xp, u.moedas::int AS moedas,
            COALESCE((SELECT sum(valor) FROM eventos_xp WHERE usuario_id = u.id),0)::int AS xp_razao,
            COALESCE((SELECT sum(valor) FROM movimentos_moeda WHERE usuario_id = u.id),0)::int AS moedas_razao
       FROM usuarios u WHERE lower(u.apelido) = lower($1)`, [apelido]);
  assert.equal(r.xp, r.xp_razao, `${apelido}: xp cache x razão`);
  assert.equal(r.moedas, r.moedas_razao, `${apelido}: moedas cache x razão`);
  return r;
}
/** duas pessoas, cada uma com uma repetida que a outra não tem (cartas diferentes a cada chamada) */
let proximaCarta = 0;
async function dupla(a, b, raridade = 'Comum') {
  const ia = await pessoa(a), ib = await pessoa(b);
  const ca = cartas[raridade][proximaCarta++], cb = cartas[raridade][proximaCarta++];
  await dar(ia, ca, 2); await dar(ib, cb, 2);
  return { ia, ib, ca, cb };
}

// ---- troca: caminho feliz e razão ----
test('troca 1 por 1: cartas, moedas (pela raridade) e XP vão pelo razão para os dois lados; cache bate', { skip }, async () => {
  const { ia, ib, ca, cb } = await dupla('tr-ana', 'tr-beto');
  const c = await criar('tr-ana', ca, cb);
  assert.equal(c.status, 201); assert.equal(c.json.troca.status, 'aberta'); assert.equal(c.json.troca.mural, true);
  assert.equal(c.json.troca.oferecida.id, ca); assert.equal(c.json.troca.pedida.id, cb); assert.equal(c.json.troca.moedas_por_lado, 2);
  // a reserva aparece no álbum
  const alb = (await GET('/api/album', 'tr-ana')).json;
  assert.equal(alb.colecoes.flatMap((k) => k.cartas).find((x) => x.id === ca).reservada, 1);
  const r = await aceitar('tr-beto', c.json.troca.id);
  assert.equal(r.status, 200);
  assert.equal(r.json.troca.status, 'aceita'); assert.equal(r.json.recebeu.id, ca); assert.equal(r.json.entregou.id, cb);
  assert.equal(r.json.moedas_ganhas, 2); assert.ok(r.json.xp_ganho > 0);
  assert.deepEqual([await qtd(ia, ca), await qtd(ia, cb), await qtd(ib, ca), await qtd(ib, cb)], [1, 1, 1, 1]);
  assert.equal((await q("SELECT sum(valor)::int AS v FROM movimentos_moeda WHERE motivo = 'troca' AND ref = $1", [String(c.json.troca.id)]))[0].v, 4);
  for (const u of ['tr-ana', 'tr-beto']) { const x = await conferirRazao(u); assert.equal(x.moedas, 2); }
  // a carta que sobrou é única: nunca mais sai
  const de = await criar('tr-ana', ca, cb);
  assert.equal(de.status, 409); assert.equal(de.json.codigo, 'carta_unica');
  assert.equal((await q("SELECT count(*)::int AS n FROM log_auditoria WHERE acao = 'troca.aceitar' AND alvo = $1", ['trocas:' + c.json.troca.id]))[0].n, 1);
});

test('moeda de troca segue a raridade (Raro = 5) e XP de carta nova vem pelo razão', { skip }, async () => {
  const { ca, cb } = await dupla('tr-rita', 'tr-raul', 'Raro');
  const c = await criar('tr-rita', ca, cb);
  const r = await aceitar('tr-raul', c.json.troca.id);
  assert.equal(r.json.moedas_ganhas, 5);
  const xpCarta = await q("SELECT count(*)::int AS n FROM eventos_xp WHERE motivo = 'carta_nova' AND ref = $1", [ca]);
  assert.ok(xpCarta[0].n >= 1);
  await conferirRazao('tr-rita'); await conferirRazao('tr-raul');
});

// ---- regras de elegibilidade ----
test('carta única nunca sai; sem a carta; reservada; recebedor que já tem a carta; mesma raridade; Mítico fora', { skip }, async () => {
  const ia = await pessoa('el-ana'), ib = await pessoa('el-bia');
  const [c1, c2, c3, c4] = cartas.Comum.slice(30, 34);
  await dar(ia, c1, 1); await dar(ia, c2, 2); await dar(ia, c3, 3);
  await dar(ib, c4, 2);
  assert.equal((await criar('el-ana', c1, c4)).json.codigo, 'carta_unica');
  assert.equal((await criar('el-ana', cartas.Comum[39], c4)).json.codigo, 'sem_a_carta');
  assert.equal((await criar('el-ana', c2, c3)).json.codigo, 'ja_tem_a_carta');            // quem recebe não pode ter a carta
  assert.equal((await criar('el-ana', c2, cartas.Raro[0])).json.codigo, 'raridade_diferente');
  assert.equal((await criar('el-ana', c2, c2)).status, 422);
  assert.equal((await criar('el-ana', 'nao-existe', c4)).status, 404);
  assert.equal((await criar('el-ana', c2, c4)).status, 201);                              // c2 ×2: sobra 1 para oferecer
  const reservada = await criar('el-ana', c2, cartas.Comum[38]);                           // a mesma repetida de novo
  assert.equal(reservada.status, 409); assert.equal(reservada.json.codigo, 'carta_reservada');
  // Mítico fora da troca
  await dar(ia, cartas['Mítico'][0], 3);
  const m = await criar('el-ana', cartas['Mítico'][0], cartas['Mítico'][1]);
  assert.equal(m.status, 422); assert.equal(m.json.codigo, 'raridade_bloqueada');
  assert.equal((await POST('/api/trocas', {}, 'el-ana')).status, 400);
  assert.equal((await s.post('/api/trocas', {})).status, 401);
});

test('aceitar revalida: recebedor que já tem a carta é rejeitado; Mítico e carta única forçados no banco não passam', { skip }, async () => {
  const { ia, ib, ca, cb } = await dupla('rv-ana', 'rv-bia');
  const t = (await criar('rv-ana', ca, cb)).json.troca;
  await dar(ib, ca, 1);                                                                     // bia ganhou a carta da ana depois
  let r = await aceitar('rv-bia', t.id);
  assert.equal(r.status, 409); assert.equal(r.json.codigo, 'ja_tem_a_carta');
  assert.equal((await q('SELECT status FROM trocas WHERE id = $1', [t.id]))[0].status, 'aberta');
  assert.equal(await qtd(ia, ca), 2);                                                       // nada mexeu
  await dar(ib, ca, 0);
  await dar(ib, cb, 1);                                                                     // bia agora só tem 1 da pedida: única
  r = await aceitar('rv-bia', t.id);
  assert.equal(r.status, 409); assert.equal(r.json.codigo, 'carta_unica');
  await dar(ib, cb, 2); await dar(ia, ca, 1);                                               // ana ficou sem repetida
  r = await aceitar('rv-bia', t.id);
  assert.equal(r.json.codigo, 'proponente_sem_repetida');
  // Mítico direto no banco (a API nem cria): aceitar recusa
  await dar(ia, cartas['Mítico'][0], 2); await dar(ib, cartas['Mítico'][1], 2);
  const [{ id }] = await q(
    "INSERT INTO trocas (proponente_id, carta_oferecida, carta_pedida, expira_em) VALUES ($1,$2,$3, now() + interval '1 day') RETURNING id", [ia, cartas['Mítico'][0], cartas['Mítico'][1]]);
  r = await aceitar('rv-bia', id);
  assert.equal(r.status, 422); assert.equal(r.json.codigo, 'raridade_bloqueada');
  assert.equal(await qtd(ia, cartas['Mítico'][0]), 2);
});

test('conta apta: menos de 3 dias, sem gato salvo ou banida não troca (nem aceita nem cria)', { skip }, async () => {
  const ia = await pessoa('ap-ana'), nova = await pessoa('ap-nova', { apta: false });
  const [c1, c2] = [cartas.Comum[36], cartas.Comum[37]];
  await dar(ia, c1, 2); await dar(nova, c2, 2);
  const semGato = await criar('ap-nova', c2, c1);
  assert.equal(semGato.status, 403); assert.equal(semGato.json.codigo, 'conta_inapta');
  await q('UPDATE usuarios SET cadastro_completo_em = now() WHERE id = $1', [nova]);          // gato salvo, mas conta de 0 dias
  const nova0 = await criar('ap-nova', c2, c1);
  assert.equal(nova0.status, 403); assert.match(nova0.json.erro, /3 dias/);
  const t = (await criar('ap-ana', c1, c2)).json.troca;
  assert.equal((await aceitar('ap-nova', t.id)).json.codigo, 'conta_inapta');
  await q("UPDATE usuarios SET criado_em = now() - interval '4 days' WHERE id = $1", [nova]);
  const lim = (await GET('/api/trocas/limites', 'ap-nova')).json;
  assert.equal(lim.conta_apta.apta, true);
  await q('UPDATE usuarios SET banido = true WHERE id = $1', [nova]);
  assert.equal((await aceitar('ap-nova', t.id)).status, 403);                                // suspensa: a rota já barra
  await q('UPDATE usuarios SET banido = false WHERE id = $1', [nova]);
  assert.equal((await aceitar('ap-nova', t.id)).status, 200);
});

// ---- concorrência ----
test('duas aceitações simultâneas da mesma oferta resultam em UMA troca (pessoas diferentes e a mesma pessoa)', { skip }, async () => {
  const ia = await pessoa('cc-ana'), ib = await pessoa('cc-bia'), ic = await pessoa('cc-cris');
  const [ca, cb] = [cartas.Comum[20], cartas.Comum[21]];
  await dar(ia, ca, 2); await dar(ib, cb, 2); await dar(ic, cb, 2);
  const t = (await criar('cc-ana', ca, cb)).json.troca;
  const rs = await Promise.all([aceitar('cc-bia', t.id), aceitar('cc-cris', t.id)]);
  assert.deepEqual(rs.map((r) => r.status).sort(), [200, 409]);
  assert.equal((await q("SELECT count(*)::int AS n FROM movimentos_moeda WHERE motivo = 'troca' AND ref = $1", [String(t.id)]))[0].n, 2);
  assert.equal(await qtd(ia, ca), 1); assert.equal(await qtd(ia, cb), 1);
  assert.equal((await qtd(ib, ca)) + (await qtd(ic, ca)), 1);
  // a mesma pessoa clicando 3 vezes
  const { ia: i2, ib: i3, ca: c2a, cb: c2b } = await dupla('cc-dani', 'cc-edu');
  const t2 = (await criar('cc-dani', c2a, c2b)).json.troca;
  const r3 = await Promise.all([1, 2, 3].map(() => aceitar('cc-edu', t2.id)));
  assert.deepEqual(r3.map((r) => r.status).sort(), [200, 409, 409]);
  assert.equal(await qtd(i2, c2a), 1); assert.equal(await qtd(i3, c2b), 1);
  for (const u of ['cc-ana', 'cc-bia', 'cc-cris', 'cc-dani', 'cc-edu']) await conferirRazao(u);
});

test('trocas cruzadas ao mesmo tempo não travam (usuários travados em ordem de id)', { skip }, async () => {
  const ia = await pessoa('dl-ana'), ib = await pessoa('dl-bia');
  const [a1, a2, b1, b2] = cartas.Comum.slice(10, 14);
  await dar(ia, a1, 2); await dar(ia, a2, 2); await dar(ib, b1, 2); await dar(ib, b2, 2);
  const t1 = (await criar('dl-ana', a1, b1)).json.troca, t2 = (await criar('dl-bia', b2, a2)).json.troca;
  const rs = await Promise.all([aceitar('dl-bia', t1.id), aceitar('dl-ana', t2.id)]);
  // o limite do par (1 por dia) deixa só uma passar; o importante: nenhuma ficou pendurada nem deu 500
  assert.ok(rs.every((r) => r.status === 200 || r.status === 409), JSON.stringify(rs.map((r) => r.status)));
  assert.equal(rs.filter((r) => r.status === 200).length, 1);
  await conferirRazao('dl-ana'); await conferirRazao('dl-bia');
});

// ---- limites ----
test('limite de 3 trocas concluídas por dia (quem aceita e quem propôs) e de 5 ofertas abertas', { skip }, async () => {
  const ia = await pessoa('ld-ana');
  const base = 14;
  const parceiros = [];
  for (let i = 0; i < 4; i++) {
    const p = `ld-p${i}`, id = await pessoa(p);
    const mine = cartas.Comum[base + i * 2], theirs = cartas.Comum[base + i * 2 + 1];
    await dar(id, mine, 2); await dar(ia, theirs, 2);
    parceiros.push({ p, id, mine, theirs });
  }
  for (let i = 0; i < 3; i++) {
    const t = (await criar(parceiros[i].p, parceiros[i].mine, parceiros[i].theirs)).json.troca;
    assert.equal((await aceitar('ld-ana', t.id)).status, 200);
  }
  const lim = (await GET('/api/trocas/limites', 'ld-ana')).json;
  assert.equal(lim.trocas.feitas_hoje, 3); assert.equal(lim.trocas.restantes, 0); assert.equal(lim.trocas.max_por_dia, 3);
  const quarta = (await criar(parceiros[3].p, parceiros[3].mine, parceiros[3].theirs)).json.troca;
  const r = await aceitar('ld-ana', quarta.id);
  assert.equal(r.status, 409); assert.equal(r.json.codigo, 'limite_diario');
  // lado de quem propôs: a ana (já com 3) faz a oferta e o parceiro 3 tenta aceitar
  const dela = (await criar('ld-ana', parceiros[3].theirs, cartas.Comum[39])).json.troca;
  await dar(parceiros[3].id, cartas.Comum[39], 2);
  const r2 = await aceitar(parceiros[3].p, dela.id);
  assert.equal(r2.json.codigo, 'limite_diario_outro');
  // ofertas abertas: 5
  const pi = await pessoa('ld-cheia');
  for (let i = 0; i < 5; i++) await dar(pi, cartas.Comum[i], 2);
  for (let i = 0; i < 5; i++) assert.equal((await criar('ld-cheia', cartas.Comum[i], cartas.Comum[20 + i])).status, 201);
  await dar(pi, cartas.Comum[6], 2);
  const sexta = await criar('ld-cheia', cartas.Comum[6], cartas.Comum[31]);
  assert.equal(sexta.status, 409); assert.equal(sexta.json.codigo, 'limite_ofertas');
  assert.equal((await GET('/api/trocas/limites', 'ld-cheia')).json.ofertas_abertas.usadas, 5);
});

test('limite por par: 1 por dia e 3 por semana com a mesma pessoa', { skip }, async () => {
  const ia = await pessoa('pr-ana'), ib = await pessoa('pr-bia');
  const cs = cartas.Comum.slice(0, 8);
  // ana tem as pares, bia as ímpares (todas ×2)
  for (let i = 0; i < 8; i++) await dar(i % 2 === 0 ? ia : ib, cs[i], 2);
  const t1 = (await criar('pr-ana', cs[0], cs[1])).json.troca;
  assert.equal((await aceitar('pr-bia', t1.id)).status, 200);
  const t2 = (await criar('pr-ana', cs[2], cs[3])).json.troca;
  const hoje = await aceitar('pr-bia', t2.id);
  assert.equal(hoje.status, 409); assert.equal(hoje.json.codigo, 'limite_par');
  // empurra a primeira para 2 dias atrás: o dia libera, a semana ainda conta
  await q("UPDATE trocas SET decidido_em = now() - interval '2 days' WHERE id = $1", [t1.id]);
  assert.equal((await aceitar('pr-bia', t2.id)).status, 200);
  await q("UPDATE trocas SET decidido_em = now() - interval '3 days' WHERE id = $1", [t2.id]);
  const t3 = (await criar('pr-ana', cs[4], cs[5])).json.troca;
  assert.equal((await aceitar('pr-bia', t3.id)).status, 200);
  await q("UPDATE trocas SET decidido_em = now() - interval '4 days' WHERE id = $1", [t3.id]);
  const t4 = (await criar('pr-ana', cs[6], cs[7])).json.troca;
  const sem = await aceitar('pr-bia', t4.id);
  assert.equal(sem.status, 409); assert.equal(sem.json.codigo, 'limite_par'); assert.match(sem.json.erro, /semana/);
  await q("UPDATE trocas SET decidido_em = now() - interval '9 days' WHERE id = $1", [t1.id]);
  assert.equal((await aceitar('pr-bia', t4.id)).status, 200);
});

// ---- ciclo de vida: expirar, recusar, cancelar, direta ----
test('oferta vence em 48h na leitura e libera a reserva; aceitar vencida = 409', { skip }, async () => {
  const { ia, ca, cb } = await dupla('ex-ana', 'ex-bia');
  const t = (await criar('ex-ana', ca, cb)).json.troca;
  const horas = (new Date(t.expira_em) - new Date(t.criado_em)) / 3600e3;
  assert.ok(Math.abs(horas - 48) < 0.1);
  assert.equal((await criar('ex-ana', ca, cartas.Comum[39])).json.codigo, 'carta_reservada');
  await q("UPDATE trocas SET expira_em = now() - interval '1 minute' WHERE id = $1", [t.id]);
  const lista = (await GET('/api/trocas', 'ex-ana')).json.itens.find((x) => x.id === t.id);
  assert.equal(lista.status, 'expirada');
  const ac = await aceitar('ex-bia', t.id);
  assert.equal(ac.status, 409); assert.equal(ac.json.codigo, 'oferta_expirada');
  assert.equal(await qtd(ia, ca), 2);
  assert.equal((await criar('ex-ana', ca, cb)).status, 201);                                  // reserva liberada
  const mural = (await GET('/api/trocas?vista=mural', 'ex-bia')).json.itens;
  assert.ok(mural.some((x) => x.proponente === 'ex-ana' && x.pode_aceitar === true));
  assert.ok(!mural.some((x) => x.id === t.id));
});

test('proposta direta: só o destinatário aceita/recusa; só o dono cancela; estados finais não mudam', { skip }, async () => {
  const { ia, ca, cb } = await dupla('pd-ana', 'pd-bia');
  await pessoa('pd-intruso');
  const d = await criar('pd-ana', ca, cb, 'PD-BIA');                                          // apelido sem diferenciar maiúsculas
  assert.equal(d.status, 201); assert.equal(d.json.troca.destinatario, 'pd-bia'); assert.equal(d.json.troca.mural, false);
  const id = d.json.troca.id;
  assert.equal((await aceitar('pd-intruso', id)).status, 404);
  assert.equal((await POST(`/api/trocas/${id}/recusar`, {}, 'pd-intruso')).status, 404);
  assert.equal((await POST(`/api/trocas/${id}/cancelar`, {}, 'pd-bia')).status, 404);          // quem recebeu não cancela
  assert.equal((await POST(`/api/trocas/${id}/recusar`, {}, 'pd-ana')).status, 404);          // quem propôs não recusa
  assert.equal((await aceitar('pd-ana', id)).json.codigo, 'propria_oferta');
  assert.equal((await GET('/api/trocas?vista=recebidas', 'pd-bia')).json.itens.length, 1);
  assert.equal((await GET('/api/trocas?vista=mural', 'pd-bia')).json.itens.some((x) => x.id === id), false); // direta não vai ao mural
  const rec = await POST(`/api/trocas/${id}/recusar`, {}, 'pd-bia');
  assert.equal(rec.status, 200); assert.equal(rec.json.troca.status, 'recusada');
  assert.equal((await aceitar('pd-bia', id)).json.codigo, 'oferta_encerrada');
  assert.equal(await qtd(ia, ca), 2);
  // cancelar libera a reserva
  const m = (await criar('pd-ana', ca, cb)).json.troca;
  assert.equal((await POST(`/api/trocas/${m.id}/cancelar`, {}, 'pd-ana')).json.troca.status, 'cancelada');
  // destinatário inexistente, a si mesmo, sem a carta pedida
  assert.equal((await criar('pd-ana', ca, cb, 'ninguem-aqui')).status, 404);
  assert.equal((await criar('pd-ana', ca, cb, 'pd-ana')).status, 422);
  assert.equal((await criar('pd-ana', ca, cb, 'pd-intruso')).json.codigo, 'destinatario_sem_a_carta');
  assert.equal((await POST('/api/trocas/abc/aceitar', {}, 'pd-bia')).status, 404);
});

test('GET /api/trocas/limites: formato do contador do dia', { skip }, async () => {
  await pessoa('lm-ana');
  await POST('/api/visita', {}, 'lm-ana');
  const l = (await GET('/api/trocas/limites', 'lm-ana')).json;
  assert.equal(l.trocas.max_por_dia, 3); assert.equal(l.trocas.feitas_hoje, 0);
  assert.deepEqual(l.ofertas_abertas, { usadas: 0, max: 5 });
  assert.equal(l.validade_horas, 48); assert.deepEqual(l.par, { por_dia: 1, por_semana: 3 });
  assert.deepEqual(l.raridades_bloqueadas, ['Mítico']);
  assert.equal(l.conta_apta.apta, true); assert.equal(l.moedas_por_troca.Comum, 2);
  assert.equal(l.moedas_hoje.total, 5); assert.equal(l.moedas_hoje.por_motivo.login_diario, 5);
  assert.deepEqual(l.moedas_hoje.voto, { max: 5, restantes: 5 });
  assert.equal(l.sequencia.dias, 1); assert.deepEqual(l.sequencia.proximo_bonus, { em_dias: 6, moedas: 15 });
  assert.equal((await GET('/api/trocas?vista=zzz', 'lm-ana')).status, 400);
});

// ---- moeda por participação ----
test('login diário paga 5 uma vez por dia; sequência de 7 dias paga +15 (tolerância de 1 dia); 30 paga +50', { skip }, async () => {
  await pessoa('sq-ana');
  const v1 = (await POST('/api/visita', {}, 'sq-ana')).json;
  assert.equal(v1.login.pago, true); assert.equal(v1.login.moedas, 5); assert.equal(v1.login.sequencia, 1); assert.equal(v1.moedas_ganhas, 5);
  const v2 = (await POST('/api/visita', {}, 'sq-ana')).json;
  assert.equal(v2.login.pago, false); assert.equal(v2.moedas_ganhas, 0);

  const pagar = async (uid, dias) => {
    for (const n of dias) await q("INSERT INTO movimentos_moeda (usuario_id, valor, motivo, ref) VALUES ($1,5,'login_diario',$2)", [uid, diaAtras(n)]);
    await q('UPDATE usuarios SET moedas = moedas + $2 WHERE id = $1', [uid, 5 * dias.length]);
  };
  // 6 logins anteriores com um dia de folga no meio (tolerância): hoje fecha 7 dias de sequência
  const id2 = await pessoa('sq-bia');
  await pagar(id2, [1, 2, 4, 5, 6, 7]);                                                        // falta o dia 3
  const v = (await POST('/api/visita', {}, 'sq-bia')).json;
  assert.equal(v.login.sequencia, 7); assert.deepEqual(v.login.bonus_sequencia, { dias: 7, moedas: 15 });
  assert.equal(v.moedas_ganhas, 20);
  const streaks = async (id) => (await q("SELECT count(*)::int AS n FROM movimentos_moeda WHERE usuario_id = $1 AND motivo = 'streak'", [id]))[0].n;
  assert.equal(await streaks(id2), 1);
  await POST('/api/visita', {}, 'sq-bia');                                                     // repetir não paga de novo
  assert.equal(await streaks(id2), 1);

  // dois dias seguidos sem entrar quebram a sequência: só conta o que veio depois da quebra
  const id3 = await pessoa('sq-cris');
  await pagar(id3, [1, 2, 3, 4, 5, 6, 9, 10]);
  const v3 = (await POST('/api/visita', {}, 'sq-cris')).json;
  assert.equal(v3.login.sequencia, 7); assert.equal(v3.login.bonus_sequencia.moedas, 15);
  const id4 = await pessoa('sq-dani');
  await pagar(id4, Array.from({ length: 29 }, (_, i) => i + 1));
  const v30 = (await POST('/api/visita', {}, 'sq-dani')).json;
  assert.equal(v30.login.sequencia, 30); assert.deepEqual(v30.login.bonus_sequencia, { dias: 30, moedas: 50 });
  // quebra: 3 dias sem entrar recomeça em 1 e sem bônus
  const id5 = await pessoa('sq-edu');
  await pagar(id5, [4, 5, 6, 7, 8, 9]);
  const v5 = (await POST('/api/visita', {}, 'sq-edu')).json;
  assert.equal(v5.login.sequencia, 1); assert.equal(v5.login.bonus_sequencia, null);
  for (const u of ['sq-ana', 'sq-bia', 'sq-cris', 'sq-dani', 'sq-edu']) await conferirRazao(u);
});

test('comentário: paga 2 na visita seguinte (20+ caracteres, 1 por meme, não oculto, teto 3 por dia)', { skip }, async () => {
  const id = await pessoa('cm-ana');
  const memes = (await q('SELECT id FROM memes ORDER BY id LIMIT 6')).map((m) => m.id);
  const longo = 'um comentário bem comprido para valer moeda';
  assert.equal((await POST('/api/comentarios', { id: memes[0], texto: longo }, 'cm-ana')).status, 201);
  assert.equal((await POST('/api/comentarios', { id: memes[0], texto: longo + ' de novo' }, 'cm-ana')).status, 201); // 2º no mesmo meme
  assert.equal((await POST('/api/comentarios', { id: memes[1], texto: 'curto' }, 'cm-ana')).status, 201);
  assert.equal((await POST('/api/comentarios', { id: memes[2], texto: longo }, 'cm-ana')).status, 201);               // vai ser ocultado
  for (const m of [3, 4, 5]) assert.equal((await POST('/api/comentarios', { id: memes[m], texto: longo }, 'cm-ana')).status, 201);
  await q('UPDATE comentarios SET oculto = true WHERE usuario_id = $1 AND meme_id = $2', [id, memes[2]]);
  // recém-escritos ainda esperam (a moderação tem tempo de ocultar)
  assert.equal((await POST('/api/visita', {}, 'cm-ana')).json.comentarios_pagos, 0);
  await q("UPDATE comentarios SET criado_em = now() - interval '13 hours' + (id::text || ' seconds')::interval WHERE usuario_id = $1", [id]);
  const v = (await POST('/api/visita', {}, 'cm-ana')).json;
  assert.equal(v.comentarios_pagos, 3);                                                         // teto diário: 3 (memes 0, 3 e 4; o curto e o oculto não)
  assert.equal(v.moedas_ganhas, 6);
  const pagos = (await q("SELECT ref FROM movimentos_moeda WHERE usuario_id = $1 AND motivo = 'comentario' ORDER BY ref", [id])).map((r) => r.ref);
  assert.deepEqual(pagos, [memes[0], memes[3], memes[4]].sort());
  assert.equal((await POST('/api/visita', {}, 'cm-ana')).json.comentarios_pagos, 0);          // teto do dia atingido
  // no dia seguinte o resto (meme 5) é liquidado: simula recuando os pagamentos de hoje
  await q("UPDATE movimentos_moeda SET criado_em = now() - interval '1 day' WHERE usuario_id = $1 AND motivo = 'comentario'", [id]);
  assert.equal((await POST('/api/visita', {}, 'cm-ana')).json.comentarios_pagos, 1);
  await conferirRazao('cm-ana');
});

test('voto: só o primeiro voto do meme paga 1; trocar voto não paga; teto de 5 por dia', { skip }, async () => {
  await pessoa('vt-ana');
  const ids = ['vt-meme-1', 'vt-meme-2', 'vt-meme-3', 'vt-meme-4', 'vt-meme-5', 'vt-meme-6', 'vt-meme-7'];
  const v1 = await POST('/api/votos', { id: ids[0], v: 1 }, 'vt-ana');
  assert.equal(v1.status, 200); assert.equal(v1.json.moedas_ganhas, 1);
  assert.equal((await POST('/api/votos', { id: ids[0], v: -1 }, 'vt-ana')).json.moedas_ganhas, 0);       // trocar voto
  assert.equal((await POST('/api/votos', { id: ids[0], s: 4 }, 'vt-ana')).json.moedas_ganhas, 0);         // estrelas depois
  assert.equal((await POST('/api/votos', { id: ids[1], v: 0 }, 'vt-ana')).json.moedas_ganhas, 0);        // "tirar" sem voto não paga
  assert.equal((await POST('/api/votos', { id: ids[1], v: 1 }, 'vt-ana')).json.moedas_ganhas, 0);        // votar depois também não (a linha já existia)
  const pagos = [];
  for (const id of ids.slice(2)) pagos.push((await POST('/api/votos', { id, s: 5 }, 'vt-ana')).json.moedas_ganhas);
  assert.deepEqual(pagos, [1, 1, 1, 1, 0]);                                                      // o 5º do dia paga, o 6º não
  const x = await conferirRazao('vt-ana');
  assert.equal(x.moedas, 5);
  assert.equal((await q("SELECT count(*)::int AS n FROM movimentos_moeda m JOIN usuarios u ON u.id = m.usuario_id WHERE u.apelido = 'vt-ana' AND m.motivo = 'voto_meme'"))[0].n, 5);
});

// ---- LGPD ----
test('excluir a conta cancela as ofertas abertas dela e as propostas diretas para ela', { skip }, async () => {
  const { ia, ca, cb } = await dupla('lg-ana', 'lg-bia');
  const feita = (await criar('lg-ana', ca, cb)).json.troca;                                     // aberta, dela
  const outra = (await criar('lg-bia', cb, ca, 'lg-ana')).json.troca;                            // aberta, para ela
  await excluirConta({ pool: db.pool, usuario: { id: ia }, adminToken: 'x', chaveHmac: 'x' }, 'lg-ana');
  const st = await q('SELECT status FROM trocas WHERE id = ANY($1) ORDER BY id', [[feita.id, outra.id]]);
  assert.deepEqual(st.map((x) => x.status), ['cancelada', 'cancelada']);
  assert.equal((await criar('lg-bia', cb, ca)).status, 201);                                    // reserva da bia liberada
});

test('todo saldo e XP do banco batem com o razão depois das trocas (varredura geral)', { skip }, async () => {
  const ruins = await q(
    `SELECT u.apelido FROM usuarios u
      WHERE u.xp <> COALESCE((SELECT sum(valor) FROM eventos_xp WHERE usuario_id = u.id),0)
         OR u.moedas <> COALESCE((SELECT sum(valor) FROM movimentos_moeda WHERE usuario_id = u.id),0)`);
  assert.deepEqual(ruins, []);
  assert.equal((await q('SELECT 1 FROM inventario_cartas WHERE quantidade < 0')).length, 0);
});

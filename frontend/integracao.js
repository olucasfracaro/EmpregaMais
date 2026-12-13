import { API_BASE_URL } from "./config.js";
import { authenticatedFetch } from "./auth.js";
import { reportDataSource } from "./apiStatus.js";

(function () {
'use strict';

/* ---------- Plano de integração de 90 dias (Montador(a) de Proteção) ---------- */
var PHASES = [
{ n: 1, name: 'Acolhimento e conhecimento', from: 1, to: 15, obj: 'acolher o novo colaborador e oferecer uma visão geral da Metroform, da equipe e do ambiente de trabalho.', foco: 'Conhecer produtos, equipe, setor e regras de segurança; observar a rotina.', acts: [
  { q: 'Dia 1', f: 1, t: 1, x: 'Recepção, apresentação do gestor/tutor, orientações administrativas e agenda da integração.', r: 'RH e gestor' },
  { q: 'Dias 2–3', f: 2, t: 3, x: 'Apresentação da empresa, missão, valores, estrutura, equipe, canais de comunicação e regras internas.', r: 'RH e liderança' },
  { q: 'Dias 4–5', f: 4, t: 5, x: 'Orientações iniciais de Segurança do Trabalho, riscos gerais, procedimentos de emergência e treinamentos obrigatórios aplicáveis.', r: 'Segurança do Trabalho' },
  { q: 'Dias 6–8', f: 6, t: 8, x: 'Visita orientada aos setores e apresentação do fluxo de materiais, produtos e serviços.', r: 'Gestor/tutor' },
  { q: 'Dias 9–12', f: 9, t: 12, x: 'Apresentação do cargo, responsabilidades, rotina, documentos e padrões de qualidade.', r: 'Liderança do setor' },
  { q: 'Dias 13–15', f: 13, t: 15, x: 'Conversa de adaptação, esclarecimento de dúvidas e registro da avaliação inicial.', r: 'Gestor e RH' } ] },
{ n: 2, name: 'Treinamento específico', from: 16, to: 30, obj: 'desenvolver conhecimentos básicos da função antes de ampliar a participação prática.', foco: 'Identificar componentes, consultar manuais/desenhos e conhecer critérios de conferência.', acts: [
  { q: 'Semana 3', f: 16, t: 22, x: 'Apresentar produtos, materiais, ferramentas, equipamentos e documentos utilizados no setor.', r: 'Tutor/profissional experiente' },
  { q: 'Semana 3', f: 16, t: 22, x: 'Explicar procedimentos de qualidade, organização, comunicação de desvios e registros.', r: 'Liderança/Qualidade' },
  { q: 'Semana 4', f: 23, t: 29, x: 'Realizar treinamento teórico e demonstrações práticas específicas do cargo.', r: 'Instrutor/gestor' },
  { q: 'Dia 30', f: 30, t: 30, x: 'Aplicar verificação de aprendizagem e registrar conteúdos que precisam de reforço.', r: 'Gestor/tutor' } ] },
{ n: 3, name: 'Prática acompanhada', from: 31, to: 45, obj: 'aplicar o aprendizado em atividades compatíveis com a capacitação, com supervisão definida.', foco: 'Acompanhar preparação, montagem/desmontagem ou conferência, conforme função.', acts: [
  { q: 'Dias 31–35', f: 31, t: 35, x: 'Executar tarefas introdutórias e observar a sequência de trabalho com tutor.', r: 'Tutor' },
  { q: 'Dias 36–40', f: 36, t: 40, x: 'Participar de atividades práticas do cargo, com conferência do responsável.', r: 'Tutor/liderança' },
  { q: 'Dias 41–45', f: 41, t: 45, x: 'Revisar qualidade, organização, cumprimento dos procedimentos e dúvidas; registrar evolução.', r: 'Gestor' } ] },
{ n: 4, name: 'Avaliação de desempenho', from: 46, to: 60, obj: 'avaliar a evolução técnica e a adaptação ao trabalho.', foco: 'Avaliar sequência, conferência, qualidade, organização e comunicação.', acts: [
  { q: 'Dias 46–50', f: 46, t: 50, x: 'Observar execução de tarefas autorizadas, qualidade, organização e comunicação.', r: 'Gestor/tutor' },
  { q: 'Dias 51–55', f: 51, t: 55, x: 'Conferir registros, entregas e cumprimento dos procedimentos aplicáveis.', r: 'Gestor/Qualidade' },
  { q: 'Dias 56–60', f: 56, t: 60, x: 'Realizar avaliação formal e preparar feedback individual.', r: 'Gestor e RH' } ] },
{ n: 5, name: 'Feedback e metas', from: 61, to: 75, obj: 'transformar os resultados da avaliação em ações de desenvolvimento.', foco: 'Definir reforço em leitura de documentação, componentes ou sequência de trabalho.', acts: [
  { q: 'Dias 61–65', f: 61, t: 65, x: 'Realizar conversa individual de feedback, ouvindo também a percepção do colaborador.', r: 'Gestor' },
  { q: 'Dias 66–70', f: 66, t: 70, x: 'Definir reforços de treinamento e metas específicas, observáveis e com prazo.', r: 'Gestor/tutor' },
  { q: 'Dias 71–75', f: 71, t: 75, x: 'Verificar se os apoios necessários foram organizados e registrar o plano de desenvolvimento.', r: 'Gestor e RH' } ] },
{ n: 6, name: 'Consolidação', from: 76, to: 90, obj: 'verificar a consolidação da integração e estabelecer os próximos passos.', foco: 'Demonstrar competências nas tarefas autorizadas e concluir avaliação.', acts: [
  { q: 'Dias 76–82', f: 76, t: 82, x: 'Acompanhar a execução das atividades previstas no plano de desenvolvimento.', r: 'Gestor/tutor' },
  { q: 'Dias 83–87', f: 83, t: 87, x: 'Realizar avaliação final das competências e revisar indicadores do período.', r: 'Gestor/Qualidade' },
  { q: 'Dias 88–90', f: 88, t: 90, x: 'Conduzir conversa final, registrar conclusão e definir próximos objetivos de desenvolvimento.', r: 'Gestor e RH' } ] }
];
var MARCOS = [15, 30, 45, 60, 75, 90];
var MARCO_NOME = { 15: 'Conversa de adaptação', 30: 'Verificação de aprendizagem', 45: 'Revisão de qualidade e registro de evolução', 60: 'Avaliação formal e feedback', 75: 'Registro do plano de desenvolvimento', 90: 'Conversa final e conclusão' };
var INDICADORES = [
  { n: 'Conhecimento técnico', w: '30, 60 e 90 dias', m: [30, 60, 90] },
  { n: 'Qualidade', w: 'Na prática; 60 e 90 dias', m: [45, 60, 90] },
  { n: 'Segurança', w: 'Contínuo', c: true },
  { n: 'Produtividade', w: '45, 60 e 90 dias', m: [45, 60, 90] },
  { n: 'Organização', w: 'Contínuo', c: true },
  { n: 'Adaptação e equipe', w: '15, 30, 60 e 90 dias', m: [15, 30, 60, 90] },
  { n: 'Desenvolvimento', w: '75 e 90 dias', m: [75, 90] }
];
var ESCALA = ['Ainda não demonstrado', 'Em desenvolvimento', 'Demonstrado com acompanhamento', 'Demonstrado de forma consistente'];
var CHECKLIST = [
  'O colaborador recebeu acolhimento e conheceu a empresa, a equipe e os canais de apoio.',
  'Os treinamentos e orientações aplicáveis foram registrados.',
  'As atividades práticas foram realizadas dentro dos limites de capacitação e autorização.',
  'O gestor realizou avaliações intermediária e final.',
  'Os feedbacks e as metas de desenvolvimento foram registrados.',
  'As necessidades de capacitação ainda pendentes foram encaminhadas.',
  'O colaborador recebeu orientação sobre os próximos passos e expectativas.'
];
/* ---------- Ícones ---------- */
var IC = {
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  check: '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
  tick: '<path d="m5 12 5 5 9-10"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  alert: '<circle cx="12" cy="12" r="10"/><path d="M12 8v5M12 16h.01"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  chev: '<path d="m6 9 6 6 6-6"/>',
  left: '<path d="m15 18-6-6 6-6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  open: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
  cal: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  chat: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  save: '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><path d="M17 21v-8H7v8M7 3v5h8"/>',
  trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>'
};
function ic(name, size, sw, color) {
  return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="' + (color || 'currentColor') + '" stroke-width="' + (sw || 2) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + IC[name] + '</svg>';
}

/* ---------- Utilidades ---------- */
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function pad(n) { return (n < 10 ? '0' : '') + n; }
function parseISO(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
function toISO(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
function fmt(d) { return pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear(); }
function fmtS(d) { return pad(d.getDate()) + '/' + pad(d.getMonth() + 1); }
function addDays(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
function today0() { var t = new Date(); return new Date(t.getFullYear(), t.getMonth(), t.getDate()); }
function diffDays(a, b) { return Math.round((a - b) / 864e5); }
function initials(name) { var p = name.trim().split(/\s+/); return ((p[0] || '')[0] + (p.length > 1 ? p[p.length - 1][0] : '')).toUpperCase(); }
function phaseOf(day) { var d = Math.min(Math.max(day, 1), 90); for (var i = 0; i < PHASES.length; i++) if (d <= PHASES[i].to) return PHASES[i]; return PHASES[5]; }
function actId(p, i) { return 'p' + p.n + 'a' + i; }

/* ---------- Estado persistido na API ---------- */
var S = { emps: [], cargos: [], done: {}, recs: {}, evals: {}, checks: {}, st: {} };
var saveQueue = Promise.resolve();
function normalizeState(state) {
  if (!state || typeof state !== 'object' || Array.isArray(state)) {
    throw new Error('A API retornou um estado de integração inválido.');
  }
  var emps = Array.isArray(state.emps) ? state.emps : [];
  var cargos = [];
  (Array.isArray(state.cargos) ? state.cargos : []).concat(emps.map(function (emp) { return emp && emp.cargo; }))
    .forEach(function (cargo) {
      if (typeof cargo !== 'string') return;
      var nome = cargo.trim();
      if (nome && !cargos.some(function (existente) { return existente.toLocaleLowerCase() === nome.toLocaleLowerCase(); })) {
        cargos.push(nome);
      }
    });
  return {
    emps: emps,
    cargos: cargos,
    done: state.done && typeof state.done === 'object' ? state.done : {},
    recs: state.recs && typeof state.recs === 'object' ? state.recs : {},
    evals: state.evals && typeof state.evals === 'object' ? state.evals : {},
    checks: state.checks && typeof state.checks === 'object' ? state.checks : {},
    st: state.st && typeof state.st === 'object' ? state.st : {}
  };
}
async function loadState() {
  var response = await authenticatedFetch(API_BASE_URL + '/integracao/estado');
  if (!response.ok) throw new Error('Não foi possível carregar os dados da integração (HTTP ' + response.status + ').');
  return normalizeState(await response.json());
}
function persist() {
  var body = JSON.stringify(S);
  var save = saveQueue.catch(function () {}).then(async function () {
    var response = await authenticatedFetch(API_BASE_URL + '/integracao/estado', {
      method: 'PUT',
      body: body
    });
    if (!response.ok) throw new Error('Não foi possível salvar os dados da integração (HTTP ' + response.status + ').');
  });
  saveQueue = save;
  return save;
}
function renderCargoOptions() {
  var options = document.getElementById('cargo-options');
  if (options) options.innerHTML = S.cargos.map(function (cargo) {
    return '<option value="' + esc(cargo) + '"></option>';
  }).join('');
}
function lembrarCargo(cargo) {
  var existente = S.cargos.find(function (item) { return item.toLocaleLowerCase() === cargo.toLocaleLowerCase(); });
  if (existente) return existente;
  S.cargos.push(cargo);
  return cargo;
}
function snapshotState() { return JSON.parse(JSON.stringify(S)); }
async function commitState(previous) {
  try {
    await persist();
    return true;
  } catch (error) {
    S = previous;
    console.error('Erro ao salvar os dados da integração.', error);
    toast('Não foi possível salvar. Verifique a conexão e tente novamente.');
    return false;
  }
}

/* ---------- Cálculos por colaborador ---------- */
var STATUS_ATIV = {
  andamento: { l: 'Em andamento', c: 'b-warn' },
  concluida: { l: 'Concluída', c: 'b-ok' },
  pendente: { l: 'Pendente', c: 'b-neutral' },
  atrasada: { l: 'Atrasada', c: 'b-bad' }
};
function eff(e, p, k, day) {
  var id = actId(p, k), a = p.acts[k], m = S.st[e.id] && S.st[e.id][id];
  if (m) return m;
  if ((S.done[e.id] || {})[id]) return 'concluida';
  if (day > a.t) return 'atrasada';
  if (day >= a.f) return 'andamento';
  return 'pendente';
}
function info(e) {
  var start = parseISO(e.inicio), t = today0();
  var day = diffDays(t, start) + 1;
  var done = S.done[e.id] || {};
  var overdue = 0;
  PHASES.forEach(function (p) { p.acts.forEach(function (a, i) { if (eff(e, p, i, day) === 'atrasada') overdue++; }); });
  var next = null;
  for (var i = 0; i < MARCOS.length; i++) if (MARCOS[i] >= day) { next = MARCOS[i]; break; }
  var nextDate = next ? addDays(start, next - 1) : null;
  var daysToNext = nextDate ? diffDays(nextDate, t) : null;
  var status;
  if (day > 90) status = { l: 'Concluído', c: 'b-ok' };
  else if (overdue > 0) status = { l: 'Atrasado', c: 'b-bad' };
  else if (daysToNext !== null && daysToNext <= 7) status = { l: 'Atenção', c: 'b-warn' };
  else status = { l: 'No prazo', c: 'b-ok' };
  var ph = phaseOf(day);
  var cur = null;
  if (day <= 90) { var dd = Math.max(day, 1); for (var k = 0; k < ph.acts.length; k++) if (ph.acts[k].t >= dd) { cur = ph.acts[k]; break; } if (!cur) cur = ph.acts[ph.acts.length - 1]; }
  return { start: start, day: day, ph: ph, next: next, nextDate: nextDate, daysToNext: daysToNext, status: status, overdue: overdue, cur: cur, end: addDays(start, 89) };
}
function seginfo(day) {
  var out = [];
  for (var i = 0; i < 6; i++) out.push(Math.round(Math.max(0, Math.min(1, (day - i * 15) / 15)) * 100));
  return out;
}

/* ---------- Estado de tela ---------- */
var qText = '', qFase = '', qStatus = '';
var D = { id: null, phase: null, marco: null, draft: {} };

/* ---------- Tela: lista ---------- */
function statCard(name, num, tileBg, tileColor, icon) {
  return '<article class="quote-metric"><div class="top-row"><span class="name">' + name + '</span><div class="tile" style="background:' + tileBg + ';color:' + tileColor + '">' + ic(icon, 16) + '</div></div><strong class="num">' + num + '</strong></article>';
}
function rowsHTML() {
  var q = qText.trim().toLowerCase();
  var list = S.emps.map(function (e) { return { e: e, i: info(e) }; }).filter(function (r) {
    if (q && (r.e.nome + ' ' + r.e.cargo).toLowerCase().indexOf(q) < 0) return false;
    if (qFase && String(phaseOf(r.i.day).n) !== qFase) return false;
    if (qStatus && r.i.status.l !== qStatus) return false;
    return true;
  });
  if (!list.length) return '<div class="empty">Nenhum colaborador encontrado.</div>';
  return list.map(function (r) {
    var e = r.e, i = r.i, segs = seginfo(i.day);
    var diaTxt = i.day < 1 ? 'Inicia em ' + fmtS(i.start) : (i.day > 90 ? 'Dia 90 <span style="font-weight:500;color:var(--muted)">de 90</span>' : 'Dia ' + i.day + ' <span style="font-weight:500;color:var(--muted)">de 90</span>');
    var fase = i.day > 90 ? 'Concluída' : phaseOf(i.day).n + ' · ' + phaseOf(i.day).name.split(' ')[0];
    var ativ = i.cur ? '<div style="font-size:13px;line-height:18px;color:var(--text-primary)">' + esc(i.cur.x) + '</div><div class="sub">Responsável: ' + esc(i.cur.r) + '</div>' : '<div style="font-size:13px;color:var(--text-primary)">Integração concluída</div>';
    var marco = i.next ? '<div style="font-size:13px;font-weight:700">Dia ' + i.next + ' · ' + fmtS(i.nextDate) + '</div><div class="sub">' + MARCO_NOME[i.next] + '</div>' : '<div style="font-size:13px;color:var(--muted)">—</div>';
    return '<div class="grid-list item" data-open="' + esc(e.id) + '">' +
      '<div style="display:flex;align-items:center;gap:12px"><div class="avatar" style="width:38px;height:38px;font-size:12px">' + initials(e.nome) + '</div><div><a href="#/c/' + esc(e.id) + '" style="font-size:14px;font-weight:700">' + esc(e.nome) + '</a><div class="sub" style="margin:0">' + esc(e.cargo) + '</div></div></div>' +
      '<span style="font-size:14px;color:var(--text2)">' + fmt(i.start) + '</span>' +
      '<div style="display:flex;flex-direction:column;gap:8px"><div style="font-size:13px;font-weight:700">' + diaTxt + '</div><div class="segs">' + segs.map(function (w) { return '<div class="seg"><b style="width:' + w + '%"></b></div>'; }).join('') + '</div></div>' +
      '<span class="pill" style="justify-self:start">' + esc(fase) + '</span>' +
      '<div>' + ativ + '</div><div>' + marco + '</div>' +
      '<span class="badge ' + i.status.c + '" style="justify-self:start"><i></i>' + i.status.l + '</span>' +
      '<a class="icon-btn" href="#/c/' + esc(e.id) + '" aria-label="Abrir ' + esc(e.nome) + '">' + ic('open', 14) + '</a></div>';
  }).join('');
}
function viewList() {
  var infos = S.emps.map(function (e) { return { e: e, i: info(e) }; });
  var ativos = infos.filter(function (r) { return r.i.day <= 90; });
  var marcos14 = ativos.filter(function (r) { return r.i.daysToNext !== null && r.i.daysToNext >= 0 && r.i.daysToNext <= 14; }).length;
  var atrasados = infos.filter(function (r) { return r.i.status.l === 'Atrasado'; }).length;
  var consol = ativos.filter(function (r) { return r.i.day >= 76; }).length;
  var cards = PHASES.map(function (p) {
    var ppl = ativos.filter(function (r) { return phaseOf(r.i.day).n === p.n; });
    return '<div class="card pcard"><div><div class="label-up">Dias ' + p.from + '–' + p.to + '</div><div style="font-size:14px;font-weight:700;margin-top:4px">' + p.n + ' · ' + p.name + '</div></div>' +
      '<div class="foot"><div style="display:flex;gap:6px;min-height:30px;align-items:center">' + ppl.map(function (r) { return '<a class="mini" href="#/c/' + esc(r.e.id) + '" title="' + esc(r.e.nome) + '">' + initials(r.e.nome) + '</a>'; }).join('') + '</div><div style="font-size:24px;font-weight:800">' + ppl.length + '</div></div></div>';
  }).join('');
  var faseOpts = '<option value="">Todas as fases</option>' + PHASES.map(function (p) { return '<option value="' + p.n + '"' + (String(p.n) === qFase ? ' selected' : '') + '>' + p.n + ' · ' + p.name + '</option>'; }).join('');
  var stOpts = ['', 'No prazo', 'Atenção', 'Atrasado', 'Concluído'].map(function (s) { return '<option value="' + s + '"' + (s === qStatus ? ' selected' : '') + '>' + (s || 'Todos os status') + '</option>'; }).join('');
  return '<header class="commercial-heading"><div><span class="commercial-eyebrow">RECURSOS HUMANOS</span><h1>Integração de colaboradores</h1><p>Acompanhe o desempenho e relatórios de colaboradores</p></div>' +
    '<button type="button" class="btn primary" data-act="add">' + ic('plus', 15, 2.5) + 'Adicionar colaborador</button></header>' +
    '<section class="quote-metrics" aria-label="Resumo da integração">' +
      statCard('Em integração', ativos.length, 'var(--brand-soft)', 'var(--brand)', 'users') +
      statCard('Marcos nos próximos 14 dias', marcos14, 'var(--warn-bg)', 'var(--warn)', 'clock') +
      statCard('Com atividade atrasada', atrasados, 'var(--bad-bg)', 'var(--bad)', 'alert') +
      statCard('Na consolidação (dias 76–90)', consol, 'var(--ok-bg)', 'var(--ok)', 'check') +
    '</section>' +
    '<section style="display:flex;flex-direction:column;gap:12px"><h2>Quem está em cada fase</h2><div class="phases">' + cards + '</div></section>' +
    '<div class="quote-panel integration-table"><div class="quote-toolbar tbl-head"><div><h2>Colaboradores</h2></div>' +
      '<div class="quote-controls filters"><label class="quote-search search">' + ic('search', 16, 2, 'var(--text-primary)') + '<input id="f-q" type="search" aria-label="Buscar colaborador" placeholder="Buscar nome ou cargo" value="' + esc(qText) + '"></label>' +
      '<div class="sel"><select id="f-fase" aria-label="Filtrar por fase">' + faseOpts + '</select>' + ic('chev', 12, 2.5, 'var(--text-secondary)') + '</div>' +
      '<div class="sel"><select id="f-status" aria-label="Filtrar por status">' + stOpts + '</select>' + ic('chev', 12, 2.5, 'var(--text-secondary)') + '</div></div></div>' +
      '<div class="scroll"><div class="grid-list head"><span>Colaborador</span><span>Início</span><span>Progresso</span><span>Fase</span><span>Atividade atual</span><span>Próximo marco</span><span>Status</span><span></span></div><div id="rows">' + rowsHTML() + '</div></div></div>';
}

/* ---------- Tela: detalhe do colaborador ---------- */
function recFor(e, marco) { var l = (S.recs[e.id] || []).filter(function (r) { return r.marco === marco; }); return l.length ? l[l.length - 1] : null; }
function field(label, key, tag, ph, val) {
  var inner = tag === 'ta'
    ? '<textarea class="field" rows="4" data-draft="' + key + '" placeholder="' + esc(ph) + '">' + esc(val || '') + '</textarea>'
    : '<input class="field" type="text" data-draft="' + key + '" placeholder="' + esc(ph) + '" value="' + esc(val || '') + '">';
  return '<label class="flabel"><span>' + label + '</span>' + inner + '</label>';
}
function viewDetail(id) {
  var e = S.emps.filter(function (x) { return x.id === id; })[0];
  if (!e) return '<a class="back" href="#/">' + ic('left', 14, 2.5) + 'Integração de colaboradores</a><div class="empty">Colaborador não encontrado.</div>';
  var i = info(e), done = S.done[e.id] || (S.done[e.id] = {});
  if (D.id !== id) { D = { id: id, phase: i.day > 90 ? 6 : phaseOf(i.day).n, marco: i.next || 90, draft: {} }; }
  var sp = PHASES[D.phase - 1];
  var curN = i.day > 90 ? 7 : phaseOf(i.day).n;

  /* linha do tempo */
  var tl = PHASES.map(function (p) {
    var n = p.acts.filter(function (a, k) { return eff(e, p, k, i.day) === 'concluida'; }).length, tot = p.acts.length;
    var passed = i.day > p.to, current = !passed && i.day >= p.from || (p.n === 1 && i.day < 1);
    var cls = '', circle = p.n, tag, tagc;
    if (passed && n === tot) { cls = 'done'; circle = ic('tick', 16, 3); tag = 'Concluída'; tagc = 'var(--ok)'; }
    else if (passed) { cls = 'pend'; tag = 'Pendência'; tagc = 'var(--warn)'; }
    else if (current) { cls = 'cur'; tag = 'Em curso'; tagc = 'var(--brand)'; }
    else { tag = 'A seguir'; tagc = 'var(--muted)'; }
    var cstyle = cls === 'done' ? 'background:var(--ok-bg);color:var(--ok)' : cls === 'cur' ? 'background:var(--brand);color:#fff' : '';
    var mDate = addDays(i.start, p.to - 1), reg = recFor(e, p.to);
    return '<button type="button" class="tl ' + cls + (p.n === D.phase ? ' picked' : '') + '" data-act="phase" data-n="' + p.n + '" aria-pressed="' + (p.n === D.phase) + '">' +
      '<div style="display:flex;align-items:center;justify-content:space-between"><div class="circle" style="' + cstyle + '">' + circle + '</div><span class="tag" style="color:' + tagc + '">' + tag + '</span></div>' +
      '<div><div style="font-size:14px;font-weight:700">' + p.name + '</div><div class="sub">Dias ' + p.from + '–' + p.to + '</div></div>' +
      '<div class="meta"><span>' + n + ' de ' + tot + ' atividades</span><span style="color:var(--muted)">Marco dia ' + p.to + ' · ' + (reg ? 'registrado' : fmtS(mDate)) + '</span></div></button>';
  }).join('');

  /* atividades da fase selecionada */
  var acts = sp.acts.map(function (a, k) {
    var cur = eff(e, sp, k, i.day), st = STATUS_ATIV[cur], id = actId(sp, k);
    var opts = ['andamento', 'concluida', 'pendente', 'atrasada'].map(function (key) {
      return '<option value="' + key + '"' + (key === cur ? ' selected' : '') + '>' + STATUS_ATIV[key].l + '</option>';
    }).join('');
    return '<div class="grid-act"><span style="font-size:13px;font-weight:700">' + a.q + '</span><span style="font-size:14px;line-height:20px;color:var(--text-primary)">' + esc(a.x) + '</span><span style="font-size:13px;color:var(--text2)">' + esc(a.r) + '</span>' +
      '<span class="badge stsel ' + st.c + '"><i></i><select data-act="setst" data-id="' + id + '" aria-label="Status da atividade: ' + esc(a.q) + '">' + opts + '</select>' + ic('chev', 12, 2.5) + '</span></div>';
  }).join('');

  /* marcos / registro */
  var chips = MARCOS.map(function (m) {
    var reg = recFor(e, m), isNext = m === i.next;
    var cls = 'chip' + (reg ? ' reg' : '') + (m === D.marco ? ' picked' : '') + (isNext && !reg ? ' next' : '');
    var sub = reg ? 'Registrado · ' + fmtS(parseISO(reg.data)) : (isNext ? 'Próximo · ' : '') + fmtS(addDays(i.start, m - 1));
    return '<button type="button" class="' + cls + '" data-act="marco" data-n="' + m + '" aria-pressed="' + (m === D.marco) + '"><span class="d">' + (reg ? ic('tick', 13, 3) : '') + 'Dia ' + m + '</span><span class="s">' + sub + '</span></button>';
  }).join('');
  var dr = D.draft;
  var etapa = fmt(today0()) + ' · Marco do dia ' + D.marco;
  var recs = (S.recs[e.id] || []).slice().sort(function (a, b) { return b.marco - a.marco || (a.data < b.data ? 1 : -1); });
  var recsHTML = recs.length ? recs.map(function (r, idx) {
    function it(l, v) { return v ? '<div><div class="label-up">' + l + '</div><p>' + esc(v) + '</p></div>' : ''; }
    return '<details class="rec"' + (idx === 0 ? ' open' : '') + '><summary><div><div style="font-size:14px;font-weight:700">Marco dos ' + r.marco + ' dias</div><div class="sub">Conversa de ' + fmt(parseISO(r.data)) + '</div></div><span class="badge b-ok" style="height:28px"><i></i>Registrado</span></summary><div class="body">' +
      it('Pontos fortes observados', r.fortes) + it('Pontos a desenvolver', r.desenv) + it('Ações combinadas', r.acoes) + it('Retorno do colaborador', r.retorno) + it('Responsável e prazo', r.resp) + it('Próxima revisão', r.rev) + '</div></details>';
  }).join('') : '';

  /* avaliação */
  var evals = (S.evals[e.id] && S.evals[e.id][D.marco]) || {};
  var inds = INDICADORES.filter(function (x) { return x.c || x.m.indexOf(D.marco) >= 0; });
  var mDate = addDays(i.start, D.marco - 1), dt = diffDays(mDate, today0());
  var chipTxt = dt > 0 ? 'Em ' + dt + (dt === 1 ? ' dia' : ' dias') : dt === 0 ? 'Hoje' : 'Marco passado';
  var chipCls = dt >= 0 ? 'b-warn' : 'b-neutral';
  var indHTML = inds.map(function (x) {
    return '<div style="display:flex;flex-direction:column;gap:8px"><div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px"><span style="font-size:14px;font-weight:700">' + x.n + '</span><span style="font-size:12px;color:var(--muted)">' + x.w + '</span></div><div class="scale">' +
      [1, 2, 3, 4].map(function (n) { return '<button type="button" class="' + (evals[x.n] === n ? 'on' : '') + '" data-act="scale" data-ind="' + esc(x.n) + '" data-n="' + n + '" aria-pressed="' + (evals[x.n] === n) + '" aria-label="' + x.n + ': nível ' + n + '">' + n + '</button>'; }).join('') + '</div></div>';
  }).join('');
  var checks = S.checks[e.id] || [], nChecks = CHECKLIST.filter(function (c, k) { return checks[k]; }).length;
  var checkHTML = CHECKLIST.map(function (c, k) { return '<label class="check"><input type="checkbox" data-act="check" data-k="' + k + '"' + (checks[k] ? ' checked' : '') + '><span>' + c + '</span></label>'; }).join('');

  var diaTxt = i.day < 1 ? 'Inicia em ' + fmtS(i.start) : i.day > 90 ? 'Concluída' : 'Dia ' + i.day + ' de 90';
  return '<a class="back" href="#/">' + ic('left', 14, 2.5) + 'Integração de colaboradores</a>' +
  '<div class="card profile"><div style="display:flex;align-items:center;gap:20px;flex-wrap:wrap"><div class="avatar" style="width:64px;height:64px;font-size:20px">' + initials(e.nome) + '</div>' +
    '<div style="display:flex;flex-direction:column;gap:4px"><div class="eyebrow">Plano de integração de 90 dias</div><h1 style="font-size:32px;line-height:36px">' + esc(e.nome) + '</h1><div style="font-size:14px;color:var(--muted)">' + esc(e.cargo) + '</div></div>' +
    '<div style="display:flex;gap:32px;flex-wrap:wrap;margin-left:24px"><div><div class="label-up">Início</div><div style="font-size:15px;font-weight:700;margin-top:4px">' + fmt(i.start) + '</div></div><div><div class="label-up">Dia 90</div><div style="font-size:15px;font-weight:700;margin-top:4px">' + fmt(i.end) + '</div></div><div><div class="label-up">Hoje</div><div style="font-size:15px;font-weight:700;margin-top:4px">' + diaTxt + '</div></div><div><div class="label-up">Status</div><div style="margin-top:2px"><span class="badge ' + i.status.c + '"><i></i>' + i.status.l + '</span></div></div></div></div>' +
    '<div style="display:flex;flex-wrap:wrap;gap:12px"><button type="button" class="btn" data-act="start">' + ic('cal', 15) + 'Alterar data de início</button>' +
    '<a class="btn primary" href="#feedback" data-act="goto-feedback">' + ic('chat', 15) + 'Registrar feedback</a>' +
    '<button type="button" class="btn" data-act="remove" aria-label="Remover colaborador" title="Remover colaborador">' + ic('trash', 15) + '</button></div></div>' +
  '<section style="display:flex;flex-direction:column;gap:12px"><h2>Linha do tempo</h2><div class="timeline">' + tl + '</div></section>' +
  '<div class="cols"><div class="col-main">' +
    '<div class="card" style="overflow:hidden"><div style="padding:22px 24px;display:flex;flex-direction:column;gap:6px"><div class="eyebrow">' + (D.phase === curN ? 'Fase atual' : 'Fase ' + sp.n) + ' · Dias ' + sp.from + '–' + sp.to + '</div><div style="font-size:20px;font-weight:800;letter-spacing:-.02em">' + sp.name + '</div><div style="font-size:13px;line-height:20px;color:var(--muted)">Objetivo: ' + sp.obj + '</div></div>' +
      '<div class="scroll"><div class="grid-act head"><span>Quando</span><span>Atividade</span><span>Responsável sugerido</span><span>Status</span></div>' + acts + '</div>' +
      '<div class="focus"><div class="label-up">Foco para ' + esc(e.cargo) + ' nesta fase</div><div style="font-size:14px;line-height:20px;color:var(--text-primary)">' + sp.foco + '</div></div></div>' +
    '<div class="card pad" id="feedback"><div><div style="font-size:16px;font-weight:700">Registro de feedback</div><div class="chips">' + chips + '</div></div>' +
      '<div class="fgrid"><label class="flabel"><span>Colaborador / cargo</span><input class="field" type="text" readonly value="' + esc(e.nome + ' · ' + e.cargo) + '" style="color:var(--muted)"></label><label class="flabel"><span>Data / etapa</span><input class="field" type="text" readonly value="' + esc(etapa) + '" style="color:var(--muted)"></label></div>' +
      '<div class="fgrid">' + field('Pontos fortes observados', 'fortes', 'ta', 'Comportamentos e entregas concretas', dr.fortes) + field('Pontos a desenvolver', 'desenv', 'ta', 'Competências ou rotinas que precisam de reforço', dr.desenv) + field('Ações combinadas', 'acoes', 'ta', 'Treinamento, acompanhamento ou prática orientada', dr.acoes) + field('Retorno do colaborador', 'retorno', 'ta', 'Dúvidas, percepção da integração e apoio necessário', dr.retorno) + '</div>' +
      '<div class="fgrid">' + field('Responsável e prazo', 'resp', 'in', 'Quem fará o acompanhamento e até quando', dr.resp) + field('Próxima revisão', 'rev', 'in', 'Data prevista para verificar evolução', dr.rev) + '</div>' +
      '<div class="actions"><button type="button" class="btn" data-act="clear">Limpar</button><button type="button" class="btn primary" data-act="save">' + ic('save', 15) + 'Salvar registro</button></div></div>' +
    '<div class="card pad" style="gap:16px"><div style="display:flex;align-items:center;justify-content:space-between;gap:12px"><div style="font-size:16px;font-weight:700">Registros anteriores</div><span style="font-size:12px;font-weight:700;color:var(--muted)">' + recs.length + (recs.length === 1 ? ' registro' : ' registros') + '</span></div>' + recsHTML + '<div class="dashed">Os registros dos próximos marcos aparecem aqui.</div></div>' +
  '</div><div class="col-side">' +
    '<div class="card pad"><div style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px"><div style="font-size:16px;font-weight:700">Avaliação do marco de ' + D.marco + ' dias</div><span class="badge ' + chipCls + '" style="height:28px;font-size:11px">' + chipTxt + '</span></div>' + indHTML +
      '<div style="border-top:1px solid var(--border);padding-top:16px;display:flex;flex-direction:column;gap:6px;font-size:12px;line-height:18px;color:var(--muted)">' + ESCALA.map(function (s, k) { return '<span><b style="color:var(--text-primary)">' + (k + 1) + '</b> ' + s + '</span>'; }).join('') + '</div>' +
      '<div class="alert">' + ic('alert', 16) + '<span>A escala não deve ser usada isoladamente para decisões sobre aptidão em atividades de risco. Requisitos legais, qualificação, treinamentos, procedimentos e autorizações formais prevalecem.</span></div></div>' +
    '<div class="card pad" style="gap:16px"><div style="display:flex;align-items:center;justify-content:space-between"><div style="font-size:16px;font-weight:700">Encerramento dos 90 dias</div><span style="font-size:12px;font-weight:700;color:var(--muted)">' + nChecks + ' de ' + CHECKLIST.length + '</span></div>' + checkHTML + '</div>' +
  '</div></div>';
}

/* ---------- Roteamento e renderização ---------- */
var view = document.getElementById('view');
var stateReady = false;
function route() {
  if (!stateReady) return;
  var h = location.hash || '#/', m = h.match(/^#\/c\/(.+)$/);
  if (h === '#feedback') return;
  if (m) { view.innerHTML = viewDetail(decodeURIComponent(m[1])); }
  else { D.id = null; view.innerHTML = viewList(); }
  window.scrollTo(0, 0);
}
function rerender() {
  var m = (location.hash || '').match(/^#\/c\/(.+)$/), y = window.scrollY;
  view.innerHTML = m ? viewDetail(decodeURIComponent(m[1])) : viewList();
  window.scrollTo(0, y);
}
function curEmp() { var m = (location.hash || '').match(/^#\/c\/(.+)$/); if (!m) return null; var id = decodeURIComponent(m[1]); return S.emps.filter(function (x) { return x.id === id; })[0] || null; }
var tt;
function toast(msg) { var t = document.getElementById('toast'); t.textContent = msg; t.className = 'show'; clearTimeout(tt); tt = setTimeout(function () { t.className = ''; }, 2600); }

window.addEventListener('hashchange', route);

view.addEventListener('click', async function (ev) {
  var t = ev.target.closest('[data-act],[data-open]');
  if (!t) return;
  if (t.hasAttribute('data-open')) { if (ev.target.closest('a,button')) return; location.hash = '#/c/' + t.getAttribute('data-open'); return; }
  var act = t.getAttribute('data-act'), e = curEmp();
  if (act === 'add') {
    document.getElementById('add-nome').value = '';
    document.getElementById('add-cargo').value = '';
    renderCargoOptions();
    document.getElementById('add-inicio').value = toISO(today0());
    document.getElementById('dlg-add').showModal();
    return;
  }
  if (!e) return;
  if (act === 'goto-feedback') { ev.preventDefault(); document.getElementById('feedback').scrollIntoView({ behavior: 'smooth' }); return; }
  if (act === 'phase') { D.phase = +t.getAttribute('data-n'); rerender(); }
  else if (act === 'marco') { D.marco = +t.getAttribute('data-n'); rerender(); }
  else if (act === 'scale') {
    var previous = snapshotState(), ind = t.getAttribute('data-ind'), n = +t.getAttribute('data-n');
    var ev2 = (S.evals[e.id] = S.evals[e.id] || {}), mm = (ev2[D.marco] = ev2[D.marco] || {});
    if (mm[ind] === n) delete mm[ind]; else mm[ind] = n;
    await commitState(previous); rerender();
  }
  else if (act === 'clear') { D.draft = {}; rerender(); }
  else if (act === 'save') {
    var d = D.draft;
    if (!(d.fortes || d.desenv || d.acoes || d.retorno || d.resp || d.rev)) { toast('Preencha ao menos um campo para salvar o registro.'); return; }
    var previous = snapshotState();
    S.recs[e.id] = S.recs[e.id] || [];
    S.recs[e.id].push({ marco: D.marco, data: toISO(today0()), fortes: d.fortes || '', desenv: d.desenv || '', acoes: d.acoes || '', retorno: d.retorno || '', resp: d.resp || '', rev: d.rev || '' });
    if (await commitState(previous)) {
      D.draft = {}; rerender(); toast('Registro do marco de ' + D.marco + ' dias salvo.');
    } else {
      rerender();
    }
  }
  else if (act === 'start') { document.getElementById('start-inicio').value = e.inicio; document.getElementById('dlg-start').showModal(); }
  else if (act === 'remove') {
    if (confirm('Remover ' + e.nome + ' da integração? Os registros dele(a) também serão apagados.')) {
      var previous = snapshotState();
      S.emps = S.emps.filter(function (x) { return x.id !== e.id; });
      delete S.done[e.id]; delete S.st[e.id]; delete S.recs[e.id]; delete S.evals[e.id]; delete S.checks[e.id];
      if (await commitState(previous)) { D.id = null; location.hash = '#/'; }
      else rerender();
    }
  }
});
view.addEventListener('change', async function (ev) {
  var t = ev.target;
  if (t.id === 'f-fase') { qFase = t.value; document.getElementById('rows').innerHTML = rowsHTML(); }
  else if (t.id === 'f-status') { qStatus = t.value; document.getElementById('rows').innerHTML = rowsHTML(); }
  else if (t.getAttribute && t.getAttribute('data-act') === 'setst') {
    var e0 = curEmp(); if (!e0) return;
    var previous = snapshotState();
    S.st[e0.id] = S.st[e0.id] || {}; S.st[e0.id][t.getAttribute('data-id')] = t.value;
    await commitState(previous); rerender();
  }
  else if (t.getAttribute && t.getAttribute('data-act') === 'check') {
    var e = curEmp(); if (!e) return;
    var previous = snapshotState();
    S.checks[e.id] = S.checks[e.id] || []; S.checks[e.id][+t.getAttribute('data-k')] = t.checked;
    await commitState(previous); rerender();
  }
});
view.addEventListener('input', function (ev) {
  var t = ev.target;
  if (t.id === 'f-q') { qText = t.value; document.getElementById('rows').innerHTML = rowsHTML(); }
  else if (t.getAttribute && t.getAttribute('data-draft')) { D.draft[t.getAttribute('data-draft')] = t.value; }
});

document.addEventListener('click', function (ev) {
  var c = ev.target.closest('[data-close]'); if (c) document.getElementById(c.getAttribute('data-close')).close();
});
document.getElementById('form-add').addEventListener('submit', async function (ev) {
  ev.preventDefault();
  var nome = document.getElementById('add-nome').value.trim();
  var cargoDigitado = document.getElementById('add-cargo').value.trim();
  var ini = document.getElementById('add-inicio').value;
  if (!nome || !cargoDigitado || !ini) return;
  var id = 'e' + Date.now().toString(36);
  var previous = snapshotState();
  var cargo = lembrarCargo(cargoDigitado);
  S.emps.push({ id: id, nome: nome, cargo: cargo, inicio: ini });
  S.done[id] = {}; S.recs[id] = []; S.evals[id] = {}; S.checks[id] = [];
  if (await commitState(previous)) {
    document.getElementById('dlg-add').close(); rerender(); toast(nome + ' foi adicionado(a) ao plano de integração.');
  } else {
    rerender();
  }
});
document.getElementById('form-start').addEventListener('submit', async function (ev) {
  ev.preventDefault();
  var e = curEmp(), v = document.getElementById('start-inicio').value; if (!e || !v) return;
  var previous = snapshotState();
  e.inicio = v;
  if (await commitState(previous)) {
    document.getElementById('dlg-start').close(); D.id = null; rerender(); toast('Data de início atualizada.');
  } else {
    rerender();
  }
});

async function initialize() {
  stateReady = false;
  view.innerHTML = '<div class="analysis-notice" role="status">Carregando dados da integração...</div>';
  window.dispatchEvent(new CustomEvent('empregamais:check-api-status', {
    detail: { endpoint: API_BASE_URL + '/integracao/estado' }
  }));
  try {
    S = await loadState();
    stateReady = true;
    reportDataSource('integracao', 'api');
    route();
  } catch (error) {
    console.error('Erro ao carregar os dados da integração.', error);
    reportDataSource('integracao', 'erro');
    view.innerHTML = '<div class="analysis-notice" role="alert">Não foi possível carregar os dados da integração. Verifique a conexão com a API e tente novamente.</div>';
  }
}

window.addEventListener('empregamais:load-integration', initialize);
})();

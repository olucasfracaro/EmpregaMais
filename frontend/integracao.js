import { API_BASE_URL } from "./config.js";
import { authenticatedFetch } from "./auth.js?v=20261201-rh-role";
import { getDataMode, registerDiagnostics, reportDataSource } from "./apiStatus.js?v=20261213-integration-stability";
import { VAGAS } from "./vagas.js";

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
var CHECKLIST = [
  'O colaborador recebeu acolhimento e conheceu a empresa, a equipe e os canais de apoio.',
  'Os treinamentos e orientações aplicáveis foram registrados.',
  'As atividades práticas foram realizadas dentro dos limites de capacitação e autorização.',
  'O gestor realizou avaliações intermediária e final.',
  'Os feedbacks e as metas de desenvolvimento foram registrados.',
  'As necessidades de capacitação ainda pendentes foram encaminhadas.',
  'O colaborador recebeu orientação sobre os próximos passos e expectativas.'
];
/* ---------- Utilidades ---------- */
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
function cloneTemplate(id) { return document.getElementById(id).content.firstElementChild.cloneNode(true); }
function setStatus(el, status) {
  el.className = 'badge ' + status.c;
  el.querySelector('[data-bind="label"]').textContent = status.l;
}

/* ---------- Estado persistido na API ---------- */
var S = { emps: [], cargos: [], done: {}, recs: {}, evals: {}, checks: {}, st: {} };
var saveQueue = Promise.resolve();
var selectedEmployeeId = null;
var initializePromise = null;
var initializeAgain = false;
var dataModeVersion = 0;
var pendingSaves = 0;
var hasPendingChanges = false;
var isSavingChanges = false;
var loadedMode = null;
var mockStateStorageKey = 'empregamais:integracao:mock-state';

function createMockState() {
  var primaryId = 901;
  var secondId = 902;
  return normalizeState({
    emps: [
      { id: primaryId, nome: 'Marina Oliveira', cargo: 'Soldador(a)', inicio: toISO(addDays(today0(), -28)) },
      { id: secondId, nome: 'Rafael Martins', cargo: 'Auxiliar de Logística', inicio: toISO(addDays(today0(), -63)) }
    ],
    cargos: ['Soldador(a)', 'Auxiliar de Logística'],
    done: { [primaryId]: { p1a0: true, p1a1: true }, [secondId]: {} },
    st: { [primaryId]: { p2a0: 'andamento' }, [secondId]: { p4a0: 'pendente' } },
    recs: {
      [primaryId]: [{
        marco: 15,
        data: toISO(addDays(today0(), -13)),
        fortes: 'Boa colaboração com a equipe.',
        desenv: 'Ganhar familiaridade com os procedimentos do setor.',
        acoes: 'Acompanhar as atividades com o tutor.',
        retorno: 'Relatou boa adaptação.',
        resp: 'Liderança · próxima quinzena',
        rev: toISO(addDays(today0(), 2))
      }],
      [secondId]: []
    },
    evals: { [primaryId]: { 15: { 'Adaptação e equipe': 3 } }, [secondId]: {} },
    checks: { [primaryId]: [true, true, false], [secondId]: [] }
  });
}

function loadMockState() {
  try {
    var saved = sessionStorage.getItem(mockStateStorageKey);
    if (saved) return normalizeState(JSON.parse(saved));
  } catch (error) {
    console.warn('Não foi possível ler o estado mock salvo da integração; usando os dados de demonstração.', error);
  }
  return createMockState();
}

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
async function loadState(mode) {
  if (mode === 'mock') return loadMockState();
  var response = await authenticatedFetch(API_BASE_URL + '/integracao/estado', { cache: 'no-store' });
  if (!response.ok) throw new Error('Não foi possível carregar os dados da integração (HTTP ' + response.status + ').');
  return normalizeState(await response.json());
}
function persist() {
  pendingSaves++;
  var save = saveQueue.catch(function () {}).then(async function () {
    var mode = getDataMode();
    var version = dataModeVersion;
    var stateToSave = snapshotState();
    if (mode === 'mock') {
      try {
        sessionStorage.setItem(mockStateStorageKey, JSON.stringify(stateToSave));
      } catch (error) {
        throw new Error('Não foi possível salvar os dados mock nesta sessão: ' + error.message);
      }
      if (version === dataModeVersion) S = normalizeState(stateToSave);
      return;
    }
    var response = await authenticatedFetch(API_BASE_URL + '/integracao/estado', {
      method: 'PUT',
      body: JSON.stringify(stateToSave)
    });
    if (!response.ok) throw new Error('Não foi possível salvar os dados da integração (HTTP ' + response.status + ').');
    var responseData = await response.json();
    var savedState = normalizeState(responseData);
    if (mode === getDataMode() && version === dataModeVersion) {
      remapSelectedEmployee(responseData.idMappings);
      S = savedState;
    }
  });
  saveQueue = save;
  return save.finally(function () { pendingSaves--; });
}
function renderCargoOptions() {
  var select = document.getElementById('add-cargo');
  if (!select) return;
  var placeholder = document.createElement('option');
  placeholder.value = '';
  placeholder.textContent = 'Selecione uma vaga';
  placeholder.disabled = true;
  placeholder.selected = true;
  select.replaceChildren(placeholder);
  VAGAS.forEach(function (vaga) {
    var option = document.createElement('option');
    option.value = vaga.titulo;
    option.textContent = vaga.titulo;
    select.append(option);
  });
}
function lembrarCargo(cargo) {
  var existente = S.cargos.find(function (item) { return item.toLocaleLowerCase() === cargo.toLocaleLowerCase(); });
  if (existente) return existente;
  S.cargos.push(cargo);
  return cargo;
}
function nextMockId() {
  return S.emps.reduce(function (maxId, employee) {
    return Number.isSafeInteger(employee.id) ? Math.max(maxId, employee.id) : maxId;
  }, 900) + 1;
}
function nextTemporaryId() {
  return S.emps.reduce(function (minId, employee) {
    return Number.isSafeInteger(employee.id) && employee.id < minId ? employee.id : minId;
  }, 0) - 1;
}
function snapshotState() { return JSON.parse(JSON.stringify(S)); }
function updateSaveButtons() {
  document.querySelectorAll('#integracaoView [data-act="save-changes"]').forEach(function (button) {
    button.disabled = !hasPendingChanges || isSavingChanges;
    button.setAttribute('aria-busy', String(isSavingChanges));
    var label = button.querySelector('[data-bind="save-label"]');
    if (label) label.textContent = isSavingChanges ? 'Salvando...' : 'Salvar alterações';
  });
}
function remapSelectedEmployee(idMappings) {
  if (!idMappings || selectedEmployeeId === null) return;
  var savedId = Number(idMappings[String(selectedEmployeeId)]);
  if (!Number.isSafeInteger(savedId) || savedId <= 0) return;
  selectedEmployeeId = savedId;
  if (D.id !== null) D.id = savedId;
  history.replaceState({ integrationEmployeeId: savedId }, '', location.pathname + location.search);
}
registerDiagnostics('integracao', {
  label: 'Integração',
  pending: function () { return pendingSaves + (hasPendingChanges && !isSavingChanges ? 1 : 0); },
  rows: function () {
    return [['Colaboradores carregados', S.emps.length], ['Gravações pendentes', pendingSaves + (hasPendingChanges && !isSavingChanges ? 1 : 0)]];
  }
});
function commitState() {
  hasPendingChanges = true;
  updateSaveButtons();
  return true;
}
async function saveChanges() {
  if (!hasPendingChanges || isSavingChanges) return false;
  var version = dataModeVersion;
  isSavingChanges = true;
  updateSaveButtons();
  try {
    await persist();
    if (version === dataModeVersion) {
      hasPendingChanges = false;
      loadedMode = getDataMode();
      updateSaveButtons();
      rerender();
      toast(loadedMode === 'mock' ? 'Alterações salvas nesta sessão.' : 'Alterações salvas.');
    }
    return true;
  } catch (error) {
    console.error('Erro ao salvar os dados da integração.', error);
    toast('Não foi possível salvar: ' + (error && error.message ? error.message : 'verifique a conexão e tente novamente.'));
    return false;
  } finally {
    isSavingChanges = false;
    updateSaveButtons();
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
function renderRows() {
  var q = qText.trim().toLowerCase();
  var list = S.emps.map(function (e) { return { e: e, i: info(e) }; }).filter(function (r) {
    if (q && (r.e.nome + ' ' + r.e.cargo).toLowerCase().indexOf(q) < 0) return false;
    if (qFase && String(phaseOf(r.i.day).n) !== qFase) return false;
    if (qStatus && r.i.status.l !== qStatus) return false;
    return true;
  });
  var rows = list.map(function (r) {
    var e = r.e, i = r.i, row = cloneTemplate('integration-row-template');
    var segmentWidths = seginfo(i.day);
    var href = '#';
    row.setAttribute('data-open', e.id);
    row.querySelector('[data-bind="initials"]').textContent = initials(e.nome);
    var name = row.querySelector('[data-bind="name"]');
    name.textContent = e.nome;
    name.href = href;
    name.setAttribute('data-open', e.id);
    row.querySelector('[data-bind="cargo"]').textContent = e.cargo;
    row.querySelector('[data-bind="start"]').textContent = fmt(i.start);
    row.querySelector('[data-bind="day"]').textContent = i.day < 1
      ? 'Inicia em ' + fmtS(i.start)
      : i.day > 90 ? 'Dia 90 de 90' : 'Dia ' + i.day + ' de 90';
    row.querySelectorAll('.segs b').forEach(function (bar, index) {
      bar.style.width = segmentWidths[index] + '%';
    });
    row.querySelector('[data-bind="phase"]').textContent = i.day > 90
      ? 'Concluída'
      : phaseOf(i.day).n + ' · ' + phaseOf(i.day).name.split(' ')[0];
    row.querySelector('[data-bind="activity"]').textContent = i.cur ? i.cur.x : 'Integração concluída';
    row.querySelector('[data-bind="owner"]').textContent = i.cur ? 'Responsável: ' + i.cur.r : '';
    row.querySelector('[data-bind="next"]').textContent = i.next
      ? 'Dia ' + i.next + ' · ' + fmtS(i.nextDate)
      : '—';
    row.querySelector('[data-bind="nextName"]').textContent = i.next ? MARCO_NOME[i.next] : '';
    var status = row.querySelector('[data-bind="status"]');
    status.classList.add(i.status.c);
    row.querySelector('[data-bind="label"]').textContent = i.status.l;
    var open = row.querySelector('[data-bind="open"]');
    open.href = href;
    open.setAttribute('data-open', e.id);
    open.setAttribute('aria-label', 'Abrir ' + e.nome);
    return row;
  });
  document.getElementById('rows').replaceChildren.apply(document.getElementById('rows'), rows);
  document.getElementById('integrationEmpty').hidden = !stateReady || list.length > 0;
}
function renderList() {
  document.getElementById('integrationList').hidden = false;
  document.getElementById('integrationDetail').hidden = true;
  document.querySelector('#integrationList [data-act="add"]').disabled = false;
  var infos = S.emps.map(function (e) { return { e: e, i: info(e) }; });
  var ativos = infos.filter(function (r) { return r.i.day <= 90; });
  var marcos14 = ativos.filter(function (r) { return r.i.daysToNext !== null && r.i.daysToNext >= 0 && r.i.daysToNext <= 14; }).length;
  var atrasados = infos.filter(function (r) { return r.i.status.l === 'Atrasado'; }).length;
  var consol = ativos.filter(function (r) { return r.i.day >= 76; }).length;
  document.getElementById('integrationActive').textContent = ativos.length;
  document.getElementById('integrationMilestones').textContent = marcos14;
  document.getElementById('integrationOverdue').textContent = atrasados;
  document.getElementById('integrationConsolidation').textContent = consol;
  var cards = PHASES.map(function (p) {
    var ppl = ativos.filter(function (r) { return phaseOf(r.i.day).n === p.n; });
    var card = cloneTemplate('integration-phase-card-template');
    card.querySelector('[data-bind="days"]').textContent = 'Dias ' + p.from + '–' + p.to;
    card.querySelector('[data-bind="title"]').textContent = p.n + ' · ' + p.name;
    card.querySelector('[data-bind="count"]').textContent = ppl.length;
    var people = ppl.map(function (r) {
      var person = cloneTemplate('integration-phase-person-template');
      person.textContent = initials(r.e.nome);
      person.href = '#';
      person.setAttribute('data-open', r.e.id);
      person.title = r.e.nome;
      person.setAttribute('aria-label', r.e.nome);
      return person;
    });
    card.querySelector('[data-bind="people"]').replaceChildren.apply(card.querySelector('[data-bind="people"]'), people);
    return card;
  });
  var phaseCards = document.getElementById('phaseCards');
  phaseCards.replaceChildren.apply(phaseCards, cards);
  var phaseFilter = document.getElementById('f-fase');
  var phasePlaceholder = phaseFilter.options[0];
  phaseFilter.replaceChildren(phasePlaceholder);
  PHASES.forEach(function (phase) {
    var option = document.createElement('option');
    option.value = String(phase.n);
    option.textContent = phase.n + ' · ' + phase.name;
    phaseFilter.append(option);
  });
  document.getElementById('f-q').value = qText;
  phaseFilter.value = qFase;
  document.getElementById('f-status').value = qStatus;
  renderRows();
}

/* ---------- Tela: detalhe do colaborador ---------- */
function recFor(e, marco) { var l = (S.recs[e.id] || []).filter(function (r) { return r.marco === marco; }); return l.length ? l[l.length - 1] : null; }
function renderDetail(id) {
  document.getElementById('integrationList').hidden = true;
  var detail = document.getElementById('integrationDetail');
  detail.hidden = false;
  var content = document.getElementById('detailContent');
  var notFound = document.getElementById('detailNotFound');
  var e = S.emps.filter(function (x) { return x.id === id; })[0];
  if (!e) {
    notFound.hidden = false;
    content.hidden = true;
    return;
  }
  notFound.hidden = true;
  content.hidden = false;
  var i = info(e);
  if (D.id !== id) { D = { id: id, phase: i.day > 90 ? 6 : phaseOf(i.day).n, marco: i.next || 90, draft: {} }; }
  var sp = PHASES[D.phase - 1];
  var curN = i.day > 90 ? 7 : phaseOf(i.day).n;

  document.getElementById('detailAvatar').textContent = initials(e.nome);
  document.getElementById('detailName').textContent = e.nome;
  document.getElementById('detailCargo').textContent = e.cargo;
  document.getElementById('detailStart').textContent = fmt(i.start);
  document.getElementById('detailEnd').textContent = fmt(i.end);
  document.getElementById('detailDay').textContent = i.day < 1 ? 'Inicia em ' + fmtS(i.start) : i.day > 90 ? 'Concluída' : 'Dia ' + i.day + ' de 90';
  setStatus(document.getElementById('detailStatus'), i.status);
  document.getElementById('feedbackEmployee').value = e.nome + ' · ' + e.cargo;
  document.getElementById('feedbackStage').value = fmt(today0()) + ' · Marco do dia ' + D.marco;

  var timeline = PHASES.map(function (p) {
    var complete = p.acts.filter(function (a, k) { return eff(e, p, k, i.day) === 'concluida'; }).length;
    var total = p.acts.length;
    var passed = i.day > p.to, current = !passed && i.day >= p.from || (p.n === 1 && i.day < 1);
    var stateClass = '', tag, tagColor;
    if (passed && complete === total) { stateClass = 'done'; tag = 'Concluída'; tagColor = 'var(--ok)'; }
    else if (passed) { stateClass = 'pend'; tag = 'Pendência'; tagColor = 'var(--warn)'; }
    else if (current) { stateClass = 'cur'; tag = 'Em curso'; tagColor = 'var(--brand)'; }
    else { tag = 'A seguir'; tagColor = 'var(--muted)'; }
    var phaseButton = cloneTemplate('integration-timeline-template');
    if (stateClass) phaseButton.classList.add(stateClass);
    if (p.n === D.phase) phaseButton.classList.add('picked');
    phaseButton.dataset.n = p.n;
    phaseButton.setAttribute('aria-pressed', String(p.n === D.phase));
    var number = phaseButton.querySelector('[data-bind="number"]');
    var check = phaseButton.querySelector('[data-bind="check"]');
    number.hidden = stateClass === 'done';
    check.hidden = stateClass !== 'done';
    number.textContent = p.n;
    phaseButton.querySelector('[data-bind="tag"]').textContent = tag;
    phaseButton.querySelector('[data-bind="tag"]').style.color = tagColor;
    phaseButton.querySelector('[data-bind="name"]').textContent = p.name;
    phaseButton.querySelector('[data-bind="days"]').textContent = 'Dias ' + p.from + '–' + p.to;
    phaseButton.querySelector('[data-bind="activities"]').textContent = complete + ' de ' + total + ' atividades';
    var registered = recFor(e, p.to);
    phaseButton.querySelector('[data-bind="milestone"]').textContent = 'Marco dia ' + p.to + ' · ' + (registered ? 'registrado' : fmtS(addDays(i.start, p.to - 1)));
    return phaseButton;
  });
  var timelineElement = document.getElementById('integrationTimeline');
  timelineElement.replaceChildren.apply(timelineElement, timeline);

  document.getElementById('phaseEyebrow').textContent = (D.phase === curN ? 'Fase atual' : 'Fase ' + sp.n) + ' · Dias ' + sp.from + '–' + sp.to;
  document.getElementById('phaseName').textContent = sp.name;
  document.getElementById('phaseObjective').textContent = sp.obj;
  document.getElementById('phaseFocusLabel').textContent = 'Foco para ' + e.cargo + ' nesta fase';
  document.getElementById('phaseFocus').textContent = sp.foco;
  var activities = sp.acts.map(function (activity, index) {
    var statusKey = eff(e, sp, index, i.day);
    var row = cloneTemplate('integration-activity-template');
    row.querySelector('[data-bind="when"]').textContent = activity.q;
    row.querySelector('[data-bind="description"]').textContent = activity.x;
    row.querySelector('[data-bind="owner"]').textContent = activity.r;
    var statusWrap = row.querySelector('.stsel');
    statusWrap.classList.add(STATUS_ATIV[statusKey].c);
    var statusSelect = row.querySelector('select');
    statusSelect.value = statusKey;
    statusSelect.dataset.id = actId(sp, index);
    statusSelect.setAttribute('aria-label', 'Status da atividade: ' + activity.q);
    return row;
  });
  var activityList = document.getElementById('phaseActivities');
  activityList.replaceChildren.apply(activityList, activities);

  var milestoneButtons = MARCOS.map(function (milestone) {
    var record = recFor(e, milestone), isNext = milestone === i.next;
    var button = cloneTemplate('integration-milestone-template');
    var classes = ['chip'];
    if (record) classes.push('reg');
    if (milestone === D.marco) classes.push('picked');
    if (isNext && !record) classes.push('next');
    button.className = classes.join(' ');
    button.dataset.n = milestone;
    button.setAttribute('aria-pressed', String(milestone === D.marco));
    button.querySelector('[data-bind="day"]').textContent = milestone;
    button.querySelector('[data-bind="check"]').hidden = !record;
    button.querySelector('[data-bind="status"]').textContent = record
      ? 'Registrado · ' + fmtS(parseISO(record.data))
      : (isNext ? 'Próximo · ' : '') + fmtS(addDays(i.start, milestone - 1));
    return button;
  });
  var milestoneList = document.getElementById('milestoneChips');
  milestoneList.replaceChildren.apply(milestoneList, milestoneButtons);
  document.querySelectorAll('#feedback [data-draft]').forEach(function (input) {
    input.value = D.draft[input.dataset.draft] || '';
  });

  var records = (S.recs[e.id] || []).slice().sort(function (a, b) {
    return b.marco - a.marco || (a.data < b.data ? 1 : -1);
  });
  document.getElementById('recordCount').textContent = records.length + (records.length === 1 ? ' registro' : ' registros');
  document.getElementById('noPreviousRecords').hidden = records.length > 0;
  var recordNodes = records.map(function (record, index) {
    var node = cloneTemplate('integration-record-template');
    node.open = index === 0;
    node.querySelector('[data-bind="title"]').textContent = 'Marco dos ' + record.marco + ' dias';
    node.querySelector('[data-bind="date"]').textContent = 'Conversa de ' + fmt(parseISO(record.data));
    ['fortes', 'desenv', 'acoes', 'retorno', 'resp', 'rev'].forEach(function (fieldName) {
      var field = node.querySelector('[data-bind="' + fieldName + '"]');
      field.hidden = !record[fieldName];
      field.querySelector('p').textContent = record[fieldName] || '';
    });
    return node;
  });
  var recordList = document.getElementById('previousRecords');
  recordList.replaceChildren.apply(recordList, recordNodes);

  var evals = (S.evals[e.id] && S.evals[e.id][D.marco]) || {};
  var indicators = INDICADORES.filter(function (indicator) { return indicator.c || indicator.m.indexOf(D.marco) >= 0; });
  var milestoneDate = addDays(i.start, D.marco - 1), dt = diffDays(milestoneDate, today0());
  var chipTxt = dt > 0 ? 'Em ' + dt + (dt === 1 ? ' dia' : ' dias') : dt === 0 ? 'Hoje' : 'Marco passado';
  var chipCls = dt >= 0 ? 'b-warn' : 'b-neutral';
  document.getElementById('evaluationTitle').textContent = 'Avaliação do marco de ' + D.marco + ' dias';
  var evaluationDate = document.getElementById('evaluationDate');
  evaluationDate.className = 'badge ' + chipCls;
  evaluationDate.textContent = chipTxt;
  var indicatorNodes = indicators.map(function (indicator) {
    var node = cloneTemplate('integration-indicator-template');
    node.querySelector('[data-bind="name"]').textContent = indicator.n;
    node.querySelector('[data-bind="when"]').textContent = indicator.w;
    node.querySelectorAll('[data-act="scale"]').forEach(function (button) {
      button.dataset.ind = indicator.n;
      button.setAttribute('aria-label', indicator.n + ': nível ' + button.dataset.n);
      var selected = evals[indicator.n] === Number(button.dataset.n);
      button.classList.toggle('on', selected);
      button.setAttribute('aria-pressed', String(selected));
    });
    return node;
  });
  var indicatorList = document.getElementById('evaluationIndicators');
  indicatorList.replaceChildren.apply(indicatorList, indicatorNodes);
  var checks = S.checks[e.id] || [], nChecks = CHECKLIST.filter(function (c, k) { return checks[k]; }).length;
  document.getElementById('checkCount').textContent = nChecks + ' de ' + CHECKLIST.length;
  var checkNodes = CHECKLIST.map(function (item, index) {
    var node = cloneTemplate('integration-check-template');
    var input = node.querySelector('input');
    input.dataset.k = index;
    input.checked = !!checks[index];
    node.querySelector('span').textContent = item;
    return node;
  });
  var checkList = document.getElementById('integrationChecks');
  checkList.replaceChildren.apply(checkList, checkNodes);
}

/* ---------- Roteamento e renderização ---------- */
var view = document.getElementById('view');
var stateReady = false;
function route() {
  if (!stateReady) return;
  if (location.hash) history.replaceState(history.state, '', location.pathname + location.search);
  var currentId = history.state && history.state.integrationEmployeeId;
  selectedEmployeeId = Number.isSafeInteger(currentId) ? currentId : null;
  if (selectedEmployeeId !== null && S.emps.some(function (employee) { return employee.id === selectedEmployeeId; })) {
    renderDetail(selectedEmployeeId);
  } else {
    selectedEmployeeId = null;
    D.id = null;
    renderList();
  }
  window.scrollTo(0, 0);
}
function rerender() {
  var y = window.scrollY;
  if (selectedEmployeeId !== null) renderDetail(selectedEmployeeId);
  else renderList();
  window.scrollTo(0, y);
}
function curEmp() {
  return selectedEmployeeId === null
    ? null
    : S.emps.filter(function (employee) { return employee.id === selectedEmployeeId; })[0] || null;
}
function openEmployee(id) {
  selectedEmployeeId = Number(id);
  history.pushState({ integrationEmployeeId: selectedEmployeeId }, '', location.pathname + location.search);
  renderDetail(selectedEmployeeId);
  window.scrollTo(0, 0);
}
function closeEmployee() {
  selectedEmployeeId = null;
  D.id = null;
  renderList();
  window.scrollTo(0, 0);
  history.back();
}
var tt;
function toast(msg) { var t = document.getElementById('toast'); t.textContent = msg; t.className = 'show'; clearTimeout(tt); tt = setTimeout(function () { t.className = ''; }, 2600); }

window.addEventListener('popstate', route);

view.addEventListener('click', async function (ev) {
  var t = ev.target.closest('[data-act],[data-open]');
  if (!t) return;
  if (isSavingChanges) return;
  if (t.hasAttribute('data-open')) {
    ev.preventDefault();
    openEmployee(t.getAttribute('data-open'));
    return;
  }
  var act = t.getAttribute('data-act'), e = curEmp();
  if (act === 'save-changes') {
    await saveChanges();
    return;
  }
  if (act === 'back') {
    ev.preventDefault();
    closeEmployee();
    return;
  }
  if (act === 'refresh') {
    var hadPendingChanges = hasPendingChanges;
    if (hadPendingChanges && !confirm('Há alterações não salvas. Descartá-las e atualizar os dados?')) return;
    hasPendingChanges = false;
    updateSaveButtons();
    t.disabled = true;
    var refreshed = await initialize(true);
    t.disabled = false;
    if (refreshed) toast('Dados da integração atualizados.');
    else if (hadPendingChanges) {
      hasPendingChanges = true;
      updateSaveButtons();
    }
    return;
  }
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
    var ind = t.getAttribute('data-ind'), n = +t.getAttribute('data-n');
    var ev2 = (S.evals[e.id] = S.evals[e.id] || {}), mm = (ev2[D.marco] = ev2[D.marco] || {});
    if (mm[ind] === n) delete mm[ind]; else mm[ind] = n;
    commitState(); rerender();
  }
  else if (act === 'clear') { D.draft = {}; rerender(); }
  else if (act === 'save') {
    var d = D.draft;
    if (!(d.fortes || d.desenv || d.acoes || d.retorno || d.resp || d.rev)) { toast('Preencha ao menos um campo para salvar o registro.'); return; }
    S.recs[e.id] = S.recs[e.id] || [];
    S.recs[e.id].push({ marco: D.marco, data: toISO(today0()), fortes: d.fortes || '', desenv: d.desenv || '', acoes: d.acoes || '', retorno: d.retorno || '', resp: d.resp || '', rev: d.rev || '' });
    commitState();
    D.draft = {};
    rerender();
    toast('Registro adicionado. Clique em Salvar alterações para gravar.');
  }
  else if (act === 'start') { document.getElementById('start-inicio').value = e.inicio; document.getElementById('dlg-start').showModal(); }
  else if (act === 'remove') {
    if (confirm('Remover ' + e.nome + ' da integração? Os registros dele(a) também serão apagados.')) {
      S.emps = S.emps.filter(function (x) { return x.id !== e.id; });
      delete S.done[e.id]; delete S.st[e.id]; delete S.recs[e.id]; delete S.evals[e.id]; delete S.checks[e.id];
      commitState();
      closeEmployee();
      toast('Colaborador removido da lista. Salve as alterações para confirmar.');
    }
  }
});
view.addEventListener('change', async function (ev) {
  var t = ev.target;
  if (isSavingChanges) return;
  if (t.id === 'f-fase') { qFase = t.value; renderRows(); }
  else if (t.id === 'f-status') { qStatus = t.value; renderRows(); }
  else if (t.getAttribute && t.getAttribute('data-act') === 'setst') {
    var e0 = curEmp(); if (!e0) return;
    S.st[e0.id] = S.st[e0.id] || {}; S.st[e0.id][t.getAttribute('data-id')] = t.value;
    commitState(); rerender();
  }
  else if (t.getAttribute && t.getAttribute('data-act') === 'check') {
    var e = curEmp(); if (!e) return;
    S.checks[e.id] = S.checks[e.id] || []; S.checks[e.id][+t.getAttribute('data-k')] = t.checked;
    commitState(); rerender();
  }
});
view.addEventListener('input', function (ev) {
  var t = ev.target;
  if (isSavingChanges) return;
  if (t.id === 'f-q') { qText = t.value; renderRows(); }
  else if (t.getAttribute && t.getAttribute('data-draft')) { D.draft[t.getAttribute('data-draft')] = t.value; }
});

document.addEventListener('click', function (ev) {
  var c = ev.target.closest('[data-close]'); if (c) document.getElementById(c.getAttribute('data-close')).close();
});
var formAdd = document.getElementById('form-add');
var savingNewEmployee = false;
formAdd.addEventListener('submit', async function (ev) {
  ev.preventDefault();
  if (savingNewEmployee || isSavingChanges) return;

  var nome = document.getElementById('add-nome').value.trim();
  var cargoDigitado = document.getElementById('add-cargo').value.trim();
  var ini = document.getElementById('add-inicio').value;
  if (!nome || !cargoDigitado || !ini) {
    toast('Preencha nome, cargo e data de início.');
    return;
  }

  savingNewEmployee = true;
  var submitButton = formAdd.querySelector('button[type="submit"]');
  var originalButtonText = submitButton.textContent;
  submitButton.disabled = true;
  submitButton.textContent = 'Adicionando...';

  var cargo = lembrarCargo(cargoDigitado);
  S.emps.push({ id: getDataMode() === 'mock' ? nextMockId() : nextTemporaryId(), nome: nome, cargo: cargo, inicio: ini });

  commitState();
  document.getElementById('dlg-add').close();
  rerender();
  toast(nome + ' foi adicionado(a). Salve as alterações para confirmar.');
  savingNewEmployee = false;
  submitButton.disabled = false;
  submitButton.textContent = originalButtonText;
});
document.getElementById('form-start').addEventListener('submit', async function (ev) {
  ev.preventDefault();
  if (isSavingChanges) return;
  var e = curEmp(), v = document.getElementById('start-inicio').value; if (!e || !v) return;
  e.inicio = v;
  commitState();
  document.getElementById('dlg-start').close(); D.id = null; rerender(); toast('Data alterada. Salve as alterações para confirmar.');
});

async function initialize(force) {
  if (hasPendingChanges && force !== true && loadedMode === getDataMode()) {
    route();
    return true;
  }
  if (initializePromise) {
    initializeAgain = true;
    return initializePromise;
  }
  initializePromise = (async function () {
    var successful = false;
    var addButton = document.querySelector('#integrationList [data-act="add"]');
    if (addButton) addButton.disabled = true;
    document.getElementById('integrationError').hidden = true;
    if (getDataMode() === 'real') {
      window.dispatchEvent(new CustomEvent('empregamais:check-api-status', {
        detail: { endpoint: API_BASE_URL + '/integracao/estado' }
      }));
    }

    try {
      do {
        initializeAgain = false;
        var mode = getDataMode();
        var version = dataModeVersion;
        try {
          var loadedState = await loadState(mode);
          if (mode !== getDataMode() || version !== dataModeVersion) {
            initializeAgain = true;
            continue;
          }
          S = loadedState;
          stateReady = true;
          hasPendingChanges = false;
          loadedMode = mode;
          updateSaveButtons();
          reportDataSource('integracao', mode === 'mock' ? 'mock' : 'api');
          route();
          successful = true;
        } catch (error) {
          if (mode !== getDataMode() || version !== dataModeVersion) {
            initializeAgain = true;
            continue;
          }
          console.error('Erro ao carregar os dados da integração.', error);
          reportDataSource('integracao', 'erro');
          document.getElementById('integrationError').hidden = false;
          successful = false;
        }
      } while (initializeAgain);
      return successful;
    } finally {
      initializePromise = null;
      initializeAgain = false;
      if (stateReady && addButton) addButton.disabled = false;
    }
  })();
  return initializePromise;
}

window.addEventListener('empregamais:load-integration', initialize);
window.addEventListener('empregamais:data-mode-change', function () {
  hasPendingChanges = false;
  updateSaveButtons();
  dataModeVersion++;
  initialize(true);
});
window.addEventListener('beforeunload', function (event) {
  if (!hasPendingChanges) return;
  event.preventDefault();
  event.returnValue = '';
});
})();

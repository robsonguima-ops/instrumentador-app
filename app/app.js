/* Instrumentador - Agenda e Recibos
 * Tudo fica guardado só neste aparelho (localStorage). Nada é enviado para a internet.
 */
'use strict';

const CHAVE = 'instrumentador.v1';
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const MESES_CURTOS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

function estadoPadrao() {
  return {
    perfil: {
      nome: '', cpf: '', coren: '', rinic: '', telefone: '', email: '', cidade: '',
      assinatura: '', // imagem PNG (data URL) com fundo transparente
    },
    precos: [
      { tipo: 'Colecistectomia por vídeo', valor: 0 },
      { tipo: 'Herniorrafia inguinal', valor: 0 },
      { tipo: 'Artroplastia de joelho', valor: 0 },
    ],
    cirurgias: [],
    recibos: [],
    hospitais: [], // { id, nome, endereco }
    caixas: null,  // { id, nome, itens: [{ nome, qtd }], obs }  (null = ainda não criou as caixas de exemplo)
    equipesProntas: [], // { id, nome, membros: [ids] }  ex.: Cesariana (com pediatra)
    equipe: [],    // { id, nome, funcao, telefone, luva, alergias, fios, preferencias }
    modelos: [],   // { id, nome, tipo, hospital, cirurgiao, convenio, valor, hora, pagador, pagadorDoc }
    proximoRecibo: 1,
    servico: 'instrumentação cirúrgica',
    pin: '',
  };
}

/* Caixas de exemplo: composição comum, cada hospital monta a sua; a pessoa ajusta à vontade. */
function caixasIniciais() {
  const cx = (nome, obs, lista) => ({ id: Math.random().toString(36).slice(2, 10), nome, obs, itens: lista.map(([qtd, n]) => ({ qtd, nome: n })) });
  return [
    cx('Caixa de cesariana', 'Composição de exemplo. Confira com a lista do seu hospital.', [
      [1, 'Cabo de bisturi nº 4'], [1, 'Cabo de bisturi nº 3'], [1, 'Tesoura Mayo curva'], [1, 'Tesoura Mayo reta'],
      [1, 'Tesoura Metzenbaum curva'], [2, 'Pinça anatômica com dente (dente de rato)'], [2, 'Pinça anatômica sem dente'],
      [6, 'Pinça Kelly curva'], [2, 'Pinça Kelly reta'], [4, 'Pinça Kocher'], [4, 'Pinça Allis'], [2, 'Pinça Foerster (de anel)'],
      [4, 'Pinça Backhaus'], [1, 'Pinça Cheron (antissepsia)'], [2, 'Porta-agulha Mayo-Hegar'], [2, 'Afastador Farabeuf'],
      [1, 'Válvula suprapúbica de Doyen'], [1, 'Cuba rim'], [2, 'Cúpula'],
    ]),
    cx('Caixa básica / pequena cirurgia', 'Composição de exemplo.', [
      [1, 'Cabo de bisturi nº 3'], [1, 'Tesoura íris'], [1, 'Tesoura Metzenbaum'], [1, 'Tesoura Mayo'],
      [1, 'Pinça anatômica com dente'], [1, 'Pinça anatômica sem dente'], [1, 'Pinça Adson com dente'], [1, 'Pinça Adson sem dente'],
      [4, 'Pinça Halsted mosquito curva'], [4, 'Pinça Kelly curva'], [2, 'Pinça Allis'], [4, 'Pinça Backhaus'],
      [1, 'Pinça Cheron'], [1, 'Porta-agulha Mayo-Hegar'], [2, 'Afastador Farabeuf'], [2, 'Afastador Senn-Miller'],
      [1, 'Cuba rim'], [1, 'Cúpula'],
    ]),
    cx('Caixa de laparotomia', 'Composição de exemplo.', [
      [2, 'Cabo de bisturi nº 4'], [1, 'Cabo de bisturi nº 7'], [1, 'Tesoura Mayo curva'], [1, 'Tesoura Mayo reta'],
      [1, 'Tesoura Metzenbaum longa'], [2, 'Pinça anatômica longa com dente'], [2, 'Pinça anatômica longa sem dente'],
      [10, 'Pinça Kelly curva'], [6, 'Pinça Kocher'], [4, 'Pinça Allis'], [4, 'Pinça Babcock'], [2, 'Pinça Mixter'],
      [2, 'Pinça Foerster (de anel)'], [6, 'Pinça Backhaus'], [1, 'Pinça Cheron'], [3, 'Porta-agulha Mayo-Hegar'],
      [2, 'Afastador Farabeuf'], [1, 'Afastador Gosset'], [1, 'Afastador Balfour'], [1, 'Válvula de Doyen'],
      [2, 'Afastador Deaver'], [1, 'Espátula maleável'], [1, 'Cânula de aspiração Poole / Yankauer'], [1, 'Cuba rim'], [2, 'Cúpula'],
    ]),
    cx('Caixa de videolaparoscopia', 'Composição de exemplo. Use junto com a caixa básica para abertura e fechamento.', [
      [1, 'Agulha de Veress'], [2, 'Trocarte 10 mm'], [2, 'Trocarte 5 mm'], [1, 'Redutor 10/5 mm'], [1, 'Ótica 30° 10 mm'],
      [1, 'Cabo de luz'], [1, 'Pinça Maryland'], [2, 'Pinça de apreensão (grasper)'], [1, 'Pinça de apreensão com cremalheira'],
      [1, 'Tesoura laparoscópica'], [1, 'Gancho (hook) monopolar'], [1, 'Cabo monopolar'], [1, 'Pinça bipolar'],
      [1, 'Aplicador de clipes'], [1, 'Cânula de aspiração e irrigação'], [1, 'Porta-agulha laparoscópico'],
    ]),
  ];
}

function carregar() {
  try {
    const salvo = JSON.parse(localStorage.getItem(CHAVE));
    if (salvo && typeof salvo === 'object') {
      const base = estadoPadrao();
      const r = { ...base, ...salvo, perfil: { ...base.perfil, ...(salvo.perfil || {}) } };
      if (!Array.isArray(r.caixas)) r.caixas = caixasIniciais();
      return r;
    }
  } catch (e) { /* começa vazio */ }
  return estadoPadrao();
}

let S = carregar();
if (!Array.isArray(S.caixas)) S.caixas = caixasIniciais();
// versões antigas: cadastra os hospitais já usados nas cirurgias
if (!S.hospitais.length && S.cirurgias.length) {
  [...new Set(S.cirurgias.map((c) => (c.hospital || '').trim()).filter(Boolean))].forEach((nome) => S.hospitais.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7), nome, endereco: '' }));
}
function salvar() {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(S));
  } catch (e) {
    avisar('Não foi possível salvar: memória do aparelho cheia.');
  }
}

/* ---------- utilidades ---------- */
const $ = (sel, el = document) => el.querySelector(sel);
const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const moeda = (v) => (Number(v) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const hojeISO = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const dataBR = (iso) => { if (!iso) return ''; const [a, m, d] = iso.split('-'); return `${d}/${m}/${a}`; };
const dataExtenso = (iso) => { const [a, m, d] = iso.split('-').map(Number); return `${d} de ${MESES[m - 1]} de ${a}`; };
const numRecibo = (n) => String(n).padStart(4, '0');

function lerValor(txt) {
  if (typeof txt === 'number') return txt;
  let s = String(txt || '').replace(/[^\d,.-]/g, '');
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  const n = parseFloat(s);
  return isNaN(n) ? 0 : Math.round(n * 100) / 100;
}
const valorCampo = (v) => (v ? Number(v).toFixed(2).replace('.', ',') : '');

function mascaraCPF(v) {
  const d = String(v || '').replace(/\D/g, '').slice(0, 11);
  if (d.length !== 11) return String(v || '').trim();
  return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`;
}

/* Valor por extenso em português (até bilhões). */
function porExtenso(valor) {
  const un = ['', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze', 'treze', 'quatorze', 'quinze', 'dezesseis', 'dezessete', 'dezoito', 'dezenove'];
  const dz = ['', '', 'vinte', 'trinta', 'quarenta', 'cinquenta', 'sessenta', 'setenta', 'oitenta', 'noventa'];
  const ct = ['', 'cento', 'duzentos', 'trezentos', 'quatrocentos', 'quinhentos', 'seiscentos', 'setecentos', 'oitocentos', 'novecentos'];
  const ate999 = (n) => {
    if (n === 0) return '';
    if (n === 100) return 'cem';
    const c = Math.floor(n / 100), r = n % 100, p = [];
    if (c) p.push(ct[c]);
    if (r < 20) { if (r) p.push(un[r]); } else { p.push(dz[Math.floor(r / 10)] + (r % 10 ? ' e ' + un[r % 10] : '')); }
    return p.join(' e ');
  };
  const inteiro = (n) => {
    if (n === 0) return 'zero';
    const grupos = [];
    const escalas = [['', ''], ['mil', 'mil'], ['milhão', 'milhões'], ['bilhão', 'bilhões']];
    let i = 0;
    while (n > 0) { grupos.push({ v: n % 1000, i }); n = Math.floor(n / 1000); i++; }
    const nz = grupos.filter((g) => g.v).reverse();
    const partes = nz.map((g) => {
      if (g.i === 0) return ate999(g.v);
      if (g.i === 1) return g.v === 1 ? 'mil' : ate999(g.v) + ' mil';
      return ate999(g.v) + ' ' + (g.v === 1 ? escalas[g.i][0] : escalas[g.i][1]);
    });
    // "e" antes do último grupo quando ele é < 100 ou centena redonda
    const ultimo = nz[nz.length - 1].v;
    if (partes.length > 1 && (ultimo < 100 || ultimo % 100 === 0)) {
      const u = partes.pop();
      return partes.join(' ') + ' e ' + u;
    }
    return partes.join(' ');
  };
  const total = Math.round((Number(valor) || 0) * 100);
  const reais = Math.floor(total / 100), cent = total % 100;
  const p = [];
  if (reais) {
    const txt = inteiro(reais);
    const de = (reais >= 1000000 && reais % 1000000 === 0) ? ' de' : '';
    p.push(txt + de + (reais === 1 ? ' real' : ' reais'));
  }
  if (cent) p.push(inteiro(cent) + (cent === 1 ? ' centavo' : ' centavos'));
  return p.length ? p.join(' e ') : 'zero reais';
}

function avisar(msg, ms = 2600) {
  const a = $('#aviso');
  a.textContent = msg;
  a.classList.remove('escondido');
  clearTimeout(avisar.t);
  avisar.t = setTimeout(() => a.classList.add('escondido'), ms);
}

/* ---------- modal ---------- */
function abrirModal(html, aoAbrir) {
  $('#folha').innerHTML = html;
  $('#modal').classList.remove('escondido');
  document.body.style.overflow = 'hidden';
  $$('[data-fechar]', $('#folha')).forEach((b) => b.addEventListener('click', fecharModal));
  if (aoAbrir) aoAbrir($('#folha'));
}
function fecharModal() {
  $('#modal').classList.add('escondido');
  $('#folha').innerHTML = '';
  document.body.style.overflow = '';
}
$('#modal').addEventListener('click', (e) => { if (e.target.id === 'modal') fecharModal(); });

function perguntar(msg, textoSim = 'Sim', perigo = false) {
  return new Promise((ok) => {
    abrirModal(`
      <p style="font-size:17px;margin:6px 0 18px">${msg}</p>
      <div class="dupla">
        <button class="btn grande" id="q-nao">Cancelar</button>
        <button class="btn grande ${perigo ? 'perigo' : 'prim'}" id="q-sim">${esc(textoSim)}</button>
      </div>`, (f) => {
      $('#q-nao', f).onclick = () => { fecharModal(); ok(false); };
      $('#q-sim', f).onclick = () => { fecharModal(); ok(true); };
    });
  });
}

/* ---------- navegação ---------- */
let abaAtual = 'agenda';
const TITULOS = { agenda: 'Agenda', equipe: 'Equipe', caixas: 'Instrumentais', fios: 'Fios cirúrgicos', recibos: 'Recibos', financeiro: 'Financeiro', ajustes: 'Ajustes' };
function irPara(aba) {
  abaAtual = aba;
  $$('.abas button').forEach((b) => b.classList.toggle('ativa', b.dataset.aba === aba));
  $('#titulo').textContent = TITULOS[aba];
  $('#btn-nova').classList.toggle('escondido', !['agenda', 'equipe', 'caixas'].includes(aba));
  $('#btn-nova').textContent = { equipe: '+ Membro', caixas: '+ Caixa' }[aba] || '+ Nova';
  $('#btn-ajustes').classList.toggle('ativo', aba === 'ajustes');
  ({ agenda: telaAgenda, equipe: telaEquipe, caixas: telaCaixas, fios: telaFios, recibos: telaRecibos, financeiro: telaFinanceiro, ajustes: telaAjustes })[aba]();
  window.scrollTo(0, 0);
}
$$('.abas button').forEach((b) => b.addEventListener('click', () => irPara(b.dataset.aba)));
$('#btn-ajustes').addEventListener('click', () => irPara('ajustes'));
$('#btn-nova').addEventListener('click', () => (abaAtual === 'equipe' ? formMembro() : abaAtual === 'caixas' ? formCaixa() : formCirurgia()));

/* ---------- status ---------- */
function statusDe(c) {
  if (c.pago) return { cls: 'paga', txt: 'Paga' };
  if (c.reciboId) return { cls: 'recibo', txt: 'Recibo emitido' };
  if (c.status === 'realizada') return { cls: 'realizada', txt: 'Realizada' };
  return { cls: 'agendada', txt: 'Agendada' };
}
const hospitalDe = (nome) => S.hospitais.find((h) => h.nome.trim().toLowerCase() === String(nome || '').trim().toLowerCase());
const enderecoDe = (nome) => (hospitalDe(nome) || {}).endereco || '';
const linkMapa = (txt) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(txt)}`;
const FUNCOES = ['Cirurgião', 'Cirurgião auxiliar', 'Obstetra', 'Anestesista', 'Pediatra', 'Instrumentador', 'Circulante', 'Enfermeiro(a)', 'Residente'];
const LUVAS = ['6.0', '6.5', '7.0', '7.5', '8.0', '8.5', '9.0'];
const membroPorNome = (nome) => S.equipe.find((m) => m.nome.trim().toLowerCase() === String(nome || '').trim().toLowerCase());
function membrosDe(c) {
  const ids = [...(c.equipe || [])];
  const cir = membroPorNome(c.cirurgiao);
  if (cir && !ids.includes(cir.id)) ids.unshift(cir.id);
  return ids.map((id) => S.equipe.find((m) => m.id === id)).filter(Boolean);
}
function chipsEquipe(selecionados) {
  if (!S.equipe.length) return '<p class="dica" style="margin:0">Cadastre a equipe na aba <b>Equipe</b> para escolher aqui.</p>';
  const prontas = S.equipesProntas.length ? `<div class="dica" style="margin:0 0 6px">Equipe pronta: ${S.equipesProntas.map((q) => `<button type="button" class="btn" style="padding:6px 10px;margin:0 6px 6px 0" data-pronta="${q.id}">👥 ${esc(q.nome)}</button>`).join('')}</div>` : '';
  return prontas + `<div class="chips" style="flex-wrap:wrap">${S.equipe.map((m) => `<button type="button" class="chip ${selecionados.includes(m.id) ? 'ativa' : ''}" data-membro="${m.id}">${esc(m.nome)}${m.funcao ? ` <small style="opacity:.75">· ${esc(m.funcao)}</small>` : ''}</button>`).join('')}</div>`;
}
function ligarChipsEquipe(f) {
  $$('[data-membro]', f).forEach((b) => b.onclick = () => b.classList.toggle('ativa'));
  $$('[data-pronta]', f).forEach((b) => b.onclick = () => {
    const q = S.equipesProntas.find((x) => x.id === b.dataset.pronta); if (!q) return;
    $$('[data-membro]', f).forEach((x) => x.classList.toggle('ativa', q.membros.includes(x.dataset.membro)));
    avisar(`Equipe "${q.nome}" marcada.`);
  });
}
const lerChipsEquipe = (f) => $$('[data-membro].ativa', f).map((b) => b.dataset.membro);
const caixasDe = (c) => (c.caixas || []).map((id) => S.caixas.find((x) => x.id === id)).filter(Boolean);
const pecas = (cx) => cx.itens.reduce((t, i) => t + (Number(i.qtd) || 1), 0);
function chipsCaixas(sel) {
  if (!S.caixas.length) return '<p class="dica" style="margin:0">Cadastre as caixas na aba <b>Caixas</b>.</p>';
  return `<div class="chips" style="flex-wrap:wrap">${S.caixas.map((x) => `<button type="button" class="chip ${sel.includes(x.id) ? 'ativa' : ''}" data-caixa="${x.id}">🧰 ${esc(x.nome)}</button>`).join('')}</div>`;
}
function ligarChipsCaixas(f) { $$('[data-caixa]', f).forEach((b) => b.onclick = () => b.classList.toggle('ativa')); }
const lerChipsCaixas = (f) => $$('[data-caixa].ativa', f).map((b) => b.dataset.caixa);
const CAMPOS_MODELO = ['tipo', 'hospital', 'cirurgiao', 'convenio', 'valor', 'hora', 'pagador', 'pagadorDoc'];
function aprenderHospital(nome) {
  nome = String(nome || '').trim();
  if (nome && !hospitalDe(nome)) S.hospitais.push({ id: uid(), nome, endereco: '' });
}
const reciboDe = (c) => S.recibos.find((r) => r.id === c.reciboId);

/* ---------- AGENDA ---------- */
let filtroAgenda = 'todas';
let buscaAgenda = '';

function telaAgenda() {
  const filtros = [['todas', 'Todas'], ['agendada', 'Agendadas'], ['realizada', 'Realizadas'], ['receber', 'A receber'], ['paga', 'Pagas']];
  const termo = buscaAgenda.trim().toLowerCase();
  let lista = S.cirurgias.filter((c) => {
    if (filtroAgenda === 'agendada' && c.status !== 'agendada') return false;
    if (filtroAgenda === 'realizada' && c.status !== 'realizada') return false;
    if (filtroAgenda === 'receber' && (c.pago || c.status !== 'realizada')) return false;
    if (filtroAgenda === 'paga' && !c.pago) return false;
    if (termo) {
      const t = [c.paciente, c.tipo, c.hospital, c.cirurgiao, c.convenio].join(' ').toLowerCase();
      if (!t.includes(termo)) return false;
    }
    return true;
  });
  const chave = (c) => `${c.data} ${c.hora || '00:00'}`;
  const hoje = hojeISO();
  const proximas = lista.filter((c) => c.status === 'agendada' && c.data >= hoje).sort((a, b) => chave(a).localeCompare(chave(b)));
  const anteriores = lista.filter((c) => !proximas.includes(c)).sort((a, b) => chave(b).localeCompare(chave(a)));

  let html = `
    <input class="busca" id="busca" type="search" placeholder="Buscar paciente, cirurgia, hospital..." value="${esc(buscaAgenda)}">
    <div class="chips">${filtros.map(([v, t]) => `<button class="chip ${filtroAgenda === v ? 'ativa' : ''}" data-f="${v}">${t}</button>`).join('')}</div>`;

  if (!S.perfil.assinatura || !S.perfil.nome) {
    html += `<div class="alerta">Para emitir recibos, cadastre seu <b>nome</b> e sua <b>assinatura</b> em Ajustes.
      <div style="margin-top:8px"><button class="btn prim" id="ir-ajustes">Cadastrar agora</button></div></div>`;
  }

  if (!S.cirurgias.length) {
    html += `<div class="vazio"><div class="grande-ic">🩺</div><p>Nenhuma cirurgia ainda.<br>Toque em <b>+ Nova</b> para agendar a primeira.</p></div>`;
  } else if (!lista.length) {
    html += `<div class="vazio">Nada encontrado com esse filtro.</div>`;
  } else {
    if (proximas.length) html += `<div class="secao-titulo">Próximas</div>` + proximas.map(cartaoCirurgia).join('');
    if (anteriores.length) html += `<div class="secao-titulo">Anteriores e realizadas</div>` + anteriores.map(cartaoCirurgia).join('');
  }
  $('#tela').innerHTML = html;

  const busca = $('#busca');
  busca.addEventListener('input', () => {
    buscaAgenda = busca.value;
    const pos = busca.selectionStart;
    telaAgenda();
    const nova = $('#busca'); nova.focus(); nova.setSelectionRange(pos, pos);
  });
  $$('.chip').forEach((b) => b.addEventListener('click', () => { filtroAgenda = b.dataset.f; telaAgenda(); }));
  const ir = $('#ir-ajustes'); if (ir) ir.onclick = () => irPara('ajustes');
  $$('[data-acao]').forEach((b) => b.addEventListener('click', () => acaoCirurgia(b.dataset.acao, b.dataset.id)));
}

function cartaoCirurgia(c) {
  const [a, m, d] = c.data.split('-');
  const st = statusDe(c);
  const rec = reciboDe(c);
  const linhas = [
    c.hospital && `🏥 ${esc(c.hospital)}`,
    c.hospital && enderecoDe(c.hospital) && `📍 <a href="${linkMapa(c.hospital + ', ' + enderecoDe(c.hospital))}" target="_blank" rel="noopener">${esc(enderecoDe(c.hospital))}</a>`,
    c.telefone && `📱 ${esc(foneBonito(c.telefone))}`,
    c.cirurgiao && `👨‍⚕️ ${esc(c.cirurgiao)}`,
    c.convenio && `💳 ${esc(c.convenio)}`,
  ].filter(Boolean);
  let botoes = '';
  if (c.status === 'agendada') {
    botoes += `<button class="btn prim" data-acao="realizar" data-id="${c.id}">✔ Marcar realizada</button>`;
    botoes += `<button class="btn" data-acao="lembrete" data-id="${c.id}">⏰ Lembrete</button>`;
  } else if (!c.reciboId) {
    botoes += `<button class="btn prim" data-acao="recibo" data-id="${c.id}">🧾 Gerar recibo</button>`;
  } else {
    botoes += `<button class="btn prim" data-acao="recibo" data-id="${c.id}">🧾 Ver recibo</button>`;
  }
  if (c.status === 'realizada' && !c.pago) botoes += `<button class="btn" data-acao="pagar" data-id="${c.id}">💵 Recebi</button>`;
  if (c.pago) botoes += `<button class="btn" data-acao="despagar" data-id="${c.id}">Desfazer pago</button>`;
  if (membrosDe(c).length || caixasDe(c).length) botoes += `<button class="btn" data-acao="equipe" data-id="${c.id}">📋 Preparar cirurgia</button>`;
  botoes += `<button class="btn" data-acao="editar" data-id="${c.id}">Editar</button>`;
  return `
    <div class="cartao cir">
      <div class="dia"><b>${d}</b><small>${MESES_CURTOS[Number(m) - 1]}</small>${c.hora ? `<div class="hora">${esc(c.hora)}</div>` : ''}</div>
      <div>
        <h3>${esc(c.tipo || 'Cirurgia')}</h3>
        <div class="linha">🧑 ${esc(c.paciente || '(sem nome)')}</div>
        ${linhas.map((l) => `<div class="linha">${l}</div>`).join('')}
        ${c.valor ? `<div class="valor">${moeda(c.valor)}</div>` : ''}
        <div class="etiquetas"><span class="et ${st.cls}">${st.txt}</span>${rec ? `<span class="et recibo">Recibo nº ${numRecibo(rec.numero)}</span>` : ''}</div>
      </div>
      <div class="acoes">${botoes}</div>
    </div>`;
}

async function acaoCirurgia(acao, id) {
  const c = S.cirurgias.find((x) => x.id === id);
  if (!c) return;
  if (acao === 'editar') return formCirurgia(c);
  if (acao === 'realizar') {
    c.status = 'realizada'; salvar(); telaAgenda();
    if (await perguntar('Cirurgia marcada como realizada. Quer gerar o recibo agora?', 'Gerar recibo')) gerarRecibo(c.id);
    return;
  }
  if (acao === 'recibo') return gerarRecibo(c.id);
  if (acao === 'pagar') { c.pago = true; c.pagoEm = hojeISO(); salvar(); avisar('Marcada como paga.'); return telaAgenda(); }
  if (acao === 'despagar') { c.pago = false; c.pagoEm = ''; salvar(); return telaAgenda(); }
  if (acao === 'lembrete') return baixarLembrete(c);
  if (acao === 'equipe') return fichaEquipe(c);
}

function opcoesLista(campo) {
  return [...new Set(S.cirurgias.map((c) => c[campo]).filter(Boolean))].sort();
}

function formCirurgia(c) {
  const nova = !c;
  c = c || { id: uid(), status: 'agendada', data: hojeISO(), hora: '', pago: false };
  const tipos = [...new Set([...S.precos.map((p) => p.tipo), ...opcoesLista('tipo')])].filter(Boolean);
  const dl = (id, itens) => `<datalist id="${id}">${itens.map((i) => `<option value="${esc(i)}">`).join('')}</datalist>`;
  abrirModal(`
    <div class="folha-topo"><h2>${nova ? 'Nova cirurgia' : 'Editar cirurgia'}</h2><button class="fechar" data-fechar aria-label="Fechar">×</button></div>
    <form id="f-cir" autocomplete="off">
      ${nova && S.modelos.length ? `<div class="campo"><label>Usar um modelo pronto <small>(preenche tudo, menos o paciente)</small></label>
        <div class="chips" style="flex-wrap:wrap">${S.modelos.map((m) => `<button type="button" class="chip" data-modelo="${m.id}">⭐ ${esc(m.nome)}</button>`).join('')}</div></div>` : ''}
      <div class="dupla">
        <div class="campo"><label>Data</label><input type="date" name="data" required value="${esc(c.data)}"></div>
        <div class="campo"><label>Hora</label><input type="time" name="hora" value="${esc(c.hora)}"></div>
      </div>
      <div class="campo"><label>Paciente</label><input name="paciente" required placeholder="Nome completo do paciente" value="${esc(c.paciente)}"></div>
      <div class="campo"><label>WhatsApp do paciente <small>(opcional, com DDD)</small></label><input name="telefone" type="tel" inputmode="tel" placeholder="(11) 98765-4321" value="${esc(c.telefone)}"></div>
      <div class="campo"><label>Tipo de cirurgia</label><input name="tipo" list="dl-tipo" required placeholder="Ex.: Colecistectomia por vídeo" value="${esc(c.tipo)}">${dl('dl-tipo', tipos)}</div>
      <div class="campo"><label>Hospital</label><input name="hospital" list="dl-hosp" value="${esc(c.hospital)}">${dl('dl-hosp', [...new Set([...S.hospitais.map((h) => h.nome), ...opcoesLista('hospital')])])}<p class="dica" id="end-hosp"></p></div>
      <div class="campo"><label>Cirurgião</label><input name="cirurgiao" list="dl-cir" value="${esc(c.cirurgiao)}">${dl('dl-cir', [...new Set([...S.equipe.filter((m) => /cirurgi/i.test(m.funcao || '')).map((m) => m.nome), ...opcoesLista('cirurgiao')])])}</div>
      <div class="campo"><label>Equipe desta cirurgia <small>(toque para marcar)</small></label>${chipsEquipe(c.equipe || [])}</div>
      <div class="campo"><label>Caixas de instrumentais <small>(toque para marcar)</small></label>${chipsCaixas(c.caixas || [])}</div>
      <div class="dupla">
        <div class="campo"><label>Convênio</label><input name="convenio" list="dl-conv" placeholder="Particular, Unimed..." value="${esc(c.convenio)}">${dl('dl-conv', opcoesLista('convenio'))}</div>
        <div class="campo"><label>Valor (R$)</label><input name="valor" inputmode="decimal" placeholder="0,00" value="${valorCampo(c.valor)}"></div>
      </div>
      <div class="secao-titulo" style="margin-top:6px">Para o recibo <small style="text-transform:none;font-weight:400">(opcional)</small></div>
      <div class="campo"><label>Quem paga <small>(se vazio, sai o nome do paciente)</small></label><input name="pagador" placeholder="Ex.: Dr. Fulano, ou a própria paciente" value="${esc(c.pagador)}"></div>
      <div class="campo"><label>CPF ou CNPJ de quem paga <small>(opcional)</small></label><input name="pagadorDoc" inputmode="numeric" value="${esc(c.pagadorDoc)}"></div>
      <div class="campo"><label>Observações</label><textarea name="obs" rows="2">${esc(c.obs)}</textarea></div>
      <div class="campo"><label>Situação</label>
        <select name="status">
          <option value="agendada" ${c.status === 'agendada' ? 'selected' : ''}>Agendada</option>
          <option value="realizada" ${c.status === 'realizada' ? 'selected' : ''}>Realizada</option>
        </select>
      </div>
      <button class="btn prim grande" type="submit">Salvar</button>
      <button class="btn grande" type="button" id="salvar-modelo" style="margin-top:10px">⭐ Salvar estes dados como modelo</button>
      ${nova ? '' : '<button class="btn perigo grande" type="button" id="excluir" style="margin-top:10px">Excluir cirurgia</button>'}
    </form>`, (f) => {
    const form = $('#f-cir', f);
    ligarChipsEquipe(f);
    ligarChipsCaixas(f);
    const mostrarEnd = () => {
      const e = enderecoDe(form.hospital.value);
      $('#end-hosp', f).innerHTML = e ? `📍 ${esc(e)}` : (form.hospital.value.trim() ? 'Endereço: cadastre em Ajustes → Meus hospitais.' : '');
    };
    form.hospital.addEventListener('input', mostrarEnd); mostrarEnd();
    $$('[data-modelo]', f).forEach((b) => b.onclick = () => {
      const m = S.modelos.find((x) => x.id === b.dataset.modelo); if (!m) return;
      CAMPOS_MODELO.forEach((k) => { if (form[k]) form[k].value = k === 'valor' ? valorCampo(m.valor) : (m[k] || ''); });
      $$('[data-membro]', f).forEach((x) => x.classList.toggle('ativa', (m.equipe || []).includes(x.dataset.membro)));
      $$('[data-caixa]', f).forEach((x) => x.classList.toggle('ativa', (m.caixas || []).includes(x.dataset.caixa)));
      $$('[data-modelo]', f).forEach((x) => x.classList.toggle('ativa', x === b));
      mostrarEnd(); form.paciente.focus();
      avisar('Modelo aplicado. Agora é só colocar o paciente e a data.');
    });
    $('#salvar-modelo', f).onclick = () => {
      const d = Object.fromEntries(new FormData(form));
      if (!d.tipo.trim() && !d.hospital.trim()) return avisar('Preencha ao menos o tipo de cirurgia ou o hospital.');
      const m = { id: uid(), nome: [d.tipo.trim(), d.hospital.trim()].filter(Boolean).join(' · ') };
      CAMPOS_MODELO.forEach((k) => { m[k] = k === 'valor' ? lerValor(d.valor) : String(d[k] || '').trim(); });
      m.equipe = lerChipsEquipe(f);
      m.caixas = lerChipsCaixas(f);
      S.modelos.push(m); aprenderHospital(m.hospital); salvar();
      avisar(`Modelo "${m.nome}" salvo. Ele aparece no topo da próxima cirurgia nova.`, 4000);
    };
    form.tipo.addEventListener('change', () => {
      const p = S.precos.find((x) => x.tipo.toLowerCase() === form.tipo.value.trim().toLowerCase());
      if (p && p.valor && !lerValor(form.valor.value)) form.valor.value = valorCampo(p.valor);
    });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(form));
      Object.assign(c, {
        data: d.data, hora: d.hora, paciente: d.paciente.trim(), telefone: d.telefone.trim(), tipo: d.tipo.trim(), hospital: d.hospital.trim(),
        cirurgiao: d.cirurgiao.trim(), convenio: d.convenio.trim(), valor: lerValor(d.valor), pagador: d.pagador.trim(),
        pagadorDoc: d.pagadorDoc.trim(), obs: d.obs.trim(), status: d.status,
      });
      c.equipe = lerChipsEquipe(f);
      c.caixas = lerChipsCaixas(f);
      if (nova) S.cirurgias.push(c);
      aprenderHospital(c.hospital);
      // aprende o preço do tipo de cirurgia se ainda não estiver na tabela
      if (c.tipo && c.valor && !S.precos.some((p) => p.tipo.toLowerCase() === c.tipo.toLowerCase())) S.precos.push({ tipo: c.tipo, valor: c.valor });
      const semPreco = S.precos.find((p) => p.tipo.toLowerCase() === c.tipo.toLowerCase() && !p.valor);
      if (semPreco && c.valor) semPreco.valor = c.valor;
      salvar(); fecharModal(); avisar(nova ? 'Cirurgia agendada.' : 'Alterações salvas.'); irPara('agenda');
    });
    const ex = $('#excluir', f);
    if (ex) ex.onclick = async () => {
      if (await perguntar(`Excluir a cirurgia de <b>${esc(c.paciente)}</b>? ${c.reciboId ? 'O recibo já emitido continua guardado em Recibos.' : ''}`, 'Excluir', true)) {
        S.cirurgias = S.cirurgias.filter((x) => x.id !== c.id); salvar(); avisar('Cirurgia excluída.'); irPara('agenda');
      }
    };
  });
}

/* Lembrete: arquivo de calendário que o celular abre na agenda dele, com alarme. */
function baixarLembrete(c) {
  const ini = (c.data + 'T' + (c.hora || '07:00')).replace(/[-:]/g, '') + '00';
  const fimD = new Date(`${c.data}T${c.hora || '07:00'}:00`); fimD.setHours(fimD.getHours() + 2);
  const p = (n) => String(n).padStart(2, '0');
  const fim = `${fimD.getFullYear()}${p(fimD.getMonth() + 1)}${p(fimD.getDate())}T${p(fimD.getHours())}${p(fimD.getMinutes())}00`;
  const limpa = (s) => String(s || '').replace(/[,;\\]/g, ' ').replace(/\n/g, ' ');
  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Instrumentador//PT-BR', 'BEGIN:VEVENT',
    `UID:${c.id}@instrumentador`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`,
    `DTSTART:${ini}`, `DTEND:${fim}`,
    `SUMMARY:Cirurgia: ${limpa(c.tipo)}`,
    `LOCATION:${limpa([c.hospital, enderecoDe(c.hospital)].filter(Boolean).join(' - '))}`,
    `DESCRIPTION:Cirurgião: ${limpa(c.cirurgiao)} - Convênio: ${limpa(c.convenio)}`,
    'BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', 'DESCRIPTION:Cirurgia amanhã', 'END:VALARM',
    'BEGIN:VALARM', 'TRIGGER:-PT2H', 'ACTION:DISPLAY', 'DESCRIPTION:Cirurgia em 2 horas', 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n');
  baixarArquivo(new Blob([ics], { type: 'text/calendar' }), `cirurgia-${c.data}.ics`);
  avisar('Abra o arquivo baixado para salvar na agenda do celular (avisa 1 dia e 2 horas antes).', 4500);
}

/* Dentro do APK (Android) não existe "download": o arquivo é salvo e aberto no menu de compartilhar. */
const CAP = window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform() ? window.Capacitor : null;
async function salvarNoCache(blob, nome) {
  const b64 = await new Promise((ok, erro) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = erro; r.readAsDataURL(blob); });
  return (await CAP.Plugins.Filesystem.writeFile({ path: nome, data: b64, directory: 'CACHE' })).uri;
}
async function compartilharNativo(blob, nome, titulo) {
  const sh = CAP.Plugins.Share;
  const r = { uri: await salvarNoCache(blob, nome) };
  try {
    await sh.share({ title: titulo || nome, url: r.uri, dialogTitle: titulo || 'Enviar para...' });
  } catch (e) { /* a pessoa fechou o menu */ }
}

function baixarArquivo(blob, nome) {
  if (CAP) { compartilharNativo(blob, nome).catch((e) => avisar('Não foi possível abrir o arquivo: ' + (e.message || e))); return; }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = nome; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

/* ---------- RECIBO ---------- */
function gerarRecibo(cirId) {
  const c = S.cirurgias.find((x) => x.id === cirId);
  if (!c) return;
  if (c.reciboId && reciboDe(c)) return verRecibo(c.reciboId);

  const faltando = [];
  if (!S.perfil.nome) faltando.push('seu nome');
  if (!S.perfil.assinatura) faltando.push('sua assinatura');
  if (faltando.length) {
    return abrirModal(`
      <div class="folha-topo"><h2>Falta pouco</h2><button class="fechar" data-fechar>×</button></div>
      <div class="alerta">O recibo não pode sair sem ${faltando.join(' e ')}. Cadastre uma vez em Ajustes e todos os recibos já saem assinados.</div>
      <button class="btn prim grande" id="ir">Ir para Ajustes</button>`, (f) => { $('#ir', f).onclick = () => { fecharModal(); irPara('ajustes'); }; });
  }
  if (!c.valor) {
    avisar('Coloque o valor da cirurgia antes de gerar o recibo.');
    return formCirurgia(c);
  }
  const p = S.perfil;
  const r = {
    id: uid(), numero: S.proximoRecibo, emitidoEm: hojeISO(), cirurgiaId: c.id,
    paciente: c.paciente, tipo: c.tipo, data: c.data, hospital: c.hospital, hospitalEndereco: enderecoDe(c.hospital), cirurgiao: c.cirurgiao, convenio: c.convenio,
    valor: c.valor, telefone: c.telefone || '', pagador: c.pagador || c.paciente, pagadorDoc: c.pagadorDoc || '',
    servico: S.servico || 'instrumentação cirúrgica',
    emitente: { nome: p.nome, cpf: p.cpf, coren: p.coren, rinic: p.rinic, telefone: p.telefone, email: p.email, cidade: p.cidade },
  };
  S.recibos.push(r);
  S.proximoRecibo += 1;
  c.reciboId = r.id;
  c.status = 'realizada';
  salvar();
  if (abaAtual === 'agenda') telaAgenda();
  verRecibo(r.id);
}

function textoRecibo(r) {
  const pag = r.pagador + (r.pagadorDoc ? `, ${r.pagadorDoc.replace(/\D/g, '').length === 11 ? 'CPF ' + mascaraCPF(r.pagadorDoc) : 'CPF/CNPJ ' + r.pagadorDoc}` : '');
  return `Recebi de ${pag}, a importância de ${moeda(r.valor)} (${porExtenso(r.valor)}), referente aos serviços de ${r.servico} prestados na cirurgia de ${r.tipo}, realizada em ${dataBR(r.data)}.`;
}
function detalhesRecibo(r) {
  return [
    ['Paciente', r.paciente], ['Procedimento', r.tipo], ['Data da cirurgia', dataBR(r.data)],
    ['Hospital', r.hospital], ['Endereço do hospital', r.hospitalEndereco], ['Cirurgião', r.cirurgiao], ['Convênio', r.convenio],
  ].filter(([, v]) => v);
}
function linhasEmitente(e) {
  return [
    e.cpf && `CPF: ${mascaraCPF(e.cpf)}`,
    e.coren && `COREN: ${e.coren}`,
    e.rinic && `RINIC: ${e.rinic}`,
  ].filter(Boolean);
}
const localData = (r) => `${r.emitente.cidade ? r.emitente.cidade + ', ' : ''}${dataExtenso(r.emitidoEm)}.`;

function verRecibo(id) {
  const r = S.recibos.find((x) => x.id === id);
  if (!r) return;
  const e = r.emitente;
  const cirR = S.cirurgias.find((x) => x.id === r.cirurgiaId);
  const foneCir = (cirR && cirR.telefone) || r.telefone || '';
  abrirModal(`
    <div class="folha-topo"><h2>Recibo nº ${numRecibo(r.numero)}</h2><button class="fechar" data-fechar>×</button></div>
    <div class="papel">
      <div class="cab"><h2>RECIBO</h2><div class="num">Nº ${numRecibo(r.numero)}<b>${moeda(r.valor)}</b></div></div>
      <p style="margin:0 0 8px">${esc(textoRecibo(r))}</p>
      <table>${detalhesRecibo(r).map(([k, v]) => `<tr><td>${k}</td><td>${esc(v)}</td></tr>`).join('')}</table>
      <p style="margin:10px 0 0">Para clareza, firmo o presente.</p>
      <p style="margin:4px 0 0;text-align:right">${esc(localData(r))}</p>
      <div class="ass">
        ${S.perfil.assinatura ? `<img src="${S.perfil.assinatura}" alt="Assinatura">` : ''}
        <div class="traco"></div>
        <b>${esc(e.nome)}</b><br>Instrumentador(a) cirúrgico(a)
        ${linhasEmitente(e).map((l) => `<br>${esc(l)}`).join('')}
      </div>
    </div>
    <div style="display:grid;gap:10px;margin-top:14px">
      ${foneCir ? `<button class="btn prim grande" id="r-zap" style="background:#25d366;border-color:#25d366">🟢 Enviar no WhatsApp do paciente<br><small style="font-weight:400">${esc(foneBonito(foneCir))}</small></button>`
        : `<div class="cartao" style="margin:0"><div class="campo" style="margin-bottom:8px"><label>WhatsApp do paciente <small>(para enviar direto)</small></label>
           <input id="r-fone" type="tel" inputmode="tel" placeholder="(11) 98765-4321"></div>
           <button class="btn grande" id="r-zap2" style="background:#25d366;border-color:#25d366;color:#fff">🟢 Enviar no WhatsApp</button></div>`}
      <button class="btn ${foneCir ? '' : 'prim'} grande" id="r-comp">📤 Enviar PDF de outro jeito (e-mail, outro contato...)</button>
      ${CAP ? '<button class="btn grande" id="r-baixar">💾 Salvar PDF</button>' : '<button class="btn grande" id="r-baixar">⬇️ Baixar PDF</button>'}
      ${S.cirurgias.some((c) => c.id === r.cirurgiaId && !c.pago) ? '<button class="btn grande" id="r-pago">💵 Marcar como pago</button>' : ''}
    </div>
    <p class="dica">O recibo usa a assinatura que está salva em Ajustes.</p>`, (f) => {
    $('#r-comp', f).onclick = () => compartilharPDF(r);
    const zap = $('#r-zap', f); if (zap) zap.onclick = () => enviarWhatsPaciente(r, foneCir);
    const zap2 = $('#r-zap2', f);
    if (zap2) zap2.onclick = () => {
      const t = $('#r-fone', f).value;
      if (!foneWhats(t)) return avisar('Coloque o número com DDD, ex.: (11) 98765-4321.');
      if (cirR) cirR.telefone = t.trim();
      r.telefone = t.trim(); salvar();
      enviarWhatsPaciente(r, t);
    };
    $('#r-baixar', f).onclick = () => { baixarArquivo(pdfRecibo(r), nomeArquivo(r)); if (!CAP) avisar('PDF baixado.'); };
    const pg = $('#r-pago', f);
    if (pg) pg.onclick = () => {
      const c = S.cirurgias.find((x) => x.id === r.cirurgiaId);
      c.pago = true; c.pagoEm = hojeISO(); salvar(); pg.remove(); avisar('Marcada como paga.');
      if (abaAtual === 'agenda') telaAgenda();
    };
  });
}

/* ---------- WhatsApp do paciente ---------- */
function foneWhats(t) {
  let d = String(t || '').replace(/\D/g, '').replace(/^0+/, '');
  if (d.length === 10 || d.length === 11) d = '55' + d;
  return d.length >= 12 ? d : '';
}
function foneBonito(t) {
  const d = foneWhats(t).replace(/^55/, '');
  if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return t;
}
function mensagemRecibo(r) {
  const nome = (r.pagador || r.paciente || '').trim().split(/\s+/)[0];
  return `Olá${nome ? ', ' + nome : ''}! Segue o recibo nº ${numRecibo(r.numero)} referente à cirurgia de ${r.tipo} realizada em ${dataBR(r.data)}, no valor de ${moeda(r.valor).replace(/\u00a0/g, ' ')}.\nQualquer dúvida, estou à disposição.\n${r.emitente.nome}`;
}
async function enviarWhatsPaciente(r, telefone) {
  const fone = foneWhats(telefone);
  if (!fone) return avisar('Número inválido. Coloque com DDD, ex.: (11) 98765-4321.');
  const texto = mensagemRecibo(r);
  const blob = pdfRecibo(r);
  if (CAP) {
    try {
      const uri = await salvarNoCache(blob, nomeArquivo(r));
      const zap = CAP.registerPlugin ? CAP.registerPlugin('WhatsApp') : CAP.Plugins.WhatsApp;
      await zap.enviar({ telefone: fone, arquivo: uri, texto });
      return;
    } catch (e) {
      if (String(e && e.message || e).includes('NAO_INSTALADO')) return avisar('WhatsApp não encontrado neste celular.');
      // se o atalho direto falhar, abre a conversa e a pessoa anexa o PDF
      await compartilharNativo(blob, nomeArquivo(r), 'Recibo');
      return;
    }
  }
  baixarArquivo(blob, nomeArquivo(r));
  window.open(`https://wa.me/${fone}?text=${encodeURIComponent(texto)}`, '_blank');
  avisar('O PDF foi baixado. Na conversa do WhatsApp que abriu, toque no clipe 📎 e anexe o PDF.', 6000);
}

const nomeArquivo = (r) => `Recibo-${numRecibo(r.numero)}-${(r.paciente || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\w]+/g, '-').replace(/^-|-$/g, '')}.pdf`;

async function compartilharPDF(r) {
  const blob = pdfRecibo(r);
  if (CAP) return compartilharNativo(blob, nomeArquivo(r), `Recibo nº ${numRecibo(r.numero)}`);
  const arquivo = new File([blob], nomeArquivo(r), { type: 'application/pdf' });
  if (navigator.canShare && navigator.canShare({ files: [arquivo] })) {
    try {
      await navigator.share({ files: [arquivo], title: `Recibo nº ${numRecibo(r.numero)}` });
      return;
    } catch (e) {
      if (e && e.name === 'AbortError') return;
    }
  }
  baixarArquivo(blob, arquivo.name);
  avisar('Este navegador não envia arquivos direto. O PDF foi baixado: anexe no WhatsApp ou e-mail.', 5000);
}

function pdfRecibo(r) {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: 'mm', format: 'a4', compress: true });
  const e = r.emitente;
  const M = 20, L = 210 - 2 * M;
  const verde = [15, 118, 110];
  let y = 24;

  // Cabeçalho
  doc.setFont('helvetica', 'bold'); doc.setFontSize(24); doc.setTextColor(...verde);
  doc.text('RECIBO', M, y + 4);
  doc.setDrawColor(...verde); doc.setLineWidth(0.4);
  doc.roundedRect(210 - M - 62, y - 7, 62, 17, 2, 2);
  doc.setFontSize(10); doc.setTextColor(90);
  doc.text(`Nº ${numRecibo(r.numero)}`, 210 - M - 58, y - 1);
  doc.setFontSize(15); doc.setTextColor(20);
  doc.text(moeda(r.valor).replace(/ /g, ' '), 210 - M - 4, y + 6.5, { align: 'right' });
  y += 16;
  doc.setLineWidth(0.8); doc.line(M, y, 210 - M, y);
  y += 11;

  // Texto principal
  doc.setFont('helvetica', 'normal'); doc.setFontSize(12); doc.setTextColor(20);
  const corpo = doc.splitTextToSize(textoRecibo(r).replace(/ /g, ' '), L);
  doc.text(corpo, M, y, { lineHeightFactor: 1.5 });
  y += corpo.length * 6.4 + 6;

  // Detalhes
  doc.setFontSize(10.5);
  detalhesRecibo(r).forEach(([k, v]) => {
    const linhas = doc.splitTextToSize(String(v), L - 48);
    doc.setTextColor(100); doc.text(k, M, y);
    doc.setTextColor(20); doc.text(linhas, M + 48, y);
    y += linhas.length * 5 + 1.6;
    doc.setDrawColor(225); doc.setLineWidth(0.2); doc.line(M, y - 3.6, 210 - M, y - 3.6);
  });
  y += 6;
  doc.setFontSize(12);
  doc.text('Para clareza, firmo o presente.', M, y);
  y += 9;
  doc.text(localData(r), 210 - M, y, { align: 'right' });
  y += 8;

  // Assinatura (imagem com fundo transparente, encostada na linha)
  const linhaY = y + 30;
  if (S.perfil.assinatura) {
    try {
      const props = doc.getImageProperties(S.perfil.assinatura);
      const maxW = 75, maxH = 28;
      const esc2 = Math.min(maxW / props.width, maxH / props.height);
      const w = props.width * esc2, h = props.height * esc2;
      doc.addImage(S.perfil.assinatura, 'PNG', 105 - w / 2, linhaY - h + 3, w, h);
    } catch (err) { console.error(err); }
  }
  doc.setDrawColor(40); doc.setLineWidth(0.3);
  doc.line(105 - 45, linhaY, 105 + 45, linhaY);
  y = linhaY + 5.5;
  doc.setFont('helvetica', 'bold'); doc.setFontSize(11.5); doc.setTextColor(20);
  doc.text(e.nome, 105, y, { align: 'center' });
  doc.setFont('helvetica', 'normal'); doc.setFontSize(10.5); doc.setTextColor(70);
  y += 5;
  doc.text('Instrumentador(a) cirúrgico(a)', 105, y, { align: 'center' });
  linhasEmitente(e).forEach((l) => { y += 5; doc.text(l, 105, y, { align: 'center' }); });

  // Rodapé com contato
  const contato = [e.telefone, e.email].filter(Boolean).join('   ·   ');
  if (contato) {
    doc.setFontSize(9); doc.setTextColor(130);
    doc.text(contato, 105, 285, { align: 'center' });
  }
  doc.setProperties({ title: `Recibo nº ${numRecibo(r.numero)}`, author: e.nome, creator: 'Instrumentador' });
  return doc.output('blob');
}

/* ---------- RECIBOS ---------- */
let buscaRecibos = '';
function telaRecibos() {
  const termo = buscaRecibos.trim().toLowerCase();
  const lista = [...S.recibos].sort((a, b) => b.numero - a.numero)
    .filter((r) => !termo || [r.paciente, r.tipo, r.pagador, numRecibo(r.numero)].join(' ').toLowerCase().includes(termo));
  let html = `<input class="busca" id="busca-r" type="search" placeholder="Buscar por paciente, nº, cirurgia..." value="${esc(buscaRecibos)}">`;
  if (!S.recibos.length) {
    html += `<div class="vazio"><div class="grande-ic">🧾</div><p>Nenhum recibo emitido ainda.<br>Na Agenda, marque a cirurgia como realizada e toque em <b>Gerar recibo</b>.</p></div>`;
  } else {
    html += lista.map((r) => {
      const c = S.cirurgias.find((x) => x.id === r.cirurgiaId);
      const pago = c && c.pago;
      return `<div class="cartao" data-r="${r.id}" style="cursor:pointer">
        <div style="display:flex;justify-content:space-between;gap:10px">
          <div><b>Nº ${numRecibo(r.numero)}</b> · ${esc(r.paciente)}<div class="linha" style="color:var(--suave);font-size:14px">${esc(r.tipo)} · ${dataBR(r.data)}</div></div>
          <div style="text-align:right"><b>${moeda(r.valor)}</b><div class="etiquetas" style="justify-content:flex-end"><span class="et ${pago ? 'paga' : 'realizada'}">${pago ? 'Paga' : 'A receber'}</span></div></div>
        </div></div>`;
    }).join('');
  }
  $('#tela').innerHTML = html;
  const b = $('#busca-r');
  b.addEventListener('input', () => { buscaRecibos = b.value; const p = b.selectionStart; telaRecibos(); const n = $('#busca-r'); n.focus(); n.setSelectionRange(p, p); });
  $$('[data-r]').forEach((el) => el.addEventListener('click', () => verRecibo(el.dataset.r)));
}

/* ---------- FINANCEIRO ---------- */
let mesFin = hojeISO().slice(0, 7);
function telaFinanceiro() {
  const doMes = S.cirurgias.filter((c) => c.data.startsWith(mesFin));
  const realizadas = doMes.filter((c) => c.status === 'realizada');
  const soma = (l) => l.reduce((t, c) => t + (Number(c.valor) || 0), 0);
  const recebido = soma(realizadas.filter((c) => c.pago));
  const receber = soma(realizadas.filter((c) => !c.pago));
  const previsto = soma(doMes.filter((c) => c.status === 'agendada'));
  const receberTotal = soma(S.cirurgias.filter((c) => c.status === 'realizada' && !c.pago));

  const agrupar = (campo) => {
    const m = {};
    realizadas.forEach((c) => {
      const k = c[campo] || '(não informado)';
      m[k] = m[k] || { qtd: 0, total: 0, falta: 0 };
      m[k].qtd++; m[k].total += Number(c.valor) || 0; if (!c.pago) m[k].falta += Number(c.valor) || 0;
    });
    const linhas = Object.entries(m).sort((a, b) => b[1].total - a[1].total);
    if (!linhas.length) return '<p class="dica">Nenhuma cirurgia realizada neste mês.</p>';
    return `<table class="tabela"><tr><th></th><th class="d">Qtd</th><th class="d">Total</th><th class="d">Falta</th></tr>
      ${linhas.map(([k, v]) => `<tr><td>${esc(k)}</td><td class="d">${v.qtd}</td><td class="d">${moeda(v.total)}</td><td class="d">${v.falta ? moeda(v.falta) : '-'}</td></tr>`).join('')}</table>`;
  };
  const [a, m] = mesFin.split('-').map(Number);
  $('#tela').innerHTML = `
    <div class="cartao" style="display:flex;align-items:center;gap:10px">
      <button class="btn" id="mes-ant" aria-label="Mês anterior">‹</button>
      <div style="flex:1;text-align:center;font-weight:700">${MESES[m - 1][0].toUpperCase() + MESES[m - 1].slice(1)} de ${a}</div>
      <button class="btn" id="mes-prox" aria-label="Próximo mês">›</button>
    </div>
    <div class="numeros">
      <div class="numero verde"><small>Recebido no mês</small><b>${moeda(recebido)}</b></div>
      <div class="numero laranja"><small>A receber do mês</small><b>${moeda(receber)}</b></div>
      <div class="numero"><small>Cirurgias realizadas</small><b>${realizadas.length}</b></div>
      <div class="numero"><small>Agendadas (previsto)</small><b>${moeda(previsto)}</b></div>
    </div>
    <div class="cartao"><small style="color:var(--suave)">Total a receber (todos os meses)</small><div style="font-size:22px;font-weight:700;color:var(--amarelo)">${moeda(receberTotal)}</div></div>
    <div class="secao-titulo">Por cirurgião</div><div class="cartao">${agrupar('cirurgiao')}</div>
    <div class="secao-titulo">Por convênio</div><div class="cartao">${agrupar('convenio')}</div>
    <button class="btn grande" id="csv">📊 Exportar planilha do mês (para o contador / IR)</button>`;
  const mudar = (d) => { const dt = new Date(a, m - 1 + d, 1); mesFin = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`; telaFinanceiro(); };
  $('#mes-ant').onclick = () => mudar(-1);
  $('#mes-prox').onclick = () => mudar(1);
  $('#csv').onclick = () => exportarCSV(doMes);
}

function exportarCSV(lista) {
  const col = ['Data', 'Hora', 'Paciente', 'Cirurgia', 'Hospital', 'Cirurgião', 'Convênio', 'Valor', 'Situação', 'Pago em', 'Recibo nº'];
  const q = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const linhas = [...lista].sort((x, y) => x.data.localeCompare(y.data)).map((c) => {
    const r = reciboDe(c);
    return [dataBR(c.data), c.hora, c.paciente, c.tipo, c.hospital, c.cirurgiao, c.convenio,
      (Number(c.valor) || 0).toFixed(2).replace('.', ','), statusDe(c).txt, dataBR(c.pagoEm), r ? numRecibo(r.numero) : ''].map(q).join(';');
  });
  const csv = '﻿' + [col.map(q).join(';'), ...linhas].join('\r\n');
  baixarArquivo(new Blob([csv], { type: 'text/csv;charset=utf-8' }), `cirurgias-${mesFin}.csv`);
  avisar('Planilha baixada (abre no Excel ou Planilhas Google).');
}

/* ---------- EQUIPE ---------- */
let buscaEquipe = '';
function telaEquipe() {
  const termo = buscaEquipe.trim().toLowerCase();
  const lista = [...S.equipe].sort((a, b) => a.nome.localeCompare(b.nome))
    .filter((m) => !termo || [m.nome, m.funcao, m.fios, m.preferencias].join(' ').toLowerCase().includes(termo));
  let html = `<input class="busca" id="busca-e" type="search" placeholder="Buscar nome, função, fio..." value="${esc(buscaEquipe)}">`;
  if (!S.equipe.length) {
    html += `<div class="vazio"><div class="grande-ic">👥</div><p>Cadastre os cirurgiões e a equipe com quem você trabalha:<br>tamanho de luva, fios preferidos, alergias e manias de cada um.<br><br>Toque em <b>+ Membro</b>.</p></div>`;
  } else {
    html += `<div class="secao-titulo" style="margin-top:4px">Equipes prontas</div>
      ${S.equipesProntas.map((q) => {
        const ms = q.membros.map((id) => S.equipe.find((m) => m.id === id)).filter(Boolean);
        return `<div class="cartao" data-q="${q.id}" style="cursor:pointer"><b>👥 ${esc(q.nome)}</b>
          <div class="linha" style="color:var(--suave);font-size:14px;margin-top:4px">${ms.map((m) => esc(m.nome) + (m.funcao ? ` (${esc(m.funcao)})` : '')).join(' · ') || 'Ninguém marcado'}</div></div>`;
      }).join('') || '<p class="dica" style="margin:0 4px 8px">Monte equipes completas, ex.: "Cesariana" (com pediatra) e "Sem pediatra". Na cirurgia, um toque marca todo mundo.</p>'}
      <button class="btn" id="nova-pronta" style="margin-bottom:6px">+ Nova equipe pronta</button>
      <div class="secao-titulo">Pessoas</div>`;
    html += lista.map((m) => `
      <div class="cartao" data-m="${m.id}" style="cursor:pointer">
        <div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start">
          <div><b style="font-size:16px">${esc(m.nome)}</b>${m.funcao ? `<div class="linha" style="color:var(--suave);font-size:14px">${esc(m.funcao)}</div>` : ''}</div>
          ${m.luva ? `<div class="luva">🧤 ${esc(m.luva)}</div>` : ''}
        </div>
        ${m.alergias ? `<div class="alergia">⚠️ Alergia: ${esc(m.alergias)}</div>` : ''}
        ${m.fios ? `<div class="linha" style="font-size:14px;margin-top:6px"><b>Fios:</b> ${esc(m.fios).replace(/\n/g, ' · ')}</div>` : ''}
        ${m.preferencias ? `<div class="linha" style="font-size:14px;margin-top:4px;color:var(--suave)">${esc(m.preferencias).replace(/\n/g, ' · ')}</div>` : ''}
      </div>`).join('') || '<div class="vazio">Ninguém encontrado.</div>';
  }
  $('#tela').innerHTML = html;
  const b = $('#busca-e');
  b.addEventListener('input', () => { buscaEquipe = b.value; const p = b.selectionStart; telaEquipe(); const n = $('#busca-e'); n.focus(); n.setSelectionRange(p, p); });
  $$('[data-m]').forEach((el) => el.addEventListener('click', () => formMembro(S.equipe.find((m) => m.id === el.dataset.m))));
  $$('[data-q]').forEach((el) => el.addEventListener('click', () => formPronta(S.equipesProntas.find((q) => q.id === el.dataset.q))));
  const np = $('#nova-pronta'); if (np) np.onclick = () => formPronta();
}

function formPronta(q) {
  const novo = !q;
  q = q || { id: uid(), nome: '', membros: [] };
  const porFuncao = {};
  S.equipe.forEach((m) => { (porFuncao[m.funcao || 'Outros'] = porFuncao[m.funcao || 'Outros'] || []).push(m); });
  abrirModal(`
    <div class="folha-topo"><h2>${novo ? 'Nova equipe pronta' : 'Editar equipe pronta'}</h2><button class="fechar" data-fechar>×</button></div>
    <form id="f-pronta" autocomplete="off">
      <div class="campo"><label>Nome da equipe</label><input name="nome" required value="${esc(q.nome)}" placeholder="Ex.: Cesariana Dr. Ricardo (com pediatra)"></div>
      <label style="font-weight:600;font-size:14px">Quem faz parte <small style="font-weight:400;color:var(--suave)">(toque para marcar)</small></label>
      ${Object.entries(porFuncao).map(([fn, ms]) => `<div class="dica" style="margin:10px 0 4px">${esc(fn)}</div>
        <div class="chips" style="flex-wrap:wrap">${ms.map((m) => `<button type="button" class="chip ${q.membros.includes(m.id) ? 'ativa' : ''}" data-membro="${m.id}">${esc(m.nome)}</button>`).join('')}</div>`).join('')}
      <button class="btn prim grande" type="submit" style="margin-top:14px">Salvar equipe</button>
      ${novo ? '' : '<button class="btn perigo grande" type="button" id="excluir-q" style="margin-top:10px">Excluir equipe pronta</button>'}
    </form>`, (f) => {
    $$('[data-membro]', f).forEach((b) => b.onclick = () => b.classList.toggle('ativa'));
    $('#f-pronta', f).addEventListener('submit', (e) => {
      e.preventDefault();
      q.nome = e.target.nome.value.trim();
      q.membros = lerChipsEquipe(f);
      if (!q.membros.length) return avisar('Marque pelo menos uma pessoa.');
      if (novo) S.equipesProntas.push(q);
      salvar(); fecharModal(); avisar('Equipe pronta salva.'); irPara('equipe');
    });
    const ex = $('#excluir-q', f);
    if (ex) ex.onclick = () => { S.equipesProntas = S.equipesProntas.filter((x) => x.id !== q.id); salvar(); fecharModal(); avisar('Excluída.'); irPara('equipe'); };
  });
}

function formMembro(m) {
  const novo = !m;
  m = m || { id: uid() };
  abrirModal(`
    <div class="folha-topo"><h2>${novo ? 'Novo membro da equipe' : 'Editar membro'}</h2><button class="fechar" data-fechar>×</button></div>
    <form id="f-memb" autocomplete="off">
      <div class="campo"><label>Nome</label><input name="nome" required value="${esc(m.nome)}" placeholder="Ex.: Dr. Ricardo Lima"></div>
      <div class="dupla">
        <div class="campo"><label>Função</label><input name="funcao" list="dl-func" value="${esc(m.funcao)}" placeholder="Cirurgião">
          <datalist id="dl-func">${FUNCOES.map((x) => `<option value="${x}">`).join('')}</datalist></div>
        <div class="campo"><label>Tamanho de luva</label><input name="luva" list="dl-luva" inputmode="decimal" value="${esc(m.luva)}" placeholder="7.5">
          <datalist id="dl-luva">${LUVAS.map((x) => `<option value="${x}">`).join('')}</datalist></div>
      </div>
      <div class="campo"><label>Alergias <small>(ex.: látex, iodo)</small></label><input name="alergias" value="${esc(m.alergias)}"></div>
      <div class="campo"><label>Fios cirúrgicos preferidos <small>(um por linha)</small></label>
        <textarea name="fios" rows="4" placeholder="Ex.:&#10;Vicryl 2-0 para aponeurose&#10;Nylon 4-0 para pele&#10;Monocryl 3-0 intradérmico">${esc(m.fios)}</textarea></div>
      <div class="campo"><label>Outras preferências <small>(instrumentais, posição, campo, luz, música...)</small></label>
        <textarea name="preferencias" rows="3" placeholder="Ex.: Gosta da pinça Adson sem dente; bisturi lâmina 15; usa lupa">${esc(m.preferencias)}</textarea></div>
      <div class="campo"><label>Telefone <small>(opcional)</small></label><input name="telefone" type="tel" inputmode="tel" value="${esc(m.telefone)}"></div>
      <button class="btn prim grande" type="submit">Salvar</button>
      ${novo ? '' : '<button class="btn perigo grande" type="button" id="excluir-memb" style="margin-top:10px">Excluir da equipe</button>'}
    </form>`, (f) => {
    $('#f-memb', f).addEventListener('submit', (e) => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(e.target));
      Object.keys(d).forEach((k) => { m[k] = String(d[k] || '').trim(); });
      m.luva = m.luva.replace(',', '.');
      if (novo) S.equipe.push(m);
      salvar(); fecharModal(); avisar('Salvo.'); irPara(abaAtual === 'equipe' ? 'equipe' : abaAtual);
    });
    const ex = $('#excluir-memb', f);
    if (ex) ex.onclick = async () => {
      if (await perguntar(`Excluir <b>${esc(m.nome)}</b> da equipe?`, 'Excluir', true)) {
        S.equipe = S.equipe.filter((x) => x.id !== m.id);
        S.cirurgias.forEach((c) => { if (c.equipe) c.equipe = c.equipe.filter((id) => id !== m.id); });
        S.modelos.forEach((c) => { if (c.equipe) c.equipe = c.equipe.filter((id) => id !== m.id); });
        S.equipesProntas.forEach((q) => { q.membros = q.membros.filter((id) => id !== m.id); });
        salvar(); avisar('Excluído.'); irPara('equipe');
      }
    };
  });
}

/* Ficha para conferir antes da cirurgia: luvas, fios e preferências de cada um da equipe. */
function fichaEquipe(c) {
  const membros = membrosDe(c);
  const todosFios = membros.flatMap((m) => String(m.fios || '').split('\n').map((x) => x.trim()).filter(Boolean));
  abrirModal(`
    <div class="folha-topo"><h2>Preparar cirurgia</h2><button class="fechar" data-fechar>×</button></div>
    <p class="dica" style="margin-top:0">${esc(c.tipo || 'Cirurgia')} · ${dataBR(c.data)}${c.hora ? ' às ' + esc(c.hora) : ''}${c.hospital ? ' · ' + esc(c.hospital) : ''}</p>
    ${caixasDe(c).map((cx) => `<div class="cartao"><b>🧰 ${esc(cx.nome)}</b> <small style="color:var(--suave)">(${pecas(cx)} peças)</small>
      <button class="btn" style="float:right;padding:5px 10px" data-conferir="${cx.id}">Conferir</button></div>`).join('')}
    ${membros.length ? `<div class="cartao">
      <b>🧤 Luvas</b>
      <table class="tabela" style="margin-top:6px">${membros.map((m) => `<tr><td>${esc(m.nome)}<br><small style="color:var(--suave)">${esc(m.funcao || '')}</small></td><td class="d"><b>${esc(m.luva || '-')}</b>${/l[áa]tex/i.test(m.alergias || '') ? '<br><small style="color:var(--vermelho)">sem látex</small>' : ''}</td></tr>`).join('')}</table>
    </div>` : ''}
    ${membros.some((m) => m.alergias) ? `<div class="alergia" style="margin-bottom:12px">⚠️ ${membros.filter((m) => m.alergias).map((m) => `${esc(m.nome)}: ${esc(m.alergias)}`).join('<br>⚠️ ')}</div>` : ''}
    ${todosFios.length ? `<div class="cartao"><b>🧵 Fios para separar</b>
      <div style="margin-top:6px">${todosFios.map((x, i) => `<label style="display:flex;gap:10px;align-items:center;padding:6px 0;border-bottom:1px solid #eef2f2"><input type="checkbox" style="width:20px;height:20px"> ${esc(x)}</label>`).join('')}</div></div>` : ''}
    ${membros.filter((m) => m.preferencias).map((m) => `<div class="cartao"><b>${esc(m.nome)}</b><div style="white-space:pre-line;margin-top:4px;font-size:15px">${esc(m.preferencias)}</div></div>`).join('')}
    <p class="dica">Para mudar alguma preferência, edite a pessoa na aba Equipe; para mudar uma caixa, use a aba Caixas.</p>`, (f) => {
    $$('[data-conferir]', f).forEach((b) => b.onclick = () => conferirCaixa(S.caixas.find((x) => x.id === b.dataset.conferir), () => fichaEquipe(c)));
  });
}

/* ---------- FIOS (educativo) ---------- */
let buscaFios = '';
function telaFios() {
  const F = window.GUIA_FIOS || { secoes: [] };
  const termo = normal(buscaFios.trim());
  let html = `<input class="busca" id="busca-f" type="search" placeholder="Buscar (ex.: Vicryl, pele, 3-0, agulha)" value="${esc(buscaFios)}">
    <p class="dica" style="margin:0 4px 10px">${esc(F.intro)}</p>`;
  let achou = 0;
  F.secoes.forEach((sec, si) => {
    const itens = sec.itens.filter(([t, d]) => !termo || normal(t + ' ' + d + ' ' + sec.titulo).includes(termo));
    if (!itens.length) return;
    achou += itens.length;
    html += `<details class="cartao" ${termo || si === 0 ? 'open' : ''} style="padding:12px 14px">
      <summary style="font-weight:700;font-size:16px;cursor:pointer">${esc(sec.titulo)}</summary>
      ${itens.map(([t, d]) => `<div style="padding:10px 0;border-bottom:1px solid #eef2f2"><b style="color:var(--verde-escuro)">${esc(t)}</b><p style="margin:4px 0 0;font-size:15px;line-height:1.5">${esc(d)}</p></div>`).join('')}
    </details>`;
  });
  if (!achou) html += '<div class="vazio">Nada encontrado.</div>';
  $('#tela').innerHTML = html;
  const b = $('#busca-f');
  b.addEventListener('input', () => { buscaFios = b.value; const p = b.selectionStart; telaFios(); const n = $('#busca-f'); n.focus(); n.setSelectionRange(p, p); });
}

/* ---------- CAIXAS DE INSTRUMENTAIS ---------- */
let buscaCaixas = '';
let modoCaixas = 'caixas';
const normal = (t) => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
function guiaPara(nomeItem) {
  const n = normal(nomeItem);
  let melhor = null, tam = 0;
  (window.GUIA_INSTR || []).forEach((g) => {
    [g.nome, ...(g.alias || [])].forEach((a) => {
      const x = normal(a);
      if (x.length > tam && (n.includes(x) || x.includes(n))) { melhor = g; tam = x.length; }
    });
  });
  return melhor;
}
const fotoDe = (g) => (window.FOTOS_INSTR || {})[g.nome];
function telaCreditosFotos() {
  const F = window.FOTOS_INSTR || {};
  abrirModal(`
    <div class="folha-topo"><h2>Créditos das fotos</h2><button class="fechar" data-fechar>×</button></div>
    <p class="dica" style="margin-top:0">Fotos do Wikimedia Commons, usadas conforme a licença de cada uma. As fotos foram reduzidas de tamanho para caber no app.</p>
    <div class="cartao">${Object.entries(F).map(([n, f]) => `<div style="padding:8px 0;border-bottom:1px solid #eef2f2;font-size:14px"><b>${esc(n)}</b><br>
      ${esc(f.autor || 'Autor desconhecido')} · ${esc(f.licenca)}<br><a href="${esc(f.pagina)}" target="_blank" rel="noopener" style="color:var(--verde);word-break:break-all">${esc(f.pagina)}</a></div>`).join('')}</div>`);
}
function verGuia(g, voltar) {
  const grupo = (window.GUIA_GRUPOS || []).find((x) => x.id === g.g) || {};
  const foto = fotoDe(g);
  const nas = S.caixas.filter((cx) => cx.itens.some((i) => guiaPara(i.nome) === g));
  abrirModal(`
    <div class="folha-topo"><h2>${esc(g.nome)}</h2><button class="fechar" data-fechar>×</button></div>
    ${foto ? `<figure style="margin:0 0 10px"><img src="${foto.arq}" alt="${esc(g.nome)}" style="width:100%;max-height:260px;object-fit:contain;background:#fff;border-radius:12px">
      <figcaption class="dica" style="margin-top:4px;font-size:11px">Foto: ${esc(foto.autor || 'Wikimedia Commons')} · ${esc(foto.licenca)} · Wikimedia Commons</figcaption></figure>` : ''}
    <span class="et" style="background:${grupo.cor}1a;color:${grupo.cor}">${esc(grupo.nome || '')}</span>
    <div class="cartao" style="margin-top:12px"><b>Para que serve</b><p style="margin:4px 0 0">${esc(g.serve)}</p></div>
    <div class="cartao"><b>Como usar</b><p style="margin:4px 0 0">${esc(g.uso)}</p></div>
    ${g.passar && g.passar !== '-' ? `<div class="cartao"><b>Como passar ao cirurgião</b><p style="margin:4px 0 0">${esc(g.passar)}</p></div>` : ''}
    ${nas.length ? `<p class="dica">Está nas suas caixas: ${nas.map((c) => esc(c.nome)).join(', ')}</p>` : ''}
    ${voltar ? '<button class="btn grande" id="g-voltar">‹ Voltar</button>' : ''}
    <p class="dica">Conteúdo educativo. Siga sempre a orientação do cirurgião e o protocolo do hospital.</p>`, (f) => {
    const v = $('#g-voltar', f); if (v) v.onclick = voltar;
  });
}
function telaGuia() {
  const termo = normal(buscaCaixas.trim());
  const lista = (window.GUIA_INSTR || []).filter((g) => !termo || normal([g.nome, ...(g.alias || []), g.serve].join(' ')).includes(termo));
  let html = segmentoCaixas() + `<input class="busca" id="busca-cx" type="search" placeholder="Buscar instrumental (ex.: Kelly, afastador)" value="${esc(buscaCaixas)}">`;
  (window.GUIA_GRUPOS || []).forEach((gr) => {
    const itens = lista.filter((g) => g.g === gr.id);
    if (!itens.length) return;
    html += `<div class="secao-titulo" style="color:${gr.cor}">${esc(gr.nome)}</div>
      ${termo ? '' : `<p class="dica" style="margin:-4px 4px 8px">${esc(gr.dica)}</p>`}
      <div class="cartao" style="padding:4px 14px">${itens.map((g) => `<div data-g="${esc(g.nome)}" style="padding:11px 0;border-bottom:1px solid #eef2f2;cursor:pointer;display:flex;justify-content:space-between;gap:10px;align-items:center">
        ${fotoDe(g) ? `<img src="${fotoDe(g).arq}" alt="" loading="lazy" style="width:56px;height:56px;object-fit:contain;background:#fff;border:1px solid #eef2f2;border-radius:10px;flex:none">` : '<div style="width:56px;height:56px;border-radius:10px;background:#eef2f2;flex:none;display:flex;align-items:center;justify-content:center;color:var(--suave);font-size:11px;text-align:center">sem foto</div>'}
        <div style="flex:1"><b>${esc(g.nome)}</b><div class="dica" style="margin:2px 0 0">${esc(g.serve.split('.')[0])}.</div></div><span style="color:var(--suave);font-size:20px">›</span></div>`).join('')}</div>`;
  });
  if (!lista.length) html += '<div class="vazio">Nada encontrado no guia.</div>';
  html += '<p class="dica" style="text-align:center">Conteúdo educativo geral. Os nomes podem variar entre hospitais e fabricantes.<br><a href="#" id="creditos" style="color:var(--verde)">Créditos das fotos</a></p>';
  $('#tela').innerHTML = html;
  ligarSegmentoCaixas();
  $('#creditos').onclick = (e) => { e.preventDefault(); telaCreditosFotos(); };
  const b = $('#busca-cx');
  b.addEventListener('input', () => { buscaCaixas = b.value; const p = b.selectionStart; telaGuia(); const n = $('#busca-cx'); n.focus(); n.setSelectionRange(p, p); });
  $$('[data-g]').forEach((el) => el.onclick = () => verGuia(window.GUIA_INSTR.find((g) => g.nome === el.dataset.g)));
}
const segmentoCaixas = () => `<div class="tabs"><button data-seg="caixas" class="${modoCaixas === 'caixas' ? 'ativa' : ''}">🧰 Minhas caixas</button><button data-seg="guia" class="${modoCaixas === 'guia' ? 'ativa' : ''}">📖 Guia de instrumentais</button></div>`;
function ligarSegmentoCaixas() { $$('[data-seg]').forEach((b) => b.onclick = () => { modoCaixas = b.dataset.seg; buscaCaixas = ''; telaCaixas(); }); }

function telaCaixas() {
  if (modoCaixas === 'guia') return telaGuia();
  const termo = buscaCaixas.trim().toLowerCase();
  const lista = S.caixas.filter((cx) => !termo || cx.nome.toLowerCase().includes(termo) || cx.itens.some((i) => i.nome.toLowerCase().includes(termo)));
  let html = segmentoCaixas() + `<input class="busca" id="busca-cx" type="search" placeholder="Buscar caixa ou instrumental (ex.: Allis)" value="${esc(buscaCaixas)}">`;
  if (!S.caixas.length) html += `<div class="vazio"><div class="grande-ic">🧰</div><p>Nenhuma caixa ainda. Toque em <b>+ Caixa</b>.</p></div>`;
  else if (!lista.length) html += '<div class="vazio">Nada encontrado.</div>';
  html += lista.map((cx) => {
    const achados = termo ? cx.itens.filter((i) => i.nome.toLowerCase().includes(termo)) : [];
    return `<div class="cartao" data-cx="${cx.id}" style="cursor:pointer">
      <div style="display:flex;justify-content:space-between;gap:10px;align-items:center">
        <div><b style="font-size:16px">🧰 ${esc(cx.nome)}</b><div class="dica" style="margin:2px 0 0">${cx.itens.length} tipos · ${pecas(cx)} peças</div></div>
        <span style="color:var(--suave);font-size:22px">›</span>
      </div>
      ${achados.length ? `<div class="dica" style="margin-top:6px;color:var(--verde)">Tem: ${achados.map((i) => `${i.qtd}× ${esc(i.nome)}`).join(' · ')}</div>` : ''}
    </div>`;
  }).join('');
  html += `<p class="dica" style="text-align:center">As caixas que vêm no app são exemplos de composição comum. Ajuste cada uma conforme a lista do seu hospital.</p>`;
  $('#tela').innerHTML = html;
  ligarSegmentoCaixas();
  const b = $('#busca-cx');
  b.addEventListener('input', () => { buscaCaixas = b.value; const p = b.selectionStart; telaCaixas(); const n = $('#busca-cx'); n.focus(); n.setSelectionRange(p, p); });
  $$('[data-cx]').forEach((el) => el.addEventListener('click', () => verCaixa(S.caixas.find((x) => x.id === el.dataset.cx))));
}

function verCaixa(cx) {
  abrirModal(`
    <div class="folha-topo"><h2>🧰 ${esc(cx.nome)}</h2><button class="fechar" data-fechar>×</button></div>
    ${cx.obs ? `<p class="dica" style="margin-top:0">${esc(cx.obs)}</p>` : ''}
    <p class="dica" style="margin-top:0">Toque num instrumental com ⓘ para ver para que serve e como usar.</p>
    <div class="cartao"><table class="tabela">
      <tr><th>Instrumental</th><th class="d">Qtd</th></tr>
      ${cx.itens.map((i, k) => `<tr ${guiaPara(i.nome) ? `data-gi="${k}" style="cursor:pointer"` : ''}><td>${esc(i.nome)}${guiaPara(i.nome) ? ' <span style="color:var(--verde)">ⓘ</span>' : ''}</td><td class="d"><b>${esc(i.qtd)}</b></td></tr>`).join('')}
      <tr><td><b>Total de peças</b></td><td class="d"><b>${pecas(cx)}</b></td></tr>
    </table></div>
    <div style="display:grid;gap:10px">
      <button class="btn prim grande" id="cx-conf">✅ Conferir caixa (marcar peça por peça)</button>
      <div class="dupla"><button class="btn grande" id="cx-edit">Editar</button><button class="btn grande" id="cx-dup">Duplicar</button></div>
    </div>`, (f) => {
    $('#cx-conf', f).onclick = () => conferirCaixa(cx, () => verCaixa(cx));
    $$('[data-gi]', f).forEach((tr) => tr.onclick = () => verGuia(guiaPara(cx.itens[tr.dataset.gi].nome), () => verCaixa(cx)));
    $('#cx-edit', f).onclick = () => formCaixa(cx);
    $('#cx-dup', f).onclick = () => {
      const nova = { id: uid(), nome: cx.nome + ' (cópia)', obs: cx.obs, itens: cx.itens.map((i) => ({ ...i })) };
      S.caixas.push(nova); salvar(); formCaixa(nova);
    };
  });
}

function conferirCaixa(cx, voltar) {
  abrirModal(`
    <div class="folha-topo"><h2>Conferir: ${esc(cx.nome)}</h2><button class="fechar" data-fechar>×</button></div>
    <div class="cartao" style="position:sticky;top:-16px;z-index:2;display:flex;justify-content:space-between;align-items:center">
      <b id="cont">0 de ${cx.itens.length} conferidos</b><button class="btn" id="voltar">‹ Voltar</button></div>
    <div class="cartao">${cx.itens.map((i, k) => `<label style="display:flex;gap:12px;align-items:center;padding:9px 0;border-bottom:1px solid #eef2f2;font-size:15px">
      <input type="checkbox" data-k="${k}" style="width:22px;height:22px;flex:none"><span style="flex:1">${esc(i.nome)}</span><b>${esc(i.qtd)}</b></label>`).join('')}</div>`, (f) => {
    const atualizar = () => {
      const n = $$('input[data-k]:checked', f).length;
      $('#cont', f).textContent = n === cx.itens.length ? '✅ Caixa completa!' : `${n} de ${cx.itens.length} conferidos`;
    };
    $$('input[data-k]', f).forEach((i) => i.onchange = atualizar);
    $('#voltar', f).onclick = voltar;
  });
}

function formCaixa(cx) {
  const nova = !cx;
  cx = cx || { id: uid(), nome: '', obs: '', itens: [{ nome: '', qtd: 1 }] };
  const itens = cx.itens.map((i) => ({ ...i }));
  abrirModal(`
    <div class="folha-topo"><h2>${nova ? 'Nova caixa' : 'Editar caixa'}</h2><button class="fechar" data-fechar>×</button></div>
    <form id="f-cx" autocomplete="off">
      <div class="campo"><label>Nome da caixa</label><input name="nome" required value="${esc(cx.nome)}" placeholder="Ex.: Caixa de cesariana"></div>
      <div class="campo"><label>Observação <small>(opcional)</small></label><input name="obs" value="${esc(cx.obs)}"></div>
      <label style="font-weight:600;font-size:14px">Instrumentais <small style="font-weight:400;color:var(--suave)">(quantidade e nome)</small></label>
      <div id="itens" style="margin-top:6px"></div>
      <button class="btn" type="button" id="add-item">+ Adicionar instrumental</button>
      <button class="btn prim grande" type="submit" style="margin-top:14px">Salvar caixa</button>
      ${nova ? '' : '<button class="btn perigo grande" type="button" id="excluir-cx" style="margin-top:10px">Excluir caixa</button>'}
    </form>`, (f) => {
    const desenhar = () => {
      $('#itens', f).innerHTML = itens.map((i, k) => `<div style="display:grid;grid-template-columns:58px 1fr 36px;gap:8px;margin-bottom:8px">
        <input data-k="${k}" data-c="qtd" type="number" min="1" inputmode="numeric" value="${esc(i.qtd)}" style="padding:9px 6px;border:1px solid var(--borda);border-radius:9px;text-align:center">
        <input data-k="${k}" data-c="nome" list="dl-instr" value="${esc(i.nome)}" placeholder="Ex.: Pinça Kelly curva" style="padding:9px 10px;border:1px solid var(--borda);border-radius:9px">
        <button type="button" data-del="${k}" style="border:0;background:#fde8e6;color:var(--vermelho);border-radius:9px;font-size:18px">×</button></div>`).join('')
        + `<datalist id="dl-instr">${[...new Set(S.caixas.flatMap((x) => x.itens.map((i) => i.nome)))].sort().map((n) => `<option value="${esc(n)}">`).join('')}</datalist>`;
      $$('#itens input', f).forEach((inp) => inp.oninput = () => { itens[inp.dataset.k][inp.dataset.c] = inp.dataset.c === 'qtd' ? (parseInt(inp.value, 10) || 1) : inp.value; });
      $$('#itens [data-del]', f).forEach((b) => b.onclick = () => { itens.splice(Number(b.dataset.del), 1); desenhar(); });
    };
    desenhar();
    $('#add-item', f).onclick = () => { itens.push({ nome: '', qtd: 1 }); desenhar(); $$('#itens input[data-c="nome"]', f).pop().focus(); };
    $('#f-cx', f).addEventListener('submit', (e) => {
      e.preventDefault();
      cx.nome = e.target.nome.value.trim(); cx.obs = e.target.obs.value.trim();
      cx.itens = itens.filter((i) => String(i.nome).trim()).map((i) => ({ nome: String(i.nome).trim(), qtd: parseInt(i.qtd, 10) || 1 }));
      if (!cx.itens.length) return avisar('Coloque pelo menos um instrumental.');
      if (nova) S.caixas.push(cx);
      salvar(); fecharModal(); avisar('Caixa salva.'); irPara('caixas');
    });
    const ex = $('#excluir-cx', f);
    if (ex) ex.onclick = async () => {
      if (await perguntar(`Excluir a <b>${esc(cx.nome)}</b>?`, 'Excluir', true)) {
        S.caixas = S.caixas.filter((x) => x.id !== cx.id);
        [...S.cirurgias, ...S.modelos].forEach((c) => { if (c.caixas) c.caixas = c.caixas.filter((id) => id !== cx.id); });
        salvar(); avisar('Caixa excluída.'); irPara('caixas');
      }
    };
  });
}

/* ---------- MODELOS ---------- */
function formModelo(m) {
  const novo = !m;
  m = m || { id: uid(), nome: '' };
  const dl = (id, itens) => `<datalist id="${id}">${itens.map((i) => `<option value="${esc(i)}">`).join('')}</datalist>`;
  const tipos = [...new Set([...S.precos.map((p) => p.tipo), ...opcoesLista('tipo')])].filter(Boolean);
  abrirModal(`
    <div class="folha-topo"><h2>${novo ? 'Novo modelo' : 'Editar modelo'}</h2><button class="fechar" data-fechar>×</button></div>
    <form id="f-mod" autocomplete="off">
      <div class="campo"><label>Nome do modelo <small>(se vazio, uso o tipo e o hospital)</small></label><input name="nome" value="${esc(m.nome)}" placeholder="Ex.: Vídeo Dr. Ricardo - Santa Clara"></div>
      <div class="campo"><label>Tipo de cirurgia</label><input name="tipo" list="dl-mt" value="${esc(m.tipo)}">${dl('dl-mt', tipos)}</div>
      <div class="campo"><label>Hospital</label><input name="hospital" list="dl-mh" value="${esc(m.hospital)}">${dl('dl-mh', [...new Set([...S.hospitais.map((h) => h.nome), ...opcoesLista('hospital')])])}</div>
      <div class="campo"><label>Cirurgião</label><input name="cirurgiao" list="dl-mc" value="${esc(m.cirurgiao)}">${dl('dl-mc', [...new Set([...S.equipe.filter((x) => /cirurgi/i.test(x.funcao || '')).map((x) => x.nome), ...opcoesLista('cirurgiao')])])}</div>
      <div class="campo"><label>Equipe <small>(toque para marcar)</small></label>${chipsEquipe(m.equipe || [])}</div>
      <div class="campo"><label>Caixas de instrumentais</label>${chipsCaixas(m.caixas || [])}</div>
      <div class="dupla">
        <div class="campo"><label>Convênio</label><input name="convenio" list="dl-mv" value="${esc(m.convenio)}">${dl('dl-mv', opcoesLista('convenio'))}</div>
        <div class="campo"><label>Valor (R$)</label><input name="valor" inputmode="decimal" value="${valorCampo(m.valor)}"></div>
      </div>
      <div class="campo"><label>Hora de costume <small>(opcional)</small></label><input type="time" name="hora" value="${esc(m.hora)}"></div>
      <div class="campo"><label>Quem paga <small>(opcional)</small></label><input name="pagador" value="${esc(m.pagador)}"></div>
      <div class="campo"><label>CPF ou CNPJ de quem paga <small>(opcional)</small></label><input name="pagadorDoc" inputmode="numeric" value="${esc(m.pagadorDoc)}"></div>
      <button class="btn prim grande" type="submit">Salvar modelo</button>
      ${novo ? '' : '<button class="btn perigo grande" type="button" id="excluir-m" style="margin-top:10px">Excluir modelo</button>'}
    </form>`, (f) => {
    const form = $('#f-mod', f);
    ligarChipsEquipe(f);
    ligarChipsCaixas(f);
    form.tipo.addEventListener('change', () => {
      const p = S.precos.find((x) => x.tipo.toLowerCase() === form.tipo.value.trim().toLowerCase());
      if (p && p.valor && !lerValor(form.valor.value)) form.valor.value = valorCampo(p.valor);
    });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(form));
      CAMPOS_MODELO.forEach((k) => { m[k] = k === 'valor' ? lerValor(d.valor) : String(d[k] || '').trim(); });
      m.equipe = lerChipsEquipe(f);
      m.caixas = lerChipsCaixas(f);
      m.nome = d.nome.trim() || [m.tipo, m.hospital].filter(Boolean).join(' · ') || 'Modelo';
      if (novo) S.modelos.push(m);
      aprenderHospital(m.hospital);
      salvar(); fecharModal(); avisar('Modelo salvo.'); irPara('ajustes');
    });
    const ex = $('#excluir-m', f);
    if (ex) ex.onclick = () => { S.modelos = S.modelos.filter((x) => x.id !== m.id); salvar(); fecharModal(); avisar('Modelo excluído.'); irPara('ajustes'); };
  });
}

/* ---------- AJUSTES ---------- */
function telaAjustes() {
  const p = S.perfil;
  $('#tela').innerHTML = `
    <div class="secao-titulo">Meus dados (saem no recibo)</div>
    <form class="cartao" id="f-perfil" autocomplete="off">
      <div class="campo"><label>Nome completo</label><input name="nome" value="${esc(p.nome)}" placeholder="Como deve sair no recibo"></div>
      <div class="campo"><label>CPF <small>(opcional)</small></label><input name="cpf" inputmode="numeric" value="${esc(p.cpf)}" placeholder="000.000.000-00"></div>
      <div class="dupla">
        <div class="campo"><label>Nº COREN <small>(opcional)</small></label><input name="coren" value="${esc(p.coren)}" placeholder="Ex.: SP-123456"></div>
        <div class="campo"><label>Nº RINIC <small>(opcional)</small></label><input name="rinic" value="${esc(p.rinic)}"></div>
      </div>
      <div class="campo"><label>Cidade <small>(sai na data do recibo)</small></label><input name="cidade" value="${esc(p.cidade)}" placeholder="Ex.: São Paulo"></div>
      <div class="dupla">
        <div class="campo"><label>Telefone <small>(opcional)</small></label><input name="telefone" inputmode="tel" value="${esc(p.telefone)}"></div>
        <div class="campo"><label>E-mail <small>(opcional)</small></label><input name="email" type="email" value="${esc(p.email)}"></div>
      </div>
      <p class="dica">Campos opcionais em branco simplesmente não aparecem no recibo.</p>
      <button class="btn prim grande" type="submit">Salvar meus dados</button>
    </form>

    <div class="secao-titulo">Minha assinatura (obrigatória)</div>
    <div class="cartao">
      ${p.assinatura
        ? `<div class="xadrez"><img src="${p.assinatura}" alt="Sua assinatura"></div><p class="dica">É assim que ela sai em todos os recibos.</p>
           <button class="btn grande" id="trocar-ass" style="margin-top:8px">Trocar assinatura</button>`
        : `<div class="alerta">Sem assinatura o app não gera recibo. Tire uma foto da sua assinatura num papel branco ou desenhe com o dedo.</div>
           <button class="btn prim grande" id="trocar-ass">✍️ Cadastrar assinatura</button>`}
    </div>

    <div class="secao-titulo">Modelos prontos</div>
    <div class="cartao">
      <p class="dica" style="margin:0 0 10px">Guarde as cirurgias que se repetem (tipo, hospital, cirurgião, convênio e valor). Na hora de agendar, toque no modelo e preencha só o paciente.</p>
      <div id="modelos"></div>
      <button class="btn" id="add-modelo">+ Novo modelo</button>
    </div>

    <div class="secao-titulo">Meus hospitais</div>
    <div class="cartao">
      <p class="dica" style="margin:0 0 10px">O endereço aparece na agenda (com atalho para o mapa), no lembrete e no recibo.</p>
      <div id="hospitais"></div>
      <button class="btn" id="add-hosp">+ Adicionar hospital</button>
      <button class="btn prim" id="salvar-hosp">Salvar hospitais</button>
    </div>

    <div class="secao-titulo">Tabela de preços por cirurgia</div>
    <div class="cartao">
      <p class="dica" style="margin:0 0 10px">Ao escolher o tipo de cirurgia, o valor já vem preenchido.</p>
      <div id="precos"></div>
      <button class="btn" id="add-preco">+ Adicionar cirurgia</button>
      <button class="btn prim" id="salvar-precos">Salvar tabela</button>
    </div>

    <div class="secao-titulo">Recibos</div>
    <form class="cartao" id="f-rec">
      <div class="campo"><label>Próximo número de recibo</label><input name="prox" type="number" min="1" value="${S.proximoRecibo}"></div>
      <div class="campo"><label>Serviço descrito no recibo</label><input name="servico" value="${esc(S.servico)}"></div>
      <button class="btn prim" type="submit">Salvar</button>
    </form>

    <div class="secao-titulo">Segurança e cópia de segurança</div>
    <div class="cartao">
      <p class="dica" style="margin-top:0">Os dados dos pacientes ficam só neste aparelho. Faça cópias de segurança de vez em quando.</p>
      <div style="display:grid;gap:8px">
        <button class="btn" id="pin">${S.pin ? '🔒 Trocar ou remover senha do app' : '🔒 Colocar senha para abrir o app'}</button>
        <button class="btn" id="backup">💾 Salvar cópia de segurança</button>
        <button class="btn" id="restaurar">📂 Restaurar cópia de segurança</button>
        <input type="file" id="arq-backup" accept=".json,application/json" class="escondido">
      </div>
    </div>
    <p class="dica" style="text-align:center;margin:18px 0 6px">Instrumentador · versão 1.6</p>`;

  $('#f-perfil').addEventListener('submit', (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target));
    Object.keys(d).forEach((k) => { S.perfil[k] = d[k].trim(); });
    if (S.perfil.cpf) S.perfil.cpf = mascaraCPF(S.perfil.cpf);
    salvar(); avisar('Dados salvos.'); telaAjustes();
  });
  $('#trocar-ass').onclick = () => editorAssinatura();

  const desenharPrecos = () => {
    $('#precos').innerHTML = S.precos.map((pr, i) => `
      <div class="preco"><input data-i="${i}" data-k="tipo" value="${esc(pr.tipo)}" placeholder="Tipo de cirurgia">
      <input data-i="${i}" data-k="valor" inputmode="decimal" value="${valorCampo(pr.valor)}" placeholder="R$">
      <button data-del="${i}" aria-label="Remover">×</button></div>`).join('') || '<p class="dica">Nenhuma cirurgia na tabela.</p>';
    $$('#precos input').forEach((inp) => inp.addEventListener('input', () => {
      const pr = S.precos[inp.dataset.i];
      pr[inp.dataset.k] = inp.dataset.k === 'valor' ? lerValor(inp.value) : inp.value;
    }));
    $$('#precos [data-del]').forEach((b) => b.onclick = () => { S.precos.splice(Number(b.dataset.del), 1); desenharPrecos(); });
  };
  desenharPrecos();

  const desenharHosp = () => {
    $('#hospitais').innerHTML = S.hospitais.map((h, i) => `
      <div style="display:grid;grid-template-columns:1fr 36px;gap:8px;margin-bottom:12px;padding-bottom:12px;border-bottom:1px solid #eef2f2">
        <div style="display:grid;gap:6px">
          <input class="hosp-in" data-i="${i}" data-k="nome" value="${esc(h.nome)}" placeholder="Nome do hospital" style="padding:9px 10px;border:1px solid var(--borda);border-radius:9px;font-weight:600">
          <input class="hosp-in" data-i="${i}" data-k="endereco" value="${esc(h.endereco)}" placeholder="Endereço (rua, número, bairro, cidade)" style="padding:9px 10px;border:1px solid var(--borda);border-radius:9px">
        </div>
        <button data-delh="${i}" aria-label="Remover" style="border:0;background:#fde8e6;color:var(--vermelho);border-radius:9px;font-size:18px">×</button>
      </div>`).join('') || '<p class="dica">Nenhum hospital cadastrado. Eles também entram aqui sozinhos quando você agenda uma cirurgia.</p>';
    $$('.hosp-in').forEach((inp) => inp.addEventListener('input', () => { S.hospitais[inp.dataset.i][inp.dataset.k] = inp.value; }));
    $$('[data-delh]').forEach((b) => b.onclick = () => { S.hospitais.splice(Number(b.dataset.delh), 1); desenharHosp(); });
  };
  desenharHosp();
  $('#add-hosp').onclick = () => { S.hospitais.push({ id: uid(), nome: '', endereco: '' }); desenharHosp(); $$('.hosp-in[data-k="nome"]').pop().focus(); };
  $('#salvar-hosp').onclick = () => {
    S.hospitais = S.hospitais.filter((h) => h.nome.trim()).map((h) => ({ ...h, nome: h.nome.trim(), endereco: h.endereco.trim() }));
    salvar(); desenharHosp(); avisar('Hospitais salvos.');
  };

  const desenharModelos = () => {
    $('#modelos').innerHTML = S.modelos.map((m) => `
      <div style="display:flex;gap:8px;align-items:center;margin-bottom:10px;padding-bottom:10px;border-bottom:1px solid #eef2f2">
        <div style="flex:1"><b>⭐ ${esc(m.nome)}</b>
          <div class="dica" style="margin:2px 0 0">${esc([m.cirurgiao, m.convenio, m.hora, m.valor ? moeda(m.valor) : ''].filter(Boolean).join(' · '))}</div></div>
        <button class="btn" data-editm="${m.id}">Editar</button>
      </div>`).join('') || '<p class="dica">Nenhum modelo ainda.</p>';
    $$('[data-editm]').forEach((b) => b.onclick = () => formModelo(S.modelos.find((m) => m.id === b.dataset.editm)));
  };
  desenharModelos();
  $('#add-modelo').onclick = () => formModelo();
  $('#add-preco').onclick = () => { S.precos.push({ tipo: '', valor: 0 }); desenharPrecos(); $$('#precos input[data-k="tipo"]').pop().focus(); };
  $('#salvar-precos').onclick = () => { S.precos = S.precos.filter((pr) => pr.tipo.trim()).map((pr) => ({ tipo: pr.tipo.trim(), valor: lerValor(pr.valor) })); salvar(); desenharPrecos(); avisar('Tabela salva.'); };

  $('#f-rec').addEventListener('submit', (e) => {
    e.preventDefault();
    const n = parseInt(e.target.prox.value, 10);
    if (n >= 1) S.proximoRecibo = n;
    S.servico = e.target.servico.value.trim() || 'instrumentação cirúrgica';
    salvar(); avisar('Salvo.');
  });

  $('#pin').onclick = configurarPin;
  $('#backup').onclick = () => {
    baixarArquivo(new Blob([JSON.stringify(S)], { type: 'application/json' }), `copia-instrumentador-${hojeISO()}.json`);
    avisar('Cópia salva em Downloads. Guarde num lugar seguro: ela tem dados de pacientes.', 4500);
  };
  $('#restaurar').onclick = () => $('#arq-backup').click();
  $('#arq-backup').onchange = async (e) => {
    const f = e.target.files[0]; if (!f) return;
    try {
      const dados = JSON.parse(await f.text());
      if (!dados || !Array.isArray(dados.cirurgias)) throw new Error('inválido');
      if (await perguntar('Restaurar esta cópia? Os dados atuais deste aparelho serão substituídos.', 'Restaurar', true)) {
        localStorage.setItem(CHAVE, JSON.stringify(dados)); S = carregar(); avisar('Cópia restaurada.'); irPara('agenda');
      }
    } catch (err) { avisar('Arquivo de cópia inválido.'); }
    e.target.value = '';
  };
}

/* ---------- SENHA (PIN) ---------- */
function hashPin(pin) {
  // trava simples de tela; não é criptografia dos dados
  let h = 2166136261;
  const s = 'instr:' + pin;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(16);
}
function configurarPin() {
  abrirModal(`
    <div class="folha-topo"><h2>Senha do app</h2><button class="fechar" data-fechar>×</button></div>
    <p class="dica" style="margin-top:0">Pede uma senha de 4 a 8 números toda vez que o app abrir. Se esquecer, só é possível entrar apagando os dados do navegador, então anote em lugar seguro.</p>
    <div class="campo"><label>Nova senha</label><input id="p1" type="password" inputmode="numeric" maxlength="8"></div>
    <div class="campo"><label>Repita a senha</label><input id="p2" type="password" inputmode="numeric" maxlength="8"></div>
    <button class="btn prim grande" id="p-ok">Salvar senha</button>
    ${S.pin ? '<button class="btn perigo grande" id="p-tirar" style="margin-top:10px">Remover senha</button>' : ''}`, (f) => {
    $('#p-ok', f).onclick = () => {
      const a = $('#p1', f).value, b = $('#p2', f).value;
      if (!/^\d{4,8}$/.test(a)) return avisar('Use de 4 a 8 números.');
      if (a !== b) return avisar('As senhas não são iguais.');
      S.pin = hashPin(a); salvar(); fecharModal(); avisar('Senha ativada.'); telaAjustes();
    };
    const t = $('#p-tirar', f);
    if (t) t.onclick = () => { S.pin = ''; salvar(); fecharModal(); avisar('Senha removida.'); telaAjustes(); };
  });
}
function telaBloqueio(depois) {
  const el = document.createElement('div');
  el.className = 'bloqueio';
  el.innerHTML = `<div style="font-size:48px">🔒</div><h2 style="margin:0">Instrumentador</h2>
    <input type="password" inputmode="numeric" maxlength="8" id="pin-in" placeholder="••••" autofocus>
    <button class="btn grande" id="pin-ok">Entrar</button><div id="pin-msg" style="min-height:20px"></div>`;
  document.body.appendChild(el);
  const tentar = () => {
    if (hashPin($('#pin-in').value) === S.pin) { el.remove(); depois(); } else { $('#pin-msg').textContent = 'Senha incorreta.'; $('#pin-in').value = ''; }
  };
  $('#pin-ok').onclick = tentar;
  $('#pin-in').addEventListener('keydown', (e) => { if (e.key === 'Enter') tentar(); });
}

/* ---------- ASSINATURA ---------- */
function editorAssinatura() {
  let modo = 'foto';
  let imagemOriginal = null;
  let resultado = '';
  let sensib = 50;
  let cor = '#0b1f4d';

  abrirModal(`
    <div class="folha-topo"><h2>Minha assinatura</h2><button class="fechar" data-fechar>×</button></div>
    <div class="tabs"><button data-m="foto" class="ativa">📷 Enviar foto</button><button data-m="desenho">✍️ Desenhar</button></div>
    <div id="m-foto">
      <p class="dica" style="margin-top:0">Assine numa folha branca com caneta azul ou preta e tire uma foto de perto, com boa luz. O app recorta e tira o fundo sozinho.</p>
      <input type="file" id="foto" accept="image/*" class="escondido">
      <button class="btn grande" id="escolher">📷 Tirar foto ou escolher da galeria</button>
      <div id="ajustes-foto" class="escondido" style="margin-top:12px">
        <div class="campo"><label>Limpeza do fundo <small>(mova se aparecer sujeira ou se o traço sumir)</small></label>
          <input type="range" id="sens" min="10" max="90" value="50" style="width:100%"></div>
      </div>
    </div>
    <div id="m-desenho" class="escondido">
      <p class="dica" style="margin-top:0">Assine com o dedo no quadro abaixo. Dica: vire o celular de lado para ter mais espaço.</p>
      <canvas id="quadro" class="quadro"></canvas>
      <button class="btn" id="limpar" style="margin-top:8px">Limpar</button>
    </div>
    <div class="campo" style="margin-top:12px"><label>Cor da tinta no recibo</label>
      <select id="cor"><option value="#0b1f4d">Azul escuro</option><option value="#111111">Preta</option></select></div>
    <div class="secao-titulo">Como vai sair no recibo</div>
    <div class="xadrez" id="previa"><span class="dica">A assinatura aparece aqui</span></div>
    <button class="btn prim grande" id="usar" style="margin-top:14px" disabled>Usar esta assinatura</button>`, (f) => {
    const previa = (url) => { resultado = url; $('#previa', f).innerHTML = url ? `<img src="${url}" alt="">` : '<span class="dica">A assinatura aparece aqui</span>'; $('#usar', f).disabled = !url; };

    $$('.tabs button', f).forEach((b) => b.onclick = () => {
      modo = b.dataset.m;
      $$('.tabs button', f).forEach((x) => x.classList.toggle('ativa', x === b));
      $('#m-foto', f).classList.toggle('escondido', modo !== 'foto');
      $('#m-desenho', f).classList.toggle('escondido', modo !== 'desenho');
      previa('');
      if (modo === 'desenho') iniciarQuadro();
      else if (imagemOriginal) processar();
    });

    const processar = () => { if (imagemOriginal) previa(limparFotoAssinatura(imagemOriginal, sensib, cor)); };
    $('#escolher', f).onclick = () => $('#foto', f).click();
    $('#foto', f).onchange = (e) => {
      const arq = e.target.files[0]; if (!arq) return;
      const img = new Image();
      img.onload = () => { imagemOriginal = img; $('#ajustes-foto', f).classList.remove('escondido'); processar(); };
      img.onerror = () => avisar('Não consegui abrir essa imagem. Tente outra foto (JPG ou PNG).');
      img.src = URL.createObjectURL(arq);
    };
    $('#sens', f).oninput = (e) => { sensib = Number(e.target.value); processar(); };
    $('#cor', f).onchange = (e) => {
      cor = e.target.value;
      if (modo === 'foto') processar(); else if (quadro) { quadro.recolorir(cor); previa(quadro.exportar()); }
    };

    let quadro = null;
    const iniciarQuadro = () => {
      if (quadro) return;
      quadro = criarQuadro($('#quadro', f), () => cor, () => previa(quadro.exportar()));
      $('#limpar', f).onclick = () => { quadro.limpar(); previa(''); };
    };

    $('#usar', f).onclick = () => {
      if (!resultado) return;
      S.perfil.assinatura = resultado; salvar(); fecharModal(); avisar('Assinatura salva. Ela já sai em todos os recibos.'); irPara(abaAtual);
    };
  });
}

/* Remove o fundo da foto: estima o "papel" em blocos, deixa só o que é bem mais escuro que o papel,
 * pinta na cor escolhida com transparência e recorta as bordas vazias. */
function limparFotoAssinatura(img, sensib, cor) {
  const MAX = 1400;
  const k = Math.min(1, MAX / Math.max(img.naturalWidth, img.naturalHeight));
  const W = Math.round(img.naturalWidth * k), H = Math.round(img.naturalHeight * k);
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const cx = cv.getContext('2d', { willReadFrequently: true });
  cx.drawImage(img, 0, 0, W, H);
  const dados = cx.getImageData(0, 0, W, H);
  const px = dados.data;
  const lum = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) lum[i] = 0.299 * px[i * 4] + 0.587 * px[i * 4 + 1] + 0.114 * px[i * 4 + 2];

  // fundo local: percentil 90 de cada bloco
  const B = 32, bw = Math.ceil(W / B), bh = Math.ceil(H / B);
  const fundo = new Float32Array(bw * bh);
  const hist = new Uint32Array(256);
  for (let by = 0; by < bh; by++) for (let bx = 0; bx < bw; bx++) {
    hist.fill(0); let n = 0;
    for (let y = by * B; y < Math.min(H, by * B + B); y++) for (let x = bx * B; x < Math.min(W, bx * B + B); x++) { hist[lum[y * W + x] | 0]++; n++; }
    let alvo = n * 0.9, acc = 0, v = 255;
    for (let t = 0; t < 256; t++) { acc += hist[t]; if (acc >= alvo) { v = t; break; } }
    fundo[by * bw + bx] = v;
  }
  const fundoEm = (x, y) => {
    const fx = Math.min(bw - 1, Math.max(0, x / B - 0.5)), fy = Math.min(bh - 1, Math.max(0, y / B - 0.5));
    const x0 = Math.floor(fx), y0 = Math.floor(fy), x1 = Math.min(bw - 1, x0 + 1), y1 = Math.min(bh - 1, y0 + 1);
    const ax = fx - x0, ay = fy - y0;
    return (fundo[y0 * bw + x0] * (1 - ax) + fundo[y0 * bw + x1] * ax) * (1 - ay) + (fundo[y1 * bw + x0] * (1 - ax) + fundo[y1 * bw + x1] * ax) * ay;
  };

  // limiar: sensibilidade maior = pega traços mais claros
  const t0 = 70 - sensib * 0.6;   // diferença mínima para começar a aparecer
  const t1 = t0 + 45;              // diferença para ficar 100% opaco
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(cor.slice(i, i + 2), 16));
  const alfa = new Uint8ClampedArray(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x;
    const d = fundoEm(x, y) - lum[i];
    alfa[i] = d <= t0 ? 0 : d >= t1 ? 255 : Math.round(((d - t0) / (t1 - t0)) * 255);
  }

  // remove pontinhos isolados (sujeira): pixel sem vizinhos marcados some
  const limpo = new Uint8ClampedArray(alfa);
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const i = y * W + x; if (!alfa[i]) continue;
    let viz = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && alfa[i + dy * W + dx] > 60) viz++;
    if (viz < 2) limpo[i] = 0;
  }

  // ignora uma faixa de 2% nas bordas (sombras do papel / mesa)
  const mx = Math.round(W * 0.02), my = Math.round(H * 0.02);
  let minX = W, minY = H, maxX = -1, maxY = -1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x;
    if (x < mx || y < my || x >= W - mx || y >= H - my) { limpo[i] = 0; continue; }
    if (limpo[i] > 80) { if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y; }
  }
  if (maxX < 0) return '';
  for (let i = 0; i < W * H; i++) { px[i * 4] = r; px[i * 4 + 1] = g; px[i * 4 + 2] = b; px[i * 4 + 3] = limpo[i]; }
  cx.putImageData(dados, 0, 0);

  const pad = 8;
  minX = Math.max(0, minX - pad); minY = Math.max(0, minY - pad); maxX = Math.min(W - 1, maxX + pad); maxY = Math.min(H - 1, maxY + pad);
  const ow = maxX - minX + 1, oh = maxY - minY + 1;
  const out = document.createElement('canvas'); out.width = ow; out.height = oh;
  out.getContext('2d').drawImage(cv, minX, minY, ow, oh, 0, 0, ow, oh);
  return reduzir(out, 900);
}

function reduzir(canvas, max) {
  const k = Math.min(1, max / Math.max(canvas.width, canvas.height));
  if (k === 1) return canvas.toDataURL('image/png');
  const c = document.createElement('canvas');
  c.width = Math.round(canvas.width * k); c.height = Math.round(canvas.height * k);
  c.getContext('2d').drawImage(canvas, 0, 0, c.width, c.height);
  return c.toDataURL('image/png');
}

/* Quadro para desenhar a assinatura com o dedo. */
function criarQuadro(canvas, corAtual, aoMudar) {
  const dpr = Math.max(2, window.devicePixelRatio || 1);
  const rect = canvas.getBoundingClientRect();
  canvas.width = Math.round(rect.width * dpr); canvas.height = Math.round(rect.height * dpr);
  const cx = canvas.getContext('2d');
  cx.scale(dpr, dpr); cx.lineCap = 'round'; cx.lineJoin = 'round';
  let tracos = [], atual = null;
  const ponto = (e) => { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top, t: performance.now() }; };
  const redesenhar = () => {
    cx.clearRect(0, 0, canvas.width, canvas.height);
    cx.strokeStyle = corAtual();
    tracos.forEach((tr) => {
      if (tr.length === 1) { cx.beginPath(); cx.arc(tr[0].x, tr[0].y, 1.4, 0, Math.PI * 2); cx.fillStyle = corAtual(); cx.fill(); return; }
      for (let i = 1; i < tr.length; i++) {
        const a = tr[i - 1], b = tr[i];
        const vel = Math.hypot(b.x - a.x, b.y - a.y) / Math.max(1, b.t - a.t);
        cx.lineWidth = Math.max(1.3, Math.min(3.2, 3.4 - vel * 1.2));
        cx.beginPath();
        if (i >= 2) { const p = tr[i - 2]; cx.moveTo((p.x + a.x) / 2, (p.y + a.y) / 2); cx.quadraticCurveTo(a.x, a.y, (a.x + b.x) / 2, (a.y + b.y) / 2); }
        else { cx.moveTo(a.x, a.y); cx.lineTo(b.x, b.y); }
        cx.stroke();
      }
    });
  };
  canvas.addEventListener('pointerdown', (e) => { canvas.setPointerCapture(e.pointerId); atual = [ponto(e)]; tracos.push(atual); redesenhar(); });
  canvas.addEventListener('pointermove', (e) => { if (!atual) return; atual.push(ponto(e)); redesenhar(); });
  const fim = () => { if (atual) { atual = null; aoMudar(); } };
  canvas.addEventListener('pointerup', fim);
  canvas.addEventListener('pointercancel', fim);
  return {
    limpar() { tracos = []; redesenhar(); },
    recolorir() { redesenhar(); },
    exportar() {
      if (!tracos.length) return '';
      const xs = tracos.flat().map((p) => p.x), ys = tracos.flat().map((p) => p.y);
      const pad = 6;
      const x0 = Math.max(0, Math.min(...xs) - pad), y0 = Math.max(0, Math.min(...ys) - pad);
      const x1 = Math.min(rect.width, Math.max(...xs) + pad), y1 = Math.min(rect.height, Math.max(...ys) + pad);
      const w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
      const out = document.createElement('canvas'); out.width = Math.round(w * dpr); out.height = Math.round(h * dpr);
      out.getContext('2d').drawImage(canvas, x0 * dpr, y0 * dpr, w * dpr, h * dpr, 0, 0, out.width, out.height);
      return reduzir(out, 900);
    },
  };
}

/* ---------- início ---------- */
if (!CAP && 'serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

if (S.pin) telaBloqueio(() => irPara('agenda'));
else irPara('agenda');

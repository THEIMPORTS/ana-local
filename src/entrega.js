// Entrega e pos-venda: onboarding, relatorio mensal e alerta de churn.
// Uso:
//   node src/entrega.js onboarding --cliente "Salao Bella" --produto voz --whatsapp 31999998888
//   node src/entrega.js relatorio --cliente "Salao Bella" --atendimentos 120 --respondidos 118 --tempo 8
//   node src/entrega.js churn
import fs from 'node:fs';
import path from 'node:path';

const DIR = 'estado/clientes';
const arq = (n) => path.join(DIR, n.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-') + '.json');

const CHECK = {
  multi: [
    'Boas-vindas enviada em ate 2h',
    'Licenca e link de instalacao enviados',
    'Print do painel funcionando recebido',
    'Cobranca amigavel se nao instalou em 48h',
    'Resultado do dia 7 perguntado',
    'Aviso de renovacao no dia 25'
  ],
  voz: [
    'Boas-vindas enviada em ate 2h',
    'Formulario do negocio recebido',
    'Numero conectado em ate 24h',
    'Teste com 3 audios reais aprovado',
    'Roteiro aprovado por escrito',
    'Relatorio do dia 7 enviado',
    'Reuniao do dia 30 agendada'
  ]
};

function arg(nome, padrao = '') {
  const i = process.argv.indexOf('--' + nome);
  return i >= 0 ? process.argv[i + 1] : padrao;
}

function carregar(nome) {
  const f = arq(nome);
  if (!fs.existsSync(f)) return null;
  return JSON.parse(fs.readFileSync(f, 'utf8'));
}

function salvar(nome, dados) {
  fs.mkdirSync(DIR, { recursive: true });
  fs.writeFileSync(arq(nome), JSON.stringify(dados, null, 2));
}

const cmd = process.argv[2];

if (cmd === 'onboarding') {
  const cliente = arg('cliente');
  const produto = arg('produto', 'voz');
  const zap = arg('whatsapp');
  if (!cliente) { console.log('Falta --cliente'); process.exit(1); }
  const lista = CHECK[produto] || CHECK.voz;
  const existente = carregar(cliente) || { cliente, produto, whatsapp: zap, criado_em: new Date().toISOString(), checklist: {}, historico: [] };
  existente.produto = produto;
  existente.whatsapp = zap || existente.whatsapp;
  lista.forEach(item => { if (!(item in existente.checklist)) existente.checklist[item] = false; });
  salvar(cliente, existente);

  const saudacao = cliente;
  const msg = produto === 'multi'
    ? `Oi, ${saudacao}! Sua licenca do MultiSender esta liberada.\n\n1. Baixe no link que enviei\n2. Cole a chave no painel\n3. Me manda um print quando o painel abrir\n\nQualquer duvida me chama por aqui.`
    : `Oi, ${saudacao}! Seu atendimento por voz esta sendo ativado.\n\nPara conectar em ate 24h eu preciso de 4 coisas:\n1. Nome do negocio\n2. Horario de funcionamento\n3. Servicos e precos\n4. O que nunca pode ser respondido\n\nMe manda que eu configuro e te chamo para o teste.`;

  console.log(`ONBOARDING — ${cliente} (${produto === 'multi' ? 'MultiSender' : 'Atendimento por Voz'})`);
  console.log(`Checklist com ${lista.length} itens\n`);
  console.log('MENSAGEM PARA ENVIAR:\n' + msg + '\n');
  console.log('CHECKLIST:');
  lista.forEach((item, i) => console.log(`  ${i + 1}. [ ] ${item}`));
  process.exit(0);
}

if (cmd === 'relatorio') {
  const cliente = arg('cliente');
  const atend = Number(arg('atendimentos', 0));
  const resp = Number(arg('respondidos', 0));
  const tempo = Number(arg('tempo', 0));
  const mes = arg('mes', new Date().toLocaleDateString('pt-BR', { month: 'long' }));
  if (!cliente) { console.log('Falta --cliente'); process.exit(1); }
  const taxa = atend ? ((resp / atend) * 100).toFixed(1) : '0';
  const perda = atend - resp;
  console.log(`RELATORIO — ${cliente} — ${mes}\n`);
  console.log(`Mensagens recebidas: ${atend}`);
  console.log(`Respondidas: ${resp} (${taxa}%)`);
  console.log(`Sem resposta: ${perda}`);
  console.log(`Tempo medio de resposta: ${tempo} segundos\n`);
  console.log(`TEXTO PARA O CLIENTE:\nOi! Segue o resumo de ${mes}.\n\nSeu atendimento recebeu ${atend} mensagens e respondeu ${resp} (${taxa}%), com tempo medio de ${tempo} segundos. ${perda > 0 ? perda + ' mensagens ficaram sem resposta e ja estao na lista de ajuste.' : 'Nenhuma mensagem ficou sem resposta.'}\n\nSe quiser, na proxima semana a gente ajusta o roteiro com base no que mais apareceu.`);
  const c = carregar(cliente);
  if (c) { c.historico = c.historico || []; c.historico.push({ mes, atend, resp, tempo }); salvar(cliente, c); }
  process.exit(0);
}

if (cmd === 'churn') {
  if (!fs.existsSync(DIR)) { console.log('Nenhum cliente cadastrado ainda.'); process.exit(0); }
  const arqs = fs.readdirSync(DIR).filter(f => f.endsWith('.json'));
  if (!arqs.length) { console.log('Nenhum cliente cadastrado ainda.'); process.exit(0); }
  let risco = 0;
  for (const f of arqs) {
    const c = JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8'));
    const pend = Object.values(c.checklist || {}).filter(v => !v).length;
    const dias = Math.floor((Date.now() - new Date(c.criado_em).getTime()) / 86400000);
    const alerta = pend > 0 && dias > 3;
    if (alerta) risco++;
    console.log(`${alerta ? 'RISCO' : 'ok   '} ${c.cliente} — ${pend} item(ns) do checklist em aberto, ${dias} dia(s) desde a venda`);
  }
  console.log(`\n${risco} cliente(s) em risco.`);
  process.exit(0);
}

console.log('Comandos: onboarding | relatorio | churn');

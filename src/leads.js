// Transforma o CSV do google-maps-scraper em lista priorizada + mensagem de abordagem.
// Uso: node src/leads.js --csv leads.csv --cidade "Belo Horizonte" --limite 50
import fs from 'node:fs';

const args = process.argv.slice(2);
const flag = (n, p = '') => { const i = args.indexOf('--' + n); return i >= 0 ? args[i + 1] : p; };
const csv = flag('csv');
const cidade = flag('cidade', 'Belo Horizonte');
const limite = Number(flag('limite', 50));
if (!csv || !fs.existsSync(csv)) { console.log('Informe o CSV: --csv resultados.csv'); process.exit(1); }

function lerCsv(texto) {
  const linhas = [];
  let campo = '', linha = [], dentro = false;
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (c === '"') {
      if (dentro && texto[i + 1] === '"') { campo += '"'; i++; }
      else dentro = !dentro;
    } else if (c === ',' && !dentro) { linha.push(campo); campo = ''; }
    else if ((c === '\n' || c === '\r') && !dentro) {
      if (campo || linha.length) { linha.push(campo); linhas.push(linha); linha = []; campo = ''; }
      if (c === '\r' && texto[i + 1] === '\n') i++;
    } else campo += c;
  }
  if (campo || linha.length) { linha.push(campo); linhas.push(linha); }
  return linhas;
}

const tabela = lerCsv(fs.readFileSync(csv, 'utf8'));
const cab = tabela[0].map(c => c.trim().toLowerCase());
const idx = (nome) => cab.indexOf(nome);
const col = { titulo: idx('title'), categoria: idx('category'), endereco: idx('address'), site: idx('website'), fone: idx('phone'), avaliacoes: idx('review_count'), nota: idx('review_rating'), emails: idx('emails'), status: idx('status') };

const segmentos = [
  { chave: /sal[aã]o|barbearia|beleza|est[eé]tica/i, nome: 'beleza', gancho: 'agenda cheia no WhatsApp', produto: 'AgendaZap' },
  { chave: /cl[ií]nica|dent|m[eé]dic|odonto|fisio|psic/i, nome: 'saúde', gancho: 'paciente que chama fora do horário', produto: 'Pacote IA' },
  { chave: /restaurante|lanchonete|pizza|bar|caf[eé]|hamburg/i, nome: 'alimentação', gancho: 'pedido que chega e ninguém responde', produto: 'Pacote IA' },
  { chave: /academia|personal|pilates|cross/i, nome: 'fitness', gancho: 'matrícula que esfria no WhatsApp', produto: 'Pacote IA' },
  { chave: /loja|moda|boutique|cal[cç]ado|[oó]tica|m[oó]veis/i, nome: 'varejo', gancho: 'cliente que pergunta preço e some', produto: 'Pacote IA' },
  { chave: /imobili[aá]ria|corretor/i, nome: 'imóveis', gancho: 'lead que esfria antes da visita', produto: 'Pacote IA' }
];

function segmentoDe(categoria = '') {
  const achou = segmentos.find(s => s.chave.test(categoria));
  return achou || { nome: 'serviços', gancho: 'mensagem que fica sem resposta', produto: 'Pacote IA' };
}

const leads = [];
for (let i = 1; i < tabela.length; i++) {
  const l = tabela[i];
  if (!l || !l[col.titulo]) continue;
  const nome = (l[col.titulo] || '').trim();
  const categoria = (l[col.categoria] || '').trim();
  const endereco = (l[col.endereco] || '').trim();
  const site = (l[col.site] || '').trim();
  const fone = (l[col.fone] || '').replace(/[^\d+]/g, '');
  const avaliacoes = Number(l[col.avaliacoes] || 0);
  const nota = Number(l[col.nota] || 0);
  const emails = (l[col.emails] || '').trim();
  if (!fone) continue;
  if (cidade && endereco && !endereco.toLowerCase().includes(cidade.split(' ')[0].toLowerCase())) {
    // mantem mesmo assim, mas marca fora da cidade
  }
  let pontos = 0;
  if (!site) pontos += 3;
  if (!emails) pontos += 1;
  if (avaliacoes > 0 && avaliacoes < 20) pontos += 2;
  if (nota >= 4) pontos += 1;
  if (avaliacoes >= 50) pontos += 1;
  const seg = segmentoDe(categoria);
  const primeiro = nome.split(' ')[0];
  const msg = `Oi, tudo bem? Achei o contato do ${nome} no Google e notei uma coisa: ${site ? 'quando alguém chama no WhatsApp fora do horário, a mensagem fica esperando' : 'o negócio não tem site, então quem procura no Google só encontra o mapa'}. Eu monto atendimento automático no WhatsApp que responde na hora, ${seg.gancho} e passa para você só quem está pronto para comprar. Quer ver como ficaria aí no ${nome}?`;
  leads.push({ nome, categoria, endereco, site, fone, emails, avaliacoes, nota, segmento: seg.nome, produto: seg.produto, pontos, msg });
}

leads.sort((a, b) => b.pontos - a.pontos);
const top = leads.slice(0, limite);

const cab2 = ['prioridade', 'nome', 'segmento', 'produto', 'telefone', 'site', 'avaliacoes', 'nota', 'endereco', 'mensagem'];
const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
const linhas = [cab2.join(',')];
top.forEach(l => linhas.push([l.pontos, l.nome, l.segmento, l.produto, l.fone, l.site, l.avaliacoes, l.nota, l.endereco, l.msg].map(esc).join(',')));
fs.writeFileSync('leads-priorizados.csv', linhas.join('\n'));

const semSite = leads.filter(l => !l.site).length;
console.log(`LEADS EM ${cidade.toUpperCase()}`);
console.log(`Total com telefone: ${leads.length}`);
console.log(`Sem site (oportunidade alta): ${semSite}`);
console.log(`Priorizados nesta lista: ${top.length}\n`);
console.log('TOP 5 PARA ABORDAR HOJE:');
top.slice(0, 5).forEach((l, i) => {
  console.log(`\n${i + 1}. ${l.nome} (${l.segmento}) — prioridade ${l.pontos}`);
  console.log(`   ${l.fone} | ${l.avaliacoes} avaliacoes | nota ${l.nota}`);
  console.log(`   Abordagem: ${l.msg.slice(0, 180)}...`);
});
console.log('\nArquivo gerado: leads-priorizados.csv (abre no Excel)');

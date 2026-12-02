// Conexao com o Google Ads: OAuth, contas acessiveis, campanhas e metricas.
// Uso:
//   node src/googleads.js credenciais
//   node src/googleads.js oauth
//   node src/googleads.js contas
//   node src/googleads.js campanhas --dias 7
// Variaveis no .env: GOOGLE_ADS_DEVELOPER_TOKEN, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET,
//                    GOOGLE_REFRESH_TOKEN, GOOGLE_ADS_CUSTOMER_ID, GOOGLE_ADS_LOGIN_CUSTOMER_ID
import http from 'node:http';
import fs from 'node:fs';

const V = process.env.GOOGLE_ADS_VERSION || 'v21';
const BASE = `https://googleads.googleapis.com/${V}`;
const API = (process.env.GOOGLE_ADS_BASE || BASE).replace(/\/$/, '');
const OAUTH = process.env.GOOGLE_OAUTH_BASE || 'https://oauth2.googleapis.com';

const env = {
  dev: process.env.GOOGLE_ADS_DEVELOPER_TOKEN || '',
  id: process.env.GOOGLE_CLIENT_ID || '',
  segredo: process.env.GOOGLE_CLIENT_SECRET || '',
  refresh: process.env.GOOGLE_REFRESH_TOKEN || '',
  conta: (process.env.GOOGLE_ADS_CUSTOMER_ID || '').replace(/-/g, ''),
  mcc: (process.env.GOOGLE_ADS_LOGIN_CUSTOMER_ID || '').replace(/-/g, '')
};

function faltando() {
  const f = [];
  if (!env.dev) f.push('GOOGLE_ADS_DEVELOPER_TOKEN');
  if (!env.id) f.push('GOOGLE_CLIENT_ID');
  if (!env.segredo) f.push('GOOGLE_CLIENT_SECRET');
  if (!env.refresh) f.push('GOOGLE_REFRESH_TOKEN');
  if (!env.conta) f.push('GOOGLE_ADS_CUSTOMER_ID');
  return f;
}

async function token() {
  const r = await fetch(`${OAUTH}/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: env.id,
      client_secret: env.segredo,
      refresh_token: env.refresh,
      grant_type: 'refresh_token'
    })
  });
  const d = await r.json();
  if (!r.ok) throw new Error('OAuth ' + r.status + ': ' + (d.error_description || d.error || 'falhou'));
  return d.access_token;
}

function cabecalhos(t) {
  const h = {
    Authorization: 'Bearer ' + t,
    'developer-token': env.dev,
    'Content-Type': 'application/json'
  };
  if (env.mcc) h['login-customer-id'] = env.mcc;
  return h;
}

export async function contas() {
  const t = await token();
  const r = await fetch(`${API}/customers:listAccessibleCustomers`, { headers: cabecalhos(t) });
  const d = await r.json();
  if (!r.ok) throw new Error(erroLegivel(d, r.status));
  return (d.resourceNames || []).map(x => x.replace('customers/', ''));
}

export async function consultar(gaql, conta = env.conta) {
  const t = await token();
  const r = await fetch(`${API}/customers/${conta}/googleAds:searchStream`, {
    method: 'POST', headers: cabecalhos(t), body: JSON.stringify({ query: gaql })
  });
  const d = await r.json();
  if (!r.ok) throw new Error(erroLegivel(d, r.status));
  const linhas = [];
  for (const bloco of Array.isArray(d) ? d : [d]) linhas.push(...(bloco.results || []));
  return linhas;
}

function erroLegivel(d, status) {
  const e = d?.error || d?.[0]?.error || {};
  const det = e.details?.[0]?.errors?.[0] || {};
  const msg = det.message || e.message || JSON.stringify(d).slice(0, 200);
  const cod = det.errorCode ? Object.values(det.errorCode)[0] : '';
  const dicas = {
    DEVELOPER_TOKEN_NOT_APPROVED: 'O developer token ainda esta em modo de teste: so funciona em contas de teste ate o Google aprovar o acesso basico.',
    DEVELOPER_TOKEN_INVALID: 'Developer token invalido ou de outra conta. Pegue em Google Ads > Ferramentas > API Center.',
    USER_PERMISSION_DENIED: 'A conta nao autorizou o acesso. Peça ao cliente para vincular a sua MCC ou te dar acesso de admin.',
    CUSTOMER_NOT_ENABLED: 'A conta informada nao esta ativa ou o ID esta errado.',
    AUTHENTICATION_ERROR: 'Refresh token expirado ou sem escopo adwords. Rode o comando oauth de novo.'
  };
  return `Google Ads ${status} ${cod}: ${msg}${dicas[cod] ? '\n  -> ' + dicas[cod] : ''}`;
}

export async function campanhas(dias = 7) {
  const gaql = `SELECT campaign.id, campaign.name, campaign.status, metrics.cost_micros, metrics.clicks, metrics.impressions, metrics.conversions
FROM campaign
WHERE segments.date DURING LAST_${dias}_DAYS AND campaign.status != 'REMOVED'`;
  const linhas = await consultar(gaql);
  const mapa = new Map();
  for (const l of linhas) {
    const c = l.campaign || {};
    const m = l.metrics || {};
    const atual = mapa.get(c.id) || { id: c.id, nome: c.name, status: c.status, custo: 0, cliques: 0, impressoes: 0, conversoes: 0 };
    atual.custo += Number(m.costMicros || 0) / 1e6;
    atual.cliques += Number(m.clicks || 0);
    atual.impressoes += Number(m.impressions || 0);
    atual.conversoes += Number(m.conversions || 0);
    mapa.set(c.id, atual);
  }
  return [...mapa.values()].map(c => ({
    ...c,
    cpa: c.conversoes > 0 ? c.custo / c.conversoes : null,
    ctr: c.impressoes > 0 ? (c.cliques / c.impressoes) * 100 : 0
  })).sort((a, b) => b.custo - a.custo);
}

function urlOauth() {
  const escopo = 'https://www.googleapis.com/auth/adwords';
  const p = new URLSearchParams({
    client_id: env.id, redirect_uri: 'http://localhost:8789/oauth',
    response_type: 'code', scope: escopo, access_type: 'offline', prompt: 'consent'
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${p}`;
}

async function fluxoOauth() {
  if (!env.id || !env.segredo) {
    console.log('Preencha GOOGLE_CLIENT_ID e GOOGLE_CLIENT_SECRET no .env antes.');
    return;
  }
  console.log('Abra este endereco no navegador e autorize a conta que administra o Google Ads:\n');
  console.log(urlOauth() + '\n');
  console.log('Aguardando o retorno em http://localhost:8789/oauth ...');
  await new Promise((ok) => {
    const srv = http.createServer(async (req, res) => {
      const u = new URL(req.url, 'http://localhost:8789');
      if (u.pathname !== '/oauth') { res.end('ok'); return; }
      const code = u.searchParams.get('code');
      if (!code) { res.end('sem code'); return; }
      const r = await fetch(`${OAUTH}/token`, {
        method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          code, client_id: env.id, client_secret: env.segredo,
          redirect_uri: 'http://localhost:8789/oauth', grant_type: 'authorization_code'
        })
      });
      const d = await r.json();
      res.end('Autorizado. Pode fechar esta aba.');
      srv.close();
      if (d.refresh_token) {
        console.log('\nGOOGLE_REFRESH_TOKEN=' + d.refresh_token);
        console.log('Cole essa linha no .env do /opt/ana e reinicie o servico.');
      } else {
        console.log('O Google nao devolveu refresh token:', JSON.stringify(d).slice(0, 200));
      }
      ok();
    }).listen(8789);
  });
}

async function principal() {
  const cmd = process.argv[2] || 'credenciais';
  const args = process.argv.slice(3);
  const pegar = (k, p) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : p; };
  try {
    if (cmd === 'credenciais') {
      const f = faltando();
      console.log('Configuracao do Google Ads');
      console.log('  conta do cliente :', env.conta || '(nao definida)');
      console.log('  MCC (login)      :', env.mcc || '(nao definida, opcional se voce tem acesso direto)');
      console.log('  versao da API    :', V);
      if (!f.length) console.log('\nTudo preenchido. Rode: node src/googleads.js contas');
      else console.log('\nFalta preencher no .env:\n  ' + f.join('\n  '));
    } else if (cmd === 'oauth') {
      await fluxoOauth();
    } else if (cmd === 'contas') {
      const lista = await contas();
      console.log('Contas acessiveis (' + lista.length + '):');
      lista.forEach(c => console.log('  ' + c));
    } else if (cmd === 'campanhas') {
      const dias = Number(pegar('--dias', 7));
      const lista = await campanhas(dias);
      console.log(`Campanhas dos ultimos ${dias} dias (conta ${env.conta})\n`);
      if (!lista.length) console.log('Nenhuma campanha ativa encontrada.');
      for (const c of lista) {
        console.log(`- ${c.nome} [${c.status}]`);
        console.log(`  gasto R$ ${c.custo.toFixed(2)} | cliques ${c.cliques} | CTR ${c.ctr.toFixed(2)}% | conv ${c.conversoes.toFixed(1)} | CPA ${c.cpa ? 'R$ ' + c.cpa.toFixed(2) : 'sem conversao'}`);
      }
    } else {
      console.log('Comandos: credenciais | oauth | contas | campanhas --dias 7');
    }
  } catch (e) {
    console.log('ERRO: ' + e.message);
    process.exitCode = 1;
  }
}

if (process.argv[1] && process.argv[1].endsWith('googleads.js')) principal();

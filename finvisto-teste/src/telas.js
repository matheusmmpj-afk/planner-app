
/* ==================== telas novas, no formato dos prints de referência ====================
   Início em quadros, Cartões, Fatura e Perfil. Os cálculos são os mesmos das telas antigas. */
Object.assign(P,{hist:'<path d="M4 12a8 8 0 1 0 2.500-5.800L4 8.500M4 4v4.500h4.500M12 8v4.500l3 1.800"/>',clipe:'<path d="M19 11.500l-7.300 7.300a4.500 4.500 0 0 1-6.400-6.400l7.800-7.800a3 3 0 0 1 4.300 4.300l-7.600 7.600a1.500 1.500 0 0 1-2.200-2.200l6.800-6.700"/>',cadeado:'<path d="M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3M12 14.500v2"/>',chave:'<path d="M8.500 19.500a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM11.500 12.500 19.500 4.500M16 8l2.500 2.500"/>',digi:'<path d="M7.500 19c1-2 1.500-4.500 1.500-7a3 3 0 0 1 6 0c0 2.800-.4 5.400-1.200 8M12 12c0 3-.5 5.800-1.600 8.500M5 16c.6-1.200 1-2.600 1-4a6 6 0 0 1 12 0c0 2-.2 4-.6 6M4 9a9 9 0 0 1 16 0"/>',eye:'<path d="M4 13.400C7.600 7.800 16.400 7.800 20 13.400"/><circle cx="12" cy="13" r="3.700"/>',eyeo:'<path d="M4 10.500C7.600 16.100 16.400 16.100 20 10.500M6.700 13.100l-1.700 2.300M12 14.700v3M17.300 13.100l1.700 2.300"/>',chat:'<path d="M12 4c4.700 0 8.500 3.200 8.500 7.200S16.700 18.400 12 18.400c-1 0-2-.1-2.900-.4L4.500 20l1.200-3.500c-1.400-1.300-2.200-3.100-2.200-5.300C3.500 7.200 7.300 4 12 4zM8.500 11.200h.01M12 11.200h.01M15.500 11.200h.01"/>',carro:'<path d="M5 17v2M19 17v2M4 17h16v-4l-2-5.500A2 2 0 0 0 16.100 6H7.900A2 2 0 0 0 6 7.500L4 13zM4 12.500h16M7.500 15h.01M16.500 15h.01"/>',cart:'<path d="M3 4h2.200l2 11h10.300l2-8H6M9 19.500h.01M16 19.500h.01"/>',garfo:'<path d="M7 3v18M4.500 3v4.500a2.500 2.500 0 0 0 5 0V3M17 21v-7M17 14c-2 0-3-1.500-3-5s1.500-6 3-6z"/>',cam:'<path d="M4 8h3l1.500-2.500h7L17 8h3v11H4zM12 16.500a3.200 3.200 0 1 0 0-6.400 3.200 3.200 0 0 0 0 6.400z"/>',scan:'<path d="M4 8.500V6.500A2.500 2.500 0 0 1 6.500 4h2M15.500 4h2A2.500 2.500 0 0 1 20 6.500v2M20 15.500v2a2.500 2.500 0 0 1-2.500 2.500h-2M8.500 20h-2A2.500 2.500 0 0 1 4 17.500v-2M8 10h8M5 13h14M8 16h8"/>',filt:'<path d="M4 7h9M17 7h3M4 12h3M11 12h9M4 17h9M17 17h3M15 5v4M9 10v4M15 15v4"/>',sai:'<path d="M7 17 17 7M9 7h8v8"/>',entra:'<path d="M17 7 7 17M15 17H7V9"/>',dial:'<path d="M12 4a8 8 0 1 1-7 4.200L4 5M4 5v4h4"/>',envia:'<path d="M12 19V5M6 11l6-6 6 6"/>',menc:'<path d="M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM8.500 12h7"/>',mais0:'<path d="M12 6v12M6 12h12"/>',seta:'<path d="M5 18v-5a4 4 0 0 1 4-4h9M14 5l4 4-4 4"/>',copia:'<path d="M9 9V6a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-3M6 9h7a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2z"/>',sino:'<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.500 2h-15zM10 20.500h4"/>'});
const ICAT={moradia:'casa',mercado:'cart',transporte:'carro',extras:'garfo',pessoais:'bag',educacao:'luz',saude:'cora',assinaturas:'tv',temporarios:'clock'};
/* ---------- logos ---------- */
/*MARCAS*/
// b: nome de conta ou cartão. Nomes de banco que também são palavras comuns (Caixa, Inter, Original) só valem aí
const mkC={};
function logoDe(n,k,b){const t=plainTxt(n||''),q=(b?'b|':'l|')+t,m=mkC[q]??=(b?[...BANCOM,...LOJAM.slice(0,2)]:LOJAM).find(x=>x[0].test(t))||0;
  return m?`<span class="${k} mk" style="--c:${m[1]};color:${m[2]||'#111'}" aria-hidden="true">${m[3]?`<svg viewBox="${m[4]}" style="width:${m[3]}%;height:${m[3]}%">${m[5]}</svg>`:`<svg viewBox="0 0 100 100"><text x="50" y="51" text-anchor="middle" dominant-baseline="central" font-size="${m[4]*100}">${m[5]}</text></svg>`}</span>`:''}
// símbolo redondo do lançamento: ícone nas categorias de fábrica, emoji nas criadas pela pessoa
const sbo=o=>o.inv?`<span class="sb0">${ic('card')}</span>`:o.type!=='t'&&logoDe(o.desc,'sb0')||(ICAT[o.cat]?`<span class="sb0" style="--c:var(--c${corOf(o.cat)})">${ic(ICAT[o.cat])}</span>`:o.type==='r'?`<span class="sb0" style="--c:var(--grn)">${ic('down')}</span>`:allCats()[o.cat]?cem(o.cat,o.sub):`<span class="sb0">${ic(o.type==='t'?'swap':'tag')}</span>`);
BANKS.push([/roxo/i,7],[/verde/i,3]);
const inic=(n,c,b)=>logoDe(n,'bco',b)||`<span class="bco" style="--c:var(--c${c})" aria-hidden="true">${esc([...n.replace(/^cart[ãa]o /i,'').trim()][0]?.toUpperCase()||'?')}</span>`;
// cor da marca, para a faixa do cartão e as barras; sem banco conhecido, a cor de sempre
const CORB=[[/nubank|\bnu\b/,'#820ad1'],[/bradesco/,'#cc092f'],[/\bitau\b/,'#ec6a00'],[/santander/,'#e10600'],[/\bcaixa\b/,'#0066b3'],[/banco do brasil|\bbb\b|ourocard/,'#fbe100'],[/\binter\b/,'#f26b00'],[/\bc6\b/,'#5b5b60'],[/\bneon\b/,'#0aa5e8'],[/mercado ?pago/,'#009ee3'],[/picpay/,'#0fa958'],[/pagbank|pagseguro/,'#1f9e6b'],[/sicredi/,'#33820d'],[/sicoob/,'#00857a'],[/\boriginal\b/,'#00a33b'],[/banrisul/,'#0a5cb8'],[/\bbtg\b/,'#2a5db0'],[/\bxp\b/,'#5b5b60'],[/\bpan\b/,'#0a8fd6'],[/\bstone\b|\bton\b/,'#0a9b4a'],[/safra/,'#1b2b5c'],[/\bwill\b/,'#b89600'],[/digio/,'#2c3e8f'],[/\bnext\b/,'#00a846'],[/\bbv\b|votorantim/,'#2340c8'],[/\bbmg\b/,'#f05f00'],[/agibank/,'#0a7ae0'],[/daycoval/,'#0b2a5b'],[/sofisa/,'#12967a'],[/mercantil/,'#2a2ad0'],[/\bbrb\b/,'#0055a5'],[/banco do nordeste|\bbnb\b/,'#9b1b3c'],[/amazonia|\bbasa\b/,'#0b7a3b'],[/cresol/,'#e07a00'],[/porto ?bank|porto seguro/,'#0a8fd6'],[/\bcora\b/,'#e8346a'],[/\bwise\b/,'#4f9a1f'],[/hipercard/,'#b3131b']];
const corB=x=>CORB.find(c=>c[0].test(plainTxt(x.name)))?.[1]||`var(--c${bankC(x)})`,claraB=x=>corB(x)==='#fbe100';
const fim4=c=>cardEnd(c)?' •••• '+cardEnd(c):'';
const linhaT=(o,s)=>`<div class="ro"><button type="button" class="nm x" data-a="${o.inv?'fat':'xdet'}" ${dat(o)}>${sbo(o)}<span class="x"><strong>${ttl(o)}</strong><small>${s||`${dm(o.date)} • ${esc(o.inv?'Fatura do cartão':o.type==='t'?'Transferência':catShow(o))}`}</small></span><b class="vlr ${o.val<0||o.type==='r'?'grn':''}">${o.type==='r'?'+'+fmt(o.val):o.val<0?'+'+fmt(-o.val):fmt(o.val)}</b></button></div>`;
const dLonga=d=>`${+d.slice(8)} de ${cap1(mLow(d))}`;

/* ---------- caminho de volta: cada tela sabe de onde veio ---------- */
let pilha=['inicio'];
const marcaPilha=()=>{const i=pilha.indexOf(view);if(view==='inicio')pilha=['inicio'];else if(i>=0)pilha.length=i+1;else pilha.push(view)};
const voltaTela=()=>{marcaPilha();view=pilha.at(-2)||'inicio';const b=document.body.classList;b.add('vt');go();setTimeout(()=>b.remove('vt'),450)};

/* ---------- contas e cartões no canto do topo, e a escolha do banco ao adicionar ---------- */
const topoB=()=>{const v=new Set;return[...live('acc'),...live('card')].filter(x=>{const k=CORB.findIndex(c=>c[0].test(plainTxt(x.name))),q=k<0?x.id:k;return!v.has(q)&&v.add(q)}).slice(0,3)};
// quando cada conta ou cartão recebeu um extrato ou fatura pela última vez; sem registro, 0
const impEm=(t,id)=>{const D=lemD();return S.bud._imp?.em?.[t+':'+id]||(t==='c'&&D.card===id&&D.imp?+new Date(D.imp+'T12:00'):0)};
function haQto(t){const m=Math.floor((Date.now()-t)/6e4),h=Math.floor(m/60),d=Math.round((new Date(today()+'T12:00')-new Date(dISO(t)+'T12:00'))/864e5);return m<1?'agora':m<60?`há ${m} min`:h<24&&d<2?`há ${h}h`:d<2?'ontem':d<31?`há ${d} dias`:'em '+dm(dISO(t))+'/'+dISO(t).slice(0,4)}
const dISO=t=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const gruB=()=>{const g=new Map;for(const[t,l]of[['a',live('acc')],['c',live('card')]])for(const x of l){const k=CORB.findIndex(c=>c[0].test(plainTxt(x.name))),q=k<0?x.id:k;if(!g.has(q))g.set(q,{n:t==='a'?accName(x):cardName(x),x,l:[]});g.get(q).l.push([t,x])}return[...g.values()]};
const bkp=document.createElement('dialog');bkp.id='bkp';bkp.setAttribute('aria-label','Contas e cartões');document.body.append(bkp);
let bkA=-1;
const bkFecha=()=>{if(!bkp.open)return;if(matchMedia('(prefers-reduced-motion:reduce)').matches)return bkp.close();bkp.classList.add('sai');setTimeout(()=>{bkp.classList.remove('sai');bkp.close()},170)};
bkp.addEventListener('click',e=>{if(e.target===bkp)bkFecha()});bkp.addEventListener('cancel',e=>{e.preventDefault();bkFecha()});
function bkPinta(){
  const ir=(t,x)=>{const f=t==='c'&&fatV(x);return f?`data-v="fatura" data-c="${esc(x.id)}" data-m="${f.m}"`:'data-v="contas"'},imp=(t,x,n)=>btn('xbki',ic('rep'),'ib',`data-t="${t}" data-id="${esc(x.id)}" aria-label="Importar ${t==='c'?'fatura':'extrato'} de ${esc(n)}"`);
  bkp.innerHTML=gruB().map((g,i)=>{const um=g.l.length===1,[t,x]=g.l[0],em=Math.max(...g.l.map(([t,x])=>impEm(t,x.id))),mao=um&&t==='a'&&/carteira|dinheiro/.test(plainTxt(x.name)),ab=!um&&bkA===i,s=em?'Atualizado '+haQto(em):mao?'Você lança à mão':'Importe para atualizar',R=`${inic(g.n,bankC(g.x),1)}<span class="x"><strong>${esc(g.n)}</strong><small>${s}</small></span>`;
    return`<div class="bkr">${um?btn('xbkv',R,'bkm',ir(t,x)):btn('xbka',R,'bkm',`data-v="${i}" aria-expanded="${ab}"`)}${mao?'':um?imp(t,x,g.n):btn('xbka',ic('rep'),'ib',`data-v="${i}" aria-expanded="${ab}" aria-label="Escolher o que importar de ${esc(g.n)}"`)}</div>${ab?`<div class="bks">${g.l.map(([t,x])=>{const c=t==='c',n=c?'Cartão'+(cardEnd(x)?' •••• '+cardEnd(x):' '+esc(cardName(x))):'Conta'+(g.l.filter(y=>y[0]==='a').length>1?' '+esc(accName(x)):''),e=impEm(t,x.id);return`<div class="bkr">${btn('xbkv',`<span class="x"><strong>${n}</strong><small>${e?'Atualizado '+haQto(e):c?'Fatura de '+mLow(fatV(x).m):'Saldo'}</small></span><b>${fmt(c?fatV(x).v:bal(x))}</b>`,'bkm',ir(t,x))}${imp(t,x,n)}</div>`}).join('')}</div>`:''}`}).join('')+`<div class="bkf">${btn('xbkn',ic('plus')+'Adicionar conta','bkad','data-v="acc"')}${btn('xbkn','Adicionar cartão','lk','data-v="card"')}</div>`}
function folhaB(){bkA=-1;bkPinta();const r=(document.querySelector('.pfq [data-a=xbks]')||document.querySelector('#hd .cts')).getBoundingClientRect();
  bkp.style.setProperty('--t',Math.round(Math.min(r.bottom+10,innerHeight*.6))+'px');bkp.style.setProperty('--d',Math.round(Math.max(12,innerWidth-r.right))+'px');bkp.classList.remove('sai');if(!bkp.open)bkp.showModal()}
const BCS=['Nubank','Inter','Itaú','Mercado Pago','Santander','PicPay','Bradesco','Caixa','Banco do Brasil','C6 Bank','PagBank','Neon','Sicredi','Sicoob','Banrisul','BTG Pactual','XP','Banco Pan','Original','Stone','Safra','Will Bank','Digio','Next','BV','BMG','Agibank','Daycoval','Sofisa','Mercantil','BRB','Banco do Nordeste','Banco da Amazônia','Banestes','Banese','Ailos','Cresol','Unicred','Porto Bank','RecargaPay','InfinitePay','Cora','SumUp','Wise','Nomad','Hipercard'];
let bkT='acc',bkN=0;
function bancos(t){bkT=t;bkN=live(t).length;abreTela('banco')}
V.banco=()=>{
  if(live(bkT).length>bkN){pilha=pilha.filter(x=>x!=='banco');view=bkT==='acc'?'contas':'cartoes';shell();return V[view]()} // acabou de cadastrar
  const c=bkT==='card',L=[...BCS,...(c?[]:['Dinheiro na carteira'])];
  return`<div class="agh"><h2 class="tit">Selecione o banco</h2><p>${c?'Escolha de qual banco é o cartão.':'Escolha onde você tem conta. O saldo você informa em seguida.'}</p></div><label class="bsc">${ic('find')}<span class="sr">Buscar banco</span><input id="bkq" type="search" autocomplete="off" placeholder="Buscar bancos"></label>
  <div class="ctx0 bkl">${L.map(n=>btn('xbke',`${inic(n,hue(n),1)}<span class="x"><strong>${n}</strong></span>${ic('r')}`,'',`data-v="${n}"`)).join('')}${btn('xbke',`<span class="sb0">${ic('plus')}</span><span class="x"><strong>Outro</strong><small>Não achei na lista</small></span>${ic('r')}`,'','data-v=""')}</div>`};
document.addEventListener('input',e=>{if(e.target.id!=='bkq')return;const q=plainTxt(e.target.value);document.querySelectorAll('.bkl button[data-v]').forEach(b=>b.hidden=!!b.dataset.v&&!plainTxt(b.dataset.v).includes(q))});

/* ---------- topo e barra de baixo ---------- */
const foto=()=>{try{const f=localStorage.getItem('foto');return/^data:image\/jpeg;base64,[\w+/=]+$/.test(f||'')?f:''}catch{return''}};
const rosto=()=>{const n=window.meuNome?.()?.trim(),f=foto();return f?`<img src="${f}" alt="">`:n?esc([...n][0].toUpperCase()):ic('pen')};
const TIT={fatura:'Fatura',perfil:'Perfil',cats:'Gastos por categoria',gastos:'Gastos',fluxo:'Fluxo de caixa',detalhe:'Lançamento',similares:'Lançamentos parecidos',conversa:'Pergunte',cofre:'Meta',cofres:'Economizar',orc:'Economizar',edu:'Limites',semana:'Resumo da semana',prev:'Previsão',sim:'Simulador',agentes:'Agentes',agente:'Agente',dados:'Perfil',ajustes:'Preferências',categs:'Categorias',copia:'Dados e arquivos'},SEMT=['dados','ajustes','categs','copia','agente','banco','seg','cartoes','fatura','perfil','lanc','gastos','fluxo','detalhe','similares','conversa','contas','invest','assin','cats','empr','eco','cofre','cofres','orc','edu','semana','prev','sim'];
function shell(){
  marcaPilha();const c=recolhido(),b=document.body.classList,ini=view==='inicio',casaT=ini||view==='invest'||view==='cartoes'&&!calOn,n=NAV.find(x=>x[0]===atual()),barra=['inicio','agentes','lanc','cartoes','fatura','invest'].includes(view)&&!(calOn&&view==='cartoes');
  const t=view==='importar'?imp?.fat?'Importar fatura':'Importar arquivo':TIT[view]||n?.[1]||'';
  b.toggle('col',c);b.toggle('pini',ini);if(!ini)wEd=false;b.toggle('wed1',wEd);b.toggle('cbar',barra);b.toggle('semt',SEMT.includes(view));b.toggle('vlan',view==='lanc');
  $('side').innerHTML=`<div class="in">${logo()}${navs()}</div>${btn('col',`<i>${ic('l')}</i>`,'edge',`aria-label="${c?'Expandir':'Recolher'} menu"`)}`;
  $('hd').innerHTML=`${casaT?btn('view',rosto()+(loaded&&avisosN()?'<i class="pto"></i>':''),'ib av',`data-v="perfil" aria-label="Seu perfil${loaded&&avisosN()?', com avisos':''}"`):view==='lanc'?'':btn('voltar',ic(view==='conversa'?'x':'back'),'ib',`id="volt" aria-label="${view==='conversa'?'Fechar':'Voltar'}"`)}<div><h1 id="ttl">${t}</h1>${ini&&window.meuNome?.()?.trim()?`<span class="nmt" aria-hidden="true">${esc(window.meuNome().trim())}</span>`:''}${view==='assin'&&loaded&&!calOn&&asL().length?`<b class="rol1" aria-hidden="true">${fmt(sum(asL(),x=>x.mes))}</b>`:''}</div>${btn('hide',ic(hidden?'eyeo':'eye'),'ib',`id="hide" aria-pressed="${hidden}" aria-label="Esconder valores"`)}${view==='detalhe'&&detO()?btn('xed','Editar lançamento','ib mesb','aria-haspopup="dialog"'):view==='conversa'?btn('xhis',ic('hist'),'ib','aria-haspopup="dialog" aria-label="Conversas anteriores" title="Conversas anteriores"'):''}${casaT&&loaded&&topoB().length?btn('xbks',`<span class="pilh">${topoB().map(x=>inic(x.close?cardName(x):accName(x),bankC(x),1)).join('')}</span>`+ic('d'),'ib cts','aria-haspopup="dialog" aria-label="Suas contas e cartões"'):''}${['cartoes','assin'].includes(view)&&loaded?`<div class="lcal" role="group" aria-label="Ver como">${btn('xcal',ic('list'),'',`data-v="" aria-label="Lista" aria-pressed="${!calOn}"`)}${btn('xcal',ic('cal'),'',`data-v="1" aria-label="Calendário" aria-pressed="${calOn}"`)}</div>`:''}${view==='cats'?btn('lmes',isY()?ym.slice(0,4):cap1(monthYear(ym)).replace(' de ',' '),'ib mesb',`aria-label="Mudar o período: ${isY()?'ano de '+ym.slice(0,4):mY(ym)}"`):''}${view==='lanc'?btn('lmes',(fil.p!=='m'?RNG[fil.p][0]:isY()?ym.slice(0,4):cap1(mShort(ym))+' '+ym.slice(0,4))+ic('abaixo'),'ib mesb',`aria-label="Mudar o período: ${fil.p!=='m'?RNG[fil.p][0]:isY()?'ano de '+ym.slice(0,4):mY(ym)}"`):''}${btn('theme',ic(escuro()?'sun':'moon'),'ib dsk',`id="tema" aria-label="Usar tema ${escuro()?'claro':'escuro'}"`)}${view==='lanc'?btn('new',ic('plus'),'ib on',`id="add" aria-label="Novo lançamento" title="Novo lançamento" ${loaded?'':'hidden'}`):''}`;
  const fx=['lanc','agentes'].includes(view)?view:'inicio',m=(v,i,t)=>btn('view',ic(i),v===fx?'fixo':'',`data-v="${v}" ${v==='lanc'?'data-f="tudo"':''} aria-label="${t}" title="${t}" ${view===v||v==='inicio'&&ABS.includes(view)?'aria-current="page"':''}`);
  $('bn').innerHTML=barra?`<div class="b1">${btn('impf',ic('scan'),'','aria-label="Importar fatura"')}${btn('xconv','<span>Pergunte ou lance<i> um gasto</i></span>','',`id="vozB" aria-label="Pergunte ou lance um gasto" ${loaded?'':'disabled'}`)}</div><div class="b0">${m('inicio','casa','Início')}${m('lanc','troca','Lançamentos')}${m('agentes','x','Agentes').replace(/<svg.*<\/svg>/,agIc()+(agNovos()?'<i class="pto"></i>':''))}</div>${btn('new',`<svg class="mrc" viewBox="0 0 100 100" aria-hidden="true">${MARCA}</svg>`,'b2',`aria-label="Abrir a conversa" title="Conversa" ${loaded?'':'disabled'}`).replace('data-a="new"','data-a="xpapo"')}`:'';encolhe()}
// no topo da página, a barra fica sobre o menu; ao rolar, tudo vira uma linha só
const encolhe=()=>{const y=scrollY>60;document.body.classList.toggle('curto',y);document.body.style.setProperty('--rol',Math.min(1,Math.max(0,scrollY/130)).toFixed(3));document.querySelectorAll('.b0 button:not(.fixo)').forEach(b=>b.tabIndex=y?-1:0)};
addEventListener('scroll',encolhe,{passive:true});

/* ---------- Início: quadros que a pessoa escolhe e ordena ---------- */
const abasIni=()=>`<div class="qab" role="group" aria-label="Ir para">${[['inicio','Contas'],['cartoes','Cartões'],['invest','Investimentos']].map(([v,t])=>btn('view',t,v===view?'lig':'',`data-v="${v}" ${v===view?'aria-current="page"':''}`)).join('')}</div>`;
// [nome, meio quadro, começa ligado, o que abre, conteúdo]
// a fatura que pede atenção: a que fechou e ainda não foi paga; sem nenhuma, a aberta
const fatV=c=>{const a=invMonth(today(),c),d=fatDeve(c),va=invPaid(c.id,a)?0:invTotal(c.id,a)-invPago(c.id,a);return d?{...d,dv:1,a,va}:{m:a,v:va,d:dueDate(c,a),a,va}};
const WID={
faturas:['Faturas dos cartões',0,1,()=>{
  const td=today(),cs=live('card');if(!cs.length)return`<div class="w">${wt('Cartões')}<p class="wv0">Nenhum cartão cadastrado.</p>${btn('card','Cadastrar cartão','btn')}</div>`;
  return`<div class="w wfat"><div class="desl" tabindex="0" role="group" aria-label="Seus cartões">${cs.map(c=>[c,fatV(c)]).sort((x,y)=>!!y[1].dv-!!x[1].dv||(x[1].dv&&y[1].dv?(x[1].d<y[1].d?-1:x[1].d>y[1].d?1:0):0)).map(([c,{m,v,d,dv,a,va}])=>{return`<button type="button" class="wcar" style="--c:${corB(c)}" data-a="fat" data-c="${esc(c.id)}" data-m="${m}"><span class="faixa${claraB(c)?' esc':''}"><strong>${logoDe(cardName(c),'bco',1)}${esc(cardName(c))}</strong><span>${cardEnd(c)?'•••• '+cardEnd(c):''}</span></span><small>Fatura de ${mLow(m)}</small><b class="wv">${fmt(v)}</b><small class="${dv&&d<td?'red':''}">${dv&&d<td?'Venceu':'Vence'} em ${dLonga(d)}</small>${dv?`<small class="wab">Já fechou. A de ${mLow(a)} está em ${fmt(va)}</small>`:cs.some(x=>fatDeve(x))?'<small class="wab">Aberta</small>':''}</button>`}).join('')}</div>${cs.length>1?`<div class="pts" aria-hidden="true">${cs.map((_,i)=>`<i class="${i?'':'on'}"></i>`).join('')}</div>`:''}</div>`}],
saldo:['Saldo em contas',0,1,()=>{
  const l=live('acc').map(a=>({a,v:bal(a)})).sort((x,y)=>y.v-x.v),T=sum(l,x=>x.v),pos=sum(l,x=>Math.max(0,x.v)),pc=pos>0&&l.every(x=>x.v>=0);
  return wa('contas',wt('Saldo em contas',1)+`<b class="wv ${T<0&&!hidden?'red':''}">${fmt(T)}</b>${pos>0?partes(l.map(x=>[Math.max(0,x.v),`${corB(x.a)}`])):''}${l.slice(0,4).map(x=>`<span class="wl">${inic(accName(x.a),bankC(x.a),1)}<span class="x"><strong>${esc(accName(x.a))}</strong></span><span class="wr"><strong class="${x.v<0&&!hidden?'red':''}">${fmt(x.v)}</strong>${pc&&!hidden?`<small>${pctOf(x.v,pos)}</small>`:''}</span></span>`).join('')||'<span class="wv0">Nenhuma conta cadastrada.</span>'}`)}],
agentes:['Recado dos agentes',0,1,null],
vence:['Vencem em breve',0,1,()=>{
  const td=today(),ate=addD(td,7),L=pend(ymOf(ate)).filter(o=>o.type==='d'&&o.val>0&&o.date<=ate),at=L.filter(o=>o.date<td),q=d=>d<td?'Atrasada':d===td?'Hoje':d===addD(td,1)?'Amanhã':'Em '+pl(days(td,d),'dia','dias');
  return`<div class="w">${btn('view',wt('Vencem em breve',1),'wtb','data-v="lanc" data-f="p"')}${L.length?`${at.length?`<p class="wat">${ic('al')}${pl(at.length,'conta atrasada','contas atrasadas')}, ${fmt(sum(at,o=>o.val))}</p>`:''}${L.slice(0,3).map(o=>linhaT(o,`<span class="${o.date<td?'red':''}">${q(o.date)}</span> • ${dm(o.date)}`)).join('')}${L.length>3?`<small class="wm">E mais ${L.length-3} até ${dm(ate)}</small>`:''}`:'<small class="wm">Nada vence nos próximos 7 dias.</small>'}</div>`}],
fluxo:['Fluxo de caixa',0,1,()=>{
  const x=fxMes();return wa('fluxo',wt('Fluxo de caixa • '+mLow(today()),1)+fxLin(x)+`<span class="wf fim"><strong>${x.T<0?'Falta prevista no mês':'Sobra prevista no mês'}</strong><b class="${x.T<0&&!hidden?'red':''}">${fmt(Math.abs(x.T))}</b></span>`)}],
semana:['Limite da semana',0,1,()=>{
  const x=efLigado()&&efSem(),f=x.resta<0;if(!x?.lim)return wSemL('m');
  return btn('edt',wt('Limite da semana',1)+`<b class="wv ${f&&!hidden?'red':''}">${fmt(Math.abs(x.resta))}</b><small>${f?'acima do limite':'para gastar até domingo'}</small><span class="wesp"></span>${bar(x.g,x.lim,`var(--${efCor(x)})`)}<span class="w2"><small>Gasto: ${fmt(x.g)}</small><small>Limite: ${fmt(x.lim)}</small></span>`,'w','data-v="lim"')}],
prev:['Previsão',0,1,()=>{const P=efPlanoMes(3);if(!P||!Object.keys(S.tx).length)return'';const f=P.L.at(-1),n=P.pior.c<0;
  return wa('prev',wt('Previsão para o fim de '+mLow(f.m),1)+`<b class="wv ${f.c<0&&!hidden?'red':''}">${fmt(f.c)}</b><small class="${n&&!hidden?'red':''}">${n?`Faltam ${fmt(-P.pior.c)} em ${dm(P.pior.d)}`:'Sem faltar em nenhum dia'}</small>${pvGraf(P,'w')}`)}],
resumo:['Resumo da semana',0,1,()=>{const x=semDados(segDe(today()));return wa('semana',wt('Resumo da semana',1)+`<b class="wv">${fmt(x.fp)}</b><small>${x.D.length?'para pagar até domingo':'Nada a pagar até domingo'}</small><span class="wesp"></span><span class="w2"><small>A receber: ${fmt(x.fr)}</small><small>Já pago: ${fmt(x.jp)}</small></span>`)}],
limite:['Limite usado',0,1,()=>{
  const L=live('card').filter(c=>c.limit),T=sum(L,c=>c.limit),U=sum(L,usedOf);if(!T)return'';
  return wa('cartoes',wt('Limite usado',1)+`<b class="wv">${fmt(U)}</b><span class="wesp"></span>${bar(U,T,`var(--${U>T?'red':'ora'})`)}<span class="w2"><small>${U>T?'Passou: '+fmt(U-T):'Disp.: '+fmt(T-U)}</small><small>Total: ${fmt(T)}</small></span>`,'data-t="l"')}],
parc:['Parcelamentos',1,1,()=>{const I=installments();return wa('cartoes',`<span class="wtp"><span class="sb0" style="--c:var(--ora)">${ic('card')}</span>${ic('r')}</span><small>Parcelamentos</small><b class="wn">${hidden?'••':I.list.length}</b><small>Em andamento</small>`,'data-t="p"')}],
atual:['Fatura atual',1,1,()=>{
  const c=live('card')[0];if(!c)return'';const{m,v,d,dv}=fatV(c);
  return`<button type="button" class="w" data-a="fat" data-c="${esc(c.id)}" data-m="${m}"><span class="wtp">${inic(cardName(c),bankC(c),1)}<strong class="x">${cardEnd(c)?'•••• '+cardEnd(c):''}</strong>${ic('r')}</span><small>Fatura ${dv?'fechada':'atual'}</small><b class="wn">${fmt(v)}</b><small>${d<today()?'Venceu':'Vence'} ${dLonga(d)}</small></button>`}],
gastos:['Gastos do mês',0,1,()=>{
  const m=ymOf(today()),D=mesmoDia(),q=D.b>0?Math.round((D.a-D.b)/D.b*100):0;
  return wa('gastos',wt('Gastos do dia a dia • este mês',1)+`<b class="wv">${fmt(D.a)}</b><small>${D.b>0&&!hidden&&q?`<span class="${q>0?'red':'grn'}">${q>0?'↑':'↓'} ${Math.abs(q)}%</span> sobre ${mLow(addM(m,-1))} até o mesmo dia`:'Sem contas fixas nem parcelas antigas'}</small>${linhaG(m)||'<span class="wesp"></span>'}`)}],
ult:['Transações recentes',0,1,()=>{
  const td=today(),c=ymOf(td),L=[addM(c,-1),c].flatMap(m=>items(m).filter(o=>!o.inv&&o.paid)).concat(Object.values(S.tx).filter(t=>t.card&&!t.rep).map(t=>occ(t,t.im)).filter(Boolean)).filter(o=>o.date<=td).sort(novos).slice(0,5);
  return`<div class="w">${btn('view',wt('Transações recentes',1),'wtb','data-v="lanc" data-f="tudo"')}${L.map(o=>linhaT(o)).join('')||'<p class="wv0 meio">Sem transações recentes</p>'}</div>`}],
cat:['Gastos por categoria',1,1,()=>{
  const l=byCat(gasCat([ymOf(today())])),T=sum(l,x=>x[1]);
  return wa('cats',`<span class="wtp"><span></span>${ic('r')}</span>${partes(l.length?l.map(([k,v])=>[v,k?`var(--c${corOf(k)})`:'var(--fline)']):[])}<small class="desce">Gastos • este mês</small><b class="wn">${fmt(T)}</b>`,'data-t="tudo"')}],
assin:['Assinaturas',1,1,()=>{const L=asL();return wa('assin',`<span class="wtp"><span class="pilh">${L.slice(0,3).map(x=>inic(x.o.desc,hue(x.r))).join('')}</span>${ic('r')}</span><small class="desce">Assinaturas</small><b class="wn">${fmt(sum(L,x=>x.mes))}</b><small>${L.length?pl(L.length,'assinatura','assinaturas'):'Nenhuma'}</small>`)}],
inv:['Investimentos',0,0,()=>{const l=iok()?invs():[],T=sum(l,x=>x.val||0);return wa('invest',wt('Investimentos',1)+`<b class="wv">${fmt(T)}</b>${T>0?partes(l.map(x=>[x.val||0,`var(--c${corDe(x)})`])):''}${l.slice(0,3).map(x=>`<span class="wl">${inic(x.name,corDe(x))}<span class="x"><strong>${esc(x.name)}</strong></span><span class="wr"><strong>${fmt(x.val||0)}</strong></span></span>`).join('')||'<span class="wv0">Nenhum investimento anotado.</span>'}`)}],
empr:['Empréstimos',0,1,null],sim:['Simulador',1,1,null],metas:['Economizar',1,1,null]};
const wt=(t,r)=>`<span class="wt">${t}${r?ic('r'):''}</span>`,wa=(v,h,d='')=>btn('view',h,'w',`data-v="${v}" ${d}`);
const partes=l=>{const T=sum(l,x=>x[0]);return`<span class="parts" aria-hidden="true">${T>0?l.filter(x=>x[0]>0).map(([v,c])=>`<i style="--c:${c};--w:${v/T*100}%"></i>`).join(''):''}</span>`};
let wid={o:[],x:{},s:{},h:{}};try{const w=JSON.parse(localStorage.getItem('quadros')),ob=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{};if(Array.isArray(w?.o)&&w.x)wid={o:w.o,x:ob(w.x),s:ob(w.s),h:ob(w.h)}}catch{}
const widL=()=>{const k=Object.keys(WID),o=wid.o.filter((x,i,a)=>k.includes(x)&&a.indexOf(x)===i);k.forEach((x,i)=>{if(!o.includes(x))o.splice(wid.o.length?x==='agentes'&&o.includes('saldo')?o.indexOf('saldo')+1:o.length:i,0,x)});return o},widOn=k=>wid.x[k]??!!WID[k][2];
/* cada widget tem um desenho por tamanho: p é meia largura (2x2), m é a linha inteira (2x4), g é a linha inteira e alto (4x4).
   Os que já existiam vêm de WID; aqui entram os outros tamanhos. */
const wMeio=(v,topo,t,n,pe='',d='')=>wa(v,`<span class="wtp">${topo}${ic('r')}</span><small class="desce">${t}</small><b class="wn">${n}</b>${pe?`<small>${pe}</small>`:''}`,d);
const wLin=(av,t,s,v,p='',c='')=>`<span class="wl">${av}<span class="x"><strong>${t}</strong>${s?`<small>${s}</small>`:''}</span><span class="wr"><strong class="${c}">${v}</strong>${p?`<small>${p}</small>`:''}</span></span>`;
const wPilha=(l,n)=>`<span class="pilh">${l.slice(0,n).join('')}${l.length>n?`<span class="bco mais">+${l.length-n}</span>`:''}</span>`;
const wIc=(i,c)=>`<span class="sb0" style="--c:var(--${c})">${ic(i)}</span>`;
const wVence=()=>{const td=today(),ate=addD(td,7);return pend(ymOf(ate)).filter(o=>o.type==='d'&&o.val>0&&o.date<=ate)};
const wQuando=d=>{const n=days(today(),d);return n<0?'Atrasada':n===0?'Hoje':n===1?'Amanhã':'Em '+pl(n,'dia','dias')};
const wAs=()=>{const L=asL(),c=L.map(x=>x.o.date).filter(d=>d>=today()).sort()[0];return{L,T:fmt(sum(L,x=>x.mes)),px:!L.length?'Nenhuma assinatura':c?'Próxima '+wQuando(c).toLowerCase():pl(L.length,'assinatura','assinaturas'),av:L.map(x=>inic(x.o.desc,hue(x.r)))}};
const wCat=()=>{const l=byCat(gasCat([ymOf(today())])),T=sum(l,x=>x[1]);return{l,T,b:partes(l.map(([k,v])=>[v,k?`var(--c${corOf(k)})`:'var(--fline)'])),n:k=>esc(allCats()[k]?.name||'Sem categoria'),p:k=>`<i class="wpt" style="--c:${k?`var(--c${corOf(k)})`:'var(--fline)'}"></i>`}};
// sem limite ligado, o widget convida a definir: é por ele que se chega à tela
const wSemL=s=>s==='p'?wMeio('edu',wIc('dial','grn'),'Limite da semana','Definir'):wa('edu',wt('Limite da semana',1)+'<b class="wv">Definir</b><small>Quanto dá para gastar por semana, pela sua renda e suas contas</small>');
const wEm=()=>{const td=today(),{l,v}=emContas(),T=F=>sum(F||[],o=>o.v),L=[...l.map(x=>({n:x.t.desc,F:x.F,v:v(x),f:T(x.F),N:x.F?emNum(x.t):0})),...Object.values(emD().c||{}).map(x=>({n:x.t,F:emFol(x,td),v:x.v,N:0})).filter(x=>x.F.length).map(x=>({...x,f:T(x.F)}))].sort((a,b)=>b.f-a.f);
  return{L,T:sum(L,x=>x.f),M:sum(L,x=>x.v),s:x=>!x.F?'Sem data para acabar':`${x.F.length===1?'Falta 1 parcela':`Faltam ${x.F.length} parcelas`}, até ${mShort(ymOf(x.F.at(-1).d))} ${x.F.at(-1).d.slice(0,4)}`}};
const wMt=()=>{const G=xok()?live('goal'):[];return{G,S:G.length?savedAll():0,T:sum(G,g=>g.target||0)}};
const wSimB=()=>`<span class="wsb">${btn('xsc',ic('card')+'Uma compra')}${btn('xpvs',ic('calc')+'Uma mudança')}</span>`;
const wInv=()=>{const l=iok()?invs():[];return{l,T:sum(l,x=>x.val||0)}};
const WTM={
faturas:{d:'m',p(){const C=live('card');if(!C.length)return WID.faturas[3]();return wMeio('cartoes',wPilha(C.map(c=>inic(cardName(c),bankC(c),1)),3),'Total em faturas',fmt(sum(C,c=>fatV(c).v)),pl(C.length,'cartão','cartões'),'data-t="f"')},
  g(){const C=live('card');if(!C.length)return WID.faturas[3]();const F=C.map(c=>[c,fatV(c)]).sort((a,b)=>a[1].d<b[1].d?-1:1);return wa('cartoes',wt('Total em faturas',1)+`<b class="wv">${fmt(sum(F,x=>x[1].v))}</b>${F.slice(0,5).map(([c,f])=>wLin(inic(cardName(c),bankC(c),1),esc(cardName(c)),`${f.d<today()&&f.v>0?'Venceu':'Vence'} ${dLonga(f.d)}`,fmt(f.v))).join('')}`,'data-t="f"')}},
saldo:{d:'g',p(){const L=live('acc');return wMeio('contas',wPilha(L.map(a=>inic(accName(a),bankC(a),1)),3)||'<span></span>','Saldo em contas',fmt(sum(L,bal)),pl(L.length,'conta','contas'))},
  m(){const L=live('acc'),T=sum(L,bal);return wa('contas',wt('Saldo em contas',1)+`<b class="wv ${T<0&&!hidden?'red':''}">${fmt(T)}</b>${partes(L.map(a=>[Math.max(0,bal(a)),corB(a)]))}<small>${pl(L.length,'conta','contas')}</small>`)}},
agentes:{d:'m',p(){if(!Object.keys(S.tx).length)return'';const T=agL().filter(x=>x.on),x=agRec()[0],ct=s=>s.length>46?s.slice(0,44).trim()+'…':s;if(!x)return btn('view',`<span class="wtp"><span class="pilh">${T.length?agAv(T[0].A.id):agIc()}</span>${ic('r')}</span><small class="desce">Agentes</small><span class="agt">${T.length?'Está tudo calmo':'Monte o seu time'}</span>`,'w wag','data-v="agentes"');
  return btn('xag',`<span class="wtp"><span>${agAv(x.A.id)}</span>${x.novo?'<i class="agn"></i><span class="sr">Não lido</span>':ic('r')}</span><small class="desce">${x.A.n}</small><span class="agt">${esc(ct(agTx(x.r.t)))}</span>`,'w wag',`data-v="${x.A.id}"`)},
  g(){if(!Object.keys(S.tx).length)return'';const R=agRec().slice(0,4);if(R.length<2)return WID.agentes[3]();return`<div class="w">${btn('view',wt('Recados dos agentes',1),'wtb','data-v="agentes"')}<div class="wags">${R.map(x=>btn('xag',`${agAv(x.A.id)}<span class="x"><strong>${x.A.n}</strong><small>${x.r.t}</small></span>${x.novo?'<i class="agn"></i><span class="sr">Não lido</span>':''}`,'',`data-v="${x.A.id}"`)).join('')}</div></div>`}},
vence:{d:'g',p(){const L=wVence(),a=L.filter(o=>o.date<today()).length;return wMeio('lanc',wIc('cal',a?'red':'ora'),'Vencem em 7 dias',fmt(sum(L,o=>o.val)),a?`<span class="red">${pl(a,'atrasada','atrasadas')}</span>`:L.length?pl(L.length,'conta','contas'):'Nada a vencer','data-f="p"')},
  m(){const L=wVence(),o=L[0];return`<div class="w">${btn('view',wt('Vencem em 7 dias',1),'wtb','data-v="lanc" data-f="p"')}<b class="wv">${fmt(sum(L,o=>o.val))}</b>${o?linhaT(o,`<span class="${o.date<today()?'red':''}">${wQuando(o.date)}</span> • ${dm(o.date)}`):'<small>Nada vence nos próximos 7 dias.</small>'}</div>`}},
fluxo:{d:'g',p(){const x=fxMes();return wMeio('fluxo',wIc('troca',x.T<0?'red':'grn'),x.T<0?'Falta no mês':'Sobra no mês',fmt(Math.abs(x.T)),'Prevista')},
  m(){const x=fxMes();return wa('fluxo',wt('Fluxo de caixa • '+mLow(today()),1)+`<b class="wv ${x.T<0&&!hidden?'red':''}">${fmt(Math.abs(x.T))}</b><small>${x.T<0?'Falta prevista no mês':'Sobra prevista no mês'}</small><span class="wduo"><span><small>Entradas</small><strong class="grn">${fmt(x.rp+x.rf)}</strong></span><span><small>Saídas</small><strong>${fmt(x.dp+x.df)}</strong></span></span>`)}},
semana:{d:'m',p(){const x=efLigado()&&efSem(),f=x.resta<0;if(!x?.lim)return wSemL('p');return btn('edt',`<span class="wtp">${wIc('dial',f?'red':'grn')}${ic('r')}</span><small class="desce">${f?'Acima do limite':'Até domingo'}</small><b class="wn">${fmt(Math.abs(x.resta))}</b>${bar(x.g,x.lim,`var(--${efCor(x)})`)}`,'w','data-v="lim"')},
  g(){const x=efLigado()&&efSem(),f=x.resta<0;if(!x?.lim)return wSemL('g');const C=wCat();return btn('edt',wt('Limite da semana',1)+`<b class="wv ${f&&!hidden?'red':''}">${fmt(Math.abs(x.resta))}</b><small>${f?'acima do limite':'para gastar até domingo'}</small>${bar(x.g,x.lim,`var(--${efCor(x)})`)}<span class="w2"><small>Gasto: ${fmt(x.g)}</small><small>Limite: ${fmt(x.lim)}</small></span>${byCat(x.G).slice(0,4).map(([k,v])=>wLin(C.p(k),C.n(k),'',fmt(v))).join('')||'<span class="wv0">Nenhum gasto nesta semana.</span>'}`,'w','data-v="lim"')}},
prev:{d:'g',p(){const P=efPlanoMes(3);if(!P||!Object.keys(S.tx).length)return'';const f=P.L.at(-1),n=P.pior.c<0;return wMeio('prev',wIc('clock',n?'red':'grn'),'Fim de '+mLow(f.m),fmt(f.c),n?`<span class="red">Falta em ${dm(P.pior.d)}</span>`:'Sem faltar')},
  m(){const P=efPlanoMes(3);if(!P||!Object.keys(S.tx).length)return'';const n=P.pior.c<0;return wa('prev',wt('Previsão do saldo',1)+`<span class="wduo">${[P.L[0],P.L.at(-1)].map(x=>`<span><small>Fim de ${mLow(x.m)}</small><strong class="${x.c<0&&!hidden?'red':''}">${fmt(x.c)}</strong></span>`).join('')}</span><small class="${n&&!hidden?'red':''}">${n?`Faltam ${fmt(-P.pior.c)} em ${dm(P.pior.d)}`:'Sem faltar em nenhum dia'}</small>`)}},
resumo:{d:'m',p(){const x=semDados(segDe(today()));return wMeio('semana',wIc('cal','ora'),'A pagar na semana',fmt(x.fp),'Até domingo')},
  g(){const x=semDados(segDe(today()));return wa('semana',wt('Resumo da semana',1)+`<b class="wv">${fmt(x.fp)}</b><small>${x.D.length?'para pagar até domingo':'Nada a pagar até domingo'}</small>${x.D.slice(0,4).map(o=>wLin(sbo(o),ttl(o),wQuando(o.date),fmt(o.val))).join('')}<span class="w2"><small>A receber: ${fmt(x.fr)}</small><small>Já pago: ${fmt(x.jp)}</small></span>`)}},
limite:{d:'m',p(){const L=live('card').filter(c=>c.limit),T=sum(L,c=>c.limit),U=sum(L,usedOf);if(!T)return'';return wa('cartoes',`<span class="wtp">${wIc('dial',U>T?'red':'ora')}${ic('r')}</span><small class="desce">Limite usado</small><b class="wn">${hidden?'••':Math.round(U/T*100)}%</b>${bar(U,T,`var(--${U>T?'red':'ora'})`)}`,'data-t="l"')},
  g(){const L=live('card').filter(c=>c.limit),T=sum(L,c=>c.limit),U=sum(L,usedOf);if(!T)return'';return wa('cartoes',wt('Limite usado',1)+`<b class="wv">${fmt(U)}</b><small>de ${fmt(T)}</small>${L.slice(0,4).map(c=>{const u=usedOf(c);return wLin(inic(cardName(c),bankC(c),1),esc(cardName(c)),'Disponível: '+fmt(c.limit-u),hidden?'••%':Math.round(u/c.limit*100)+'%','',u>c.limit?'red':'')+bar(u,c.limit,`var(--${u>c.limit?'red':'ora'})`)}).join('')}`,'data-t="l"')}},
parc:{d:'p',m(){const I=installments();return wa('cartoes',wt('Parcelamentos',1)+`<b class="wv">${fmt(I.total)}</b><small>${I.list.length?`Falta pagar em ${pl(I.list.length,'compra','compras')}`:'Nenhuma compra parcelada'}</small>${I.list.length?`<small>${fmt(I.months[0][1])} neste mês</small>`:''}`,'data-t="p"')},
  g(){const I=installments();return wa('cartoes',wt('Parcelamentos',1)+`<b class="wv">${fmt(I.total)}</b><small>${I.list.length?'Falta pagar':'Nenhuma compra parcelada'}</small>${I.list.slice(0,4).map(x=>wLin(inic(x.t.desc,hue(x.t.id)),esc(x.t.desc),`${pl(x.n,'parcela','parcelas')} até ${mShort(x.end)} ${x.end.slice(0,4)}`,fmt(x.left))).join('')}`,'data-t="p"')}},
atual:{d:'p',m(){const c=live('card')[0];if(!c)return'';const{m,v,d,dv}=fatV(c);return`<button type="button" class="w" data-a="fat" data-c="${esc(c.id)}" data-m="${m}">${wt(`Fatura ${dv?'fechada':'atual'} • ${esc(cardName(c))}`,1)}<b class="wv">${fmt(v)}</b><small>${d<today()?'Venceu':'Vence'} ${dLonga(d)}</small>${c.limit?bar(usedOf(c),c.limit,corB(c))+`<small>${hidden?'••':Math.round(usedOf(c)/c.limit*100)}% do limite</small>`:''}</button>`},
  g(){const c=live('card')[0];if(!c)return'';const{m,v,d,dv}=fatV(c),L=month(m).filter(o=>o.card===c.id).sort(novos).slice(0,4);return`<div class="w"><button type="button" class="wtb" data-a="fat" data-c="${esc(c.id)}" data-m="${m}">${wt(`Fatura ${dv?'fechada':'atual'} • ${esc(cardName(c))}`,1)}</button><b class="wv">${fmt(v)}</b><small>${d<today()?'Venceu':'Vence'} ${dLonga(d)}</small>${L.map(o=>linhaT(o)).join('')||'<p class="wv0 meio">Nenhuma compra nesta fatura</p>'}</div>`}},
gastos:{d:'m',p(){const D=mesmoDia(),q=D.b>0?Math.round((D.a-D.b)/D.b*100):0;return wMeio('gastos',wIc('bars','grn'),'Gastos do mês',fmt(D.a),D.b>0&&!hidden&&q?`<span class="${q>0?'red':'grn'}">${q>0?'↑':'↓'} ${Math.abs(q)}%</span> sobre ${mShort(addM(ymOf(today()),-1))}`:'Este mês')},
  g(){const m=ymOf(today()),D=mesmoDia(),C=wCat();return wa('gastos',wt('Gastos do dia a dia • este mês',1)+`<b class="wv">${fmt(D.a)}</b>${linhaG(m)||'<span class="wesp"></span>'}${byCat(D.A).slice(0,3).map(([k,v])=>wLin(C.p(k),C.n(k),'',fmt(v))).join('')}`)}},
ult:{d:'g',p(){const o=wUlt(1)[0];return o?wa('lanc',`<span class="wtp">${sbo(o)}${ic('r')}</span><small class="desce">Última transação</small><b class="wn">${o.type==='r'?'+':''}${fmt(Math.abs(o.val))}</b><small class="wcor">${ttl(o)}</small>`,'data-f="tudo"'):wMeio('lanc',wIc('troca','grn'),'Última transação',fmt(0),'Nenhuma ainda','data-f="tudo"')},
  m(){return wUltT(2)}},
cat:{d:'p',m(){const C=wCat();return wa('cats',wt('Gastos por categoria • este mês',1)+`<b class="wv">${fmt(C.T)}</b>${C.b}<span class="wleg">${C.l.slice(0,3).map(([k])=>`<small>${C.p(k)}${C.n(k)}</small>`).join('')||'<small>Nenhum gasto ainda</small>'}</span>`,'data-t="tudo"')},
  g(){const C=wCat();return wa('cats',wt('Gastos por categoria • este mês',1)+`<b class="wv">${fmt(C.T)}</b>${C.b}${C.l.slice(0,5).map(([k,v])=>wLin(C.p(k),C.n(k),'',fmt(v),hidden?'':pctOf(v,C.T))).join('')||'<span class="wv0">Nenhum gasto ainda.</span>'}`,'data-t="tudo"')}},
assin:{d:'p',m(){const A=wAs();return wa('assin',wt('Assinaturas por mês',1)+`<b class="wv">${A.T}</b>${A.L.length?`<span class="wpl">${wPilha(A.av,4)}</span>`:''}<small>${A.px}</small>`)},
  g(){const A=wAs();return wa('assin',wt('Assinaturas por mês',1)+`<b class="wv">${A.T}</b>${A.L.slice(0,5).map((x,i)=>wLin(A.av[i],esc(x.o.desc),`${dCurta(x.o.date)}${x.o.date>=today()?' • '+wQuando(x.o.date).toLowerCase():''}`,fmt(x.o.val))).join('')||'<span class="wv0">Nenhuma assinatura ainda.</span>'}`)}},
inv:{d:'g',p(){const I=wInv();return wMeio('invest',I.l.length?wPilha(I.l.map(x=>inic(x.name,corDe(x))),3):wIc('up','grn'),'Investimentos',fmt(I.T),I.l.length?pl(I.l.length,'investimento','investimentos'):'Nenhum anotado')},
  m(){const I=wInv();return wa('invest',wt('Investimentos',1)+`<b class="wv">${fmt(I.T)}</b>${partes(I.l.map(x=>[x.val||0,`var(--c${corDe(x)})`]))}<small>${I.l.length?pl(I.l.length,'investimento','investimentos'):'Nenhum anotado'}</small>`)}},
empr:{d:'m',p(){const E=wEm();return wMeio('empr',wIc('juro','c1'),'Empréstimos',E.L.length?fmt(E.T):'Adicionar',E.L.length?'Falta pagar':'Nenhum ainda')},
  m(){const E=wEm(),x=E.L[0];return wa('empr',wt('Empréstimos',1)+(x?`<b class="wv">${fmt(E.T)}</b><small>${E.L.length===1?E.s(x):pl(E.L.length,'empréstimo','empréstimos')}</small>${E.L.length===1&&x.N>x.F?.length?bar(x.N-x.F.length,x.N,'var(--focus)'):''}<small>${fmt(E.M)} por mês</small>`:'<b class="wv">Adicionar</b><small>Veja quanto falta e quanto economiza se quitar antes</small>'))},
  g(){const E=wEm();return E.L.length?wa('empr',wt('Empréstimos',1)+`<b class="wv">${fmt(E.T)}</b><small>Falta pagar, ${fmt(E.M)} por mês</small>${E.L.slice(0,4).map(x=>wLin(wIc('juro','c1'),esc(x.n),E.s(x),fmt(x.v))).join('')}`):WTM.empr.m()}},
sim:{d:'p',p(){return wMeio('sim',wIc('calc','c2'),'Simulador','Simular','Compra ou mudança')},
  m(){return`<div class="w">${btn('xsc',wt('Simulador',1),'wtb')}<small>Veja o efeito no seu saldo antes de decidir</small>${wSimB()}</div>`},
  g(){const P=live('card').length?prazos(today()).slice(0,3):[];return`<div class="w">${btn('xsc',wt('Simulador',1),'wtb')}<small>Veja o efeito no seu saldo antes de decidir</small>${wSimB()}${P.length?`<small class="wesq">Comprando hoje, você paga em</small>${P.map(x=>wLin(inic(cardName(x.c),bankC(x.c),1),esc(cardName(x.c)),'',dm(x.d))).join('')}`:''}</div>`}},
metas:{d:'p',p(){const M=wMt();return wMeio('eco',wIc('pig','c4'),'Economizar',M.G.length?fmt(M.S):'Criar meta',M.G.length?(M.T&&!hidden?pctOf(M.S,M.T)+' das metas':pl(M.G.length,'meta','metas')):'Nenhuma ainda')},
  m(){const M=wMt();return wa('eco',wt('Economizar',1)+(M.G.length?`<b class="wv">${fmt(M.S)}</b><small>de ${fmt(M.T)} em ${pl(M.G.length,'meta','metas')}</small>${bar(M.S,M.T,'var(--focus)')}`:'<b class="wv">Criar meta</b><small>Viagem, reserva ou uma compra, com prazo e quanto guardar por mês</small>'))},
  g(){const M=wMt();return M.G.length?wa('eco',wt('Economizar',1)+`<b class="wv">${fmt(M.S)}</b><small>de ${fmt(M.T)}</small>${M.G.slice(0,4).map(g=>{const p=goalPlan(g);return wLin(gEmo(g),esc(g.name),p.left?prz(g):'Alcançada',fmt(p.saved))+bar(p.saved,g.target,`var(--c${corDe(g)})`)}).join('')}`):WTM.metas.m()}}};
// a tela de cada widget, para abrir também direto da galeria
const TEW={faturas:'cartoes',saldo:'contas',agentes:'agentes',vence:'lanc',fluxo:'fluxo',semana:'edu',prev:'prev',resumo:'semana',limite:'cartoes',parc:'cartoes',atual:'cartoes',gastos:'gastos',ult:'lanc',cat:'cats',assin:'assin',inv:'invest',empr:'empr',sim:'sim',metas:'eco'};
const wUlt=n=>{const td=today(),c=ymOf(td);return[addM(c,-1),c].flatMap(m=>items(m).filter(o=>!o.inv&&o.paid)).concat(Object.values(S.tx).filter(t=>t.card&&!t.rep).map(t=>occ(t,t.im)).filter(Boolean)).filter(o=>o.date<=td).sort(novos).slice(0,n)};
const wUltT=n=>`<div class="w">${btn('view',wt('Transações recentes',1),'wtb','data-v="lanc" data-f="tudo"')}${wUlt(n).map(o=>linhaT(o)).join('')||'<p class="wv0 meio">Sem transações recentes</p>'}</div>`;
for(const k in WTM)WTM[k][WTM[k].d]??=()=>WID[k][3]();
const TAMS=[['p','2x2','Pequeno, meia linha'],['m','2x4','Médio, linha inteira'],['g','4x4','Grande, linha inteira']],tamW=k=>['p','m','g'].includes(wid.s?.[k])?wid.s[k]:WTM[k].d,nW=k=>WID[k][0];
// com os dados deste widget ocultos, ele se desenha como se o olho do topo estivesse fechado
function desW(k,s=tamW(k),oc=wid.h?.[k]){const h=hidden;if(!oc||h)return WTM[k][s]();hidden=true;agC=null;try{return WTM[k][s]()}finally{hidden=h;agC=null}}
const clW=s=>s==='p'?' m':s==='g'?' g':'';
let wEd=false;
const ctlW=k=>`<button type="button" class="wx" data-a="xwx" data-id="${k}" aria-label="Remover ${nW(k)}">${ic('x')}</button><button type="button" class="wo" data-a="xwo" data-id="${k}" aria-haspopup="dialog" aria-label="Opções de ${nW(k)}">${ic('pts')}</button>`;
function widsIni(){return`<div class="wids">${widL().filter(widOn).map(k=>[k,desW(k)]).filter(x=>x[1]).map(([k,h])=>`<div class="wc${clW(tamW(k))}" data-w="${k}"><div class="wi" ${wEd?'inert':''}>${h}</div>${wEd?ctlW(k):''}</div>`).join('')}</div>`}
const peW=()=>wEd?btn('wedit',ic('plus')+'Adicionar','btn')+btn('wok','Concluir','btn pri'):btn('wedit',ic('plus')+'Adicionar widgets','btn')+'<small>Segure um widget para mudar o tamanho, o lugar ou remover.</small>';
// entra e sai da edição sem redesenhar a tela, porque o dedo pode já estar segurando um widget
function modoW(on){if(wEd===on)return;wEd=on;document.body.classList.toggle('wed1',on);document.querySelectorAll('#main .wids .wc').forEach(e=>{e.firstElementChild.inert=on;e.querySelectorAll('.wx,.wo').forEach(b=>b.remove());if(on)e.insertAdjacentHTML('beforeend',ctlW(e.dataset.w))});const p=document.querySelector('.wmais');if(p)p.innerHTML=peW()}
const salvaWid=w=>{wid={...wid,...w};guarda('quadros',JSON.stringify(wid));if(view==='inicio')render()};
Object.assign(P,{up2:'<path d="m6 15 6-6 6 6"/>',pts:'<path d="M5 12h.01M12 12h.01M19 12h.01"/>',lixo:'<path d="M4 7h16M9 7V4.500h6V7M6 7l1 13h10l1-13M10 11v5.500M14 11v5.500"/>'});
/* o menu que aparece ao segurar */
const wmn=document.createElement('dialog');wmn.id='wmn';document.body.append(wmn);let wmK='';
wmn.addEventListener('click',e=>{if(e.target===wmn)wmn.close()});
function menuW(k,x,y){
  if(!WTM[k]||wmn.open)return;wmK=k;const oc=!!wid.h?.[k],V=[...document.querySelectorAll('#main .wids .wc')].map(e=>e.dataset.w),i=V.indexOf(k);
  wmn.setAttribute('aria-label','Opções de '+nW(k));
  wmn.innerHTML=btn('wmh',ic(oc||hidden?'eye':'eyeo')+(oc?'Mostrar dados':'Ocultar dados'),'',hidden?'disabled':'')+(wEd?`<div class="wmv">${btn('wmv',ic('up2')+'Subir','',`data-v="-1" ${i>0?'':'disabled'}`)}${btn('wmv',ic('d')+'Descer','',`data-v="1" ${i<V.length-1?'':'disabled'}`)}</div>`:btn('wme',ic('pen')+'Editar widgets'))+btn('wmr',ic('lixo')+'Remover','red')+`<div class="wmt" role="group" aria-label="Tamanho">${TAMS.map(([s,t,a])=>btn('wms',t,'',`data-v="${s}" aria-pressed="${s===tamW(k)}" aria-label="${t}. ${a}"`)).join('')}</div>`;
  wmn.showModal();const r=wmn.getBoundingClientRect(),li=(v,t,n)=>Math.max(12,Math.min(v,t-n-12));wmn.style.left=li(x-r.width/2,innerWidth,r.width)+'px';wmn.style.top=li(y-r.height/3,innerHeight,r.height)+'px';trilha()}
const ordemW=V=>{const o=widL();let i=0;return o.map(k=>V.includes(k)?V[i++]:k)};
/* segurar abre o menu; continuar segurando e mover arrasta. Na edição, segurar um instante já arrasta. */
let sg0=null,comeu=false;
const soltaW=()=>{if(!sg0)return;clearTimeout(sg0.t);cancelAnimationFrame(sg0.r);sg0.e.classList.remove('wpg','wdr');sg0.e.style.transform='';const d=sg0.d;sg0=null;if(d)salvaWid({o:ordemW([...document.querySelectorAll('#main .wids .wc')].map(e=>e.dataset.w))})};
document.addEventListener('pointerdown',e=>{comeu=false;if(sg0)return soltaW();const c=e.target.closest?.('#main .wids .wc');if(!c||e.button||!e.isPrimary||e.target.closest('.wx,.wo')||view!=='inicio')return;
  const m=e.pointerType==='mouse';sg0={e:c,m,x:e.clientX,y:e.clientY,cx:e.clientX,cy:e.clientY};
  if(m&&wEd)return;
  sg0.t=setTimeout(()=>{if(!sg0)return;sg0.ok=comeu=true;navigator.vibrate?.(wEd?8:18);if(wEd)pegaW();else{c.classList.add('wpg');menuW(c.dataset.w,sg0.x,sg0.y)}},wEd?170:430)},true);
function pegaW(){const g=sg0;if(!g||g.d)return;if(wmn.open)wmn.close();modoW(true);comeu=true;g.d=true;g.e.classList.remove('wpg');g.e.classList.add('wdr');g.ol=g.e.offsetLeft;g.ot=g.e.offsetTop;g.sy=scrollY;g.px=g.cx;g.py=g.cy;
  const roda=()=>{if(sg0!==g)return;const v=g.cy<120?-9:g.cy>innerHeight-170?9:0;if(v){const a=scrollY;scrollBy(0,v);if(scrollY!==a)levaW()}g.r=requestAnimationFrame(roda)};roda()}
function levaW(){const g=sg0,e=g.e,P0=e.parentElement,R=P0.getBoundingClientRect(),px=g.cx-R.left,py=g.cy-R.top;
  const poe=()=>e.style.transform=`translate(${g.ol+g.cx-g.px-e.offsetLeft}px,${g.ot+g.cy-g.py+scrollY-g.sy-e.offsetTop}px) scale(1.03)`;
  const alvo=[...P0.children].find(c=>c!==e&&px>=c.offsetLeft&&px<=c.offsetLeft+c.offsetWidth&&py>=c.offsetTop&&py<=c.offsetTop+c.offsetHeight);
  if(!alvo)g.ult=null;else if(alvo!==g.ult){g.ult=alvo;const L=[...P0.children],i=L.indexOf(e),j=L.indexOf(alvo),O=L.map(c=>[c,c.offsetLeft,c.offsetTop]);
    // quem está na mão nunca sai do lugar no documento: os outros é que passam por ele
    if(j>i)L.slice(i+1,j+1).forEach(c=>P0.insertBefore(c,e));else{let r=e;for(const c of L.slice(j,i).reverse()){r.after(c);r=e}}
    if(!matchMedia('(prefers-reduced-motion:reduce)').matches)for(const[c,x,y]of O)if(c!==e&&(x!==c.offsetLeft||y!==c.offsetTop))c.animate([{translate:`${x-c.offsetLeft}px ${y-c.offsetTop}px`},{translate:'0 0'}],{duration:190,easing:'cubic-bezier(.2,.8,.3,1)'})}
  poe()}
document.addEventListener('pointermove',e=>{const g=sg0;if(!g||!e.isPrimary)return;g.cx=e.clientX;g.cy=e.clientY;const d=Math.hypot(g.cx-g.x,g.cy-g.y);
  if(!g.d){if(g.ok){if(d>14)pegaW()}else if(d>8){if(g.m&&wEd)pegaW();else return soltaW()}}
  if(sg0?.d)levaW()});
document.addEventListener('pointerup',()=>soltaW());document.addEventListener('pointercancel',()=>soltaW());
document.addEventListener('touchmove',e=>{if(sg0?.ok&&e.cancelable)e.preventDefault()},{passive:false});
document.addEventListener('click',e=>{if(comeu){comeu=false;e.preventDefault();e.stopImmediatePropagation();return}
  if(wEd&&!e.target.closest('[data-a]')){const c=e.target.closest('#main .wids .wc');if(c)menuW(c.dataset.w,e.clientX,e.clientY)}},true);
// botão direito no computador, ou a tecla de menu; no celular o segurar já cuidou disso
document.addEventListener('contextmenu',e=>{const c=e.target.closest?.('#main .wids .wc');if(!c)return;e.preventDefault();if(sg0&&!sg0.m||wmn.open)return;const r=c.getBoundingClientRect();menuW(c.dataset.w,e.clientX||r.left+r.width/2,e.clientY||r.top+40)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&wEd&&!document.querySelector('dialog[open]'))modoW(false)});
/* a galeria: só o que não está no Início, com uma amostra de cada tamanho */
function galeria(){
  const F=widL().filter(k=>!widOn(k));
  janela('Adicionar widgets',F.length?`<label class="bsc">${ic('find')}<span class="sr">Buscar widget</span><input id="wq" type="search" autocomplete="off" placeholder="Buscar widget"></label><div class="wgal">${F.map(k=>{const A=TAMS.map(([s,t])=>[s,t,desW(k,s,0)]);return`<section data-n="${k}"><div class="wgt"><h3>${nW(k)}</h3>${btn('view','Abrir tela','lk',`data-v="${TEW[k]}" aria-label="Abrir ${nW(k)}"`)}</div>${A.every(a=>a[2])?`<div class="wids">${A.map(([s,t,h])=>`<div class="wc${clW(s)}"><div class="wi" inert>${h}</div>${btn('xwa','Adicionar','btn',`data-id="${k}" data-v="${s}" aria-label="Adicionar ${nW(k)}, tamanho ${t}"`)}</div>`).join('')}</div>`:'<p class="cap">Ainda não há dados para mostrar aqui.</p>'}</section>`}).join('')}</div>`:`<div class="wtd">${ic('okc')}<p>Todos os widgets já estão no Início. Ao remover um, ele volta para cá.</p></div>`);
  $('mais').className='tl'}
const AW={wedit:galeria,xsc(){smT='c';abreTela('sim')},wok(){modoW(false)},
  xwa(d){const k=d.id;if(!WTM[k])return;const h={...wid.h},s={...wid.s,[k]:d.v};delete h[k];$('mais').close();wid={...wid,o:[...widL().filter(x=>x!==k),k],x:{...wid.x,[k]:true},s,h};guarda('quadros',JSON.stringify(wid));if(view!=='inicio'){view='inicio';go()}else render();
    const e=document.querySelector(`#main .wids [data-w="${k}"]`);e?.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});e?.classList.add('wnv');toast(nW(k)+' entrou no Início.')},
  xwx(d){tiraW(d.id)},xwo(d){const r=document.querySelector(`#main .wids [data-w="${d.id}"] .wo`).getBoundingClientRect();menuW(d.id,r.left,r.top)},
  wmh(){const h={...wid.h};if(h[wmK])delete h[wmK];else h[wmK]=1;wmn.close();salvaWid({h})},wme(){wmn.close();modoW(true)},wmr(){wmn.close();tiraW(wmK)},
  wms(d){wmn.close();salvaWid({s:{...wid.s,[wmK]:d.v}})},
  wmv(d){const V=[...document.querySelectorAll('#main .wids .wc')].map(e=>e.dataset.w),i=V.indexOf(wmK),j=i+ +d.v;wmn.close();if(i<0||!V[j])return;[V[i],V[j]]=[V[j],V[i]];salvaWid({o:ordemW(V)});document.querySelector(`#main .wids [data-w="${wmK}"] .wo`)?.focus()}};
function tiraW(k){if(!WTM[k])return;salvaWid({o:widL(),x:{...wid.x,[k]:false}});toast(nW(k)+' saiu do Início. Está em Adicionar widgets.')}
V.inicio=()=>{const novo=!Object.keys(S.tx).length;return abasIni()+sauda()+vozFeito()+(novo?steps(live('acc'),live('card')):'')+widsIni()+`<div class="wmais">${peW()}</div>`};


/* ---------- Lançamentos: do mais novo para o mais antigo, por dia ---------- */
const fil0=()=>({p:'m',de:'',ate:'',a:[],c:[],o:'rec'}),RNG={hj:['Hoje',0,0],on:['Ontem',1,1],d7:['Últimos 7 dias',6,0],d15:['Últimos 15 dias',14,0],m6:['Últimos 6 meses'],px:['Personalizado']};
let fil=fil0(),fd=null,fdM=false,anoP=0;
const nFil=()=>(flt!=='tudo')+(fil.p!=='m')+fil.a.length+fil.c.length+(fil.o!=='rec'),dCurta=d=>`${+d.slice(8)} de ${mShort(d)}`;
// de e até, quando o período não é um mês nem um ano inteiro
const faixaF=f=>{const t=today();if(f.p==='m6')return[addD(dateIn(addM(ymOf(t),-6),+t.slice(8)),1),t];if(f.p==='px')return[f.de,f.ate].sort();const r=RNG[f.p];return r?[addD(t,-r[1]),addD(t,-r[2])]:null};
const perTxt=f=>f.p==='m'?f.mode==='y'?f.ym.slice(0,4):mY(f.ym):f.p==='px'?faixaF(f).map(dmy).join(' a '):RNG[f.p][0];
function entreDatas(a,z){ // cada lançamento pela própria data, compras do cartão incluídas
  const out=[];for(const t of Object.values(S.tx)){const b=ymOf(t.date);if(!t.rep){if(t.date>=a&&t.date<=z)out.push(occ(t,t.card?t.im:b));continue}
    for(let i=Math.max(0,num(ymOf(a))-num(b)-1);i<=num(ymOf(z))-num(b)+1;i++){const o=occ(t,addM(t.card?t.im:b,i));if(o&&o.date>=a&&o.date<=z)out.push(o)}}
  return out.filter(Boolean)}
const filAt=()=>({...fil,t:flt,ym,mode:isY()?'y':'m'});
function filtra(f){
  const k=plainTxt(q.trim()),R=faixaF(f),ms=f.mode==='y'?[...Array(12).keys()].map(i=>f.ym.slice(0,4)+'-'+p2(i+1)):[f.ym],acha=o=>!k||plainTxt(o.desc+' '+(o.inv?'':catShow(o))+' '+(o.note||'')+' '+plain(Math.abs(o.val))+' '+fmtN(Math.abs(o.val))).includes(k);
  // com período solto, busca, categoria ou cartão escolhido, as compras aparecem uma a uma no lugar da fatura, para nada contar duas vezes
  const um=k||f.c.length||f.t==='c'||f.a.some(i=>S.card[i]);let l=f.t==='p'?pend(R?ymOf(R[1]):ms.at(-1)).filter(o=>!R||o.date>=R[0]&&o.date<=R[1]):R?entreDatas(...R):ms.flatMap(m=>um?month(m):items(m));
  if(f.t==='c')l=l.filter(o=>o.card);else if(/^[rdt]$/.test(f.t))l=l.filter(o=>o.type===f.t);
  if(f.a.length)l=l.filter(o=>f.a.some(a=>o.inv?o.id===a||invDe(o.id,o.m,a)>0:(o.card||o.acc)===a||o.to===a));
  if(f.c.length)l=l.filter(o=>!o.inv&&o.type!=='t'&&f.c.includes(catDe(o)));
  return l.filter(acha)}
const diaN=d=>{const t=today(),n=days(d,t);return n===0?'Hoje':n===1?'Ontem':n>1&&n<=7?SEM[diaSem(d)]+(/^(S.b|Dom)/.test(SEM[diaSem(d)])?'':'-feira'):dCurta(d)+(d.slice(0,4)===t.slice(0,4)?'':' de '+d.slice(0,4))};
function linhaA(o){
  const c=o.inv?S.card[o.id]:S.card[o.card],a=c||S.acc[o.acc],ab=!o.paid&&!o.card,at=ab&&o.date<today(),v=o.type==='t'?0:o.type==='r'?o.val:-o.val;
  return`<div class="ro at"><button type="button" class="nm x" data-a="${o.inv?'fat':'xdet'}" ${dat(o)}><span class="sbb">${sbo(o)}${a?inic(c?cardName(c):accName(a),bankC(a),1):''}</span><span class="x"><strong>${ttl(o)}</strong><small>${dCurta(o.date)} • ${esc(o.inv?'Fatura do cartão':o.type==='t'?'Transferência':catShow(o))}</small><small>${esc(o.inv?cardName(c):onde(o))}${ab?` • <span class="${at?'red':'ora'}">${at?'Atrasado':o.type==='r'?'A receber':'Em aberto'}</span>`:''}${o.inv&&o.pago&&!o.paid?', já pagou '+fmt(o.pago):''}${o.oc?' • fora do somatório':''}</small></span></button><span class="vla"><b class="${v>0?'grn':v<0?'red':''}">${o.est?'≈ ':''}${o.type==='t'?fmt(o.val):signed(v)}</b>${ab?btn('pay',o.type==='r'?'Receber':o.type==='t'?'Feita':'Pagar','pgb',`${dat(o)} aria-pressed="false" aria-label="${o.type==='r'?'Marcar como recebido':'Marcar como pago'}: ${esc(o.desc)}"`):''}</span></div>`}
const diasA=x=>{let d='',h='';for(const o of x){if(o.date!==d){d=o.date;h+=`<h2 class="dia">${diaN(d)}</h2>`}h+=linhaA(o)}return h};
function lista(){
  const k=q.trim(),f=filAt(),l=filtra(f),td=today(),E=sum(l,o=>o.type==='r'&&!o.oc?o.val:0),D=sum(l,o=>o.type==='d'&&!o.oc?o.val:0),tem=k||nFil(),cedo=(a,b)=>a.date<b.date?-1:a.date>b.date?1:0;
  const topo=`<p class="atr">${pl(l.length,'resultado','resultados')} ${f.p==='m'?'em '+(isY()?ym.slice(0,4):mLow(ym)):'• '+perTxt(f)}</p><div class="att"><div><i class="grn">${ic('entra')}</i><span><small>Total entradas</small><b>${fmt(E)}</b></span></div><div><i class="red">${ic('sai')}</i><span><small>Total saídas</small><b>${fmt(D)}</b></span></div></div>`;
  if(!l.length)return topo+vaz(k?'find':'list',tem?'Nada encontrado com esse filtro.':'Nenhum lançamento neste período.',tem?btn('filx','Limpar filtros','btn'):btn('new','Novo lançamento','btn pri'));
  const fimL=n=>n>200&&!k?'<p class="cap">Mostrando os 200 primeiros. Use a busca ou os filtros para achar os outros.</p>':'',c2=x=>x.length>200&&!k?x.slice(0,200):x;
  if(f.o==='mai'||f.o==='men')return topo+'<h2 class="dia">'+(f.o==='mai'?'Do maior para o menor':'Do menor para o maior')+'</h2>'+c2(l.sort((a,b)=>(Math.abs(b.val)-Math.abs(a.val))*(f.o==='mai'?1:-1))).map(linhaA).join('')+fimL(l.length);
  if(flt==='p'||f.o==='ant')return topo+diasA(c2(l.sort(cedo)))+fimL(l.length);
  const F=l.filter(o=>o.date>td).sort(cedo),A=l.filter(o=>o.date<=td).sort(novos);
  return topo+(F.length?A.length?`<details class="prox" data-k="prox"><summary><strong>Próximos</strong><span>${pl(F.length,'lançamento','lançamentos')}</span>${ic('d','cv1')}</summary>${diasA(F)}</details>`:diasA(F):'')+diasA(c2(A))+fimL(A.length)}
V.lanc=()=>`<h2 class="tit">Lançamentos</h2><label class="bsc">${ic('find')}<span class="sr">Buscar por descrição, categoria ou valor</span><input id="q" type="search" autocomplete="off" placeholder="Buscar" value="${esc(q)}"></label>
  <div class="qab">${btn('fili',ic('filt')+'Filtros'+(nFil()?` (${nFil()})`:''),nFil()?'lig':'','aria-haspopup="dialog"')}${[['r','Entradas'],['d','Saídas'],['p','Em aberto'],['c','No cartão'],['t','Transferências']].map(([k,t])=>btn('flta',t,'',`data-v="${k}" aria-pressed="${flt===k}"`)).join('')}</div>
  ${semCat().length?btn('cls',`<span class="sb0">${ic('tag')}</span><span class="x"><strong>Classificar ${semCat().length} sem categoria</strong><small>Junta os parecidos em uma lista só</small></span>${ic('r')}`,'k avl'):''}<div id="list">${lista()}</div>`;
// o rascunho fd só vale ao tocar em Mostrar
const icCat=c=>ICAT[c.id]?`<span style="color:var(--c${corOf(c.id)})">${ic(ICAT[c.id])}</span>`:`<span aria-hidden="true">${esc(emoOf(c.id))}</span>`;
function filtros(){
  const d=$('mais'),ja=d.open&&$('fdl'),y=ja?$('fdl').scrollTop:0,foco=ja&&document.activeElement?.dataset?.k,cur=ymOf(today()),pas=addM(cur,-1),A=(k,on,t,x='')=>btn('xfd',t,'',`data-k="${k}" aria-pressed="${!!on}" ${x}`);
  const mes=(m,o='m')=>fd.p==='m'&&fd.mode===o&&(o==='y'?fd.ym.slice(0,4)===m.slice(0,4):fd.ym===m),ano=addM(cur,-12),sec=(t,h,c='fdc')=>`<section class="fds"><h3>${t}</h3><div class="${c}">${h}</div></section>`;
  const C=[...cats('d'),...cats('r')],vis=fdM?C:C.slice(0,9),extra=fd.c.filter(i=>!vis.some(c=>c.id===i)),nomeC=i=>i==='-'?'Sem categoria':allCats()[i]?.name||'';
  const sel=[...(fd.p!=='m'||fd.mode==='y'||fd.ym!==cur?[['p:z',perTxt(fd)]]:[]),...(fd.t!=='tudo'?[['t:'+fd.t,FLT.find(x=>x[0]===fd.t)[1]]]:[]),...fd.a.map(i=>['a:'+i,S.acc[i]?accName(S.acc[i]):S.card[i]?.name||'']),...fd.c.map(i=>['c:'+i,nomeC(i)]),...(fd.o!=='rec'?[['o:rec',{ant:'Mais antigos',mai:'Maior valor',men:'Menor valor'}[fd.o]]]:[])];
  const marca1=(i,n,x)=>btn('xfd',`${inic(n,bankC(x),1)}<span class="x">${esc(n)}${S.card[i]&&cardEnd(x)?' - final '+cardEnd(x):''}</span><i class="cx">${ic('ok')}</i>`,'fdk',`role="checkbox" data-k="a:${esc(i)}" aria-checked="${fd.a.includes(i)}"`),n=filtra(fd).length;
  const h=`<h2 id="mst" class="sr">Filtros</h2><div class="fdt">${btn('xmais',ic('x'),'ib','aria-label="Fechar"')}</div><div id="fdl"><p class="tit" aria-hidden="true">Filtros</p>
  ${sel.length?sec('Selecionado',sel.map(([k,t])=>btn('xfd',esc(t)+ic('x'),'tira',`data-k="${esc(k)}" data-s="1" aria-label="Tirar ${esc(t)}"`)).join('')):''}
  ${sec('Período',A('p:hj',fd.p==='hj','Hoje')+A('p:on',fd.p==='on','Ontem')+A('p:d7',fd.p==='d7','Últimos 7 dias')+A('p:d15',fd.p==='d15','Últimos 15 dias')+A('m:'+cur,mes(cur),'Mês atual')+A('m:'+pas,mes(pas),'Mês passado')+A('p:m6',fd.p==='m6','Últimos 6 meses')+A('y:'+cur,mes(cur,'y'),'Este ano')+A('y:'+ano,mes(ano,'y'),'Ano passado')+A('p:px',fd.p==='px',ic('cal')+'Personalizado'))}
  ${fd.p==='px'?`<div class="f2 fpx"><label>De<input type="date" id="fxde" value="${fd.de}"></label><label>Até<input type="date" id="fxate" value="${fd.ate}"></label></div>`:''}
  ${sec('Tipo',FLT.filter(x=>x[0]!=='tudo').map(([k,t])=>A('t:'+k,fd.t===k,t)).join(''))}
  ${live('acc').length?sec('Contas',live('acc').map(a=>marca1(a.id,accName(a),a)).join(''),'fdb'):''}${live('card').length?sec('Cartões',live('card').map(c=>marca1(c.id,cardName(c),c)).join(''),'fdb'):''}
  ${sec('Categoria',[...vis,...C.filter(c=>extra.includes(c.id))].map(c=>A('c:'+esc(c.id),fd.c.includes(c.id),icCat(c)+esc(c.name))).join('')+(fdM?A('c:-',fd.c.includes('-'),'Sem categoria'):'')+(fdM?'':btn('xfmais','Mostrar mais'+ic('r'),'fdv')))}
  ${sec('Ordenar por',[['rec','Mais recentes'],['ant','Mais antigos'],['mai','Maior valor'],['men','Menor valor']].map(([k,t])=>A('o:'+k,fd.o===k,t)).join(''))}</div>
  <div class="fdf">${btn('xfapl',n?`Mostrar ${pl(n,'resultado','resultados')}`:'Nenhum resultado','btn cla')}${btn('xflim','Limpar tudo','lk')}</div>`;
  d.className='tl fdx';d.innerHTML=h;if(!d.open)d.showModal();$('fdl').scrollTop=y;if(foco)d.querySelector(`[data-k="${CSS.escape(foco)}"]:not(.tira)`)?.focus({preventScroll:true})}
function fdToca(k,tirar){
  const i=k.indexOf(':'),g=k.slice(0,i),v=k.slice(i+1),alt=(l,x)=>l.includes(x)?l.filter(y=>y!==x):[...l,x],cur=ymOf(today());
  if(g==='p'){if(v==='z'||tirar)Object.assign(fd,{p:'m',ym:cur,mode:'m'});else{fd.p=v;if(v==='px'&&!fd.de)Object.assign(fd,{de:cur+'-01',ate:today()})}}
  else if(g==='m'||g==='y')Object.assign(fd,{p:'m',ym:v,mode:g});else if(g==='t')fd.t=fd.t===v?'tudo':v;else if(g==='o')fd.o=v;else fd[g]=alt(fd[g],v);
  filtros()}
function escolheMes(){
  janela('Período',`<div class="mpk"><div>${btn('lyr',ic('l'),'ib',`data-v="-1" aria-label="${anoP-1}"`)}<strong>${anoP}</strong>${btn('lyr',ic('r'),'ib',`data-v="1" aria-label="${anoP+1}"`)}</div><div class="gm">${MES.map((x,i)=>{const m=anoP+'-'+p2(i+1);return btn('lmok',x.slice(0,3),'',`data-m="${m}" aria-label="${x} de ${anoP}" aria-pressed="${m===ym&&!isY()&&(fil.p==='m'||view==='cats')}"`)}).join('')}</div>${btn('lmok','Ano de '+anoP+' inteiro','btn',`data-m="${anoP}-${ym.slice(5)}" data-v="y"`)}</div>`)}

/* ---------- Cartões: Faturas, Parcelas e Limites ---------- */
let abaC='f',soC='',mesP='';
/* Compra no cartão que é parcela (3/10 no nome), mas entrou avulsa: as próximas não existem em lugar nenhum. */
const nomP=t=>soLetra(nomeParc(t.desc)),numP=t=>t.lbl&&/^\d+\/\d+$/.test(t.lbl)?t.lbl:parcDe(t.desc);
function parcDaqui(t,a,of){ // vira parcelada a partir desta, parando antes da primeira parcela que já existe
  const nm=nomP(t),ja=m=>Object.values(S.tx).some(x=>{if(x.id===t.id||x.card!==t.card||x.rep==='m'||nomP(x)!==nm)return false;const o=occ(x,m,1);return!!o&&perto(o.val,t.val)});
  let n=1;while(a+n<=of&&!ja(addM(t.im,n)))n++;const{lbl,paid,...r}=t;return{...r,desc:nomeParc(t.desc)||t.desc,rep:'p',of,k0:a,n,ov:{}}}
function parcSoltas(){const cur=ymOf(today()),Q={};for(const t of Object.values(S.tx)){if(t.type!=='d'||!t.card||t.rep||!(t.val>0)||!S.card[t.card]||S.card[t.card].off)continue;const k=numP(t);if(!k)continue;const[a,of]=k.split('/').map(Number);if(a>=of)continue;const g=t.card+'|'+nomP(t)+'|'+of+'|'+Math.round(t.val/300);if(!Q[g]||Q[g].t.im<t.im)Q[g]={t,a,of}}
  return Object.values(Q).filter(({t,a,of})=>addM(t.im,of-a)>=cur&&t.im>=addM(cur,-3)&&parcDaqui(t,a,of).n>1).sort((x,y)=>y.t.val-x.t.val)}
const soltasH=l=>l.length?`<section class="sec slt"><div class="sh"><div><h2>${l.length===1?'Uma compra parcelada sem as próximas':l.length+' compras parceladas sem as próximas'}</h2><p>${l.length===1?'Ela entrou como compra avulsa':'Elas entraram como compras avulsas'}, então o que falta não aparece nas faturas nem na previsão.</p></div></div>${l.map(({t,a,of})=>`<div class="ro">${sbo(t)}<span class="x"><strong>${esc(nomeParc(t.desc)||t.desc)}</strong><small>${a} de ${of} • faltam ${of-a} de ${fmt(t.val)}</small></span>${btn('xpl','Lançar','pgb',`data-id="${esc(t.id)}" aria-label="Lançar as próximas de ${esc(t.desc)}"`)}</div>`).join('')}${l.length>1?largo('xpl','Lançar todas','data-id=""'):''}</section>`:'';
// rosca do limite: duas pontas arredondadas com um respiro entre elas
function rosca(p){const g=2.600,u=Math.min(1,Math.max(0,p))*100,arco=(a,z,c)=>`<circle class="${c}" cx="60" cy="60" r="50" pathLength="100" stroke-dasharray="${Math.max(.01,z-a).toFixed(2)} 200" stroke-dashoffset="${(-a).toFixed(2)}"/>`;
  const h=hidden||u<=0?arco(0,100,'r0'):u>=100?arco(0,100,'r1'):u<2*g+.5||u>99.500-2*g?arco(0,100,'r0')+arco(g,Math.max(g+.01,u-g),'r1'):arco(u+g,100-g,'r0')+arco(g,u-g,'r1');
  return`<div class="ros ${p>1?'pas':''}"><svg viewBox="0 0 120 120" aria-hidden="true">${h}</svg><p><b>${hidden?'••':p>0&&p<.01?'&lt;1':Math.round(p*100)}%</b><small>Utilizado</small></p></div>`}
const sitF=(c,m)=>{const t=invTotal(c.id,m),a=invMonth(today(),c);return invPaid(c.id,m)?['Paga','grn']:t>0&&dueDate(c,m)<today()?['Vencida','red']:m>a?['Futura','mut']:m===a?['Aberta','ora']:t?['Fechada','ora']:['Sem compras','mut']};
function barrasM(M,sel,nome,ac='mon'){ // [mês, valor]; sel: o mês escolhido, ou nada quando não dá para tocar
  const mx=Math.max(1,...M.map(x=>x[1])),h=([m,v])=>`<i style="--h:${hidden?50:Math.max(0,v)/mx*100}%"></i><span>${mShort(m).toUpperCase()}/${m.slice(2,4)}</span>`;
  return`<div class="bms rol" role="group" aria-label="${nome}">${M.map(x=>sel?btn(ac,h(x),'',`data-m="${x[0]}" aria-pressed="${x[0]===sel}" aria-label="${mY(x[0])}, ${fmt(x[1])}"`):`<div role="img" aria-label="${mY(x[0])}, ${fmt(x[1])}">${h(x)}</div>`).join('')}</div>`}
V.cartoes=()=>{
  const cs=live('card'),td=today();if(!cs.length)return`<section class="sec">${vaz('card','Nenhum cartão ainda. Com os dias de fechamento e vencimento, cada compra cai sozinha na fatura certa.',btn('card','Cadastrar cartão','btn pri'))}</section>`;
  if(soC&&!cs.some(c=>c.id===soC))soC='';const L=soC?cs.filter(c=>c.id===soC):cs;
  const abas=`<div class="tri" role="group" aria-label="Ver">${[['f','Faturas'],['p','Parcelas'],['l','Limites']].map(([k,t])=>btn('abac',t,'',`data-v="${k}" aria-pressed="${abaC===k}"`)).join('')}</div>`;
  const quais=cs.length>1?`<div class="qab">${btn('soc',ic('card')+'Todos os cartões','',`data-v="" aria-pressed="${!soC}"`)}${cs.map(c=>btn('soc',inic(cardName(c),bankC(c),1)+(cardEnd(c)?'•••• '+cardEnd(c):esc(cardName(c))),'',`data-v="${esc(c.id)}" aria-pressed="${soC===c.id}" aria-label="${esc(c.name)}"`)).join('')}</div>`:'';
  const novo=`<div class="wmais">${btn('card',ic('plus')+'Novo cartão','btn')}</div>`,topo=(t,v,s='')=>`<div class="gde"><span>${t}</span><b style="--n:${ems(fmt(v))}">${fmt(v)}</b>${s?`<small>${s}</small>`:''}</div>`;
  const lim=c=>{const u=usedOf(c);return c.limit?`<span class="clm"><small>Limite</small>${bar(u,c.limit,u>c.limit?'var(--red)':`${corB(c)}`)}<span class="w2"><small>Usado: ${fmt(u)}</small><small>Total: ${fmt(c.limit)}</small></span></span>`:'<span class="clm"><small>Sem limite cadastrado</small></span>'};
  const cab=c=>`<span class="cct">${inic(cardName(c),bankC(c),1)}<strong class="x">${esc(cardName(c))}${fim4(c)}</strong>${ic('r')}</span>`;
  if(abaC==='p'){
    const I=installments(),l=I.list.filter(x=>soC?x.t.card===soC:1),SO=parcSoltas().filter(x=>!soC||x.t.card===soC),M=I.months.map(([m])=>[m,0]),g=Object.fromEntries(M.map((x,i)=>[x[0],i])),cur=ymOf(td);const mesX=g[mesP]===undefined;if(mesX)mesP=cur;
    const conta=()=>{M.forEach(x=>x[1]=0);return l.map(({t,left,end})=>{let pagas=(t.k0||1)-1,pago=pagas*t.val,doMes=0;for(let i=0;i<t.n;i++){const o=occ(t,addM(t.card?t.im:ymOf(t.date),i));if(!o)continue;if(o.paid){pagas++;pago+=o.val;continue}const k=g[o.m<cur?cur:o.m];if(k!==undefined)M[k][1]+=o.val;if((o.m<cur?cur:o.m)===mesP)doMes+=o.val}return{t,left,end,pagas,pago,doMes,tot:t.of||t.n}})};
    let P=conta();if(mesX&&!M[0][1]){const x=M.find(x=>x[1]);if(x){mesP=x[0];P=conta()}} // tudo pago neste mês: abre no próximo que tem parcela
    while(M.length>6&&!M.at(-1)[1]&&M.at(-1)[0]!==mesP)M.pop();
    return abas+topo('Comprometido em '+mLow(mesP),M[g[mesP]][1],`Restam ${fmt(sum(l,x=>x.left))} no total`)+(l.length?barrasM(M,mesP,'Parcelas por mês','xmes'):'')+quais+soltasH(SO)+P.sort((a,b)=>!!b.doMes-!!a.doMes||(a.end<b.end?1:a.end>b.end?-1:b.left-a.left)).map(({t,left,end,pagas,pago,tot})=>{const c=S.card[t.card],a=c||S.acc[t.acc],m=t.card?t.im:ymOf(t.date);return btn('xdet',`<span class="pcl"><span class="sbb">${sbo(t)}${a?inic(c?cardName(c):accName(a),bankC(a),1):''}</span><span class="x"><strong>${esc(t.desc)}</strong><small>${pagas} de ${tot} pagas</small></span><b>${fmt(t.val)}</b></span>${bar(pago,pago+left,'var(--ink)')}<span class="w2"><small>Pago: ${fmt(pago)}</small><small>Falta: ${fmt(left)}</small></span><small class="clm">Última parcela em ${mLow(end)} de ${end.slice(0,4)}</small>`,'sec ccb pcc',`data-id="${esc(t.id)}" data-m="${m}"`)}).join('')+(l.length||SO.length?'':`<section class="sec">${vaz('card','Nenhuma compra marcada como parcelada aqui. Se ela está lançada, abra a compra na fatura e toque em “É uma compra parcelada?”.',soC?btn('fat','Abrir a fatura','btn',`data-c="${esc(soC)}" data-m="${fatV(S.card[soC]).m}"`):'')}</section>`)}
  if(abaC==='l'){
    const C=cs.filter(c=>c.limit),T=sum(C,c=>c.limit),U=sum(C,usedOf),p=T?U/T:0;
    return abas+(T?`<div class="gde lid"><span>Limite total utilizado</span><b style="--n:${ems(fmt(U)+'00')}"><i style="--c:var(--${p>1?'red':'men'})"></i>${fmt(U)}</b><small><i></i>${U>T?'Passou do limite: '+fmt(U-T):'Limite disponível: '+fmt(T-U)}</small></div>${rosca(p)}`:'')+`<h2 class="pft">Seu limite por cartão</h2>`+cs.map(c=>{const u=usedOf(c),r=c.limit?u/c.limit:0;return btn('card',`${inic(cardName(c),bankC(c),1)}<span class="x"><strong>${esc(cardName(c))}${fim4(c)}</strong>${c.limit?`<span>Utilizado: ${fmt(u)}</span>${bar(u,c.limit,`var(--${r>1?'red':r>=.8?'ora':'men'})`)}<small>${u>c.limit?'Passou: '+fmt(u-c.limit):'Disponível: '+fmt(c.limit-u)}</small>`:'<small>Sem limite cadastrado. Toque para informar.</small>'}</span>`,'sec lic',`data-id="${esc(c.id)}"`)}).join('')+novo}
  const v=m=>sum(L,c=>invTotal(c.id,m)),hj=Math.max(...cs.map(c=>num(invMonth(td,c)))),a=Math.min(hj-7,num(ym)),z=Math.max(hj+4,num(ym)),M=[...Array(z-a+1).keys()].map(i=>toYm(a+i)).map(m=>[m,v(m)]);
  return abas+topo('Total em faturas em '+mLow(ym),v(ym))+barrasM(M,ym,'Mês da fatura')+quais+L.map(c=>{const[s,k]=sitF(c,ym);return`<button type="button" class="sec ccb" style="--c:${corB(c)}" data-a="fat" data-c="${esc(c.id)}" data-m="${ym}">${cab(c)}<span class="ccv"><b>${fmt(invTotal(c.id,ym))}</b><span class="slo ${k}">${s}</span></span>${lim(c)}</button>`}).join('')+novo};

/* ---------- Fatura ---------- */
let abaF='t',qF='';
const ehP=o=>o.rep==='p'||/^\d+\/\d+$/.test(o.lbl||''),ehA=o=>!ehP(o)&&asEh(o);
const FAB=[['t','Transações',o=>!ehP(o)&&!ehA(o)||o.val<0],['p','Parcelas',o=>ehP(o)&&o.val>=0],['a','Assinaturas',o=>ehA(o)&&o.val>=0],['e','Estornos',o=>o.val<0]];
const fatL=()=>month(ym).filter(o=>o.card===selCard).sort(novos);
const fatLista=()=>{const f=FAB.find(x=>x[0]===abaF),b=plainTxt(qF.trim()),l=fatL().filter(f[2]).filter(o=>!b||plainTxt(o.desc+' '+catShow(o)).includes(b));return l.map(o=>linhaT(o)).join('')||`<p class="empty">${b?'Nada encontrado.':{t:'Nenhuma compra avulsa nesta fatura.',p:'Nenhuma parcela nesta fatura.',a:'Nenhuma assinatura nesta fatura.',e:'Nenhum estorno nesta fatura.'}[abaF]}</p>`};
V.fatura=()=>{
  const c=S.card[selCard]&&!S.card[selCard].off?S.card[selCard]:live('card')[0];if(!c)return V.cartoes();selCard=c.id;
  const l=fatL(),tot=invTotal(c.id,ym),paid=invPaid(c.id,ym),pago=invPago(c.id,ym),IV=S.inv[c.id+'_'+ym],parte=!!IV&&!paid,[s,k]=sitF(c,ym),du=dueDate(c,ym),pos=l.filter(o=>o.val>=0);
  const R=[['Parcelas',sum(pos.filter(ehP),o=>o.val),'--c1'],['Transações',sum(pos.filter(o=>!ehP(o)&&!ehA(o)),o=>o.val),'--men'],['Assinaturas',sum(pos.filter(ehA),o=>o.val),'--ink'],['Estornos',sum(l.filter(o=>o.val<0),o=>o.val),'--c0']];
  return`<div class="fcab">${inic(cardName(c),bankC(c),1)}<span>${esc(cardName(c))}${fim4(c)}</span><b style="--n:${ems(fmt(tot))}">${fmt(tot)}</b><small>Vencimento ${dLonga(du)}, ${du.slice(0,4)}</small></div>${impFeito(c)}
  <section class="sec fres"><div class="frt"><div><small>Fatura</small><strong>${mY(ym)}</strong></div>${btn('mon',ic('l'),'ib',`data-m="${addM(ym,-1)}" aria-label="Fatura anterior"`)}${btn('mon',ic('r'),'ib',`data-m="${addM(ym,1)}" aria-label="Próxima fatura"`)}<span class="slo ${k}">${s}</span></div>${partes(R.slice(0,3).map(x=>[x[1],`var(${x[2]})`]))}
  ${R.map(([n,v,c])=>`<div class="frl"><i style="--c:var(${c})"></i><span>${n}</span><b class="${v<0?'grn':''}">${v<0?'+'+fmt(-v):fmt(v)}</b></div>`).join('')}${parte?`<div class="frl"><i></i><span>Já pago</span><b>${fmt(pago)}</b></div><div class="frl"><i></i><span>Falta pagar</span><b class="ora">${fmt(tot-pago)}</b></div>`:''}</section>
  <div class="facs">${tot||paid?`<button type="button" class="btn ${paid?'':'pri'}" data-a="pay" data-c="${esc(c.id)}" data-m="${ym}">${paid?'Desfazer pagamento':parte?'Pagar o que falta':'Pagar fatura'}</button>`:''}${parte?btn('pay','Desfazer pagamento','btn',`data-c="${esc(c.id)}" data-m="${ym}" data-v="x"`):''}${btn('impf','Importar','btn',`data-id="${esc(c.id)}" aria-label="Importar fatura"`)}${btn('card','Editar','btn',`data-id="${esc(c.id)}" aria-label="Editar cartão"`)}</div>
  ${IV&&(parte||pago!==tot||IV.mais)?`<p class="cap">${invPgs(IV).map(p=>`Pago ${fmt(p.val)} em ${dm(p.on||du)}${S.acc[p.acc]?', '+esc(accName(S.acc[p.acc])):''}`).join('<br>')}${pago>tot?`<br>São ${fmt(pago-tot)} a mais que a soma das compras.`:''}</p>${pago!==tot?btn('pay',`Na verdade paguei ${fmt(tot)}`,'lk',`data-c="${esc(c.id)}" data-m="${ym}" data-v="tot"`):''}`:''}
  <div class="tri q4" role="group" aria-label="Mostrar">${FAB.map(([k,n])=>btn('abaf',n,'',`data-v="${k}" aria-pressed="${abaF===k}"`)).join('')}</div>
  <label class="bsc">${ic('find')}<span class="sr">Buscar na fatura</span><input id="fq" type="search" autocomplete="off" placeholder="Buscar" value="${esc(qF)}"></label><div class="lst flst" id="flst">${fatLista()}</div>`};

/* ---------- Perfil ---------- */
const cabP=(t,p)=>`<div class="agh"><h2 class="tit">${t}</h2><p>${p}</p></div>`;
const gruP=(t,l)=>`<h2 class="pft">${t}</h2><section class="sec pfg">${l.map(([v,i,x,a])=>btn(a||'view',ic(i)+`<span class="x">${x}</span>`+ic('r'),'',`data-v="${v}"`)).join('')}</section>`;
V.perfil=()=>{
  const n=window.meuNome?.()||'',nb=gruB().length;
  return`<div class="pfc"><label class="pfo" aria-label="Escolher foto"><span>${rosto()}</span><i>${ic('cam')}</i><input type="file" id="pff" accept="image/*" class="sr"></label>${btn('view',n?esc(n):'Colocar meu nome','pfn','data-v="dados"')}</div>
  <div class="pfq">${btn('wedit',ic('home')+`<strong>${pl(widL().filter(widOn).length,'widget','widgets')}</strong><small>No Início</small>`,'sec','aria-haspopup="dialog"')}${btn('xbks',`<span class="pfb">${nb?topoB().map(x=>inic(x.name,bankC(x),1)).join(''):ic('bank')}</span><strong>${nb?pl(nb,'banco','bancos'):'Conectar'}</strong><small>Contas e cartões</small>`,'sec','aria-haspopup="dialog"')}</div>
  ${gruP('Personalização',[['ajustes','gear','Preferências'],['categs','tag','Categorias']])}
  ${gruP('Conta',[['dados','pen','Perfil'],['avisos','sino','Avisos'+(avisosN()?`<em class="pfa">${avisosN()}</em>`:'')]])}
  ${gruP('Segurança',[...(window.seg?[['seg','cadeado','Central de segurança']]:[]),['copia','file','Dados e arquivos']])}
  <p class="pfv">FinvistoTeste ${window.versaoT||''}</p>`};
V.dados=()=>{const[n,...s]=(window.meuNome?.()||'').split(' ');
  return`${cabP('Perfil','Como o app chama você.')}<div class="dpf"><label class="flo"><span>Nome</span><input id="dpN" maxlength="40" autocomplete="given-name" autocapitalize="words" enterkeyhint="next" value="${esc(n)}"></label><label class="flo"><span>Sobrenome</span><input id="dpS" maxlength="40" autocomplete="family-name" autocapitalize="words" enterkeyhint="done" value="${esc(s.join(' '))}"></label><p id="dpE" class="err" role="alert"></p>${btn('xdps','Salvar','btn brc')}${foto()?btn('fotox','Tirar foto','btn lgo'):''}<button type="button" class="btn lgo per" data-ft="volta">Apagar meus dados daqui</button></div>`};
async function dpSalva(){const n=$('dpN').value.trim(),s=$('dpS').value.trim();if(!n){$('dpE').textContent='Preencha o nome.';return $('dpN').focus()}$('dpE').textContent='';if(await window.salvaNome(n,s)){toast('Nome salvo.');voltaTela()}else if($('dpE'))$('dpE').textContent='Não foi salvo. Tente de novo.'}
document.addEventListener('keydown',e=>{if(e.key!=='Enter')return;if(e.target.id==='dpN'){e.preventDefault();$('dpS').focus()}else if(e.target.id==='dpS'){e.preventDefault();dpSalva()}});
/* ---------- Central de segurança; quem bloqueia de verdade é local.js ---------- */
V.seg=()=>{
  const s=window.seg?.estado();if(!s){view='perfil';return V.perfil()}
  const l=(a,i,t,d,fim,x='')=>btn(a,`<span class="sb0">${ic(i)}</span><span class="x"><strong>${t}</strong><small>${d}</small></span>${fim}`,'',x);
  return`<div class="agh"><h2 class="tit">Central de segurança</h2><p>${s.pin?'O app pede o PIN ao abrir.':'Bloqueie o app para ninguém ver seus números, mesmo com o celular desbloqueado.'}</p></div>
  <div class="ctx0 sgl">${l('xsgp','chave',s.pin?'Trocar o PIN':'Criar PIN de segurança',s.pin?'Precisa do PIN atual':'6 números para abrir o app',ic('r'))}
  ${l('xsgb','digi','Acessar com biometria',!s.tem?'Este aparelho ou navegador não oferece':s.pin?'Digital ou rosto do celular. O PIN continua valendo':'Crie o PIN primeiro','<i class="lig0"></i>',`role="switch" aria-checked="${s.bio}" ${s.tem&&s.pin||s.bio?'':'disabled'}`)}
  ${s.pin?l('xsgl','cadeado','Bloquear agora','Fecha o app com o PIN na hora',ic('r')):''}</div>
  ${s.pin?`<div class="agp"><p>Pedir de novo depois de sair do app</p>${tri('xsgt',[['0','Na hora'],['1','1 min'],['5','5 min']],s.t,'Pedir de novo depois de sair do app')}</div>${btn('xsgo','Desligar o bloqueio','btn lgo')}`:''}
  <p class="cap">O bloqueio vale só neste aparelho e protege a tela. Mantenha também o bloqueio do próprio celular. O PIN não fica gravado: se esquecer, será preciso recomeçar neste navegador.</p>`};
window.segMudou=()=>{if(view==='seg'&&loaded)render()};const segFaz=async k=>{const m=await window.seg[k]();render();if(m)toast(m)};

document.addEventListener('change',e=>{const t=e.target;
  if(/^fx(de|ate)$/.test(t.id)){if(/^\d{4}-\d\d-\d\d$/.test(t.value))fd[t.id.slice(2)]=t.value;return filtros()}
  if(t.id!=='pff'||!t.files[0])return;const u=URL.createObjectURL(t.files[0]),i=new Image;
  i.onerror=()=>{URL.revokeObjectURL(u);toast('Não consegui abrir esta imagem.')};
  i.onload=()=>{const c=document.createElement('canvas'),k=Math.min(i.width,i.height);c.width=c.height=256;c.getContext('2d').drawImage(i,(i.width-k)/2,(i.height-k)/2,k,k,0,0,256,256);URL.revokeObjectURL(u);guarda('foto',c.toDataURL('image/jpeg',.85));render();toast(foto()?'Foto salva neste aparelho.':'Não coube neste navegador.')};i.src=u});
document.addEventListener('input',e=>{if(e.target.id==='fq'){qF=e.target.value;$('flst').innerHTML=fatLista()}});
document.addEventListener('scroll',e=>{const d=e.target;if(!d.classList?.contains('desl'))return;const n=Math.round(d.scrollLeft/Math.max(1,d.scrollWidth-d.clientWidth)*(d.children.length-1));d.nextElementSibling?.querySelectorAll('i').forEach((x,i)=>x.classList.toggle('on',i===n))},true);
/* ---------- dinheiro que entrou e saiu das contas: a data do pagamento manda, e a compra no cartão só conta quando a fatura é paga ---------- */
function caixa(){
  const out=[],td=today();
  for(const t of Object.values(S.tx)){if(t.card||t.type==='t')continue;for(const k of t.rep?Object.keys(t.ov||{}).filter(k=>t.ov[k]==='p'):t.paid?[ymOf(t.date)]:[]){const o=occ(t,k);if(o)out.push({date:o.date>td?td:o.date,v:sgn(o),o})}}
  for(const v of Object.values(S.inv)){const c=S.card[v.card];if(c)for(const p of invPgs(v))if(p.val){const d=p.on||dueDate(c,v.m);out.push({date:d>td?td:d,v:-p.val,o:{inv:1,id:c.id,type:'d',m:v.m,val:p.val,pago:p.val,date:d,desc:'Fatura '+c.name,paid:true}})}}
  return out.sort((a,b)=>novos({date:a.date,id:a.o.id},{date:b.date,id:b.o.id}))}
const somaCx=l=>({rp:sum(l,x=>x.o.type==='r'&&!x.o.oc?x.o.val:0),dp:sum(l,x=>x.o.type==='d'&&!x.o.oc?x.o.val:0)});
// o mês atual: o que já entrou e saiu, mais o que está lançado e falta
function fxMes(){const cur=ymOf(today()),t=somaCx(caixa().filter(x=>ymOf(x.date)===cur)),F=pend(cur).filter(o=>o.type!=='t'&&!o.oc),f=k=>sum(F.filter(o=>o.type===k),o=>o.val),rf=f('r'),df=f('d');return{...t,rf,df,F,T:t.rp+rf-t.dp-df}}
const fxLin=x=>[['Entradas',x.rp,x.rf,'grn','Já entrou','falta entrar'],['Saídas',x.dp,x.df,'red','Já saiu','falta sair']].map(([n,a,b,c,j,f])=>`<span class="wf"><strong>${n}</strong><b>${fmt(a+b)}</b></span>${bar(Math.max(0,a),Math.max(1,a+b),`var(--${c})`)}<small class="wfs">${j} ${fmt(a)}${b?` • ${f} ${fmt(b)}`:''}</small>`).join('');
const gde=(t,v,s='')=>`<div class="gde"><span>${t}</span><b style="--n:${ems(fmt(v))}">${fmt(v)}</b>${s?`<small>${s}</small>`:''}</div>`;
const tri=(a,l,v,n)=>`<div class="tri" role="group" aria-label="${n}">${l.map(([k,t,x])=>btn(a,t,'',`data-v="${k}" aria-pressed="${k===v}" ${x?`aria-label="${x}"`:''}`)).join('')}</div>`;
const largo=(a,t,d='')=>btn(a,t,'btn lgo',d);

/* ---------- Contas ---------- */
V.contas=()=>{
  const l=live('acc').map(a=>({a,v:bal(a)})).sort((x,y)=>y.v-x.v);if(!l.length)return`<section class="sec">${vaz('bank','Cadastre onde seu dinheiro fica: conta corrente, conta digital, carteira.',btn('acc','Cadastrar conta','btn pri'))}</section>`;
  const T=sum(l,x=>x.v),pos=sum(l,x=>Math.max(0,x.v)),pc=pos>0&&l.every(x=>x.v>=0)&&!hidden,sv=savedAll(),ids=l.map(x=>x.a.id),U=caixa().filter(x=>x.o.inv||ids.includes(x.o.acc)).slice(0,5);if(!S.acc[confAcc]||S.acc[confAcc].off)confAcc=l[0].a.id;
  return gde('Saldo em '+pl(l.length,'conta','contas'),T,sv?`${fmt(sv)} guardados em cofrinhos, livres ${fmt(T-sv)}`:'')+partes(l.map(x=>[Math.max(0,x.v),`${corB(x.a)}`]))+`<div class="ctx0">${l.map(({a,v})=>btn('acc',`${inic(accName(a),bankC(a),1)}<span class="x"><strong>${esc(accName(a))}</strong><small>${pc?pctOf(v,pos):a.conf?'Conferida em '+dmy(a.conf):!a.ini&&!moves(a.id)?'Toque para informar o saldo':''}</small></span><b class="${v<0&&!hidden?'red':''}">${fmt(v)}</b>`,'',`data-id="${esc(a.id)}" aria-label="Editar ${esc(accName(a))}, ${fmt(v)}"`)).join('')}</div>
  ${largo('acc','Adicionar conta')}${l.length>1?largo('new','Transferir entre contas','data-v="t"'):''}
  <h2 class="pft">Últimos lançamentos</h2><div>${U.map(x=>linhaA(x.o)).join('')||'<p class="empty">Nada entrou nem saiu ainda.</p>'}</div>${largo('view','Ver lançamentos','data-v="lanc" data-f="tudo"')}
  <details class="prox" data-k="cf" id="cf"><summary><strong>Conferir com o banco</strong><span></span>${ic('d','cv1')}</summary><p class="cap">Copie o saldo do app do banco e veja se bate com o daqui.</p><div class="cf"><form data-f="conf" novalidate><label>Conta<select id="cfa">${l.map(({a})=>opt(a.id,accName(a),confAcc)).join('')}</select></label><label>Saldo que aparece no banco<span class="vi"><em>R$</em><input id="cfv" autocomplete="off" placeholder="0,00" value="${esc(confTxt)}"></span></label><button class="bt p f">Conferir</button></form><div id="cfr">${confRes()}</div></div></details>`};

/* ---------- Fluxo de caixa ---------- */
let fxT='g',fxP='m';
V.fluxo=()=>{
  const td=today(),cur=ymOf(td),n={m:1,3:3,6:6,a:12}[fxP],ini=addM(cur,1-n)+'-01',L=caixa().filter(x=>x.date>=ini),{rp,dp}=somaCx(L),q=fxP==='m'?mLow(cur):{3:'3 meses',6:'6 meses',a:'12 meses'}[fxP];
  const B=fxP==='m'?[...Array(dim(cur)).keys()].map(i=>[cur+'-'+p2(i+1),p2(i+1)]):[...Array(n).keys()].map(i=>{const m=addM(ini.slice(0,7),i);return[m,mShort(m).toUpperCase()]}),G=B.map(([k,t])=>({k,t,...somaCx(L.filter(x=>x.date.startsWith(k)))})),mx=Math.max(1,...G.map(x=>Math.max(fxT==='d'?0:x.rp,fxT==='r'?0:x.dp)));
  const X=fxP==='m'?fxMes():null;if(X){for(const o of X.F){const g=G.find(g=>g.k===(o.date<td?td:o.date));if(g){if(o.type==='r')g.rf=(g.rf||0)+o.val;else g.df=(g.df||0)+o.val}}}const V2=(x,k)=>x[k]+(x[k[0]+'f']||0),mY2=Math.max(mx,...G.map(x=>Math.max(fxT==='d'?0:V2(x,'rp'),fxT==='r'?0:V2(x,'dp'))));
  const pau=(v,c,so)=>v>0?`<i class="${c} ${so?'fu':''}" style="--h:${hidden?50:v/mY2*100}%"></i>`:'<i class="nd"></i>',U=L.filter(x=>fxT==='g'||x.o.type===fxT).slice(0,5),R=X?.F.filter(o=>fxT==='g'||o.type===fxT)||[];
  return`<div class="qab" role="group" aria-label="Mostrar">${[['g','Geral'],['r','Entradas'],['d','Saídas']].map(([k,t])=>btn('xfx',t,'',`data-v="${k}" aria-pressed="${fxT===k}"`)).join('')}</div>
  ${X?gde(`${fxT==='g'?X.T<0?'Falta prevista':'Sobra prevista':fxT==='r'?'Entradas previstas':'Saídas previstas'} em ${q}`,fxT==='g'?Math.abs(X.T):fxT==='r'?rp+X.rf:dp+X.df,fxT==='g'?'Tudo o que entra menos tudo o que sai no mês':fxT==='r'?`Já entrou ${fmt(rp)} • falta entrar ${fmt(X.rf)}`:`Já saiu ${fmt(dp)} • falta sair ${fmt(X.df)}`)+(fxT==='g'?`<section class="sec fxr">${fxLin(X)}</section>`:'')+'<div class="lgd fxl"><span><i style="--c:var(--mut)"></i>Já aconteceu</span><span><i class="fu"></i>Ainda vai acontecer</span></div>':gde(`${{g:'Fluxo geral',r:'Entradas',d:'Saídas'}[fxT]} em ${q}`,fxT==='g'?rp-dp:fxT==='r'?rp:dp)+(fxT==='g'?`<div class="lgd"><span><i style="--c:var(--grn)"></i>Entradas ${fmt(rp)}</span><span><i style="--c:var(--red)"></i>Saídas ${fmt(dp)}</span></div>`:'')}
  <div class="fxg rol" role="group" aria-label="${fxP==='m'?'Por dia':'Por mês'}">${G.map(x=>`<div role="img" ${x.k===td||x.k===cur?'aria-pressed="true"':''} aria-label="${fxP==='m'?'Dia '+ +x.t:mY(x.k)}${fxT==='d'?'':', entra '+fmt(V2(x,'rp'))}${fxT==='r'?'':', sai '+fmt(V2(x,'dp'))}"><span class="pp">${fxT==='d'?'':pau(V2(x,'rp'),'e',!x.rp)}${fxT==='r'?'':pau(V2(x,'dp'),'s',!x.dp)}</span><small>${x.t}</small></div>`).join('')}</div>
  ${tri('xfxp',[['m','Este mês'],['3','3m','3 meses'],['6','6m','6 meses'],['a','1a','12 meses']],fxP,'Período')}<p class="cap">${X?'Conta o que já está lançado. Gastos do dia a dia que ainda vão aparecer não entram; eles estão na Previsão. Compras no cartão contam no pagamento da fatura.':'Só o dinheiro que já entrou e saiu das contas. As compras no cartão entram quando você paga a fatura.'}</p>
  ${R.length?`<h2 class="pft">Ainda em ${q}</h2><div>${R.slice(0,8).map(o=>linhaT(o,(o.date<td?'<span class="red">Atrasado</span> • ':'')+dm(o.date))).join('')}</div>${R.length>8?largo('view',`Ver os outros ${R.length-8}`,'data-v="lanc" data-f="p"'):''}`:''}
  <h2 class="pft">Últimos lançamentos</h2><div>${U.map(x=>linhaA(x.o)).join('')||'<p class="empty">Nada neste período.</p>'}</div>${largo('view','Ver todos os lançamentos',`data-v="lanc" data-f="${fxT==='g'?'tudo':fxT}"`)}`};

/* ---------- Gastos: o dia a dia, pela data da compra ---------- */
let gsP='m';
const gasto1=o=>!!o.card||o.paid; // conta em aberto ainda não é gasto
const gasEntre=(a,z,tudo)=>{const out=[];for(let m=ymOf(a);m<=ymOf(z);m=addM(m,1))for(const o of gastosDe(m))if((tudo||!o.fora&&gasto1(o))&&o.dc>=a&&o.dc<=z)out.push(o);return out};
function gsPer(){ // o período e o anterior do mesmo tamanho
  const td=today(),cur=ymOf(td),d=+td.slice(8);if(gsP==='s')return{a:addD(td,-6),z:td,a2:addD(td,-13),z2:addD(td,-7),t:'nos últimos 7 dias',v:'nos 7 dias antes'};
  const n={m:1,6:6,a:12}[gsP],i=addM(cur,1-n);return{a:i+'-01',z:td,a2:addM(i,-n)+'-01',z2:dateIn(addM(cur,-n),d),t:n===1?'em '+mLow(cur):`em ${n} meses`,v:n===1?`em ${mLow(addM(cur,-1))} até o mesmo dia`:`nos ${n} meses antes`,n}}
function gsGraf(P,L,M){
  const td=today(),mes=P.n>1,X=mes?[...Array(P.n).keys()].map(i=>addM(ymOf(P.a),i)):[...Array(gsP==='s'?7:dim(ymOf(td))).keys()].map(i=>addD(P.a,i)),ac=(l,ini,n)=>{let v=0;return[...Array(n).keys()].map(i=>v+=sum(l.filter(o=>o.dc===addD(ini,i)),o=>o.val))};
  const A=mes?X.map(m=>sum(L.filter(o=>ymOf(o.dc)===m),o=>o.val)):ac(L,P.a,days(P.a,td)+1),B=mes||!M.length?[]:ac(M,P.a2,Math.min(X.length,days(P.a2,P.z2)+1)),mx=Math.max(...A,...B);if(!(mx>0)||hidden)return'';
  const N=Math.max(1,X.length-1),x=i=>i/N*320,y=v=>140-Math.max(0,v)/mx*130,ln=l=>l.length>1?mono(l.map((v,i)=>[x(i),y(v)])):'',a=ln(A),e=mes?X.map((m,i)=>P.n>6&&i%2?'':mShort(m).toUpperCase()):gsP==='s'?X.map(d=>SEM[diaSem(d)].slice(0,3).toUpperCase()):X.map((d,i)=>[0,7,14,21,X.length-1].includes(i)?d.slice(8):'');
  return`<div class="gsg" role="img" aria-label="${mes?X.map((m,i)=>mName(m)+' '+fmt(A[i])).join(', '):`Somando dia a dia, chegou a ${fmt(A.at(-1))}`}"><svg viewBox="0 0 320 142" preserveAspectRatio="none" aria-hidden="true">${a?`<path class="g0" d="${a}L${x(A.length-1)} 142L0 142Z"/>`:''}${B.length>1?`<path class="g2" d="${ln(B)}"/>`:''}${a?`<path class="g1" d="${a}"/>`:''}</svg><i style="left:${(x(A.length-1)/3.2).toFixed(1)}%;top:${(y(A.at(-1))/142*100).toFixed(1)}%"></i><div aria-hidden="true">${e.map((t,i)=>t?`<small style="left:${(i/N*100).toFixed(1)}%">${t}</small>`:'').join('')}</div></div>`}
V.gastos=()=>{
  const P=gsPer(),L=gasEntre(P.a,P.z),M=gasEntre(P.a2,P.z2),T=sum(L,o=>o.val),T2=sum(M,o=>o.val),d=T2>0?(T-T2)/T2*100:0,R={},C=byCat(L).slice(0,5);
  for(const o of L){const k=soLetra(o.desc)||o.id,r=R[k]??={o,n:0,v:0};r.n++;r.v+=o.val}
  const E=Object.values(R).filter(r=>r.v>0).sort((a,b)=>b.v-a.v).slice(0,8);
  return gde('Gastos '+P.t,T,T2>0&&!hidden?`<span class="${d>0?'red':'grn'}">${d>0?'↑':'↓'} ${Math.abs(d).toLocaleString('pt-BR',{maximumFractionDigits:1})}%</span> sobre ${fmt(T2)} ${P.v}`:'')+`<p class="cap">Compras e contas do dia a dia, pela data da compra. Contas fixas e parcelas antigas ficam fora.</p>`+gsGraf(P,L,M)+tri('xgs',[['s','1s','7 dias'],['m','1m','Este mês'],['6','6m','6 meses'],['a','1a','12 meses']],gsP,'Período')
  +(E.length?`<h2 class="pft">Onde você mais gastou</h2><div class="loj">${E.map(r=>btn('xsim',`${sbo(r.o)}<span>${esc(r.o.desc)}</span><b>${fmt(r.v)}</b><small>${pl(r.n,'vez','vezes')}</small>`,'',dat(r.o))).join('')}</div><h2 class="pft">Principais gastos por categoria</h2><div class="ctx0">${C.map(([k,v])=>btn('xgc',`${sbo({type:'d',cat:k})}<span class="x"><strong>${esc(allCats()[k]?.name||'Sem categoria')}</strong><small>${T>0?pctOf(v,T)+' do período':''}</small></span><b>${fmt(v)}</b>`,'',`data-k="${esc(k||'-')}"`)).join('')}</div>`:`<section class="sec">${vaz('bag','Nenhum gasto do dia a dia neste período.')}</section>`)+largo('view','Ver gastos por categoria','data-v="cats" data-t="dia"')};

/* ---------- detalhe de um lançamento ---------- */
let det=null;
const detO=()=>{
  if(!det)return null;let t=S.tx[det.id],o=t&&occ(t,det.m);if(t&&!o&&!t.rep)o=occ(t,t.card?t.im:ymOf(t.date));
  // "este e os próximos" cria outra série: segue nela
  if(!o){t=Object.values(S.tx).find(x=>x.prev===det.id&&occ(x,det.m));o=t&&occ(t,det.m)}return o||null};
function parecidos(t){
  const k=soLetra(t.desc),td=today(),out=[];if(!k)return[];
  for(const x of Object.values(S.tx)){if(x.type!==t.type||soLetra(x.desc)!==k)continue;const b=x.card?x.im:ymOf(x.date),n=!x.rep?1:x.rep==='p'?x.n:Math.max(1,num(ymOf(td))-num(b)+2);
    for(let i=0;i<n;i++){const o=occ(x,addM(b,i));if(o&&(o.date<=td||o.id===t.id&&o.m===t.m))out.push(o)}}
  return out.sort(novos)}
// repete todo mês: a série são os lançamentos ligados, do que está aberto em diante
const serieD=t=>[t.id,...depois(t.id)],fimD=o=>[ymOf(today()),o.key].sort().at(-1);
const segueD=o=>serieD(S.tx[o.id]).some(i=>!S.tx[i].end||S.tx[i].end>fimD(o));
function recorre(){
  const o=detO();if(!o)return;const t=S.tx[o.id],td=today(),ops=[];
  const pula=(x,de)=>{for(let k=addM(de,1);k<=ymOf(td);k=addM(k,1))if(dataM(x,k)<td&&!x.ov[k])x.ov[k]='x'}; // não cria contas vencidas nos meses que já passaram
  if(!t.rep){const{paid,lbl,ac,...r}=t,b=ymOf(t.date),x={...r,rep:'m',ov:paid&&!t.card?{[b]:'p'}:{},...(ac?{ac}:{})};pula(x,b);return commit([['tx',t.id,x]],'Agora repete todo mês.')}
  const S1=serieD(t);if(!segueD(o)){const{end,dec,...r}=S.tx[S1.at(-1)],x={...r,ov:{...r.ov}};pula(x,end);return commit([['tx',x.id,x]],'Voltou a repetir todo mês.')}
  const f=[fimD(o),...S1.flatMap(i=>Object.entries(S.tx[i].ov||{}).filter(e=>e[1]==='p').map(e=>e[0]))].sort().at(-1);
  for(const i of S1){const x=S.tx[i];if(ymOf(x.date)>f)ops.push(['tx',i,null]);else if(!x.end||x.end>f)ops.push(['tx',i,{...x,end:f}])}
  commit(ops,`Não repete mais depois de ${mLow(f)}.`)}
V.detalhe=()=>{
  const o=detO();if(!o){setTimeout(()=>{if(view==='detalhe'&&!detO())voltaTela()});return''}
  const t=S.tx[o.id],c=S.card[o.card],a=c||S.acc[o.acc],n=parecidos(o).length,r=o.type==='r',tr=o.type==='t',ab=!o.paid&&!o.card,at=ab&&o.date<today(),li=(i,l,v,b='')=>`<div class="dtl">${i}<span class="x"><small>${l}</small><strong>${v}</strong></span>${b}</div>`,sy=i=>`<span class="sb0">${ic(i)}</span>`,A=t.rep==='m'&&asL().find(x=>serieD(t).includes(x.o.id)||x.r===t.id);
  const fixaFim=t.rep==='m'&&!segueD(o)&&!!t.end&&t.end>fimD(o)||t.rep==='m'&&!!t.end&&t.end>fimD(o)&&!depois(t.id).length,S9=SEM[diaSem(o.date)];
  return`<div class="dth"><span class="sbb">${sbo(o)}${a?inic(c?cardName(c):accName(a),bankC(a),1):''}</span><h2>${esc(o.desc)}</h2><b class="${r||o.val<0?'grn':''}">${o.est?'≈ ':''}${r?'+':''}${o.val<0?'+'+fmt(-o.val):fmt(o.val)}</b>${t.rep==='m'&&!t.cad&&segueD(o)?`<small>${A?'Assinatura paga todo dia':'Todo mês, no dia'} ${+o.date.slice(8)}</small>`:''}<small>${S9}${/^(S.b|Dom)/.test(S9)?'':'-feira'}, ${+o.date.slice(8)} de ${mLow(o.date)} de ${o.date.slice(0,4)}</small></div>
  ${n>1?btn('xsim',`<span class="x"><strong>Lançamentos parecidos</strong><small>${pl(n,'lançamento','lançamentos')}</small></span>${ic('r')}`,'dts',dat(o)):''}${t.rep==='m'?linhaMes(o,t)+recAno(o,A):''}
  <div>${tr?'':li(sbo(o),'Categoria',esc(catShow(o)),btn('xcat','Editar','pgb','aria-label="Editar categoria"'))}
  ${li(a?inic(c?cardName(c):accName(a),bankC(a),1):sy('bank'),tr?'Da conta':'Conta',a?esc(c?cardName(c):accName(a)):'Sem conta')}${c?li(sy('card'),'Forma de pagamento','Cartão de crédito'+esc(fim4(c))):''}${tr&&S.acc[o.to]?li(inic(accName(S.acc[o.to]),bankC(S.acc[o.to]),1),'Para a conta',esc(accName(S.acc[o.to]))):''}
  ${c?li(sy('file'),'Fatura',mY(o.m)+(o.paid?' • paga':''),btn('fat','Ver','pgb',`data-c="${esc(c.id)}" data-m="${o.m}" aria-label="Ver fatura"`)):li(sy(o.paid?'okc':'clock'),'Situação',o.paid?r?'Recebido':tr?'Feita':'Pago':`<span class="${at?'red':'ora'}">${at?'Atrasado':r?'A receber':'Em aberto'}</span>`,btn('pay',o.paid?'Desfazer':r?'Receber':tr?'Feita':'Pagar','pgb',dat(o)))}
  ${o.extra?li(sy('juro'),'Juros e multa','Inclui '+fmt(o.extra)):''}${o.rep==='p'?li(sy('card'),'Parcela',`${esc(o.lbl.replace('/',' de '))} • última em ${mLow(addM(t.card?t.im:ymOf(t.date),t.n-1))}`):o.lbl?li(sy('card'),'Parcela',esc(o.lbl)):''}${fixaFim?li(sy('rep'),'Repetição',`Todo mês, até ${mLow(t.end)} de ${t.end.slice(0,4)}`):''}${o.note?li(sy('pen'),'Observação',esc(o.note)):''}${o.oc?li(sy('eyeo'),'Somatório','Não conta nos totais'):''}</div>
  ${c&&!t.rep&&o.type==='d'&&o.val>0?(()=>{const k=(numP(t)||'1/').split('/');return`<details class="prox pdt" data-k="pdt"><summary><strong>É uma compra parcelada?</strong><span></span>${ic('d','cv1')}</summary><p class="cap">O valor de ${fmt(o.val)} vale para cada parcela. As próximas entram nas faturas seguintes.</p><div class="f2"><label>Esta é a parcela<input id="xpa" type="number" inputmode="numeric" min="1" max="99" value="${k[0]}"></label><label>De um total de<input id="xpo" type="number" inputmode="numeric" min="2" max="99" value="${k[1]}" placeholder="Ex.: 10"></label></div><p id="xpe" role="alert" class="red"></p>${btn('xpd','Lançar as próximas','btn pri',`data-id="${esc(t.id)}"`)}</details>`})():''}
  ${t.rep==='p'||fixaFim||o.val<0?'':btn('xrec',`${ic('rep')}<span class="x">${t.cad?'Repete todo ano':t.rep==='m'&&segueD(o)?'Lançamento recorrente':'Marcar como recorrente'}</span><i class="lig0"></i>`,'dtr',`role="switch" aria-checked="${t.rep==='m'&&segueD(o)}"`)}
  ${fixo(t)?largo('hist','Ver histórico de preço',`data-id="${esc(t.id)}" data-m="${esc(o.m)}"`):''}${A?largo('asx','Cancelar assinatura',`data-id="${esc(A.r)}"`):''}`};
// cinco meses em volta de hoje: o que foi pago ganha o visto, o mês atual fica maior e o que atrasou fica vermelho
function linhaMes(o,t){
  if(t.cad)return'';const td=today(),cur=ymOf(td),P=parecidos(o).concat(o),M=[-2,-1,0,1,2].map(i=>addM(cur,i));
  return`<ol class="ltm" aria-label="Pagamentos por mês">${M.map(m=>{const l=P.filter(x=>ymOf(x.date)===m),ok=l.length&&l.every(x=>x.card?x.date<=td:x.paid),at=!ok&&l.some(x=>!x.card&&!x.paid&&x.date<td),e=ok?'pago':at?'atrasado':m===cur?'em aberto':'';
    return`<li class="${ok?'ok':at?'atr1':''} ${m===cur?'at':''}"><i>${ok?ic('ok'):''}</i><b>${cap1(mShort(m))}</b><small>${m.slice(0,4)}</small>${e?`<span class="sr">${e}</span>`:''}</li>`}).join('')}</ol>`}
function recAno(o,A){
  const td=today(),d=addD(td,-365),L=parecidos(o).filter(x=>x.date>d&&x.date<=td&&gasto1(x)),T=sum(L,x=>x.val),r=o.type==='r',q=A?'essa assinatura':'esse lançamento';
  return`<div class="ria"><strong><svg viewBox="0 0 100 100" aria-hidden="true">${MARCA}</svg>Seu último ano</strong><p>${T>0?r?`Você recebeu ${fmt(T)} com ${q} no último ano.`:`Você gastou ${fmt(T)} com ${q} no último ano.`:r?`Mantendo assim, entram ${fmt(o.val*12)} em um ano.`:`Ainda não há pagamento no último ano. Mantendo assim, são ${fmt(Math.round(o.val*12/(o.cad||1)))} por ano.`}</p></div>`}
/* editar sem sair do detalhe: nome, data e se conta nos totais. Valor, conta e repetição continuam no formulário completo */
const serieT=t=>{if(t.rep!=='m')return[t.id];const r=asRaiz(t).id;return[r,...depois(r)]};
const edLe=()=>({n:$('edn').value.trim(),d:$('edd')?.value,oc:document.querySelector('#mais [data-a=xedoc]')?.getAttribute('aria-checked')==='true'});
function editaL(){
  const o=detO();if(!o)return;const t=S.tx[o.id];
  janela('Editar lançamento',`<form id="edf" novalidate><h3>Dados do lançamento</h3><label class="flo"><span>Nome do lançamento</span><input id="edn" maxlength="80" autocomplete="off" value="${esc(t.desc)}"></label>
  ${t.rep?`<div class="flo"><span>Data</span>${btn('xedf',`${+o.date.slice(8)} de ${mLow(o.date)} de ${o.date.slice(0,4)}${ic('cal')}`,'','aria-label="Mudar a data no formulário completo"')}</div>`:`<label class="flo"><span>Data</span><input id="edd" type="date" value="${o.date}"></label>`}
  ${btn('xedf',`<span class="x"><strong>Valor, conta e repetição</strong><small>Também é onde se exclui</small></span>${ic('r')}`,'dts')}
  ${o.type==='t'?'':`<h3>Configurações do lançamento</h3>${btn('xedoc',`<span class="sb0">${ic('eyeo')}</span><span class="x"><strong>Ocultar do somatório</strong><small>Não conta nos gastos, no fluxo nem nos limites${t.rep==='m'?', em nenhum mês':''}. O saldo da conta e a fatura continuam certos.</small></span><i class="lig0"></i>`,'dtr',`role="switch" aria-checked="${!!t.oc}"`)}`}
  <p id="ede" role="alert" class="red"></p><button class="btn pri brc" disabled>Salvar</button></form>`);
  $('mais').className='tl'}
const edMuda=()=>{const o=detO(),f=$('edf');if(!o||!f)return;const t=S.tx[o.id],x=edLe();f.querySelector('.brc').disabled=x.n===t.desc&&(!x.d||x.d===o.date)&&x.oc===!!t.oc;$('ede').textContent=''};
async function edSalva(){
  const o=detO();if(!o)return $('mais').close();const t=S.tx[o.id],x=edLe();
  if(!x.n)return $('ede').textContent='Dê um nome.',$('edn').focus();if($('edd')&&!/^\d{4}-\d\d-\d\d$/.test(x.d))return $('ede').textContent='Informe a data.',$('edd').focus();
  const ops=serieT(t).map(i=>{const{oc,...r}=S.tx[i],n={...r,desc:x.n,...(x.oc?{oc:1}:{})};
    if(i===t.id&&!t.rep&&x.d!==t.date){const a=ymOf(t.date),b=ymOf(x.d),c=S.card[t.card];n.date=x.d;if(c)n.im=addM(t.im,num(invMonth(x.d,c))-num(invMonth(t.date,c)));for(const k of['ac','vs'])if(a!==b&&n[k]?.[a]!==undefined)n[k]={[b]:n[k][a]}}return['tx',i,n]});
  const m=ops.find(p=>p[1]===t.id)[2];$('mais').close();if(await commit(ops,'Lançamento atualizado.')!==false&&!t.rep&&det?.id===t.id){det={id:t.id,m:m.card?m.im:ymOf(m.date)};if(view==='detalhe')render()}}
document.addEventListener('submit',e=>{if(e.target.id==='edf'){e.preventDefault();if(!e.target.querySelector('.brc').disabled)edSalva()}});
document.addEventListener('input',e=>{if(/^ed[nd]$/.test(e.target.id))edMuda();if(e.target.id==='paq'){paQ=e.target.value;paV=''; $('pal').innerHTML=paLista();paBot()}});
/* escolher, entre os lançamentos que já existem, um que vira assinatura */
let paQ='',paV='';
function paCand(){
  const L=asL(),td=today(),Q={},ja=o=>L.some(x=>asMesma(o,x.o.desc)||serieT(S.tx[x.o.id]).includes(o.id)),de=addD(td,-400);
  for(const t of Object.values(S.tx)){if(t.type!=='d'||t.rep==='p'||t.val<=0||t.lbl||parcDe(t.desc))continue;const n=soLetra(t.desc);if(!n)continue;
    const o=t.rep?asProx(t):occ(t,t.card?t.im:ymOf(t.date));if(!o||!t.rep&&(t.date>td||t.date<de))continue;const q=Q[n]??={o,M:new Set,r:0};if(t.rep)q.r=1;q.M.add(ymOf(t.date));if(t.rep&&!q.o.rep||!!t.rep===!!q.o.rep&&o.date>q.o.date)q.o=o}
  return Object.values(Q).filter(q=>!ja(q.o)).map(q=>({...q,f:(q.r?4:0)+(asEh(q.o)?2:0)+(q.M.size>1?1:0)})).sort((a,b)=>b.f-a.f||novos(a.o,b.o))}
function paLista(){
  const k=plainTxt(paQ.trim()),C=paCand(),l=k?C.filter(q=>plainTxt(q.o.desc).includes(k)||plain(q.o.val).includes(k)):C.filter(q=>q.f),li=q=>{const o=q.o,c=S.card[o.card],a=c||S.acc[o.acc];
    return btn('xpa',`<span class="sbb">${sbo(o)}${a?inic(c?cardName(c):accName(a),bankC(a),1):''}</span><span class="x"><strong>${esc(o.desc)}</strong><small>${o.rep?'Repete todo '+(o.cad?'ano':'mês'):q.M.size>1?`Apareceu em ${q.M.size} meses`:dCurta(o.date)}</small></span><b>${fmt(o.val)}</b><i class="cx rd">${ic('ok')}</i>`,'',`role="radio" aria-checked="${paV===o.id}" data-id="${esc(o.id)}"`)};
  return l.length?`${k?'':'<h3>Parecem se repetir</h3>'}<div class="ctx0" role="radiogroup" aria-label="Lançamentos">${l.slice(0,40).map(li).join('')}</div>`:`<p class="cap">${k?'Nada encontrado com esse nome.':'Busque pelo nome de um gasto que já está nos seus lançamentos.'}</p>`}
const paBot=()=>{const b=document.querySelector('#mais [data-a=xpaok]');if(b)b.disabled=!paV};
function pegaAs(){paQ=paV='';janela('Assinaturas',`<p class="pat">Encontre um lançamento que se repete para virar assinatura</p><label class="bsc">${ic('find')}<span class="sr">Buscar lançamento</span><input id="paq" type="search" autocomplete="off" placeholder="Buscar lançamento"></label><div id="pal">${paLista()}</div><div class="pab">${btn('xpaok','Marcar como assinatura','btn pri brc','disabled')}${btn('xpan','Criar do zero ou teste grátis','btn lgo')}</div>`);$('mais').className='tl paw'}
function viraAs(){
  const t=S.tx[paV],q=paCand().find(x=>x.o.id===paV),D=asD(),td=today();if(!t||!q)return toast('Este lançamento mudou. Escolha de novo.');
  const nao={...D.nao};delete nao[soLetra(t.desc)];$('mais').close();
  if(t.rep)return commit([['bud','_assin',{...D,nao,l:{...D.l,[asRaiz(t).id]:{uso:td}}}]],`${t.desc} agora é assinatura.`);
  let d='';for(let m=ymOf(t.date);!d||d<=td;m=addM(m,1))d=dateIn(addM(m,1),+t.date.slice(8));const id=uid(),c=S.card[t.card];
  return commit([['tx',id,{id,type:'d',date:d,val:t.val,desc:t.desc,cat:'assinaturas',sub:'',rep:'m',ov:{},...(c?{card:c.id,im:invMonth(d,c)}:{acc:t.acc||''}),...(t.oc?{oc:1}:{})}],['bud','_assin',{...D,nao,l:{...D.l,[id]:{uso:td}}}]],`${t.desc} agora é assinatura. Próxima em ${dm(d)}.`)}
const AP={xed:editaL,xedf(){const o=detO();$('mais').close();if(o)open('tx',{id:o.id,k:o.key,m:o.m})},xedoc(d,b){const e=document.querySelector('#mais [data-a=xedoc]');e.setAttribute('aria-checked',e.getAttribute('aria-checked')!=='true');edMuda()},
  xpas:pegaAs,xpan(){$('mais').close();open('as',{})},xpaok:viraAs,xpa(d){paV=d.id;document.querySelectorAll('#pal [role=radio]').forEach(e=>e.setAttribute('aria-checked',e.dataset.id===paV));paBot()}};
V.similares=()=>{const o=detO();if(!o){setTimeout(()=>{if(view==='similares'&&!detO())voltaTela()});return''}const L=parecidos(o),T=sum(L,x=>x.val);return gde(esc(o.desc),T,`${pl(L.length,'lançamento','lançamentos')}${L.length>1?', em média '+fmt(Math.round(T/L.length)):''}`)+`<div>${diasA(L.slice(0,200))}</div>`};
function trocaCat(){
  const o=detO();if(!o)return;const v=(o.cat||'')+'|'+(o.sub||''),B=(c,b,k='')=>btn('xcatok',`<span aria-hidden="true">${esc(emoOf(c.id,b))}</span> <span>${esc(b||c.name)}</span>`,k,`data-v="${esc(c.id+'|'+b)}" aria-pressed="${v===c.id+'|'+b}"`);
  janela('Trocar categoria',`<p class="cap">${esc(o.desc)}${o.rep?'. Vale para todos os meses dele.':''}</p><div class="cpl"><div class="cpt">${cats(o.type).map(c=>c.subs.length?`<details ${c.id===o.cat?'open':''}><summary><span aria-hidden="true">${esc(emoOf(c.id))}</span><span>${esc(c.name)}</span>${ic('d','cv1')}</summary><div>${c.subs.map(b=>B(c,b)).join('')}</div></details>`:B(c,'','cpu')).join('')}</div></div>`)}

/* ---------- Investimentos ---------- */
V.invest=()=>{
  const l=iok()?invs():[],T=sum(l,x=>x.val||0),ap=sum(l,x=>x.ap||0);
  return abasIni()+(l.length?gde('Valor investido',T,ap?`Aporte de ${fmt(ap)} por mês`:'')+partes(l.map(x=>[x.val||0,`var(--c${corDe(x)})`]))+l.map(x=>btn('inve',`<span class="ivt" aria-hidden="true">${ic('up')}</span><span class="ivx"><span class="w2"><strong>${esc(x.name)}</strong><b>${fmt(x.val||0)}</b></span><small>${esc(x.inst||'Sem instituição')}${x.on?' • atualizado em '+dmy(String(x.on)):''}</small><span class="ivp">${[x.rend&&esc(x.rend),T>0&&!hidden&&pctOf(x.val||0,T)+' do total',x.ap&&'Aporte de '+fmt(x.ap)].filter(Boolean).map(t=>`<i>${t}</i>`).join('')}</span></span>`,'sec ivc',`data-id="${esc(x.id)}" style="--c:var(--c${corDe(x)})" aria-label="Atualizar ${esc(x.name)}"`)).join('')+largo('inve','Adicionar investimento')+'<p class="cap">Os valores são os que você digita. Toque em um investimento para atualizar. Eles ficam fora do saldo das contas.</p>':`<section class="sec">${investVazio()}</section>`)+taxasTela()+rendeTela()};

/* ---------- Assinaturas ---------- */
V.assin=()=>{
  const L=asL(),A=asAl(L),U=asAv(L),C=Object.entries(asD().c||{}).sort((a,b)=>a[1].on<b[1].on?1:-1),cur=ymOf(today()),pp=sum(C,c=>asPoupou(c[1])),mes=sum(L,x=>{const t=S.tx[x.o.id];let v=0;if(t.oc)return 0;for(const i of[x.r,...depois(x.r)]){const o=S.tx[i]&&[addM(cur,-1),cur,addM(cur,1),addM(cur,2)].map(m=>occ(S.tx[i],m,1)).find(o=>o&&ymOf(o.date)===cur);if(o)v+=o.val}return v});
  const pg=({o,cad,x})=>x.tst>=today()?`<span class="grn">Grátis até ${dm(addD(o.date,-1))}</span>, depois cobra`:cad>1?'Renova em '+dmy(o.date):`Pago todo dia ${+o.date.slice(8)}`;
  return gde('Compromisso mensal',sum(L,x=>x.mes),L.length?fmt(sum(L,x=>x.ano))+' por ano':'')+`<div>${btn('xpas',ic('mais0')+'Adicionar assinatura','btn adi','aria-haspopup="dialog"')}</div>
  ${A.some(a=>a.k!=='u')?`<section class="sec">${hd('Para decidir')}<div class="lst">${A.filter(a=>a.k!=='u').map(asLinha).join('')}</div></section>`:''}
  ${L.length?`<div class="ass0"><span>${pl(L.length,'assinatura','assinaturas')}</span><span>${fmt(mes)} este mês</span></div><div class="ctx0">${L.map(x=>{const o=x.o,c=S.card[o.card],a=c||S.acc[o.acc];return btn('xdet',`<span class="sbb">${inic(o.desc,hue(x.r))}${a?inic(c?cardName(c):accName(a),bankC(a),1):''}</span><span class="x"><strong>${esc(o.desc)}</strong><small>${pg(x)}${o.oc?' • fora do somatório':''}</small></span><b>${fmt(o.val)}</b>`,'',dat(o))}).join('')}</div>`:`<section class="sec">${vaz('tv','Streaming, música, nuvem, academia: junte aqui o que cobra sozinho. Eu aviso antes de um teste grátis virar cobrança e de uma anual renovar.')}</section>`}
  ${A.some(a=>a.k==='u')?`<section class="sec">${hd('Ainda usa?','A cada 3 meses eu pergunto, para nada ficar cobrando à toa.')}<div class="lst">${A.filter(a=>a.k==='u').map(asLinha).join('')}</div></section>`:''}
  ${U.length?`<section class="sec">${hd('Apareceram nos seus gastos','Se cobra todo mês, junte à lista. Se foi uma vez só, toque em Não é.')}<div class="lst">${U.map(o=>`<div class="ro lm ask"><span class="x"><strong>${esc(o.desc)}</strong><small>${fmt(o.val)} em ${dm(o.date)}</small></span>${btn('as','Juntar','btn',`data-id="${esc(o.id)}" aria-label="Juntar à lista: ${esc(o.desc)}"`)}${btn('asnao','Não é','btn',`data-v="${esc(o.desc)}" aria-label="Não é assinatura: ${esc(o.desc)}"`)}</div>`).join('')}</div></section>`:''}
  ${C.length?`<section class="sec">${hd('Canceladas',pp?`Você já deixou de pagar <b class="grn money">${fmt(pp)}</b>`:'A economia começa a contar na próxima cobrança que não vier')}<div class="lst">${C.map(([id,c])=>`<div class="ro"><span class="x"><strong>${esc(c.n)}</strong><small>Desde ${dmy(c.on)}</small></span><b class="grn">${fmt(asPoupou(c))}</b>${btn('astira',ic('x'),'ib',`data-id="${esc(id)}" aria-label="Tirar ${esc(c.n)} da lista"`)}</div>`).join('')}</div></section>`:''}`};

/* ---------- Pergunte: lê a frase por regras, neste aparelho. Lançamento sempre pede confirmação ---------- */
let CV=[],cvT='',cvS='';
const SUGS=['O que vence nos próximos 7 dias?','Quanto gastei este mês e onde?','O que fugiu do meu normal este mês?'];
// fundo de pontinhos: manchas que passeiam pela tela, e a densidade vira quadradinhos por uma matriz de limiares
const BAY=(()=>{let m=[[0]];while(m.length<8){const n=m.length;m=Array.from({length:2*n},(_,y)=>Array.from({length:2*n},(_,x)=>4*m[y%n][x%n]+[[0,2],[3,1]][+(y>=n)][+(x>=n)]))}return m.map(l=>l.map(v=>(v+.5)/64))})();
const PIX='<canvas class="pix" aria-hidden="true"></canvas>';let pixN=0;
function pixVivo(){
  const c=document.querySelector('.pix'),vez=++pixN;if(!c)return;const g=c.getContext('2d'),pare=matchMedia('(prefers-reduced-motion:reduce)').matches;let ult=0;
  const pinta=ms=>{const W=Math.ceil(c.clientWidth/4),H=Math.ceil(c.clientHeight/4);if(!W||!H)return;if(c.width!==W||c.height!==H){c.width=W;c.height=H}
    const t=ms/1000,M=[[.86+.3*Math.sin(t*.23),.42+.5*Math.sin(t*.31),.66],[.5+.5*Math.cos(t*.27+1),.92+.16*Math.sin(t*.4),.6],[.2+.34*Math.sin(t*.19+4),.25+.5*Math.cos(t*.22+2.5),.5]].map(([x,y,r])=>[x*W,y*H,r*W]),I=g.createImageData(W,H),D=new Uint32Array(I.data.buffer),k=document.documentElement.dataset.theme==='light'?0xffaee6d8:0xff012318;
    for(let y=0;y<H;y++){const B=BAY[y&7];for(let x=0;x<W;x++){let v=0;for(const m of M){const a=(x-m[0])/m[2],b=(y-m[1])/m[2],q=1-Math.sqrt(a*a+b*b);if(q>v)v=q}if(v*1.45>B[x&7])D[y*W+x]=k}}g.putImageData(I,0,0)};
  const anda=ms=>{if(vez!==pixN||!c.isConnected)return;if(ms-ult>62){ult=ms;pinta(ms)}requestAnimationFrame(anda)};
  pinta(performance.now());if(!pare)requestAnimationFrame(anda)}
function cvPeriodo(n){
  const td=today(),cur=ymOf(td),M=(m,t)=>({a:m+'-01',z:dateIn(m,31),t:t||'em '+mLow(m)+(m.slice(0,4)===cur.slice(0,4)?'':' de '+m.slice(0,4)),m});let m;
  if(/\bhoje\b/.test(n))return{a:td,z:td,t:'hoje'};if(/\bontem\b/.test(n))return{a:addD(td,-1),z:addD(td,-1),t:'ontem'};
  if(/semana passada/.test(n)){const s=addD(segDe(td),-7);return{a:s,z:addD(s,6),t:'na semana passada'}}if(/\bsemana\b/.test(n))return{a:segDe(td),z:addD(segDe(td),6),t:'nesta semana'};
  if(m=n.match(/ultim[oa]s (\d{1,3}) (dias?|mes(?:es)?)/))return m[2][0]==='d'?{a:addD(td,1-Math.max(1,+m[1])),z:td,t:`nos últimos ${m[1]} dias`}:{a:addD(dateIn(addM(cur,-Math.min(120,+m[1])),+td.slice(8)),1),z:td,t:`nos últimos ${m[1]} meses`};
  if(/mes passado/.test(n))return M(addM(cur,-1));if(/mes que vem|proximo mes/.test(n))return M(addM(cur,1));if(/ano passado/.test(n)){const y=cur.slice(0,4)-1;return{a:y+'-01-01',z:y+'-12-31',t:'em '+y}}if(/\b(este|neste|nesse|esse) ano\b|\bno ano\b/.test(n))return{a:cur.slice(0,4)+'-01-01',z:cur.slice(0,4)+'-12-31',t:'em '+cur.slice(0,4)};
  const k=MESN.findIndex(x=>new RegExp('\\b'+x+'\\b').test(n));if(k>=0){const y=n.match(/\b(20\d\d)\b/)?.[1];let q=(y||cur.slice(0,4))+'-'+p2(k+1);if(!y&&q>cur)q=addM(q,-12);return M(q)}
  return M(cur)}
const cvLin=l=>`<div class="cvl">${l.map(([t,v,c=''])=>`<p><span>${t}</span><b class="${c}">${v}</b></p>`).join('')}</div>`;
// assunto da pergunta: uma categoria, uma subcategoria ou palavras da descrição
const VAZIAS=/^(quanto|quantos|quantas|gastei|gasto|gastos|gastou|gastamos|paguei|comprei|onde|como|qual|quais|que|foi|foram|com|por|para|pra|meu|minha|meus|minhas|mes|meses|este|esta|esse|essa|neste|nesta|nesse|nessa|hoje|ontem|semana|passado|passada|ano|dia|dias|ultimo|ultimos|ultimas|total|tudo|mais|menos|ate|agora|tive|tenho|recebi|entrou|recebimento|recebimentos|ganhei|entradas?|saidas?|despesas?|receitas?|uma|uns|das|dos|nos|nas|pelo|pela|seu|sua|isso|vem|proximo|proximos|dinheiro|reais|compras?|feito|sobre|teve|houve|mostra|mostre|diz|lista|liste|ver)$/;
function cvTema(n){
  const w=n.split(/[^a-z0-9]+/).filter(x=>x.length>2&&!VAZIAS.test(x)&&!MESN.includes(x)&&!/^\d+$/.test(x));if(!w.length)return null;
  for(const c of cats('d')){const N=plainTxt(c.name).split(/[^a-z0-9]+/);if(w.some(x=>x.length>3&&N.includes(x)))return{t:c.name,f:o=>catDe(o)===c.id,c:c.id}}
  const D=o=>palC(o.desc).map(x=>soLetra(x)),W=palC(w.join(' '));if(W.length&&Object.values(S.tx).some(o=>W.every(x=>D(o).includes(x))))return{t:W.join(' '),f:o=>W.every(x=>D(o).includes(x))};
  for(const c of cats('d'))for(const b of c.subs)if(w.some(x=>x.length>3&&plainTxt(b).split(/[^a-z0-9]+/).includes(x)))return{t:b,f:o=>o.cat===c.id&&o.sub===b,c:c.id};
  return{t:w.join(' '),f:()=>false,nada:1}}
function cvResposta(f){ // devolve {h: o que dizer, ir: [texto do botão, ação, dados]}
  if(/\bmetas?\b|cofrinho/.test(plainTxt(f))&&xok()){const G=live('goal');return G.length?{h:`<p>Você tem <b>${fmt(savedAll())}</b> guardados em ${pl(G.length,'meta','metas')}.</p>`+cvLin(G.slice(0,6).map(g=>{const p=goalPlan(g);return[`${esc(g.name)}<small>${p.left?p.per?`${fmt(p.per)} por mês até ${monthYear(ymOf(g.due))}`:p.late?'O prazo passou':'Sem prazo':'Alcançada'}</small>`,p.left?'Faltam '+fmt(p.left):fmt(p.saved)]})),ir:['Ver metas','view','data-v="cofres"']}:{h:'<p>Você ainda não tem nenhuma meta.</p>',ir:['Criar meta','goal','']}}
  const n=plainTxt(f).replace(/[?!.,;]/g,' '),td=today(),cur=ymOf(td),ver=(t,v,x='')=>[t,'view',`data-v="${v}" ${x}`],q=d=>d<td?'atrasada':d===td?'hoje':d===addD(td,1)?'amanhã':'em '+dm(d);
  if(/\b(posso|daria|cabe|sobra|sobrar|sobrando)\b|\bda (para|pra)\b|fim do mes/.test(n)){const B=sum(live('acc'),bal),P=pend(cur),E=sum(P,o=>o.type==='r'?o.val:0),D=sum(P,o=>o.type==='d'?o.val:0),r=B+E-D;return{h:`<p>Se tudo o que está lançado acontecer, ${r<0?'faltam':'sobram'} <b class="${r<0?'red':'grn'}">${fmt(Math.abs(r))}</b> nas contas no fim de ${mLow(cur)}. Gastos que você ainda não lançou não entram nessa conta.</p>`+cvLin([['Saldo hoje',fmt(B)],['Ainda entra',fmt(E)],['Ainda sai',fmt(D)]]),ir:ver('Ver em aberto','lanc','data-f="p"')}}
  if(/previs|proximos meses|vermelho|negativ|apert|vai faltar/.test(n)){const P=efPlanoMes(6);if(!P)return{h:'<p>Cadastre sua conta com o saldo para eu calcular.</p>'};return{h:`<p>${P.pior.c<0?`O saldo fica no vermelho. No pior dia, ${dm(P.pior.d)}, faltam <b class="red">${fmt(-P.pior.c)}</b>.`:`Não falta em nenhum dia dos próximos 6 meses. O menor saldo é <b>${fmt(P.pior.c)}</b>, em ${dm(P.pior.d)}.`}</p>`+cvLin(P.L.map(x=>['Fim de '+mLow(x.m),fmt(x.c)])),ir:ver('Ver previsão','prev')}}
  if(/raio|padrao|fugiu|normal|estranh/.test(n)){
    const d=+td.slice(8),H=[1,2,3].map(k=>addM(cur,-k)).map(m=>gasEntre(m+'-01',dateIn(m,d))).filter(l=>l.length),L=gasEntre(cur+'-01',td);if(!H.length)return{h:'<p>Ainda não tenho meses anteriores para comparar. Com um mês completo de gastos eu já consigo.</p>'};
    const A=Object.fromEntries(byCat(L)),X=Object.entries(A).map(([k,v])=>{const m=sum(H,l=>Object.fromEntries(byCat(l))[k]||0)/H.length;return{k,v,m}}).filter(x=>x.v-x.m>=2000&&x.v>x.m*1.2).sort((a,b)=>(b.v-b.m)-(a.v-a.m)).slice(0,4),T=sum(L,o=>o.val),Md=Math.round(sum(H,l=>sum(l,o=>o.val))/H.length),g=L.slice().sort((a,b)=>b.val-a.val)[0],df=T-Md;
    return{h:`<p>Até hoje você gastou <b>${fmt(T)}</b> no dia a dia, ${df===0?'igual à':`<b class="${df>0?'red':'grn'}">${fmt(Math.abs(df))} ${df>0?'a mais':'a menos'}</b> que a`} média de ${H.length===1?'um mês atrás':H.length+' meses'} nesta mesma altura.</p>${X.length?'<p>O que passou do normal:</p>'+cvLin(X.map(x=>[esc(allCats()[x.k]?.name||'Sem categoria'),x.m<1?fmt(x.v)+', novo':`+${fmt(Math.round(x.v-x.m))}`,'red'])):'<p>Nenhuma categoria fugiu do normal.</p>'}${g?`<p>Maior compra: ${esc(g.desc)}, ${fmt(g.val)}.</p>`:''}`,ir:ver('Ver gastos','gastos')}}
  if(/assinatura/.test(n)&&!/gast/.test(n)){const L=asL();return L.length?{h:`<p>São <b>${pl(L.length,'assinatura','assinaturas')}</b>, ${fmt(sum(L,x=>x.mes))} por mês e ${fmt(sum(L,x=>x.ano))} por ano.</p>`+cvLin(L.slice(0,6).map(x=>[esc(x.o.desc),fmt(x.mes)])),ir:ver('Ver assinaturas','assin')}:{h:'<p>Você não tem assinaturas cadastradas.</p>',ir:ver('Ver assinaturas','assin')}}
  if(/\b(venc\w*|atrasad\w*|pendent\w*|a pagar|em aberto|tenho (que|de) pagar|pagar)\b/.test(n)){
    const P=/\b(mes|semana|hoje)\b/.test(n)||/ultim/.test(n)?cvPeriodo(n):null,k=+(n.match(/(\d{1,3}) dias/)?.[1]||7),z=P?P.z:addD(td,k),L=pend(ymOf(z)).filter(o=>o.type==='d'&&o.val>0&&o.date<=z&&(!/atrasad/.test(n)||o.date<td));
    return{h:L.length?`<p>${L.length===1?'É uma conta':`São ${L.length} contas`} até ${dm(z)}, somando <b>${fmt(sum(L,o=>o.val))}</b>.</p>`+cvLin(L.slice(0,8).map(o=>[`${esc(o.desc)}<small class="${o.date<td?'red':''}">${q(o.date)}</small>`,fmt(o.val)]))+(L.length>8?`<p>E mais ${L.length-8}.</p>`:''):`<p>Nada ${/atrasad/.test(n)?'atrasado':'em aberto até '+dm(z)}.</p>`,ir:ver('Ver em aberto','lanc','data-f="p"')}}
  if(/\blimite/.test(n)){const C=live('card').filter(c=>c.limit),T=sum(C,c=>c.limit),U=sum(C,usedOf);return{h:T?`<p>Você usou <b>${fmt(U)}</b> de ${fmt(T)}. ${U>T?'Passou '+fmt(U-T)+'.':'Ainda tem '+fmt(T-U)+'.'}</p>`+(C.length>1?cvLin(C.map(c=>[esc(cardName(c)),fmt(c.limit-usedOf(c))+' livres'])):''):'<p>Nenhum cartão tem limite cadastrado.</p>',ir:ver('Ver limites','cartoes','data-t="l"')}}
  if(/\bparcela/.test(n)){const I=installments();return{h:I.list.length?`<p>${I.list.length===1?'Você tem uma compra parcelada':`São ${I.list.length} compras parceladas`}. Faltam <b>${fmt(I.total)}</b>, e ${fmt(I.months[0][1])} caem em ${mLow(cur)}.</p>`+cvLin(I.list.slice(0,6).map(x=>[esc(x.t.desc)+`<small>até ${mShort(x.end)}/${x.end.slice(2,4)}</small>`,fmt(x.left)])):'<p>Nenhuma parcela em aberto.</p>',ir:ver('Ver parcelas','cartoes','data-t="p"')}}
  if(/\bfatura/.test(n)){const C=live('card');return{h:C.length?'<p>Suas faturas atuais:</p>'+cvLin(C.flatMap(c=>{const x=fatV(c),l=(m,v,d)=>[`${esc(cardName(c))}<small>${m===x.a?'aberta':'fechada'}, ${d<td?'venceu':'vence'} ${dm(d)}</small>`,fmt(v)];return[l(x.m,x.v,x.d),...(x.dv?[l(x.a,x.va,dueDate(c,x.a))]:[])]})):'<p>Nenhum cartão cadastrado.</p>',ir:ver('Ver cartões','cartoes')}}
  if(/\binvest/.test(n)&&!/gast/.test(n)){const l=invs();return{h:`<p>Você tem <b>${fmt(sum(l,x=>x.val||0))}</b> em ${pl(l.length,'investimento','investimentos')}.</p>`+cvLin(l.slice(0,6).map(x=>[esc(x.name),fmt(x.val||0)])),ir:ver('Ver investimentos','invest')}}
  const P=cvPeriodo(n);
  if(/\b(recebi\w*|entrou|entradas?|ganhei|receitas?|renda|salario)\b/.test(n)){const L=caixa().filter(x=>x.o.type==='r'&&x.date>=P.a&&x.date<=P.z);return{h:`<p>Entraram <b class="grn">${fmt(sum(L,x=>x.v))}</b> ${P.t}.</p>`+cvLin(L.slice(0,6).map(x=>[`${esc(x.o.desc)}<small>${dm(x.date)}</small>`,fmt(x.v)])),ir:ver('Ver fluxo de caixa','fluxo')}}
  if(/\b(saldo|quanto (eu )?tenho|nas contas|na conta)\b/.test(n)){const l=live('acc');return{h:`<p>Você tem <b>${fmt(sum(l,bal))}</b> nas contas.</p>`+(l.length>1?cvLin(l.map(a=>[esc(accName(a)),fmt(bal(a))])):''),ir:ver('Ver contas','contas')}}
  if(/\b(gast\w*|despesas?|comprei|paguei|compras?|onde)\b/.test(n)||cvTema(n)&&!cvTema(n).nada){
    const T=cvTema(n),L=gasEntre(P.a,P.z>td?td:P.z,1).filter(o=>(o.card||o.paid)&&(!T||T.f(o))),v=sum(L,o=>o.val);if(T&&!L.length)return{h:`<p>Não achei gasto com <b>${esc(T.t)}</b> ${P.t}.</p>`};
    return{h:`<p>Você gastou <b>${fmt(v)}</b>${T?' com '+esc(T.t):''} ${P.t}${T?`, em ${pl(L.length,'lançamento','lançamentos')}`:', contando contas fixas e compras no cartão pela data da compra'}.</p>`+cvLin(T?L.sort((a,b)=>b.val-a.val).slice(0,5).map(o=>[`${esc(o.desc)}<small>${dm(o.dc)}</small>`,fmt(o.val)]):byCat(L).slice(0,5).map(([k,x])=>[esc(allCats()[k]?.name||'Sem categoria'),fmt(x)])),ir:ver('Ver gastos','gastos')}}
  return{h:'<p>Essa eu ainda não sei responder. Sei falar de gastos, saldo, faturas, limites, parcelas, assinaturas, contas a vencer e quanto entrou. Também posso lançar, se você disser o valor: “50 mercado”.</p>'}}
function cvMsg(m,i){
  if(m.ag)return agMsg(m,i===CV.length-1);
  if(m.eu)return`<div class="cve">${esc(m.eu)}</div>`;
  if(!m.x){const r=cvResposta(m.q),a=AGS.find(a=>a.id===cvQuem(m.q));return`<div class="cvr">${a?`<span class="agc">${agAv(a.id)}<strong>${a.n}</strong></span>`:''}${r.h}${r.ir?btn(r.ir[1],r.ir[0]+ic('r'),'btn',r.ir[2]):''}<div class="cvf"><svg viewBox="0 0 100 100" aria-hidden="true">${MARCA}</svg>${btn('xcopia',ic('copia'),'ib',`data-v="${i}" aria-label="Copiar resposta"`)}</div></div>`}
  const t=m.x,a=S.card[t.card]||S.acc[t.acc],d=`data-v="${i}"`;
  if(m.st)return`<div class="cvr"><p>${esc(m.st)}</p></div>`;
  return`<div class="cvr">${m.l?.length?`<p>Já existe em aberto. É esta?</p>${m.l.map((o,j)=>btn('xcas',`<strong>${o.type==='r'?'Receber':'Dar baixa em'} ${esc(o.desc)}</strong><small>${dl(o.date)} ${fmt(m.p.val||o.val)}</small>`,'btn casa',`${d} data-k="${j}"`)).join('')}<p>${m.p.val?'Ou lance como novo:':''}</p>`:'<p>Posso lançar assim?</p>'}
  ${t.val?`<div class="cvp">${sbo(t)}<span class="x"><strong>${esc(t.desc)}</strong><small>${dCurta(t.date)} • ${t.type==='t'?'Transferência':esc(catShow(t))}</small><small>${esc(t.type==='t'?onde(t):a?S.card[t.card]?cardName(a):accName(a):'Sem conta')}${t.rep==='p'?` • ${t.of}x`:t.rep?' • todo mês':''}</small></span><b class="${t.type==='r'||t.val<0?'grn':''}">${t.type==='r'?'+':''}${fmt(Math.abs(t.val))}</b></div><div class="cvb">${btn('xlan',t.type==='r'?'Lançar entrada':'Lançar','btn pri',d)}${btn('xmud','Mudar','btn',d)}${btn('xnao','Não','btn',d)}</div>`:btn('xnao','Nenhuma','btn',d)}</div>`}
// quem do time responde: o agente do assunto assina a resposta
const CVQ=[['meta',/\bmetas?\b|cofrinho/],['missao',/missao|desafio/],['freio',/limite/],['vigia',/vence|atrasad|previs|vermelho|negativ|vai faltar|saldo/],['detetive',/assinatura|repetid|duplicad/],['comparar',/compar|mes passado|fugiu|normal/],['bomdia',/\bontem\b|\bhoje\b|por dia/],['semana',/semana/],['cacador',/juros|tarifa|economiz/],['organiza',/categoria/],['bronca',/gast/]];
const cvQuem=q=>{const n=plainTxt(q);return CVQ.find(([k,r])=>agS.t[k]&&r.test(n))?.[0]};
const cvTime=()=>{const L=AGS.filter(a=>agS.t[a.id]);return`<section class="cvt"><h3>${L.length?'Chame alguém do seu time':'Ninguém no seu time ainda'}</h3>${L.length?`<div class="cvtl">${L.map(a=>btn('xcha',agAv(a.id)+`<span>${a.n}</span>`,'',`data-v="${a.id}"`)).join('')}</div>`:btn('view','Conhecer os agentes'+ic('r'),'btn','data-v="agentes"')}</section>`};
// conversas anteriores: guarda só as perguntas; ao reabrir, as respostas saem com os números de agora
let cvId=0;
const cvHis=()=>{try{const l=JSON.parse(localStorage.getItem('papos'));return Array.isArray(l)?l.filter(c=>c&&Number.isFinite(c.em)&&Array.isArray(c.p)&&c.p.length&&c.p.every(q=>typeof q==='string')).slice(0,15):[]}catch{return[]}};
const cvGuarda=q=>{if(!cvId)cvId=Date.now();const l=cvHis(),c=l.find(x=>x.em===cvId);if(c)c.p=[...c.p,q].slice(-20);else l.unshift({em:cvId,p:[q]});guarda('papos',JSON.stringify(l.slice(0,15)))};
const cvNova=()=>{CV=[];cvS=cvT='';cvId=0};
function folhaH(){const l=cvHis(),q=em=>{const d=new Date(em),k=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;return k===today()?'Hoje':k===addD(today(),-1)?'Ontem':dm(k)};
  janela('Conversas',`<div class="bks">${l.length?`<div class="ctx0">${l.map(c=>btn('xhab',`<span class="sb0">${ic('chat')}</span><span class="x"><strong>${esc(c.p[0])}</strong><small>${q(c.em)}${c.p.length>1?' • '+pl(c.p.length,'pergunta','perguntas'):''}</small></span>${ic('r')}`,'',`data-v="${c.em}"`)).join('')}</div><p class="cap">Ficam só neste aparelho. Ao abrir, as respostas vêm com os números de hoje.</p>`:'<p class="wv0">Suas perguntas vão aparecer aqui.</p>'}<div class="agk">${btn('xlimpa','Nova conversa','btn pri')}${l.length?btn('xhap','Apagar todas','btn'):''}</div></div>`)}
// o menu do +
const anxFecha=()=>{const m=$('anx');if(m){m.remove();$('cvA')?.setAttribute('aria-expanded','false')}};
function anxAbre(){if($('anx'))return anxFecha();$('cvA').setAttribute('aria-expanded','true');
  document.querySelector('.cvi').insertAdjacentHTML('beforeend',`<div id="anx" role="menu" aria-label="Anexar"><label role="menuitem" tabindex="0"><span class="sb0">${ic('clipe')}</span><span><strong>Arquivo</strong><small>Fatura ou extrato em PDF, CSV ou OFX</small></span><input type="file" id="anf" class="sr" tabindex="-1"></label>${btn('view',`<span class="sb0">${ic('luz')}</span><span><strong>Agentes</strong><small>Ver quem está no seu time</small></span>`,'','role="menuitem" data-v="agentes"')}</div>`);$('anx').firstElementChild.focus({preventScroll:true})}
document.addEventListener('click',e=>{if($('anx')&&!e.target.closest('#anx,#cvA'))anxFecha()});
document.addEventListener('keydown',e=>{if(!$('anx'))return;if(e.key==='Escape'){anxFecha();$('cvA')?.focus()}else if(e.key==='Enter'&&e.target.matches('#anx label')){e.preventDefault();$('anf').click()}});
document.addEventListener('change',e=>{if(e.target.id!=='anf'||!e.target.files[0])return;const f=e.target.files[0];anxFecha();if(imp?.busy)return toast('Ainda estou gravando a importação anterior.');imp=null;view='importar';go();if(imp)readFile(f)});
V.conversa=()=>`${CV.length?'':PIX}<div class="cvm" id="cvm" aria-live="polite">${CV.length?CV.map(cvMsg).join(''):`<div class="cv0"><svg viewBox="0 0 100 100" aria-hidden="true">${MARCA}</svg><h2>Como posso te ajudar?</h2><div>${SUGS.map(t=>btn('xper',ic('seta')+`<span class="x">${t}</span>`+ic('sai'),'',`data-v="${t}"`)).join('')}</div>${cvTime()}</div>`}</div>
  <div class="cvi"><p id="cvS" role="status">${esc(cvS)}</p><div>${arco()}${btn('xanx',ic('mais0'),'ib','id="cvA" aria-haspopup="menu" aria-expanded="false" aria-label="Anexar ou chamar um agente"')}<label><span class="sr">Envie uma mensagem</span><input id="cvT" maxlength="200" autocomplete="off" enterkeyhint="send" placeholder="Envie uma mensagem" value="${esc(cvT)}"></label>${btn('xmic',ic(cvT.trim()?'envia':'mic'),'ib cvg',`id="cvB" aria-label="${cvT.trim()?'Enviar':'Falar'}"`)}</div></div>`;
const cvFim=()=>{render();scrollTo(0,document.documentElement.scrollHeight)};
function cvManda(f){
  f=String(f).trim();if(!f)return;cvT='';cvS='';CV.push({eu:f});if(CV.length>60)CV=CV.slice(-60);if($('cvT'))$('cvT').value='';
  let x=entende(f);if(!x.val&&!x.perg&&/^\d[\d.]*(,\d{1,2})? +[a-zà-ú]/i.test(f))x=entende(f.replace(/^[\d.,]+/,'$& reais')); // "50 mercado"
  const l=x.perg?[]:contasDe(x,f);CV.push(!x.perg&&(x.val||l.length)?{x:txDaFrase({...x,val:x.val||0}),p:x,l,f}:{q:f});if(CV.at(-1).q)cvGuarda(f);cvFim()}
/* a barra do pé vira uma caixa de texto sobre a própria tela, com a borda da tela acesa */
function cpAbre(){const c=$('cmp');c.innerHTML=`<div class="brl" aria-hidden="true"><i></i></div><div class="cpx"><label><span class="sr">Pergunte ou lance um gasto</span><textarea id="cpT" rows="2" maxlength="200" autocomplete="off" enterkeyhint="send" placeholder="Pergunte ou lance um gasto"></textarea></label>${btn('xcpx',ic('x'),'ib cpf','aria-label="Fechar"')}<div>${btn('impf',ic('scan'),'ib','aria-label="Importar fatura" title="Importar fatura"')}${btn('xcpm',ic('mic'),'ib','aria-label="Falar" title="Falar"')}${btn('xcpc',ic('chat'),'ib','aria-label="Abrir a conversa" title="Abrir a conversa"')}${btn('xcps',ic('envia'),'ib cpg','id="cpB" aria-label="Enviar" disabled')}</div></div>`;
  c.showModal();cpSobe();$('cpT').focus()}
const cpManda=()=>{const t=$('cpT').value.replace(/\s+/g,' ').trim();if(!t)return;$('cmp').close();abreTela('conversa');cvManda(t)};
// o teclado do celular cobre o pé da página: a caixa sobe o tanto que ele ocupa
const cpSobe=()=>{const v=window.visualViewport;if(v&&$('cmp').open)$('cmp').style.setProperty('--tec',Math.max(0,innerHeight-v.height-v.offsetTop)+'px')};
window.visualViewport?.addEventListener('resize',cpSobe);window.visualViewport?.addEventListener('scroll',cpSobe);
$('cmp').addEventListener('click',e=>{if(e.target===$('cmp')||e.target.closest('.brl'))$('cmp').close()});
document.addEventListener('input',e=>{if(e.target.id==='cpT')$('cpB').disabled=!e.target.value.trim()});
document.addEventListener('keydown',e=>{if(e.target.id==='cpT'&&e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();cpManda()}});
// o arco que corre em volta do campo: traços com a mesma ponta e comprimentos diferentes, somados, fazem a cauda sumir aos poucos
const arco=()=>`<svg class="arco" aria-hidden="true" style="--d:-${Date.now()%3700}ms">${[1.5,3.5,6,8.5,11,13.5,16,18.5,21,23.5,26,28.5,31,33.5].map(l=>`<rect pathLength="100" rx="29.5" style="--l:${l}px;stroke-dasharray:${l} ${100-l}"/>`).join('')}</svg>`;
/* Contas, Cartões e Investimentos deslizam de lado, na ordem das abas */
document.addEventListener('click',e=>{
  const b=e.target.closest?.('.qab [data-a=view]');if(!b||b.dataset.ja||!document.startViewTransition||matchMedia('(prefers-reduced-motion:reduce)').matches||wide.matches)return;
  const O=['inicio','cartoes','invest'],de=O.indexOf(view),para=O.indexOf(b.dataset.v);if(de<0||para<0||de===para)return;
  e.stopImmediatePropagation();e.preventDefault();const h=document.documentElement;h.dataset.ir=para>de?'d':'e';h.classList.toggle('qfx',para!==1);b.dataset.ja=1;
  const t=document.startViewTransition(()=>b.click());t.finished.finally(()=>{delete h.dataset.ir;h.classList.remove('qfx')})},true);
/* No celular, o dedo também passa de uma aba para a outra: a tela vizinha vem junto e o topo fica parado. */
const ABS=['inicio','cartoes','invest'];let ar0=null,arJa=false;
// monta a tela vizinha sem sair desta; o que ela mexe no caminho volta como estava
function espiaV(v){const g=[view,ym,mode,selCard,abaC,pop,calOn];calOn=false;try{if(v==='cartoes'){fatAtual();abaC='f'}else if(antesFat)[ym,mode]=antesFat;view=v;return V[v]()}finally{[view,ym,mode,selCard,abaC,pop,calOn]=g}}
// o que rola de lado debaixo do dedo fica com o gesto, até chegar ao fim
const rolaX=(t,s)=>{for(let n=t;n&&n.id!=='main';n=n.parentElement){const m=n.scrollWidth-n.clientWidth;if(m>4&&/auto|scroll/.test(getComputedStyle(n).overflowX)&&(s>0?n.scrollLeft<m-3:n.scrollLeft>3))return true}return false};
document.addEventListener('touchstart',e=>{
  if(ar0){if(!ar0.fim&&ar0.on)arSolta(true);else if(!ar0.fim)ar0=null;return}
  const t=e.target;if(e.touches.length!==1||!ABS.includes(view)||wide.matches||wEd||!loaded||calOn&&view==='cartoes'||document.querySelector('dialog[open]')||!t.closest?.('#main')||t.closest('input,select,textarea'))return;
  const p=e.touches[0];ar0={t,x:p.clientX,y:p.clientY,ux:p.clientX,ut:e.timeStamp,v:0,dx:0,L:innerWidth}},{passive:true});
function arComeca(s){ // s: 1 puxa a da direita, -1 a da esquerda
  const A=ar0,w=document.querySelector('#main>.vw'),b=document.body;if(A.g){A.g.remove();A.g=null}A.s=s;A.w=w;A.topo=scrollY<8;A.para=ABS[ABS.indexOf(view)+s];b.classList.add('arra');w.classList.toggle('arp',A.topo);
  if(A.para){const g=document.createElement('div');g.className=`vw v-${A.para} arg`;g.inert=true;g.innerHTML=espiaV(A.para);g.style.cssText=`top:${w.offsetTop+(A.topo?0:scrollY)}px;left:${w.offsetLeft}px;width:${w.offsetWidth}px`;if(A.topo){const q=g.firstElementChild;if(q)q.style.visibility='hidden'}g.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));w.after(g);A.g=g;const c=g.querySelector('.rol'),q=c?.querySelector('[aria-pressed=true]');if(q)c.scrollLeft=q.offsetLeft-c.offsetLeft-(c.clientWidth-q.offsetWidth)/2}
  b.classList.toggle('vemi',A.para==='inicio')}
function arPoe(dx){const A=ar0,b=document.body.style;A.dx=dx;b.setProperty('--ax',dx+'px');b.setProperty('--gx',dx+A.s*A.L+'px');b.setProperty('--lx',(A.para==='inicio'?dx+A.s*A.L:view==='inicio'?dx:0)+'px')}
document.addEventListener('touchmove',e=>{const A=ar0;if(!A||A.fim)return;if(e.touches.length!==1)return;const p=e.touches[0],x=p.clientX-A.x,y=p.clientY-A.y;
  if(!A.on){if(Math.abs(x)<8&&Math.abs(y)<8)return;if(sg0?.ok||Math.abs(x)<Math.abs(y)*1.25||!e.cancelable||rolaX(A.t,x<0?1:-1)){ar0=null;return}A.on=true;soltaW?.()}
  if(e.cancelable)e.preventDefault();if(A.w&&!A.w.isConnected){arLimpa();return}
  const s=x<0?1:-1;if(s!==A.s)arComeca(s);const d=e.timeStamp-A.ut;if(d>0){A.v=.6*(p.clientX-A.ux)/d+.4*A.v;A.ux=p.clientX;A.ut=e.timeStamp}
  arPoe(A.para?x:x*.22)},{passive:false});
function arLimpa(){const A=ar0,b=document.body;ar0=null;A?.g?.remove();A?.w?.classList.remove('arp');b.classList.remove('arra','arv','vemi');for(const k of['--ax','--gx','--lx'])b.style.removeProperty(k)}
function arSolta(nao){const A=ar0;if(!A)return;if(!A.on){ar0=null;return}if(!A.w){arLimpa();return}
  const vai=!nao&&A.para&&A.g?.isConnected&&(Math.abs(A.dx)>A.L*.3||-A.v*A.s>.4&&Math.abs(A.dx)>24),fim=()=>{if(ar0!==A)return;const w=A.w.isConnected;arLimpa();if(!vai||!w)return;
      const q=document.querySelector(`#main .qab [data-a=view][data-v=${A.para}]`);if(!q)return;q.dataset.ja=1;arJa=true;try{q.click()}finally{arJa=false}document.querySelector('#main>.vw')?.classList.remove('an')};
  A.fim=true;if(vai)A.w.querySelectorAll('.qab [data-a=view]').forEach(q=>q.classList.toggle('lig',q.dataset.v===A.para));
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return fim();document.body.classList.add('arv');requestAnimationFrame(()=>{if(ar0===A)arPoe(vai?-A.s*A.L:0)});setTimeout(fim,270)}
document.addEventListener('touchend',()=>{if(ar0&&!ar0.fim)arSolta()});document.addEventListener('touchcancel',()=>{if(ar0&&!ar0.fim)arSolta(true)});
const cvVoz=()=>{const b=$('cvB');ouvir({vivo:()=>view==='conversa'&&!!$('cvB'),txt:x=>{cvS=x;if($('cvS'))$('cvS').textContent=x},liga:on=>{const e=$('cvB')||b;e.setAttribute('aria-label',on?'Parar de ouvir':'Falar');e.classList.toggle('ouve',on)},foco:()=>$('cvT')?.focus(),ok:x=>cvManda(x)})};
async function cvLanca(i){const m=CV[i];if(!m?.x||m.st||gravando)return;gravando=true;try{if(await commit([['tx',m.x.id,m.x]],'Lançado.'))m.st=`Pronto, lancei ${m.x.desc}: ${fmt(Math.abs(m.x.val))}.`;else if(semSal)m.st='Não lancei: falta saldo na conta.'}finally{gravando=false}cvFim()}
async function cvCasa(i,j){const m=CV[i],o=m?.l?.[j];if(!o||m.st)return;casos={x:m.p,l:m.l};if(o.inv)m.st='Abri o pagamento da fatura para você confirmar.';await casar(j);const t=S.tx[o.id];if(!o.inv&&t&&occ(t,o.m)?.paid)m.st=`Pronto, ${o.desc} está ${o.type==='r'?'recebido':'pago'}.`;if(view==='conversa')cvFim()}
function cvMuda(i){const m=CV[i];if(!m?.x||m.st)return;m.st='Abri o formulário para você ajustar.';render();open('tx');if($('fala')){$('fala').value=m.f;preenche()}}
document.addEventListener('input',e=>{const t=e.target;if(t.id==='cvT'){const a=!!cvT.trim();cvT=t.value;if(a!==!!cvT.trim()){$('cvB').innerHTML=ic(a?'mic':'envia');$('cvB').setAttribute('aria-label',a?'Falar':'Enviar')}}
  if(t.id==='wq'){const b=plainTxt(t.value);document.querySelectorAll('.wgal [data-n]').forEach(d=>d.hidden=!!b&&!plainTxt(WID[d.dataset.n][0]).includes(b))}});
document.addEventListener('keydown',e=>{if(e.target.id==='cvT'&&e.key==='Enter'){e.preventDefault();cvManda(e.target.value)}});
const abreTela=v=>{$('mais').close();view=v;go()};
/* ---------- calendário dos compromissos: faturas, assinaturas e contas ---------- */
let calOn=false,calM='',calT='m',calD='';
function compr(m){
  const L=[],v=new Set,S1=new Map(asL().flatMap(x=>[x.r,...depois(x.r)].map(i=>[i,x.r]))),K=[addM(m,-1),m,addM(m,1)];
  const poe=(o,t)=>{const k=(o.inv?'f':'')+o.id+o.date;if(o&&ymOf(o.date)===m&&!v.has(k)){v.add(k);L.push({o,t})}};
  for(const k of K){for(const c of Object.values(S.card)){const o=invItem(c,k);if(o&&(o.val>0||o.pago))poe(o,'f')}
    for(const[i]of S1){const t=S.tx[i],o=t&&occ(t,k);if(o)poe(o,'a')}
    for(const o of month(k))if(!o.card&&o.type==='d'&&!S1.has(o.id)&&(S.tx[o.id].rep||!o.paid))poe(o,'c')}
  return L.sort((a,b)=>a.o.date<b.o.date?-1:a.o.date>b.o.date?1:b.o.val-a.o.val)}
const calIc=({o,t})=>t==='f'?inic(cardName(S.card[o.id]),bankC(S.card[o.id]),1):t==='a'?inic(o.desc,hue(o.id)):sbo(o);
function calTela(){
  const td=today(),L=compr(calM),F=L.filter(x=>!x.o.card),T=sum(F,x=>x.o.val),P=sum(F,x=>x.o.paid?0:x.o.val-(x.o.pago||0)),foi=o=>o.paid||o.card&&o.date<td,dias=dim(calM),vz=(wdOf(calM+'-01')+6)%7,nav=(a,i,v,t)=>btn(a,ic(i),'ib',`data-v="${v}" aria-label="${t}"`);
  const topo=`<div class="calt"><h2>${cap1(mLow(calM))}${calM.slice(0,4)===td.slice(0,4)?'':' '+calM.slice(0,4)}</h2>${nav('xcalm','l',-1,'Mês anterior')}${nav('xcalm','r',1,'Próximo mês')}</div>${tri('xcalt',[['m','Mensal'],['d','Diária']],calT,'Calendário')}`;
  if(calT==='m')return topo+`<div class="calg"><div class="cals" aria-hidden="true">${['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'].map(x=>`<span>${x}</span>`).join('')}</div><div class="cald">${'<i></i>'.repeat(vz)}${[...Array(dias).keys()].map(i=>{const d=calM+'-'+p2(i+1),l=L.filter(x=>x.o.date===d);return btn('xcald',`<b>${i+1}</b>${l.slice(0,2).map(x=>`<span class="${foi(x.o)?'jf':''}">${calIc(x)}</span>`).join('')}${l.length>2?`<small>+${l.length-2}</small>`:''}`,'',`data-d="${d}" ${d===td?'aria-current="date"':''} aria-label="${d===td?'Hoje, ':''}dia ${i+1}${l.length?': '+esc(l.map(x=>x.o.desc+(foi(x.o)?' (já foi)':'')).join(', ')):', nada'}"`)}).join('')}</div></div>
  <div class="ass0"><span>${pl(L.length,'compromisso','compromissos')}, ${fmt(T)}</span><span>${P>0?'Falta '+fmt(P):L.length?'Tudo pago':''}</span></div><p class="cap">Faturas, assinaturas, contas fixas e o que está em aberto. O que já passou ou foi pago fica apagado. A assinatura no cartão não entra na soma, porque já está na fatura.</p>`;
  const s=segDe(calD),l=L.filter(x=>x.o.date===calD),D=[...Array(7).keys()].map(i=>addD(s,i)),tem=Object.fromEntries([...new Set(D.map(ymOf))].map(m=>[m,m===calM?L:compr(m)])),px=compr(calM).concat(compr(addM(calM,1))).find(x=>x.o.date>calD);
  return topo+`<div class="calw">${btn('xcald',ic('l'),'',`data-d="${addD(calD,-7)}" aria-label="Semana anterior"`)}${D.map(d=>btn('xcald',`<small>${SEM[diaSem(d)].slice(0,3)}</small><b>${+d.slice(8)}</b><i ${tem[ymOf(d)].some(x=>x.o.date===d)?'class="t"':''}></i>`,'',`data-d="${d}" aria-pressed="${d===calD}" aria-label="${SEM[diaSem(d)]}, dia ${+d.slice(8)}"`)).join('')}${btn('xcald',ic('r'),'',`data-d="${addD(calD,7)}" aria-label="Próxima semana"`)}</div>
  ${l.length?gde(calD===td?'Hoje':diaN(calD),sum(l,x=>x.o.val),pl(l.length,'compromisso','compromissos')):''}<div>${l.map(x=>linhaA(x.o)).join('')}</div>${l.length?'':`<section class="sec">${vaz('cal',`Nada marcado para ${calD===td?'hoje':dm(calD)}.${px?` O próximo é ${esc(px.o.desc)}, em ${dm(px.o.date)}.`:''}`,px?btn('xcald','Ir para '+dm(px.o.date),'btn',`data-d="${px.o.date}"`):'')}</section>`}`}
for(const k of['cartoes','assin']){const f=V[k];V[k]=()=>calOn?calTela():(k==='cartoes'?abasIni():'')+f()}

/* ---------- Gastos por categoria ---------- */
let ctT='g',ctDia=false;
const gasCat=(M,dia)=>{const td=today();return M.flatMap(gastosDe).filter(o=>o.dc<=td&&gasto1(o)&&!(dia&&o.fora))};
// rosca com uma fatia por cor; fatia pequena ganha um tamanho mínimo para continuar visível
function roscaC(l,meio){
  const T=sum(l,x=>x[0]),mn=4.600;let f=l.filter(x=>x[0]>0);if(f.length>8)f=[...f.slice(0,7),[sum(f.slice(7),x=>x[0]),'var(--fline)']];
  const pq=f.filter(x=>x[0]/T*100<mn),gr=100-pq.length*mn,Tg=sum(f.filter(x=>!pq.includes(x)),x=>x[0]);let a=0;
  const arco=(i,z,c)=>`<circle cx="60" cy="60" r="50" pathLength="100" style="stroke:${c}" stroke-dasharray="${Math.max(.01,z-i).toFixed(2)} 200" stroke-dashoffset="${(-i).toFixed(2)}"/>`;
  const h=!f.length?'<circle class="r0" cx="60" cy="60" r="50"/>':f.map(x=>{const w=pq.includes(x)?mn:x[0]/Tg*gr,i=a+2.100,z=a+w-2.100;a+=w;return arco(i,Math.max(i+.01,z),x[1])}).join('');
  return`<div class="ros rosc"><svg viewBox="0 0 120 120" aria-hidden="true">${h}</svg><p>${meio}</p></div>`}
V.cats=()=>{
  const M=isY()?yr():[ym],L=gasCat(M,ctDia),G=byCat(L),T=sum(G,x=>x[1]),cor=k=>k&&corOf(k)?`var(--c${corOf(k)})`:'var(--mut)',N=k=>esc(allCats()[k]?.name||'Sem categoria'),pc=v=>T>0&&!hidden?pctOf(v,T):'';
  const bola=(k,sb)=>`<span class="ctb" style="--c:${cor(k)}" aria-hidden="true">${ICAT[k]?ic(ICAT[k]):k?esc(emoOf(k,sb)):ic('tag')}</span>`,doK=(o,k)=>(allCats()[o.cat]?o.cat:'')===k,linha=(k,sb,n,v,x,id)=>`<details class="cta0" data-k="ct-${esc(id)}"><summary>${bola(k,sb)}<span class="x"><strong>${n}</strong><small>${pc(v)}</small></span><b>${fmt(v)}</b>${ic('d','cv1')}</summary><div>${x}</div></details>`;
  const ver=k=>largo('xctl','Ver lançamentos',`data-k="${esc(k||'-')}"`),subs=k=>{const m={};for(const o of L)if(doK(o,k))m[o.sub||'']=(m[o.sub||'']||0)+o.val;return Object.entries(m).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1])};
  const H=ctT==='g'?G.map(([k,v])=>linha(k,'',N(k),v,`<div class="cvl">${subs(k).map(([b,x])=>`<p><span>${b?esc(emoOf(k,b))+' '+esc(b):'Sem subcategoria'}</span><b>${fmt(x)}</b></p>`).join('')}</div>${ver(k)}`,'g'+k))
    :G.flatMap(([k])=>subs(k).map(([b,x])=>({k,b,x}))).sort((a,b)=>b.x-a.x).map(({k,b,x})=>{const l=L.filter(o=>doK(o,k)&&(o.sub||'')===b).sort((a,b)=>a.dc<b.dc?1:-1);return linha(k,b,b?esc(b):N(k),x,l.slice(0,20).map(o=>linhaA({...o,date:o.dc})).join('')+(l.length>20?`<p class="cap">E mais ${l.length-20}.</p>`:''),'s'+k+b)});
  return roscaC(G.map(([k,v])=>[v,cor(k)]),`<b style="--n:${ems(fmt(T))}">${fmt(T)}</b><small>${ctDia?'no dia a dia, ':'gastos '}${isY()?'em '+ym.slice(0,4):ym===ymOf(today())?'neste mês':'em '+mLow(ym)}</small>`)+tri('xct',[['c','Categorias'],['g','Grupos']],ctT,'Ver por')+(H.length?`<div class="ctas">${H.join('')}</div>`:`<section class="sec">${vaz('bag','Nenhum gasto neste período.')}</section>`)
  +btn('xctd',`<span class="x">Só o dia a dia<small>Deixa de fora contas fixas e parcelas antigas</small></span><i class="lig0"></i>`,'dtr',`role="switch" aria-checked="${ctDia}"`)};

/* ---------- Avisos: regras fixas, calculadas na hora ---------- */
let avOk=[];try{const a=JSON.parse(localStorage.getItem('avok'));if(Array.isArray(a))avOk=a.filter(x=>typeof x==='string')}catch{}
const P_td=(p,td)=>{const x=p.C.find(c=>c.c<0),l=addD(td,30);if(!x||x.d>l)return null;const r=p.C.filter(c=>c.d<=l).reduce((a,b)=>b.c<a.c?b:a);return{d:x.d,pd:r.d,v:-r.c}}; // só o que falta em até 30 dias
function avisosL(){
  const td=today(),P=pend(ymOf(addD(td,3))).filter(o=>o.type==='d'&&o.val>0&&o.date<=addD(td,3)),g={},R=[];
  for(const c of live('card'))if(c.limit){const u=usedOf(c),r=u/c.limit;if(r>=.8)R.push({c,u,r})}
  for(const t of Object.values(S.tx))if(t.type==='d'&&!t.rep&&!t.lbl&&t.val>0&&t.date<=td&&t.date>=addD(td,-30))(g[[t.date,t.card||t.acc||'',t.val,soLetra(t.desc)].join('|')]??=[]).push(t);
  const w=efLigado()?efSem():null,se=w&&w.lim>0&&w.pc>=80?[w]:[],vo=efVon().filter(x=>!x.r&&x.falta<=0);
  const pf=efPlanoMes(2),fa=pf&&pf.pior.c<0&&P_td(pf,td);
  return{fa:fa?[fa]:[],se,vo,at:P.filter(o=>o.date<td),px:P.filter(o=>o.date>=td),li:R.sort((a,b)=>b.r-a.r),du:Object.entries(g).filter(([k,l])=>l.length>1&&!avOk.includes(k+'|'+l.length)).map(([k,l])=>({k:k+'|'+l.length,l}))}}
const avisosN=()=>{const a=avisosL();return a.at.length+a.px.length+a.li.length+a.du.length+a.se.length+a.vo.length+a.fa.length};
V.avisos=()=>{
  const a=avisosL(),n=a.at.length+a.px.length+a.li.length+a.du.length+a.se.length+a.vo.length+a.fa.length,td=today(),sec=(t,h)=>h?`<h2 class="dia">${t}</h2>${h}`:'';
  return`<div class="gde"><span>${n===1?'Precisa':'Precisam'} de você</span><b style="--n:3">${n||'Nada'}</b><small>${n?[a.at.length&&pl(a.at.length,'conta atrasada','contas atrasadas'),a.px.length&&a.px.length+' para vencer',a.li.length&&pl(a.li.length,'limite alto','limites altos'),a.du.length&&pl(a.du.length,'possível repetida','possíveis repetidas'),a.se.length&&'limite da semana',a.fa.length&&'saldo no vermelho',a.vo.length&&pl(a.vo.length,'compra para decidir','compras para decidir')].filter(Boolean).join(' • '):'Nenhuma conta vence nos próximos 3 dias e seus cartões estão com folga.'}</small></div>${btn('view',`<span class="sb0">${ic('cal')}</span><span class="x"><strong>Resumo da semana</strong><small>${intv(segDe(td),addD(segDe(td),6))}</small></span>${ic('r')}`,'k avl','data-v="semana"')}<div>
  ${sec('Atrasadas',a.at.map(linhaA).join(''))}${sec('Vencem até '+dm(addD(td,3)),a.px.map(linhaA).join(''))}${sec('O saldo pode não dar',a.fa.map(x=>`<div class="ctx0">${btn('view',`<span class="sb0" style="--c:var(--red)">${ic('al')}</span><span class="x"><strong>Faltam ${fmt(x.v)}</strong><small>${x.pd===td?'Hoje':'No dia '+dm(x.pd)}, pela previsão</small></span>${ic('r')}`,'','data-v="prev"')}</div>`).join(''))}
  ${sec('Limite da semana',a.se.map(x=>`<div class="ctx0">${btn('edt',`<span class="sb0" style="--c:var(--${x.resta<0?'red':'ora'})">${ic('dial')}</span><span class="x"><strong>Gastos da semana</strong><small class="${x.resta<0?'red':'ora'}">${x.resta<0?`Passou ${fmt(-x.resta)} do limite`:`Ainda cabem ${fmt(x.resta)}`}</small></span><b>${hidden?'••':Math.floor(x.pc)}%</b>`,'','data-v="lim"')}</div>`).join(''))}${sec('Ainda quer comprar?',a.vo.map(x=>`<div class="ctx0">${btn('edt',`<span class="sb0">${ic('bag')}</span><span class="x"><strong>${esc(x.t)}</strong><small>A espera acabou</small></span><b>${fmt(x.v)}</b>`,'','data-v="von"')}</div>`).join(''))}
  ${sec('Limite dos cartões',a.li.map(({c,u,r})=>`<div class="ctx0">${btn('card',`${inic(cardName(c),bankC(c),1)}<span class="x"><strong>${esc(cardName(c))}</strong><small class="${r>=1?'red':'ora'}">${u>c.limit?'Passou '+fmt(u-c.limit)+' do limite':r>=1?'Limite todo usado':`Sobram ${fmt(c.limit-u)}`}</small></span><b>${hidden?'••':Math.floor(r*100)}%</b>`,'',`data-id="${esc(c.id)}"`)}</div>`).join(''))}
  ${sec('Confira: pode ser repetido',a.du.map(({k,l})=>`<section class="sec avd"><p><strong>${esc(l[0].desc)}</strong> aparece ${l.length} vezes em ${dm(l[0].date)}, com o mesmo valor de ${fmt(l[0].val)}.</p><div class="cvb">${btn('xsim','Ver os lançamentos','btn',`data-id="${esc(l[0].id)}" data-m="${l[0].card?l[0].im:ymOf(l[0].date)}"`)}${btn('xavok','Está certo','btn',`data-k="${esc(k)}"`)}</div></section>`).join(''))}</div>${avisosView()}`};

/* ---------- Empréstimos: o que falta pagar e quanto custa quitar antes ---------- */
let emT='l';
const sanf=(k,bola,n,s,v,x)=>`<details class="cta0" data-k="${esc(k)}"><summary>${bola}<span class="x"><strong>${n}</strong><small>${s}</small></span><b>${v}</b>${ic('d','cv1')}</summary><div>${x}</div></details>`;
const linV=(a,b,c='')=>`<p><span>${a}</span><b class="${c}">${b}</b></p>`;
const emNum=t=>{const r=asRaiz(t);return t.rep==='p'?+t.of||t.n:t.end?num(t.end)-num(ymOf(r.date))+1:0}; // parcelas do contrato, desde a primeira lançada
V.empr=()=>{
  const td=today(),cur=ymOf(td),D=emD(),{l,p,v}=emContas(),C=Object.entries(D.c||{}).map(([id,x])=>({id,x,F:emFol(x,td)})),A=C.filter(c=>c.F.length),Z=C.filter(c=>!c.F.length),tot=F=>sum(F,o=>o.v);
  const ate=F=>`${F.length===1?'Falta 1':'Faltam '+F.length}, até ${mLow(ymOf(F.at(-1).d)).slice(0,3)} ${F.at(-1).d.slice(0,4)}`,bola=(n,ico,c)=>logoDe(n,'bco',1)||`<span class="ctb" style="--c:var(--${c})" aria-hidden="true">${ic(ico)}</span>`;
  const pg=p.length?`<section class="sec">${hd('É empréstimo?','Contas com fim que já estão lançadas')}<div class="lst">${p.map(x=>`<div class="ro lm ask"><span class="x"><strong>${esc(x.t.desc)}</strong><small>${fmt(v(x))} por mês. ${ate(x.F)}</small></span>${btn('empok','É','btn',`data-id="${esc(x.r)}" aria-label="É empréstimo: ${esc(x.t.desc)}"`)}${btn('empnao','Não é','btn',`data-id="${esc(x.r)}" aria-label="Não é empréstimo: ${esc(x.t.desc)}"`)}</div>`).join('')}</div></section>`:'';
  if(!l.length&&!C.length)return`<section class="sec">${vaz('juro','Junte aqui seus empréstimos: os que saem da conta e os que já vêm descontados no salário, como o consignado.',btn('emp','Adicionar empréstimo','btn pri'))}</section>${pg}`;
  const mc=sum(l,v),mf=sum(A,c=>c.x.v),falta=sum(l,x=>x.F?tot(x.F):0)+sum(A,c=>tot(c.F)),R=efCalc().de(cur).R,Q=antL().filter(x=>l.some(y=>y.t.id===x.t.id)||antR(x.t));
  const topo=gde('Falta pagar',falta,`${fmt(mc+mf)} por mês${R&&!hidden?`, ${pctOf(mc+mf,R+mf)} da renda`:''}${l.some(x=>!x.F)?'. Sem os que não têm data para acabar':''}`)+(Q.length?tri('xemt',[['l','Ativos'],['a','Quitar antes']],emT,'Ver'):'');
  if(emT==='a'&&Q.length)return topo+antTela(Q);
  const conta=x=>{const t=x.t,o=x.F?occ(t,toYm(num(ymOf(x.F[0].d)))):x.o,y=o||{id:t.id,key:cur,m:cur},N=x.F?emNum(t):0,pagas=N-(x.F?.length||0),g=antR(t),hj=g&&x.F?g.q&&g.em===td?g.q:antV(x.F,td,g.j):0;
    return sanf('em-'+t.id,bola(t.desc,'juro','c1'),esc(t.desc),x.F?ate(x.F):'Sem data para acabar',fmt(v(x)),`${N>0&&pagas>0?`${bar(pagas,N,'var(--focus)')}<div class="w2"><small>${pagas} de ${N} pagas</small><small>${pctOf(pagas,N)}</small></div>`:''}<div class="cvl">${x.F?linV('Falta pagar',fmt(tot(x.F)))+linV('Próxima parcela',dm(x.F[0].d)):linV('Quantas faltam?','Não informado')}${linV('Sai de',t.acc&&S.acc[t.acc]?esc(accName(S.acc[t.acc])):'Sem conta')}${hj?linV('Quitar hoje',fmt(hj))+linV('Você economiza',fmt(tot(x.F)-hj),'grn'):''}</div>
    ${x.F?.length>1?btn('xemt',hj?'Ver quando cabe quitar':'Ver quanto economizo se quitar antes','btn lgo','data-v="a"'):''}<div class="cvb">${btn('edit',x.F?'Editar':'Informar quantas faltam','btn',dat(y))}${x.F?btn('empsal','Vem no salário','btn',`data-id="${esc(t.id)}" aria-label="Vem descontado no salário: ${esc(t.desc)}"`):''}${btn('empnao','Não é empréstimo','btn',`data-id="${esc(x.r)}" aria-label="Não é empréstimo: ${esc(t.desc)}"`)}</div>`)};
  const folha=({id,x,F})=>{const T=tot(F),b=x.q&&emFol(x,x.em),hj=b?.length&&x.q<tot(b)?x.em===td?x.q:antV(F,td,antJ(b,x.em,x.q)):0;
    return sanf('ef-'+id,bola(x.t,'wal','ora'),esc(x.t),ate(F),fmt(x.v),`<div class="cvl">${linV('Falta pagar',fmt(T))}${linV('Próximo desconto',dm(F[0].d))}${hj?linV('Quitar hoje'+(x.em===td?'':', cerca de'),fmt(hj))+linV('Você economiza',fmt(T-hj),'grn'):''}</div>${largo('emp','Editar',`data-id="${esc(id)}"`)}`)};
  const m0=A.map(c=>ymOf(c.F[0].d)).sort()[0]||emProx(),s=salEm(m0),ds=sum(A,c=>c.F.some(o=>ymOf(o.d)===m0)?c.x.v:0);
  return topo+(l.length?`<h2 class="dia">Saem da conta</h2><div class="ctas">${l.map(conta).join('')}</div>`:'')
  +(C.length?`<h2 class="dia">Descontados no salário</h2><div class="ctas">${A.map(folha).join('')}</div>${Z.map(({id,x})=>`<section class="sec"><div class="ro lm ask"><span class="x"><strong>${esc(x.t)} acabou</strong><small>Seu salário deve subir ${fmt(x.v)}. Confira o valor lançado.</small></span>${btn('emptira','Tirar da lista','btn',`data-id="${esc(id)}"`)}</div></section>`).join('')}${s&&A.length?`<section class="sec">${hd('Na sua renda')}<div class="cvl">${linV('Salário sem os empréstimos',fmt(s.val+ds))}${linV('Desconto no holerite','− '+fmt(ds))}${linV('Cai na conta em '+dm(s.date),fmt(s.val))}</div><p class="cap">O salário lançado deve ser o que cai na conta, já com o desconto. <button type="button" class="lk" data-a="edit" ${dat(s)}>Mudar</button></p></section>`:''}`:'')
  +`<div>${btn('emp',ic('mais0')+'Adicionar empréstimo','btn adi')}</div>`+pg};

/* ---------- Economizar: metas, planejamento e dicas ---------- */
let ecT='m';
const ecAba=()=>tri('xect',[['m','Metas'],['p','Planejar'],['d','Dicas']],ecT,'Parte de Economizar');
const prz=g=>g.due?`até ${mLow(g.due).slice(0,3)} ${g.due.slice(0,4)}`:'sem prazo';
const gEmo=g=>`<span class="ctb" style="--c:color-mix(in srgb,var(--c${corDe(g)}) 26%,var(--card))" aria-hidden="true">${esc(g.emoji||'🎯')}</span>`;
function ecMetas(){
  const G=live('goal');if(!xok()||!G.length)return`<section class="sec">${cofreVazio()}</section>`;
  const sv=savedAll(),T=sum(G,g=>g.target||0),now=sum(live('acc'),bal),da=ecoHist().length>1?ecoGuarda(ecoAperto()):null,per=sum(G,g=>goalPlan(g).per||0);
  return gde('Guardado nas metas',sv,T?`de ${fmt(T)}${hidden?'':', '+pctOf(sv,T)}`:'')+(sv>now?`<p class="warn">O guardado passa do que há nas contas hoje, ${fmt(now)}.</p>`:'')
  +`<div class="ctas">${G.map(g=>{const p=goalPlan(g);return btn('cofre',`${gEmo(g)}<span class="x"><span class="w2"><strong>${esc(g.name)}</strong><b>${fmt(p.saved)}</b></span>${bar(p.saved,g.target,`var(--c${corDe(g)})`)}<span class="w2"><small>${pctGoal(p.saved,g.target)} de ${fmt(g.target||0)}</small><small>${p.left?prz(g):'<span class="grn">Alcançada</span>'}</small></span>${p.late?'<small class="red">O prazo já passou</small>':p.per?`<small>${fmt(p.per)} por mês para chegar lá</small>`:''}</span>`,'mta',`data-id="${esc(g.id)}"`)}).join('')}</div>
  ${largo('goal',ic('plus')+'Nova meta')}${da?`<section class="sec"><div class="cvl">${linV(da.c==='grn'?'Dá para guardar por mês':'Faltam por mês para fechar',fmt(da.v),da.c)}${per?linV('Suas metas pedem por mês',fmt(per)):''}</div><p class="cap">${da.s}</p></section>`:''}<p class="cap">O dinheiro das metas continua nas suas contas. Ele só deixa de aparecer como livre para gastar.</p>`}
function ecPlano(){
  const cur=ymOf(today());ym=cur;mode='m';const M={};for(const o of gastosDe(cur))if(o.type==='d')M[o.cat]=(M[o.cat]||0)+o.val;
  const L=cats('d').map(c=>({c,b:budget(c.id,cur),s:M[c.id]||0})),A=L.filter(x=>x.b).sort((a,b)=>b.s/b.b-a.s/a.b),Z=L.filter(x=>!x.b).sort((a,b)=>b.s-a.s),B=sum(A,x=>x.b),G=sum(A,x=>x.s),f=B-G,bola=(c,t)=>`<span class="ctb" style="--c:var(--c${corOf(c.id)})" aria-hidden="true">${ICAT[c.id]?ic(ICAT[c.id]):esc(emoOf(c.id))}</span>`;
  const dias=dim(cur)-+today().slice(8)+1;
  return(A.length?gde(f<0?`Passou do planejado em ${mLow(cur)}`:`Ainda cabe em ${mLow(cur)}`,Math.abs(f),f>0?`${fmt(Math.floor(f/dias/100)*100)} por dia até o fim do mês`:'')+`<div class="plb">${bar(G,B,`var(--${f<0?'red':G>=B*.8?'ora':'focus'})`)}<div class="w2"><small>Gasto: ${fmt(G)}</small><small>Planejado: ${fmt(B)}</small></div></div>`:`<section class="sec">${vaz('bars','Escolha quanto quer gastar em uma categoria e veja no meio do mês quanto ainda cabe.')}</section>`)
  +(A.length?`<div class="ctas">${A.map(({c,b,s})=>btn('bud',`${bola(c)}<span class="x"><span class="w2"><strong>${esc(c.name)}</strong><b>${fmt(s)}</b></span>${bar(s,b,`var(--${s>b?'red':s>=b*.8?'ora':'grn'})`)}<span class="w2"><small class="${s>b?'red':''}">${s>b?`Passou ${fmt(s-b)}`:`Cabem ${fmt(b-s)}`}</small><small>de ${fmt(b)}</small></span></span>`,'mta',`data-id="${esc(c.id)}" aria-label="Mudar limite de ${esc(c.name)}"`)).join('')}</div>`:'')
  +(Z.length?`<details class="cta0 sem" data-k="ec-sem" ${A.length?'':'open'}><summary><span class="x"><strong>${A.length?'Sem limite':'Definir limites'}</strong><small>${pl(Z.length,'categoria','categorias')}</small></span>${ic('d','cv1')}</summary><div>${Z.map(({c,s})=>btn('bud',`${bola(c)}<span class="x">${esc(c.name)}<small>${s?fmt(s)+' neste mês':'Nada neste mês'}</small></span><b>Definir</b>`,'slm',`data-id="${esc(c.id)}" aria-label="Definir limite de ${esc(c.name)}"`)).join('')}</div></details>`:'')
  +(live('acc').length?btn('view',`<span class="sb0">${ic('clock')}</span><span class="x"><strong>Previsão</strong><small>Seu saldo nos próximos meses</small></span>${ic('r')}`,'k avl','data-v="prev"')+btn('xpvs',`<span class="sb0">${ic('calc')}</span><span class="x"><strong>E se eu mudar algo?</strong><small>Trocar empréstimo, pausar, cortar ou ganhar mais</small></span>${ic('r')}`,'k avl'):'')}
V.eco=()=>ecAba()+(ecT==='m'?ecMetas():ecT==='p'?ecPlano():ecoTela());
V.cofres=()=>{ecT='m';return V.eco()};V.orc=()=>{ecT='p';return V.eco()};
V.cofre=()=>{
  const g=S.goal[selGoal];if(!xok()||!g||g.off){view='eco';return V.eco()}
  const p=goalPlan(g),h=movsOf(g.id);
  return roscaC([[Math.min(p.saved,g.target||p.saved),`var(--c${corDe(g)})`],[p.left,'var(--soft)']],`<span class="mtg" aria-hidden="true">${esc(g.emoji||'🎯')}</span><b style="--n:${ems(fmt(p.saved))}">${fmt(p.saved)}</b><small>${pctGoal(p.saved,g.target)} de ${fmt(g.target||0)}</small>`)
  +`<div class="mtt"><h2>${esc(g.name)}</h2><p class="${p.late?'red':''}">${p.txt}</p></div><div class="cvb mtb">${btn('gmov','Guardar','btn pri',`data-id="${esc(g.id)}" data-v="in"`)}${btn('gmov','Retirar','btn',`data-id="${esc(g.id)}" data-v="out"`)}${btn('goal','Editar','btn',`data-id="${esc(g.id)}"`)}</div>
  ${h.length?`<h2 class="dia">Movimentos</h2><div class="ctx0">${h.map(m=>btn('gmov',`<span class="sb0" style="--c:var(--${m.val<0?'red':'grn'})">${ic(m.val<0?'sai':'entra')}</span><span class="x"><strong>${m.val<0?'Retirada':'Depósito'}</strong><small>${dCurta(m.on)} de ${m.on.slice(0,4)}${m.note?' • '+esc(m.note):''}</small></span><b class="${m.val<0?'red':'grn'}">${signed(m.val)}</b>`,'',`data-id="${esc(g.id)}" data-k="${esc(m.id)}"`)).join('')}</div>`:'<p class="cap">Nenhum movimento ainda. O primeiro depósito aparece aqui.</p>'}`};

/* ---------- Limites: a semana, os cartões e a espera antes de comprar ---------- */
const efCor=x=>x.resta<0?'red':x.pc>=80?'ora':'focus';
const abre1=(k,t,s,h)=>`<details class="cta0 sem" data-k="${k}"><summary><span class="x"><strong>${t}</strong><small>${s}</small></span>${ic('d','cv1')}</summary><div>${h}</div></details>`;
const roLim=(g,t,c,r)=>roscaC(hidden?[]:r<0?[[1,`var(--red)`]]:[[g,`var(--${c})`],[r,'var(--soft)']],`<b class="${r<0?'red':''}" style="--n:${ems(fmt(Math.abs(r)))}">${fmt(Math.abs(r))}</b><small>${t}</small>`);
function liSemana(){
  const td=today(),cur=ymOf(td),C=efCalc(),q=C.de(cur),on=!!efD().ini,mes=mLow(q.m),niv=()=>abre1('li-niv',on?C.fim?'Você completou os 5 níveis':`Nível ${C.n} de 5`:'Sua evolução, em 5 níveis',on?NIV[C.n-1][0]:'O limite se ajusta conforme você sobe',efNivTela(C,on)),conta=()=>abre1('li-cta','Como cheguei nesse valor','Com o que está lançado em '+mes,efConta(q,mes));
  if(!q.R||q.L<=0)return efLimTela();
  if(!on)return gde('Seu limite por semana',Math.floor(q.lim*7/dim(q.m)/100)*100,'Para mercado, restaurante, compras e o resto do dia a dia')+`<p class="cap">Acompanho seus gastos, aviso quando passar de 80% e ajusto o limite conforme você sobe de nível.</p>${btn('edon','Começar com este limite','btn pri lg1')}<div class="ctas">${conta()}${niv()}</div>`;
  const x=efSem(),D=perDay(),cx=live('acc').length&&x.resta>0&&D.free<x.resta?Math.max(0,D.free):null,G=x.G.slice().sort((a,b)=>a.dc<b.dc?1:a.dc>b.dc?-1:b.val-a.val);
  return roLim(x.g,x.resta<0?'acima do limite':'ainda cabem nesta semana',efCor(x),x.resta)
  +`<div class="att lit"><div><span><small>Gasto</small><b>${fmt(x.g)}</b></span></div><div><span><small>Limite</small><b>${fmt(x.lim)}</b></span></div><div><span><small>${x.resta<0?'Semana que vem':'Por dia'}</small><b>${x.resta<0?'− '+fmt(Math.min(-x.resta,Math.floor(x.b*.3))):fmt(Math.floor(x.resta/x.n/100)*100)}</b></span></div></div>
  ${x.cut?`<p class="cap">Já com ${fmt(x.cut)} a menos, porque a semana passada passou do limite.</p>`:''}${cx===null?'':`<div class="bd">${ic('al')}<span>Nas contas há só ${fmt(cx)} livres até ${dm(D.b.d)}. Até lá, vale esse valor.</span></div>`}
  <h2 class="dia">De ${dm(x.a)} a ${dm(x.z)}</h2>${diasS(x.G,x.a,td)}
  ${G.length?`<div>${G.slice(0,5).map(o=>linhaA({...o,date:o.dc})).join('')}${G.length>5?`<p class="cap">E mais ${G.length-5} nesta semana.</p>`:''}</div>`:'<p class="cap">Nenhum gasto do dia a dia nesta semana.</p>'}
  <div class="ctas">${niv()}${conta()}</div><p class="cap">Entram as compras do dia a dia, em qualquer conta ou cartão, pela data da compra. Contas fixas, parcelas em andamento e juros ficam fora.</p><div>${btn('edoff','Desligar o limite','lk')}</div>`}
function liCartoes(){
  const td=today(),cs=live('card'),x=cs.length?efTeto():{};if(x.t===undefined)return efCarTela();
  const{m,v,t,q}=x,r=t-v,ab=cs.filter(c=>invMonth(td,c)===m);
  return roLim(v,r<0?'acima do teto':`cabem até o teto, em ${mLow(m)}`,r<0?'red':v>=t*.8?'ora':'focus',r)
  +`<div class="att lit"><div><span><small>Faturas de ${mLow(m)}</small><b>${fmt(v)}</b></span></div><div><span><small>Teto</small><b>${fmt(t)}</b></span></div></div>${r<0?`<div class="bd">${ic('al')}<span>Evite compras novas no cartão até ${ab.length?dm(ab.map(c=>closeDate(c,m)).sort().pop()):'fechar'}.</span></div>`:''}
  ${btn('teto',x.mao?'Mudar o teto':'Definir outro teto','btn lgo')}<div class="ctx0">${cs.map(c=>{const n=invMonth(td,c);return btn('fat',`${inic(cardName(c),bankC(c),1)}<span class="x"><strong>${esc(cardName(c))}</strong><small>${n===m?'Fecha em '+dm(closeDate(c,m)):`Fechou. Compra nova cai em ${mLow(n)}`}</small></span><b>${fmt(invTotal(c.id,m))}</b>`,'',`data-c="${esc(c.id)}" data-m="${m}"`)}).join('')}</div>
  <div class="ctas">${q.R?abre1('li-tet','Como cheguei no teto',x.mao?`Você definiu ${fmt(x.mao)} no lugar do calculado`:'Muda com a renda, as contas e o nível',`<div class="cvl">${linV(q.av?'Recebimentos lançados':'Renda fixa',fmt(q.R))}${linV('Contas fora do cartão','− '+fmt(x.fora))}${q.meta?linV(`Meta do nível ${q.n}`,'− '+fmt(q.meta)):''}${x.conta?linV('Dia a dia pago na conta','− '+fmt(x.conta)):''}${linV(x.auto?'Teto calculado':'Não sobra para o cartão',fmt(x.auto))}</div>`):''}${abre1('li-jz','Dá para pagar as faturas?','Faturas contra o saldo das contas',efPlano())}</div>`}
function liVont(){
  const V=efVon(),A=V.filter(x=>!x.r),Q=V.filter(x=>x.r==='q'),N=V.filter(x=>x.r==='d'),s=efLigado()?efSem():null,cabe=x=>s?s.resta>=x.v?'Cabe no que resta desta semana':`Passa ${fmt(x.v-Math.max(0,s.resta))} do que resta desta semana`:'',b=(a,t,x,c='btn')=>btn(a,t,c,`data-id="${esc(x.id)}" aria-label="${t}: ${esc(x.t)}"`),novo=`<div>${btn('von',ic('mais0')+'Anotar vontade','btn adi')}</div>`;
  if(!V.length)return`<section class="sec">${vaz('bag','Bateu vontade de comprar? Anote aqui e espere alguns dias. Depois eu pergunto se você ainda quer, já com o seu limite na conta.',btn('von','Anotar vontade','btn pri'))}</section>`;
  const c=(x,t,p,ac)=>`<section class="vnt"><div><span class="ctb" style="--c:var(--soft)" aria-hidden="true">${ic('bag')}</span><span class="x"><strong>${esc(x.t)}</strong><small>${t}</small></span><b>${fmt(x.v)}</b>${btn('von',ic('pen'),'ib',`data-id="${esc(x.id)}" aria-label="Editar ${esc(x.t)}"`)}</div>${p===null?'':bar(p,1,'var(--focus)')}${ac?`<div class="cvb">${ac}</div>`:''}</section>`,dec=A.filter(x=>x.falta<=0),esp=A.filter(x=>x.falta>0);
  return(N.length?gde('Você deixou de gastar',sum(N,x=>x.v),`Desistindo de ${pl(N.length,'compra','compras')}`):gde('Na espera',sum(A,x=>x.v),pl(A.length,'vontade','vontades')))+novo
  +(dec.length?`<h2 class="dia">Ainda quer?</h2><div class="ctas">${dec.map(x=>c(x,['A espera acabou',cabe(x)].filter(Boolean).join('. '),null,b('vonq','Ainda quero',x)+b('vond','Desisti',x))).join('')}</div>`:'')
  +(esp.length?`<h2 class="dia">Esperando</h2><div class="ctas">${esp.map(x=>c(x,x.falta===1?'Falta 1 dia':`Faltam ${x.falta} dias`,Math.max(0,x.d-x.falta)/x.d,'')).join('')}</div>`:'')
  +(Q.length?`<h2 class="dia">Você ainda quer</h2><div class="ctas">${Q.map(x=>c(x,cabe(x)||'Veja se cabe antes de comprar',null,b('vons','Simular',x)+b('vonc','Comprei',x)+b('vond','Desisti',x))).join('')}</div>`:'')
  +(N.length?`<p class="cap">Você desistiu de: ${esc(N.map(x=>x.t).join(', '))}.</p>`:'')}
V.edu=()=>{if(!['lim','car','von'].includes(edt))edt='lim';return tri('edt',[['lim','Semana'],['car','Cartões'],['von','Vontades']],edt,'Parte de Limites')+{lim:liSemana,car:liCartoes,von:liVont}[edt]()};

/* ---------- Resumo da semana: a atual mostra o que falta; as que passaram, como foi ---------- */
let semN=0; // 0 é esta semana; 1, a passada
function semDados(a){
  const z=addD(a,6),na=d=>d>=a&&d<=z,s=l=>sum(l,o=>o.val),P=pend(addM(ymOf(z),1)).filter(o=>na(o.date)&&o.val>0),R=P.filter(o=>o.type==='r'),D=P.filter(o=>o.type==='d');
  const F=[...new Set([addM(ymOf(a),-1),ymOf(a),ymOf(z)])].flatMap(items).filter(o=>o.paid&&na(o.date)&&(o.rep||o.inv||o.lbl||o.type==='r')),ft=k=>s(F.filter(o=>o.type===k));
  return{a,z,R,D,fr:s(R),fp:s(D),jr:ft('r'),jp:ft('d')}}
const intv=(a,z)=>ymOf(a)===ymOf(z)?`${+a.slice(8)} a ${dCurta(z)}`:`${dCurta(a)} a ${dCurta(z)}`;
const diasS=(l,a,td)=>{const dd=[...Array(7).keys()].map(i=>{const d=addD(a,i);return{d,v:sum(l.filter(o=>o.dc===d),o=>o.val)}}),mx=Math.max(1,...dd.map(o=>o.v));
  return`<div class="sma">${dd.map(({d,v})=>`<div ${d===td?'class="hj"':''} role="img" aria-label="${SEM[diaSem(d)]}, ${d>td?'ainda não chegou':fmt(v)}"><span><i style="--h:${hidden?d>td?0:50:Math.max(0,v)/mx*100}%"></i></span><small>${SEM[diaSem(d)].slice(0,3)}</small></div>`).join('')}</div>`};
const semIni=()=>{const d=Object.values(S.tx).map(t=>t.date).sort()[0];return d?segDe(d):segDe(today())};
V.semana=()=>{
  const td=today(),a=addD(segDe(td),-7*semN),z=addD(a,6),s=l=>sum(l,o=>o.val),att=l=>`<div class="att lit">${l.map(([n,v,c])=>`<div><span><small>${n}</small><b class="${c||''}">${fmt(v)}</b></span></div>`).join('')}</div>`;
  const topo=`<div class="calt"><div><h2>${semN===0?'Esta semana':semN===1?'Semana passada':'Semana'}</h2><p>${intv(a,z)}</p></div>${btn('xsem',ic('l'),'ib',`data-v="1" aria-label="Semana anterior" ${addD(a,-7)<semIni()?'disabled':''}`)}${btn('xsem',ic('r'),'ib',`data-v="-1" aria-label="Próxima semana" ${semN?'':'disabled'}`)}</div>`;
  const G=gasEntre(a,z<td?z:td),g=s(G);
  if(!semN){
    const x=semDados(a),t=totals(ymOf(td)),at=pend(ymOf(td)).filter(o=>o.type==='d'&&o.val>0&&o.date<a),w=efLigado()?efSem():null,ms=(n,f,tt,c)=>`<span class="wf"><strong>${n}</strong><b>${fmt(f)}</b></span>${bar(f,tt,`var(--${c})`)}<small>de ${fmt(tt)} previstos</small>`;
    return topo+gde('Falta pagar até domingo',x.fp,x.D.length?pl(x.D.length,'conta','contas'):'Nenhuma conta em aberto nesta semana')+att([['A receber',x.fr],['Já pago',x.jp],['Já recebido',x.jr]])
    +(at.length?btn('view',`<span class="sb0" style="--c:var(--red)">${ic('al')}</span><span class="x"><strong>${pl(at.length,'conta atrasada','contas atrasadas')} de antes</strong><small>${fmt(s(at))}</small></span>${ic('r')}`,'k avl','data-v="lanc" data-f="p"'):'')
    +(x.D.length?`<div><h2 class="dia">A pagar</h2>${x.D.sort((a,b)=>a.date<b.date?-1:1).map(linhaA).join('')}</div>`:'')+(x.R.length?`<div><h2 class="dia">A receber</h2>${x.R.sort((a,b)=>a.date<b.date?-1:1).map(linhaA).join('')}</div>`:'')
    +`<h2 class="dia">Gasto do dia a dia</h2>${w&&w.lim?btn('edt',`<span class="x"><span class="w2"><strong>${fmt(w.g)}</strong><b class="${w.resta<0?'red':''}">${w.resta<0?'Passou '+fmt(-w.resta):'Cabem '+fmt(w.resta)}</b></span>${bar(w.g,w.lim,`var(--${efCor(w)})`)}<small>Limite da semana: ${fmt(w.lim)}</small></span>`,'mta','data-v="lim"'):`<section class="sec"><div class="cvl">${linV('Até hoje',fmt(g))}</div></section>`}
    <h2 class="dia">${cap1(mLow(ymOf(td)))} até agora</h2><section class="sec smt">${ms('Recebido',t.rp,t.r,'grn')}${ms('Pago',t.dp,t.d,'red')}</section>`}
  const A=gasEntre(addD(a,-7),addD(a,-1)),an=s(A),d=an>0?Math.round((g-an)/an*100):0,C=byCat(G).slice(0,4),M=G.filter(o=>o.val>0).sort((x,y)=>y.val-x.val).slice(0,3),on=efD().on,lig=semN===1&&efLigado()&&on&&a>=segDe(on)?efSem():null;
  return topo+gde('Gastos do dia a dia',g,an>0&&!hidden?d?`<span class="${d>0?'red':'grn'}">${d>0?'↑':'↓'} ${Math.abs(d)}%</span> sobre ${fmt(an)} na semana anterior`:'Igual à semana anterior':G.length?pl(G.length,'compra','compras'):'')
  +(G.length?diasS(G,a,td)+(lig?`<div class="bd ${lig.pas?'':'ok'}">${ic(lig.pas?'al':'okc')}<span>${lig.pas?`Passou ${fmt(lig.pas)} do limite. Por isso esta semana começou com ${fmt(lig.cut)} a menos.`:'Ficou dentro do limite da semana.'}</span></div>`:'')
    +`<h2 class="dia">Onde mais gastou</h2><div class="ctx0">${C.map(([k,v])=>btn('xsemc',`<span class="ctb" style="--c:${k?`var(--c${corOf(k)})`:'var(--mut)'}" aria-hidden="true">${ICAT[k]?ic(ICAT[k]):k?esc(emoOf(k)):ic('tag')}</span><span class="x"><strong>${esc(allCats()[k]?.name||'Sem categoria')}</strong><small>${hidden||g<=0?'':pctOf(v,g)+' da semana'}</small></span><b>${fmt(v)}</b>`,'',`data-k="${esc(k||'-')}" data-d="${a}"`)).join('')}</div>
    <div><h2 class="dia">Maiores compras</h2>${M.map(o=>linhaA({...o,date:o.dc})).join('')}</div>`
    :`<section class="sec">${vaz('bag','Nenhuma compra do dia a dia nesta semana.')}</section>`)
  +'<p class="cap">Compras do dia a dia, pela data da compra. Contas fixas e parcelas antigas ficam fora.</p>'};

/* ---------- Previsão: o saldo de hoje mais tudo o que está lançado, menos o dia a dia de costume ---------- */
let pvN='6',pvC=[];
const pvNeg=v=>v<0&&!hidden?'red':'';
function pvGraf(P,k){ // linha do saldo dia a dia; abaixo de zero fica vermelha
  if(hidden||P.C.length<2)return'';const C=P.C,Z=P.S||[],lo=Math.min(0,...C.map(x=>x.c),...Z),hi=Math.max(0,...C.map(x=>x.c),...Z);if(hi===lo)return'';
  const H=k==='w'?64:170,N=C.length-1,x=i=>i/N*320,y=v=>4+(hi-v)/(hi-lo)*(H-8),z=y(0),a=C.map((o,i)=>(i?'L':'M')+x(i).toFixed(1)+' '+y(o.c).toFixed(1)).join(''),q=(z/H*100).toFixed(2)+'%',gr=(id,o)=>`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${H}"><stop offset="${q}" stop-color="var(--focus)" stop-opacity="${o}"/><stop offset="${q}" stop-color="var(--red)" stop-opacity="${o}"/></linearGradient>`;
  const svg=`<svg viewBox="0 0 320 ${H}" preserveAspectRatio="none" aria-hidden="true"><defs>${gr('pvl'+k,1)+gr('pvf'+k,.14)}</defs><path class="pz" d="M0 ${z.toFixed(1)}H320"/><path d="${a}L320 ${z.toFixed(1)}L0 ${z.toFixed(1)}Z" style="fill:url(#pvf${k});stroke:none"/>${Z.length?`<path class="g2" d="${Z.map((v,i)=>(i?'L':'M')+x(i).toFixed(1)+' '+y(v).toFixed(1)).join('')}"/>`:''}<path d="${a}" style="stroke:url(#pvl${k})"/></svg>`;
  if(k==='w')return`<div class="pvm">${svg}</div>`;
  const j=C.findIndex(o=>o.d===P.pior.d),T=C.map((o,i)=>[o,i]).filter(([o,i])=>!i||o.d.slice(8)==='01').filter(([,i],n,l)=>n||!l[1]||l[1][1]/N>.08),pu=T.length>7?2:1;pvC=C.map((o,i)=>({d:o.d,c:o.c,x:i/N*100,y:y(o.c)/H*100}));
  return`<div class="pvg" role="img" aria-label="Saldo dia a dia. ${P.L.map(m=>`Fim de ${mLow(m.m)}, ${fmt(m.c)}`).join('. ')}">${svg}<i class="${C[j].c<0?'neg':''}" style="left:${(x(j)/3.2).toFixed(1)}%;top:${(y(C[j].c)/H*100).toFixed(1)}%"></i><p class="pvt" hidden></p><div aria-hidden="true">${T.map(([o,i],n)=>n%pu?'':`<small style="left:${(i/N*100).toFixed(1)}%">${mShort(ymOf(o.d)).toUpperCase()}</small>`).join('')}</div></div>`}
const pvToca=e=>{const g=e.target.closest?.('.pvg');if(!g||!pvC.length)return;const r=g.getBoundingClientRect(),o=pvC[Math.max(0,Math.min(pvC.length-1,Math.round((e.clientX-r.left)/r.width*(pvC.length-1))))],t=g.querySelector('.pvt');
  t.hidden=false;t.innerHTML=`<small>${dCurta(o.d)}</small><b class="${pvNeg(o.c)}">${fmt(o.c)}</b>`;g.style.setProperty('--px',o.x+'%');g.style.setProperty('--py',o.y+'%');t.style.left=Math.max(20,Math.min(80,o.x))+'%';g.classList.add('tq')};
for(const k of['pointerdown','pointermove'])document.addEventListener(k,pvToca,{passive:true});
document.addEventListener('pointerout',e=>{const g=e.target.closest?.('.pvg');if(g&&e.pointerType==='mouse'&&!g.contains(e.relatedTarget)){g.classList.remove('tq');g.querySelector('.pvt').hidden=true}});
V.prev=()=>{
  if(!live('acc').length)return`<section class="sec">${vaz('bank','Cadastre sua conta com o saldo de hoje e eu mostro como ficam os próximos meses.',btn('acc','Cadastrar conta','btn pri'))}</section>`;
  const td=today(),n={3:3,6:6,a:12}[pvN],P=efPlanoMes(n),neg=P.pior.c<0,f=P.L.at(-1),w=Math.floor(P.dia*7/100)*100,L=pend(P.fim).filter(o=>sgn(o)&&o.date<=dateIn(P.fim,31)),atr=L.filter(o=>o.type==='r'&&o.date<=td),I={};
  for(const o of L)if(!(o.type==='r'&&o.date<=td))(I[ymOf(o.date<td?td:o.date)]??=[]).push(o);
  const prim=P.C.find(x=>x.c<0),ms=P.L.filter(x=>P.C.some(c=>c.c<0&&ymOf(c.d)===x.m)).length;let ant=P.c0;
  const mes=P.L.map(x=>{const dd=ant+x.ent-x.sai-x.c,C=P.C.filter(c=>ymOf(c.d)===x.m),me=C.reduce((a,b)=>b.c<a.c?b:a),l=(I[x.m]||[]).sort((a,b)=>b.val-a.val),li=(t,k)=>{const q=l.filter(o=>o.type===k);return q.length?`<h3>${t}</h3><div class="ctx0">${q.slice(0,5).map(o=>btn(o.inv?'fat':'xdet',`${sbo(o)}<span class="x"><strong>${ttl(o)}</strong><small>${o.date<td?'Atrasado desde ':''}${dCurta(o.date)}</small></span><b>${o.est?'≈ ':''}${fmt(o.val)}</b>`,'',dat(o))).join('')}</div>${q.length>5?`<p class="cap">E mais ${q.length-5}, somando ${fmt(sum(q.slice(5),o=>o.val))}.</p>`:''}`:''};
    const h=`<details class="cta0 pvi" data-k="pv-${x.m}"><summary><span class="x"><strong>${cap1(x.m.slice(0,4)===td.slice(0,4)?mLow(x.m):monthYear(x.m))}</strong><small>${me.c<0?`<span class="red">${x.c<0?'Termina no vermelho':'Fica no vermelho em '+dm(me.d)}</span>`:`Entra ${fmt(x.ent)}`}</small></span><b class="${pvNeg(x.c)}">${fmt(x.c)}</b>${ic('d','cv1')}</summary><div><div class="cvl">${linV(x.m===ymOf(td)?'Saldo de hoje':'Começa com',fmt(ant),pvNeg(ant))}${linV('Entra','+ '+fmt(x.ent),'grn')}${linV('Contas e faturas','− '+fmt(x.sai))}${P.dd?linV('Dia a dia','− '+fmt(dd)):''}${linV('Termina com',fmt(x.c),pvNeg(x.c))}${linV('Menor saldo, '+dm(me.d),fmt(me.c),pvNeg(me.c))}</div>${li('O que entra','r')}${li('Maiores contas','d')}</div></details>`;ant=x.c;return h}).join('');
  return gde(`Saldo no fim de ${f.m.slice(0,4)===td.slice(0,4)?mLow(f.m):monthYear(f.m)}`,f.c,'Com tudo o que está lançado'+(P.dd?' e o seu dia a dia':''))+pvGraf(P,'g')+tri('xpv',[['3','3m','3 meses'],['6','6m','6 meses'],['a','1a','12 meses']],pvN,'Período')
  +(neg?`<div class="bd">${ic('al')}<span>${prim.d===td?'O saldo já está no vermelho':`O saldo fica no vermelho em ${dm(prim.d)}`}. No pior dia, ${dm(P.pior.d)}, faltam ${fmt(-P.pior.c)}.</span></div>`:`<div class="bd ok">${ic('okc')}<span>Não falta em nenhum dia. O menor saldo é ${fmt(P.pior.c)}, em ${dm(P.pior.d)}.</span></div>`)
  +(neg?`<div class="attp"><strong>Como cobrir</strong><p>Veja se um recebimento pode vir antes, se uma conta pode mudar de data ou o que dá para cortar até ${dm(P.pior.d)}.</p>${btn('xpvs','Testar uma mudança','btn')}</div>`:w?`<section class="sec"><div class="cvl">${linV('Dá para gastar a mais por semana',fmt(w),'grn')}</div><p class="cap">${P.dd?'Além do seu dia a dia de costume, sem':'No dia a dia, sem'} faltar até o fim de ${mLow(P.fim)}.</p></section>`:'')
  +`<h2 class="dia">Mês a mês</h2><div class="ctas">${mes}</div><h2 class="dia">O que entra na conta</h2>${btn('ddm',`<span class="x"><span class="w2"><strong>Dia a dia</strong><b>${P.dd?fmt(P.dd)+' por mês':'Informar'}</b></span><small>${P.auto?`Mercado, gasolina e outros. É a média dos seus últimos ${P.auto} meses.`:P.dd?'Mercado, gasolina e outros. Valor que você informou.':`Mercado e gasolina ainda não entram, então a previsão está otimista. Com 2 meses fechados, calculo sozinho.`}</small></span>${ic('r')}`,'mta','aria-label="Mudar o gasto do dia a dia"')}
  <p class="cap">Começa com o saldo de hoje${savedAll()?', sem o dinheiro das metas':''}. Compras no cartão entram no dia em que a fatura vence.${atr.length?` ${pl(atr.length,'recebimento atrasado','recebimentos atrasados')}, de ${fmt(sum(atr,o=>o.val))}, só ${atr.length>1?'entram':'entra'} quando você marcar como recebido.`:''}</p>`};

/* ---------- Simulador: uma compra, ou uma mudança no mês ---------- */
let smT='c';
function simGraf(x){ // o saldo com a compra; em pontilhado, sem ela
  const D=x.B.D.filter(o=>ymOf(o.d)<=x.M.at(-1).m);let k=0;const C=D.map(o=>{while(k<x.n&&x.pg[k]<=o.d)k++;return{d:o.d,c:o.b-k*x.p}}),pior=C.reduce((a,b)=>b.c<a.c?b:a),g=pvGraf({C,S:D.map(o=>o.b),pior,L:x.M.map(m=>({m:m.m,c:C.filter(o=>ymOf(o.d)===m.m).at(-1).c}))},'g');
  return g?g+'<div class="lgd smg"><span><i style="--c:var(--focus)"></i>Com a compra</span><span><i style="--c:var(--mut)"></i>Sem a compra</span></div>':''}
function simVezes(x){const n0=sim.n,l=[...new Set([1,3,6,10,12,n0])].sort((a,b)=>a-b).map(n=>{sim.n=n;const y=simCalc(),lim=y.free!==null&&y.tot>y.free,m=Math.min(y.pior.a,y.base.b),neg=m<0;
  return btn('xsn',`<span class="x"><strong>${n===1?'À vista':n+'x de '+fmt(y.p)}</strong><small class="${lim||neg?'red':''}">${lim?'Passa do limite do cartão':neg?`Faltam ${fmt(-m)} no pior dia`:`Menor saldo: ${fmt(y.pior.a)}`}</small></span>${ic(lim||neg?'al':'okc',lim||neg?'red':'grn')}`,'',`data-v="${n}" aria-pressed="${n===n0}"`)}).join('');sim.n=n0;return l}
function simForm(){
  const cs=live('card'),as=live('acc');if(!cs.length&&!as.length)return`<section class="sec">${vaz('calc','Cadastre um cartão ou uma conta para simular uma compra.',btn('card','Cadastrar cartão','btn pri'))}</section>`;
  if(!simBy())sim.by=cs.length?'c:'+prazos(today())[0].c.id:'a:'+as[0].id;
  return`<form data-f="sim" novalidate class="smf"><label class="smv"><span>Quanto custa</span><span class="vi"><em>R$</em><input id="simv" inputmode="decimal" autocomplete="off" placeholder="0,00" value="${esc(sim.v)}"></span></label><label class="sml"><span>O que é</span><input id="simd" maxlength="60" autocomplete="off" placeholder="Ex.: Geladeira" value="${esc(sim.d)}"></label><label class="sml"><span>Pagar com</span><select id="simb">${cs.length?`<optgroup label="Cartões">${cs.map(c=>opt('c:'+c.id,cardName(c),sim.by)).join('')}</optgroup>`:''}${as.length?`<optgroup label="Contas">${as.map(a=>opt('a:'+a.id,accName(a),sim.by)).join('')}</optgroup>`:''}</select></label>
  <label class="smp"><span class="w2"><span>Parcelas</span><b id="sn">${sim.n===1?'À vista':sim.n+'x'}</b></span><input type="range" min="1" max="24" value="${sim.n}" id="simn"></label></form><div class="vw" id="sr">${simRes()}</div>`}
V.sim=()=>tri('xsm',[['c','Uma compra'],['e','Uma mudança']],smT,'O que simular')+(smT==='c'?simForm():seTela()||`<section class="sec">${vaz('bank','Cadastre sua conta com o saldo de hoje para simular.',btn('acc','Cadastrar conta','btn pri'))}</section>`);

// botões que só existem nestas telas
/* ---------- Agentes: regra fixa com jeito próprio. Cada um lê o que está lançado, devolve um recado e, às vezes, combina algo ---------- */
// desenho de um traço só, como a rubrica: [fundo, plano escuro, plano claro], traço, olhos, planos
const AGA={
semana:[['#4a44c6','#26225f','#7f7af2'],'M16 150'+[[19,30],[19,44],[19,34],[19,56],[19,42],[19,62]].map(([w,h])=>`c1-${h*1.3|0} ${w-1}-${h*1.3|0} ${w} 0`).join('')+'c-4-128 62-128 54 0',[[129,96],[151,96]],'M0 0H200V58L0 128z','M0 150H200V200H0z'],
comparar:[['#e5702b','#8a3410','#f6ab62'],'M20 154C18 84 84 84 86 154C86 18 180 18 178 154',[[44,122],[63,122],[119,86],[144,86]],'M0 0H92L40 200H0z','M0 154H200V200H0z'],
freio:[['#d22f42','#6d0f22','#f0716c'],'M62 184C56 150 40 130 27 112C18 97 37 87 48 101L63 121L60 58C60 42 79 42 80 58L82 98L83 41C84 26 103 26 103 42L103 98L108 52C110 37 128 39 127 54L123 106L132 76C136 62 154 66 151 82C145 118 150 148 134 184',[[87,134],[112,134]],'M200 0V200H96z','M0 0H70L0 92z'],
detetive:[['#108a82','#064744','#48cdbd'],'M174 180L130 136C158 104 142 38 92 38C40 38 26 112 68 138C88 150 112 148 128 134',[[73,92],[108,92]],'M0 0H200V34L0 170z','M0 170L200 118V200H0z'],
vigia:[['#1c477f','#0a1b38','#f3c552'],'M40 182C62 150 70 112 72 76C66 26 134 26 128 76C130 112 138 150 160 182M67 122C90 132 112 132 134 120',[[88,72],[111,72]],'M0 128C60 112 130 146 200 122V200H0z','M120 50L200 14V104L122 82z'],
cacador:[['#528f22','#234a0d','#b4de4a'],'M66 176L66 24C164 52 164 148 66 176M20 124L182 124M164 106L182 124L164 142',[[88,92],[112,92]],'M0 200L200 70V200z','M0 0H120L0 84z'],
meta:[['#d99a12','#7a4a06','#ffd766'],'M22 170L86 78V30L122 44L86 58V78L116 124L134 100L180 170',[[76,132],[100,132]],'M0 200V150L200 92V200z','M200 0V70L90 0z'],
missao:[['#d8458e','#6b1146','#ff9cc6'],'M26 104L176 34L128 168L92 122L176 34M92 122L26 104',[[86,92],[112,80]],'M0 120L200 190V200H0z','M0 0H104L0 66z'],
bomdia:[['#4b9fe0','#175486','#ffcf5c'],'M22 150H178M52 150C52 84 148 84 148 150M100 74V46M48 100L30 82M152 100L170 82',[[86,126],[112,126]],'M0 152H200V200H0z','M0 0H60L0 60z'],
bronca:[['#8a45c9','#3e1466','#c795f2'],'M38 84L138 40V152L38 112zM60 120L70 166H94L86 130M160 78C172 90 172 106 160 118',[[84,97],[110,97]],'M200 60V200H70z','M0 0H80L0 110z'],
organiza:[['#5c6b82','#262f3f','#a9bdd8'],'M30 152V56Q30 46 40 46H78L96 66H160Q170 66 170 76V152Q170 160 160 160H40Q30 160 30 152z',[[86,114],[114,114]],'M0 130L200 84V200H0z','M0 0H200L120 34H0z']};
const agArte=k=>{const[c,t,o,p,q]=AGA[k];return`<svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path fill="${c[0]}" d="M0 0H200V200H0z"/><path fill="${c[1]}" d="${p}"/><path fill="${c[2]}" d="${q}"/><g transform="translate(14 14) scale(.86)"><path d="${t}" transform="translate(9 9)" fill="none" stroke="${c[1]}" stroke-opacity=".55" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><path d="${t}" fill="none" stroke="#fbf3df" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>${o.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="8.500" fill="#fbf3df"/><circle cx="${x+1.5}" cy="${y+1}" r="4.500" fill="#14130f"/>`).join('')}</g></svg>`};
// go devolve {k: o que muda quando o recado é outro, d: dia, t: uma linha, h: detalhe, ir: botão}; ok quando está tudo calmo e não há recado
const agPc=p=>hidden?'••%':Math.floor(p)+'%',agE=(l,n=2)=>l.slice(0,n).join(' e ')+(l.length>n?` e mais ${l.length-n}`:'');
const AGS=[
{id:'vigia',n:'Vigia',d:'Avisa o dia em que o saldo pode faltar',ap:"Olha para a frente todos os dias e avisa antes de o dinheiro faltar, com o dia e o valor. Dá tempo de mudar alguma coisa.",ex:"Podem faltar R$ 320,00 em 18/05.",
 f:{r:["Não quero assustar, mas olha isso.", "Avistei uma coisa lá na frente.", "Melhor saber agora do que no dia."],c:["Horizonte limpo.", "Sigo de olho, pode dormir."]},tt:'Olhar quantos dias à frente',op:[['15','15'],['30','30'],['60','60']],de:'30',rt:o=>`Todo dia, ${o} dias à frente`,q:['Vai faltar nos próximos meses?','O que está em aberto este mês?'],
 go(o){const P=efPlanoMes(3),td=today(),ate=addD(td,+o);if(!P)return{ok:1,t:'Cadastre sua conta com o saldo de hoje para eu começar.'};
  const C=P.C.filter(c=>c.d<=ate),p=C.find(c=>c.c<0),r=C.reduce((a,b)=>b.c<a.c?b:a),L=[['Saldo hoje, sem os cofrinhos',fmt(P.c0)]],nota=P.dd?`<p>A conta inclui ${fmt(P.dd)} por mês de gastos do dia a dia.</p>`:'';
  if(!p)return{ok:1,t:`Nenhum dia no vermelho até ${dm(ate)}. O menor saldo é ${fmt(r.c)}, em ${dm(r.d)}.`};
  return{k:'x'+ymOf(p.d),d:td,t:`Podem faltar ${fmt(-r.c)} em ${dm(r.d)}`,h:cvLin([...L,['Primeiro dia no vermelho',dm(p.d)],['Pior dia, '+dm(r.d),fmt(r.c),'red']])+nota,ir:['Ver previsão','view','data-v="prev"']}}},
{id:'freio',n:'Freio',d:'Avisa quando um limite está chegando',ap:"Acompanha o limite da semana e dos cartões. Quando um deles está chegando, avisa enquanto ainda dá para segurar.",ex:"Já foram 82% do limite da semana. Restam R$ 70,00.",
 f:{r:["Opa, devagar aí.", "Pé no freio.", "Hora de segurar um pouco."],c:["Pista livre.", "Dentro do limite, pode seguir."]},tt:'Avisar a partir de',op:[['70','70%'],['80','80%'],['90','90%']],de:'80',rt:o=>`Quando passar de ${o}%`,q:['Como está o limite dos cartões?','Quanto gastei nesta semana?'],
 go(o){const td=today(),L=[],w=efLigado()?efSem():null,C=live('card').filter(c=>c.limit);
  if(w&&w.lim>0&&w.pc>=+o)L.push({r:w.pc,k:'s'+w.a+(w.resta<0?'!':''),n:'Limite da semana',v:w.resta,t:w.resta<0?`A semana passou ${fmt(-w.resta)} do limite`:`Já foram ${agPc(w.pc)} do limite da semana. Restam ${fmt(w.resta)}`});
  for(const c of C){const u=usedOf(c),r=u/c.limit*100,s=c.limit-u,n=esc(cardName(c));if(r>=+o)L.push({r,k:c.id+ymOf(td)+(s<0?'!':''),n,v:s,t:s<0?`${n} passou ${fmt(-s)} do limite`:`${n} está com ${agPc(r)} do limite usado`})}
  const cabe=!w&&!agS.cb.nl?efCalc().de(efIniD()).lim:0;
  if(!L.length&&cabe>0)return{k:'ligar',d:td,t:`Pelas suas contas, cabem ${fmt(Math.floor(cabe/dim(ymOf(td))*7/100)*100)} por semana. Ligo o limite?`,h:'<p>Entram só as compras do dia a dia. Contas fixas e parcelas ficam fora.</p>',bt:[['Pode ligar',async()=>{if(!await efPoe({ini:efIniD(),on:td},'Limite da semana ligado.'))return'x'}],['Agora não',()=>{agS.cb.nl=1}]]};
  if(!L.length)return{ok:1,t:w||C.length?`Nenhum limite passou de ${o}%.`:'Cadastre o limite de um cartão ou ligue o limite da semana para eu acompanhar.'};
  L.sort((a,b)=>b.r-a.r);return{k:L.map(x=>x.k).sort().join(),d:td,t:L[0].t,h:cvLin(L.map(x=>[`${x.n}<small>${agPc(x.r)} usado</small>`,x.v<0?'Passou '+fmt(-x.v):fmt(x.v)+' livres',x.v<0?'red':''])),ir:['Ver limites','edt',`data-v="${L[0].k[0]==='s'&&L[0].n==='Limite da semana'?'lim':'car'}"`]}}},
{id:'detetive',n:'Detetive',d:'Acha cobrança repetida, aumento e assinatura para decidir',ap:"Passa o pente fino nas cobranças: repetidas, assinaturas que renovam, contas que subiram sem avisar.",ex:"Padaria aparece 2 vezes em 12/05.",
 f:{r:["Tenho uma pista.", "Isso aqui está estranho.", "Caso novo na mesa."],c:["Nenhuma pista suspeita.", "Caso encerrado, por ora."]},tt:'Procurar repetidas nos últimos',op:[['7','7 dias'],['15','15 dias'],['30','30 dias']],de:'30',rt:()=>'Sempre que aparecer algo',q:['Quais são minhas assinaturas?','Quanto gastei nos últimos 30 dias?'],
 go(o){const td=today(),cur=ymOf(td),L=[],jv={};
  for(const{k,l}of avisosL().du)if(l[0].date>=addD(td,-o))L.push({k,n:esc(l[0].desc),s:`${l.length} vezes em ${dm(l[0].date)}`,v:fmt(l[0].val),t:`${esc(l[0].desc)} aparece ${l.length} vezes em ${dm(l[0].date)}`,ir:['Conferir','view','data-v="avisos"']});
  for(const a of asAl())if(a.k!=='u'){const q=a.x?.o||a.o;L.push({k:a.k+q.id+q.date,n:esc(q.desc),s:{c:'Cobrou depois de cancelada',t:'O teste grátis está acabando',a:'Renova em '+dm(q.date)}[a.k],v:fmt(q.val),t:a.t,ir:['Ver assinaturas','view','data-v="assin"']})}
  for(const m of[cur,addM(cur,1)])for(const x of month(m).filter(fixo)){const u=rise(S.tx[x.id],m);if(u&&!jv[x.id]){jv[x.id]=1;L.push({k:'u'+x.id+m,n:esc(x.desc),s:'Ficou mais cara',v:'+'+fmt(u),t:`${esc(x.desc)} subiu ${fmt(u)} por ${x.cad?'cobrança':'mês'}`,ir:['Ver histórico','hist',`data-id="${esc(x.id)}" data-m="${m}"`]})}}
  if(!L.length)return{ok:1,t:`Nada repetido nos últimos ${o} dias e nenhuma conta fixa subiu.`};
  return{k:L.map(x=>x.k).sort().join(),d:td,t:L[0].t+(L.length>1?`, e mais ${L.length-1}`:''),h:cvLin(L.slice(0,6).map(x=>[`${x.n}<small>${x.s}</small>`,x.v]))+(L.length>6?`<p>E mais ${L.length-6}.</p>`:''),ir:L[0].ir}}},
{id:'semana',n:'Semana',d:'Resume como foi a sua semana',ap:"Fecha a sua semana em um recado: quanto foi, para onde foi e o que vem pela frente.",ex:"A semana fechou em R$ 410,00, R$ 60,00 a menos que a anterior.",
 f:{r:["Semana encerrada. Vamos aos números.", "Passo a passo, foi assim.", "O resumo saiu."],c:["Semana tranquila por aqui.", "Sem pressa, chego lá."]},tt:'Dia do resumo',op:[['1','Segunda'],['5','Sexta'],['0','Domingo']],de:'1',rt:o=>({1:'Toda segunda',5:'Toda sexta',0:'Todo domingo'})[o],q:['Quanto gastei na semana passada?','O que vence nos próximos 7 dias?'],
 go(o){const td=today(),D=addD(td,-((wdOf(td)-o+7)%7)),a=addD(D,-7),z=addD(D,-1),L=gasEntre(a,z),v=sum(L,x=>x.val),A=gasEntre(addD(a,-7),addD(a,-1)),b=sum(A,x=>x.val),f=v-b,g=L.slice().sort((x,y)=>y.val-x.val)[0],P=pend(ymOf(addD(td,7))).filter(x=>x.type==='d'&&x.val>0&&x.date<=addD(td,7));
  if(!L.length)return{ok:1,t:`Nenhum gasto do dia a dia de ${intv(a,z)}.`};
  return{k:D,d:D,t:`A semana fechou em ${fmt(v)}${A.length?f?`, ${fmt(Math.abs(f))} ${f>0?'a mais':'a menos'} que a anterior`:', igual à anterior':''}`,h:`<p>De ${intv(a,z)}, só os gastos do dia a dia.</p>`+cvLin([...byCat(L).slice(0,3).map(([k,x])=>[esc(allCats()[k]?.name||'Sem categoria'),fmt(x)]),['Maior compra<small>'+esc(g.desc)+'</small>',fmt(g.val)],[`A pagar até ${dm(addD(td,7))}<small>${P.length?pl(P.length,'conta','contas'):'Nada em aberto'}</small>`,fmt(sum(P,x=>x.val))]]),ir:['Ver gastos','view','data-v="gastos"']}}},
{id:'comparar',n:'Comparador',d:'Compara o mês que fechou com o anterior',ap:"Coloca o mês que fechou ao lado do anterior e mostra o que subiu e o que caiu.",ex:"Abril fechou em R$ 2.300,00, R$ 180,00 a menos que março.",
 f:{r:["Um ao lado do outro fica claro.", "Coloquei os dois meses na balança.", "Os números não mentem."],c:["Ainda juntando as peças.", "Sem comparação por enquanto."]},tt:'Dia do recado',op:[['1','Dia 1'],['5','Dia 5'],['10','Dia 10']],de:'1',rt:o=>`Todo mês, no dia ${o}`,q:['O que fugiu do meu normal este mês?','Quanto gastei no mês passado?'],
 go(o){const td=today(),m=addM(ymOf(td),+td.slice(8)>=+o?-1:-2),n=addM(m,-1),de=x=>gasEntre(x+'-01',dateIn(x,31),1).filter(y=>y.card||y.paid),L=de(m),v=sum(L,x=>x.val),pr=Object.keys(mediaVar().ja).sort()[0];
  if(!L.length||pr&&m<pr)return{ok:1,t:'Ainda não há um mês fechado para comparar.'};
  const N=pr&&n<pr?[]:de(n),b=sum(N,x=>x.val),A=Object.fromEntries(byCat(N)),B=Object.fromEntries(byCat(L)),X=[...new Set([...Object.keys(A),...Object.keys(B)])].map(k=>[k,(B[k]||0)-(A[k]||0)]).filter(x=>x[1]),up=X.filter(x=>x[1]>0).sort((x,y)=>y[1]-x[1]).slice(0,3),dn=X.filter(x=>x[1]<0).sort((x,y)=>x[1]-y[1]).slice(0,2),lin=(l,c)=>cvLin(l.map(([k,x])=>[esc(allCats()[k]?.name||'Sem categoria'),signed(x),c]));
  return{k:m,d:dateIn(addM(m,1),+o),t:`${cap1(mLow(m))} fechou em ${fmt(v)}${b>0?v===b?`, igual a ${mLow(n)}`:`, ${fmt(Math.abs(v-b))} ${v>b?'a mais':'a menos'} que ${mLow(n)}`:''}`,
   h:b>0?(up.length?'<p>O que mais subiu:</p>'+lin(up,'red'):'')+(dn.length?'<p>O que mais caiu:</p>'+lin(dn,'grn'):'')+(n===pr?`<p>${cap1(mLow(n))} foi seu primeiro mês de uso e pode estar incompleto.</p>`:''):'<p>Ainda não há um mês anterior completo para comparar. Por enquanto, onde mais foi dinheiro:</p>'+cvLin(byCat(L).slice(0,3).map(([k,x])=>[esc(allCats()[k]?.name||'Sem categoria'),fmt(x)])),ir:['Ver gastos','view','data-v="gastos"']}}},
{id:'cacador',n:'Caçador',d:'Procura onde dá para pagar menos',ap:"Procura juros, tarifas, assinaturas e exageros que dão para cortar sem mudar a sua vida.",ex:"Suas 3 assinaturas: R$ 81,70 por mês.",
 f:{r:["Na mira.", "Achei dinheiro escapando.", "Dá para pagar menos aqui."],c:["Nada na mira hoje.", "Seguindo o rastro."]},tt:'Só avisar a partir de',op:[['1000','R$ 10'],['3000','R$ 30'],['5000','R$ 50']],de:'3000',rt:()=>'Uma vez por mês',q:['Quanto falta das minhas parcelas?','Quanto gastei este mês e onde?'],
 go(o){if(!Object.keys(S.tx).length)return{ok:1,t:'Assim que houver gastos lançados, eu começo a procurar.'};
  const L=ecoDicas().L.filter(x=>['juros','assin','cat'].includes(x.k)&&x.v>=+o).sort((a,b)=>b.v-a.v);if(!L.length)return{ok:1,t:'Nenhum juro, tarifa ou categoria acima do normal agora.'};
  return{k:ymOf(today())+[...new Set(L.map(x=>x.k))].sort().join(),d:today(),t:`${L[0].t}: ${fmt(L[0].v)}${L[0].un?' '+L[0].un:''}`,h:cvLin(L.map(x=>[`${x.t}${x.un?`<small>${x.un}</small>`:''}`,fmt(x.v)]))+`<p>${L[0].a[0]||''}</p>`,ir:['Ver dicas','xect','data-v="d"']}}}];
/* ---------- os cinco que combinam algo e cobram depois. bt: respostas por botão, cada uma com o que ela faz ---------- */
const agG=(c,a,z)=>sum(gasEntre(a,z).filter(o=>catDe(o)===c),o=>o.val),agCt=(c,s='')=>esc((allCats()[c]?.name||'Sem categoria')+(s?', '+s:'')),agMet=l=>{const s=l.slice().sort((a,b)=>a-b),n=s.length;return n%2?s[n>>1]:(s[n/2-1]+s[n/2])/2};
// missões que cabem na semana que começa em s, medidas só pelo que veio antes dela. f: quanto do normal
function miLista(s,f){
  const g=gasEntre(addD(s,-28),addD(s,-1)).filter(o=>o.val>0),ini=g.map(o=>o.dc).sort()[0];if(!ini||days(ini,s)<14)return[];
  const n=Math.min(4,Math.ceil(days(ini,s)/7)),x=(v,q)=>Math.floor(v/n*q/500)*500,C=byCat(g).filter(([c])=>c&&g.filter(o=>catDe(o)===c).length>=3).slice(0,3).map(([c,v])=>({s,a:s,k:'cat',c,x:x(v,f)})).filter(m=>m.x>=2000),T=x(sum(g,o=>o.val),(1+f)/2);
  return[C[0],{s,a:s,k:'zero'},C[1],T>=5000&&{s,a:s,k:'lim',x:T},C[2]].filter(Boolean)}
function miVer(m){ // como está a missão, pelo que foi lançado
  const td=today(),z=addD(m.s,6),L=m.a>td?[]:gasEntre(m.a,z<td?z:td).filter(o=>o.val>0&&(m.k!=='cat'||catDe(o)===m.c)),g=sum(L,o=>o.val),fim=td>z;
  if(m.k!=='zero')return{g,fim,mal:g>m.x,ok:fim&&g<=m.x};
  const D=new Set(L.map(o=>o.dc));let n=0;for(let d=m.a;d<=z&&d<td;d=addD(d,1))if(!D.has(d))n++;
  const r=fim?0:days(td,z)+1-(D.has(td)?1:0);return{g,n,fim,ok:n>=3,mal:n+r<3}}
const miTx=m=>m.k==='zero'?'3 dias sem gastar nada no dia a dia':m.k==='lim'?`no máximo ${fmt(m.x)} no dia a dia até domingo`:m.x?`no máximo ${fmt(m.x)} em ${agCt(m.c)} até domingo`:`nada em ${agCt(m.c)} até domingo`,miL=()=>agS.mi.filter(m=>allCats()[m.c]||m.k!=='cat');
const miBar=(m,v)=>m.k==='zero'?cvLin([['Dias sem gasto',`${v.n} de 3`]]):(m.x?`<div class="agb0">${bar(v.g,m.x,`var(--${v.mal?'red':v.g>=m.x*.8?'ora':'grn'})`)}</div>`:'')+cvLin([['Gasto até agora',fmt(v.g),v.mal?'red':''],...(m.x?[[v.mal?'Passou':'Ainda cabem',fmt(Math.abs(m.x-v.g)),v.mal?'red':'']]:[])]);
const agPoeMi=m=>{agS.mi=[m,...agS.mi.filter(x=>x.s!==m.s)].slice(0,30)};
const AGN=[
{id:'bronca',n:'Bronca',d:'Reclama quando um gasto foge do seu normal',ap:'Conhece o seu normal em cada categoria. Quando aparece um gasto muito acima dele, fala na hora e quer saber: era necessário?',ex:'R$ 280,00 em roupa? O seu normal é R$ 90,00. Quero ouvir a explicação.',
 f:{r:['Senta aqui, vamos conversar.','Eu vi. E não gostei.','Me explica isso, por favor.','O seu dinheiro pediu socorro.'],c:['Nada a declarar. Por enquanto.','Estou de braços cruzados, mas em paz.','Milagre: hoje não tenho bronca.']},
 tt:'Reclamar a partir de',op:[['3','3x o normal'],['2','2x'],['1.5','1,5x']],de:'2',rt:o=>`Gastos ${o.replace('.',',')} vezes acima do normal`,q:['O que fugiu do meu normal este mês?','Onde gastei mais este mês?'],
 go(o){const td=today(),W=gasEntre(addD(td,-6),td).filter(x=>x.val>0),A=gasEntre(addD(td,-96),addD(td,-7)).filter(x=>x.val>0),visto=agS.cb.br||{},L=[],V=c=>A.filter(x=>catDe(x)===c);
  for(const x of W){const c=catDe(x),v=V(c).map(x=>x.val);if(x.val<5000||v.length<4||visto[x.id])continue;const m=agMet(v);if(x.val>=m*o)L.push({k:x.id,c,r:x.val/m,d:x.dc,t:`${fmt(x.val)} em ${esc(x.desc)}? O normal é ${fmt(m)}`,l:[['Categoria',agCt(c)],['Quando',diaN(x.dc)],['Seu normal por compra',fmt(m)]]})}
  const ini=A.map(x=>x.dc).sort()[0];if(ini&&days(ini,td)>=35)for(const[c,v]of byCat(W)){const k=c+segDe(td),l=W.filter(x=>catDe(x)===c),m=sum(V(c),x=>x.val)/((days(ini,td)-6)/7);if(!c||l.length<3||v<10000||!m||v<m*o||visto[k])continue;
   L.push({k,c,r:v/m,d:td,t:`${l.length} compras em ${agCt(c)} em 7 dias: ${fmt(v)}`,l:[['Nos últimos 7 dias',fmt(v)],['Seu normal por semana',fmt(m)]]})}
  if(!L.length)return{ok:1,t:A.length<4?'Ainda estou aprendendo o seu normal. Preciso de mais compras lançadas.':'Nenhum gasto fora do normal nos últimos 7 dias.'};
  const x=L.sort((a,b)=>b.r-a.r)[0],ja=()=>{agS.cb.br=Object.fromEntries([[x.k,1],...Object.entries(visto)].slice(0,80))};
  return{k:x.k,d:x.d,t:x.t,h:cvLin(x.l),bt:[['Foi necessário',()=>{ja();toast('Tá bom, não falo mais desse.')}],['Vacilei',()=>{ja();const dom=td===addD(segDe(td),6),s=dom?addD(td,1):segDe(td);
   if(!agS.t.missao||x.c==='-'||agS.mi.some(m=>m.s===s))return toast('Anotado. Acontece.');agPoeMi({s,a:addD(td,1),k:'cat',c:x.c,x:0});toast(`Combinado: nada em ${allCats()[x.c].name} até ${dom?'o outro ':''}domingo.`)}]]}}},
{id:'meta',n:'Meta',d:'Divide o seu objetivo em partes e cobra',ap:'Você diz o que quer e até quando. Meta faz a conta por mês, combina o valor com você e cobra no dia marcado. Saiu do ritmo? Refaz a conta e propõe outro plano.',ex:'Faltam R$ 1.200,00 para a viagem. Dá R$ 300,00 por mês. Topa?',
 f:{r:['Já fiz a conta. Agora é com você.','Objetivo sem data é só vontade.','Um passo por mês e a gente chega.','Vamos tirar isso do papel?'],c:['No ritmo. Assim a gente chega.','Tudo certo por aqui, segue o plano.','Gosto de quem cumpre o combinado.']},
 tt:'Cobrar o combinado no',op:[['5','Dia 5'],['10','Dia 10'],['20','Dia 20']],de:'10',rt:o=>`Todo mês, no dia ${o}`,q:['Como estão minhas metas?','Quanto posso gastar por dia?'],
 go(o){const td=today(),cur=ymOf(td);if(!xok())return{ok:1,t:'As metas ainda não carregaram.'};
  const c=agS.cb.meta,G=live('goal').filter(g=>g.target>0).map(g=>({g,p:goalPlan(g)})),A=G.filter(x=>x.p.left).sort((a,b)=>(a.g.due||'9')<(b.g.due||'9')?-1:1),fez=c&&G.find(x=>x.g.id===c.g&&!x.p.left);
  if(fez)return{k:'f'+fez.g.id,d:td,t:`${esc(fez.g.name)}: meta alcançada!`,h:cvLin([['Guardado',fmt(fez.p.saved),'grn']]),ir:['Ver meta','cofre',`data-id="${esc(fez.g.id)}"`],bt:[['Qual é a próxima?',()=>{delete agS.cb.meta}]]};
  const x=A.find(x=>x.g.id===(c?.g||c?.px))||A[0];if(!x)return{k:'nova',d:td,t:'O que você quer conquistar?',h:'<p>Diga quanto custa e até quando. Eu divido em partes.</p>',ir:['Criar meta','goal','']};
  const{g,p}=x,n=esc(g.name),ed=()=>{open('goal',{id:g.id});return'x'};
  if(!p.per)return{k:(p.late?'v':'s')+g.id+(g.due||''),d:td,t:p.late?`O prazo de ${n} passou e faltam ${fmt(p.left)}`:`${n} está sem prazo`,h:cvLin([['Guardado',fmt(p.saved)],['Falta',fmt(p.left)]]),bt:[['Escolher o prazo',ed]]};
  const dep=sum(movsOf(g.id).filter(m=>ymOf(m.on||'')===cur),m=>m.val||0),per=Math.ceil((p.left+Math.max(0,dep))/p.n),meu=c?.g===g.id&&c.due===g.due&&c.tg===g.target,atras=meu&&cur>c.m&&per>c.per+100,fecha=(pr,due)=>{agS.cb.meta={g:g.id,per:pr,m:cur,due,tg:g.target,on:td}},L=[['Guardado',fmt(p.saved)],['Falta',fmt(p.left)],['Prazo',monthYear(ymOf(g.due))]];
  if(meu&&!atras){const f=c.per-dep;if(f<=0)return{ok:1,t:`Combinado de ${mLow(cur)} cumprido. Faltam ${fmt(p.left)} para ${n}.`};
   if(+td.slice(8)<+o||c.on===td)return{ok:1,t:`Combinado: ${fmt(c.per)} por mês para ${n}. ${dep>0?`Faltam ${fmt(f)} em ${mLow(cur)}.`:`Eu cobro no dia ${o}.`}`};
   return{k:'c'+cur+g.id,d:td,t:`Faltam ${fmt(f)} do combinado de ${mLow(cur)}`,h:cvLin([['Meta',n],['Combinado do mês',fmt(c.per)],['Já guardado no mês',fmt(Math.max(0,dep))]]),ir:['Guardar agora','gmov',`data-id="${esc(g.id)}" data-v="in"`],bt:[['Este mês não dá',()=>{agS.cb.meta={px:g.id}}]]}}
  const da=ecoHist().length>1?ecoGuarda(ecoAperto()):null,pode=da?.c==='grn'?da.v:0,alt=Math.max(1000,Math.floor(Math.min(per*.7,pode||per)/1000)*1000),n2=Math.ceil((p.left+Math.max(0,dep))/alt);if(pode)L.push(['Dá para guardar por mês',fmt(pode),pode<per?'ora':'grn']);
  if(c?.px===g.id&&alt<per&&n2<=600){const due=dateIn(addM(cur,n2),+g.due.slice(8));
   return{k:'p'+g.id+g.due+per,d:td,t:`E se forem ${fmt(alt)} por mês? ${n} fica para ${monthYear(ymOf(due))}`,h:cvLin([...L.slice(1),['Novo prazo',monthYear(ymOf(due))]]),bt:[['Topo assim',async()=>{if(!await commit([['goal',g.id,{...g,due}]],'Prazo da meta mudou.'))return'x';fecha(alt,due)}],['Prefiro o primeiro plano',()=>{delete agS.cb.meta}]]}}
  return{k:'t'+g.id+g.due+per,d:td,t:`${atras?'O ritmo caiu. ':''}Faltam ${fmt(p.left)} para ${n}. Dá ${fmt(per)} por mês. Topa?`,h:cvLin(L),bt:[['Topo',()=>fecha(per,g.due)],...(alt<per?[['Está puxado',()=>{agS.cb.meta={px:g.id}}]]:[]),['Mudar o valor',ed]]}}},
{id:'missao',n:'Missão',d:'Traz um desafio diferente por semana',ap:'Toda segunda chega uma missão tirada dos seus próprios gastos. Você topa ou pede outra. O placar é contado sozinho, pelo que você lança.',ex:'Missão da semana: 3 dias sem gastar nada no dia a dia. Topa?',
 f:{r:['Chegou a hora. Coragem.','Desafio novo na mesa.','Quero ver se você consegue essa.','Essa eu pensei especialmente para você.'],c:['Estou contando. Sem pressão.','Foco na missão.','O placar está comigo.']},
 tt:'Dificuldade',op:[['0.9','Leve'],['0.8','Média'],['0.65','Puxada']],de:'0.8',rt:()=>'Uma por semana, de segunda a domingo',q:['Quanto gastei nesta semana?','Quanto posso gastar por dia?'],
 go(o){const td=today(),s=segDe(td),M=miL(),m=M.find(x=>x.s===s),pas=M.filter(x=>x.s<s),win=pas.filter(x=>miVer(x).ok).length,pl0=pas.length?cvLin([['Seu placar',`${win} de ${pas.length}`]]):'',ult=pas.find(x=>x.s===addD(s,-7)),uh=ult?`<p>${miVer(ult).ok?'A da semana passada foi cumprida.':'A da semana passada não deu. Essa é outra chance.'}</p>`:'';
  if(m){const v=miVer(m);if(m.k==='zero'&&v.ok)return{k:s+'o',d:td,t:`Missão cumprida: ${miTx(m)}`,h:miBar(m,v)+pl0};
   if(v.mal)return{k:s+'f',d:td,t:`Não deu desta vez: ${miTx(m)}`,h:miBar(m,v)+pl0+'<p>Segunda tem outra.</p>'};
   return{ok:1,t:`Valendo: ${miTx(m)}.`,h:miBar(m,v)+pl0}}
  const L=miLista(s,+o).filter(x=>{const v=miVer(x);return x.k==='zero'?!v.mal&&!v.ok:v.g<x.x*.8});
  if(!L.length||td===addD(s,6))return{ok:1,t:miLista(s,+o).length?'A próxima missão chega na segunda.':'Preciso de duas semanas de gastos lançados para montar a primeira missão.',h:uh+pl0};
  const i=agS.cb.mo?.s===s?agS.cb.mo.i:0,x=L[i%L.length];
  return{k:s+x.k+(x.c||''),d:td,t:`Missão da semana: ${miTx(x)}. Topa?`,h:uh+(x.k==='zero'?'':cvLin([['Gasto desde segunda',fmt(miVer(x).g)]]))+pl0,bt:[['Topo',()=>{agPoeMi(x)}],...(L.length>1?[['Outra missão',()=>{agS.cb.mo={s,i:(i+1)%L.length}}]]:[])]}}},
{id:'bomdia',n:'Bom dia',d:'Resume ontem e o que vem hoje',ap:'Começa o dia com você: o que foi gasto ontem, o que vence até amanhã e quanto ainda cabe na semana. Tudo em poucas linhas.',ex:'Ontem foram R$ 54,00 em 2 compras. Hoje não vence nada.',
 f:{r:['Bom dia! Já olhei tudo para você.','Um café e três números.','Dia novo, conta em dia.','Bom te ver. Vamos ao que importa.'],c:['Descansa, hoje é por minha conta.','Aproveita o dia.']},
 tt:'Quando aparece',op:[['t','Todo dia'],['u','Segunda a sexta']],de:'t',rt:o=>o==='u'?'De segunda a sexta':'Todo dia',q:['Quanto gastei ontem?','O que vence nos próximos 7 dias?'],
 go(o){const td=today(),on=addD(td,-1),am=addD(td,1);if(o==='u'&&[0,6].includes(wdOf(td)))return{ok:1,t:'Volto na segunda.'};if(!Object.keys(S.tx).length)return{ok:1,t:'Assim que houver lançamentos, eu começo.'};
  const L=gasEntre(on,on),g=L.slice().sort((a,b)=>b.val-a.val)[0],P=pend(ymOf(am)).filter(x=>x.type==='d'&&x.val>0),v=P.filter(x=>x.date>=td&&x.date<=am),at=P.filter(x=>x.date<td),w=efLigado()?efSem():null;
  return{k:td,d:td,t:L.length?`Ontem foram ${fmt(sum(L,x=>x.val))} em ${pl(L.length,'compra','compras')}`:'Nenhum gasto do dia a dia lançado ontem',h:cvLin([...(g?[['Maior compra<small>'+esc(g.desc)+'</small>',fmt(g.val)]]:[]),[`Vence até amanhã<small>${v.length?esc(v.slice(0,2).map(x=>x.desc).join(', '))+(v.length>2?` e mais ${v.length-2}`:''):'Nada'}</small>`,fmt(sum(v,x=>x.val))],...(at.length?[['Em atraso',fmt(sum(at,x=>x.val)),'red']]:[]),...(w&&w.lim>0?[[w.resta<0?'Passou do limite da semana':'Ainda cabe na semana',fmt(Math.abs(w.resta)),w.resta<0?'red':'grn']]:[])]),ir:['Ver lançamentos','view','data-v="lanc"']}}},
{id:'organiza',n:'Organizador',d:'Arruma o que está na categoria errada',ap:'Procura gastos sem categoria e os que destoam dos parecidos. Sugere a certa e troca com um toque seu. Nada muda sem você confirmar.',ex:'Posto Avenida parece ser Transporte. Posso trocar?',
 f:{r:['Achei algo fora do lugar.','Isso aqui está me incomodando.','Uma arrumadinha rápida?','Cada coisa no seu canto.'],c:['Tudo no lugar. Que alívio.','Gaveta em ordem.','Nada para arrumar por aqui.']},
 tt:'Olhar os últimos',op:[['30','30 dias'],['60','60 dias'],['90','90 dias']],de:'60',rt:()=>'Sempre que achar algo fora do lugar',q:['Onde gastei mais este mês?','Quanto gastei nos últimos 30 dias?'],
 go(o){const td=today(),C=allCats(),no=agS.cb.or||{},ini=addD(td,-o),D=Object.values(S.tx).filter(t=>t.type==='d'&&t.date<=td),ch=t=>words(t.desc).sort().join(' '),G={},L=[];for(const t of D)if(C[t.cat]&&ch(t))(G[ch(t)]||=[]).push(t);
  const R=D.filter(t=>t.date>=ini&&!no[t.id]).sort((a,b)=>a.date<b.date?1:-1),sem=R.filter(t=>!C[t.cat]);
  for(const t of R)if(C[t.cat]&&!t.rep){const l=(G[ch(t)]||[]).filter(x=>x!==t);if(l.length>=3&&l.every(x=>x.cat===l[0].cat)&&l[0].cat!==t.cat&&!C[l[0].cat].off)L.push({t,c:l[0].cat,s:l.slice().sort((a,b)=>a.date<b.date?1:-1)[0].sub||'',n:l.length})}
  const f=learner();for(const t of sem){const[c,s]=f('d',t.desc).split('|');if(c)L.push({t,c,s})}
  if(!L.length)return sem.length?{k:'s'+sem.length,d:td,t:`${pl(sem.length,'gasto sem categoria','gastos sem categoria')}`,h:'<p>Não reconheci esses nomes. Você escolhe uma vez e eu aprendo.</p>',ir:['Classificar','cls','']}:{ok:1,t:`Nada fora do lugar nos últimos ${o} dias.`};
  const{t,c,s,n}=L[0],nao=()=>{agS.cb.or=Object.fromEntries([[t.id,1],...Object.entries(no)].slice(0,200))};
  return{k:t.id+c,d:td,t:n?`${esc(t.desc)} está em ${agCt(t.cat)}, mas as outras ${n} estão em ${agCt(c)}`:`${esc(t.desc)} parece ser ${agCt(c,s)}. Posso marcar?`,h:cvLin([['Valor',fmt(t.val)],['Data',dCurta(t.date)],...(L.length>1?[['Depois deste',`mais ${L.length-1}`]]:[])]),bt:[[`${n?'Trocar para':'Sim, é'} ${agCt(c)}`,async()=>{if(!await commit([['tx',t.id,{...S.tx[t.id],cat:c,sub:s}]],'Categoria trocada.'))return'x'}],[n?'Está certo assim':'Não é',nao]],...(sem.length>1?{ir:['Classificar todos','cls','']}:{})}}}];
AGS.splice(2,0,...AGN.slice(0,3));AGS.splice(6,0,...AGN.slice(3));
// t: quem está no time; op: ajuste; li: último recado lido; cb: combinados; mi: missões aceitas; h: recados anteriores
const AG6=['vigia','freio','detetive','semana','comparar','cacador'];let agS={t:{},op:{},li:{},cb:{},mi:[],h:[]},agSel='vigia',agC=null;
try{const a=JSON.parse(localStorage.getItem('agentes')),o=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{},tx=x=>typeof x==='string',dt=x=>tx(x)&&/^\d{4}-\d\d-\d\d$/.test(x);if(a){const cb=o(a.cb),m=o(cb.meta),mo=o(cb.mo);
  agS={t:a.t?o(a.t):Object.fromEntries(AG6.filter(k=>!o(a.off)[k]).map(k=>[k,1])),op:o(a.op),li:o(a.li),cb:{...(cb.nl?{nl:1}:{}),br:o(cb.br),or:o(cb.or),...(tx(m.px)?{meta:{px:m.px}}:tx(m.g)&&m.per>0&&tx(m.m)?{meta:m}:{}),...(tx(mo.s)&&Number.isInteger(mo.i)&&mo.i>=0?{mo}:{})},
  mi:(Array.isArray(a.mi)?a.mi:[]).filter(x=>x&&dt(x.s)&&dt(x.a)&&/^(cat|zero|lim)$/.test(x.k)&&(x.k==='zero'||x.x>=0)),h:(Array.isArray(a.h)?a.h:[]).filter(x=>x&&[x.a,x.k,x.t].every(tx)&&dt(x.d))}}}catch{}
const agSalva=()=>guarda('agentes',JSON.stringify(agS)),agOp=A=>A.op.some(x=>x[0]===agS.op[A.id])?agS.op[A.id]:A.de,agTx=h=>{const e=document.createElement('template');e.innerHTML=h;return e.content.textContent},agMk=s=>hidden?s.replace(/R\$\s?[\d.,]+\d/g,'R$ ••••').replace(/\d+%/g,'••%'):s;
// a mesma situação traz sempre a mesma frase; quando o recado muda, a frase muda junto
const agFala=(A,r)=>{const k=r.ok?today()+A.id:r.k,l=r.ok?A.f.c:A.f.r;let h=7;for(const c of k)h=(h*31+c.charCodeAt(0))>>>0;return l[h%l.length]};
// calcula uma vez por desenho de tela; cada recado novo entra no histórico com o dia em que apareceu
function agL(){
  if(agC)return agC;let mudou=false;
  agC=AGS.map((A,i)=>{const on=!!agS.t[A.id],r=on?A.go(agOp(A)):null;if(r&&!r.ok){const j=agS.h.find(x=>x.a===A.id&&x.k===r.k);
      if(j){r.d=j.d;if(!hidden&&j.t!==agTx(r.t)){j.t=agTx(r.t);mudou=true}}else if(!hidden){let n=0;agS.h=[{a:A.id,k:r.k,t:agTx(r.t),d:r.d},...agS.h].filter(x=>x.a!==A.id||++n<=8);mudou=true}}
    return{A,i,on,r,novo:!!r&&!r.ok&&agS.li[A.id]!==r.k}});
  if(mudou)agSalva();queueMicrotask(()=>agC=null);return agC}
const agRec=()=>agL().filter(x=>x.r&&!x.r.ok).sort((a,b)=>b.novo-a.novo||a.i-b.i),agNovos=()=>loaded?agRec().filter(x=>x.novo).length:0;
const agAv=(k,c='')=>`<span class="agv ${c}" aria-hidden="true">${agArte(k)}</span>`,agIc=()=>`<span class="agi">${[...new Set([...AGS.map(a=>a.id).filter(k=>agS.t[k]),'detetive','comparar','vigia'])].slice(0,3).map(k=>agAv(k)).join('')}</span>`;
WID.agentes[3]=()=>{
  if(!Object.keys(S.tx).length)return'';const T=agL(),R=agRec(),x=R[0];if(!T.some(x=>x.on))return btn('view',`<span class="agc">${agIc()}<span class="x"><strong>Agentes</strong><small>Ninguém no time ainda</small></span></span><span class="agt">Escolha quem vai olhar por você</span>`,'w wag','data-v="agentes"');
  if(!x)return btn('view',`<span class="agc">${agAv(T.find(x=>x.on).A.id)}<span class="x"><strong>Agentes</strong><small>${pl(T.filter(x=>x.on).length,'de olho','de olho')}</small></span></span><span class="agt">Nenhum recado agora. Está tudo calmo.</span>`,'w wag','data-v="agentes"');
  return btn('xag',`<span class="agc">${agAv(x.A.id)}<span class="x"><strong>${x.A.n}</strong><small>${diaN(x.r.d)}</small></span>${x.novo?'<i class="agn"></i><span class="sr">Não lido</span>':''}</span><span class="agt">${x.r.t}</span><small class="agr">${x.A.rt(agOp(x.A))}</small>`,'w wag',`data-v="${x.A.id}"`)};
V.agentes=()=>{const R=agRec().sort((a,b)=>(b.A.id==='vigia')-(a.A.id==='vigia')), // saldo faltando fica em cima mesmo depois de lido
  T=agL(),D=T.filter(x=>x.on),F=T.filter(x=>!x.on),card=({A,on})=>btn('xag',`<span class="aga">${agArte(A.id)}${on?'':`<i class="agm0">${ic('plus')}</i>`}</span><strong>${A.n}</strong><small>${A.d}</small>`,'',`data-v="${A.id}"`);
  return`${D.length?`<section class="ags">${R.length?`<div class="ctx0">${R.map(x=>btn('xag',`${agAv(x.A.id)}<span class="x"><span class="agd"><strong>${x.A.n}</strong><small>${diaN(x.r.d)}</small></span><span class="agd"><small>${x.r.t}</small>${x.novo?'<i class="agn"></i><span class="sr">Não lido</span>':''}</span></span>`,'',`data-v="${x.A.id}"`)).join('')}</div>`:'<p class="agz">Nenhum recado agora. Quando algo aparecer, fica aqui.</p>'}</section>
  <h2 class="tit">Seu time</h2><div class="agg" id="agT">${D.map(card).join('')}</div>`:'<p class="agz">Seu time está vazio. Escolha quem vai olhar por você.</p>'}${F.length?`<h2 class="tit">${D.length?'Para o seu time':'Conheça os agentes'}</h2><div class="agg" id="agF">${F.map(card).join('')}</div>`:''}<p class="cap">Regras fixas, com contas feitas neste aparelho. Nada é enviado.</p>`};
const agBts=(A,r)=>r.bt?`<div class="agk">${r.bt.map((b,i)=>btn('xagr',b[0],i?'btn':'btn pri',`data-v="${A.id}" data-i="${i}" data-k="${esc(r.k)}"`)).join('')}</div>`:'',agCorpo=(A,r)=>`<p class="agf">${agFala(A,r)}</p>${r.ok?`<p>${r.t}</p>`:`<strong>${r.t}</strong>`}${r.h||''}${agBts(A,r)}${r.ir?btn(r.ir[1],r.ir[0]+ic('r'),'btn',r.ir[2]):''}`;
V.agente=()=>{
  const x=agL().find(x=>x.A.id===agSel)||agL()[0],{A,on,r}=x,o=agOp(A),H=agS.h.filter(h=>h.a===A.id&&!(r&&h.k===r.k)).slice(0,6);
  const topo=`<div class="aga agG">${agArte(A.id)}</div><div class="agh"><h2 class="tit">${A.n}</h2><p>${on?A.d:A.ap}</p></div>`;
  if(!on)return topo+`<section class="sec agm"><small>Um recado de exemplo</small><p>${A.ex}</p><small>${A.rt(o)}</small></section><div class="agadd">${btn('xaga','Adicionar agente','btn lgo agb')}</div>`;
  return topo+btn('xagc',ic('chat')+'Conversar','btn lgo agb')+`<section class="sec agm"><small>${r.ok?'Tudo calmo':diaN(r.d)}</small>${agCorpo(A,r)}</section>
  <div class="agp"><p>${A.tt}</p>${tri('xagp',A.op,o,A.tt)}</div>
  ${H.length?`<h2 class="dia">Recados anteriores</h2><section class="sec agq">${H.map(h=>`<p><small>${diaN(h.d)}</small>${esc(agMk(h.t))}</p>`).join('')}</section>`:''}<p class="cap">Por enquanto, os recados aparecem quando você abre o app.</p>${btn('xago','Tirar do time','btn lgo')}`};
const agLe=()=>{const x=agL().find(x=>x.A.id===agSel);if(x?.r&&!x.r.ok&&agS.li[agSel]!==x.r.k){agS.li[agSel]=x.r.k;agSalva();agC=null}};
// na conversa, o recado respondido vira texto parado, a resposta entra como fala da pessoa e o agente responde embaixo
const agPara=(id,t)=>{for(const m of CV)if(m.ag===id&&m.fx===undefined)m.fx=t};
function agMsg(m,ult){const x=agL().find(x=>x.A.id===m.ag);if(!x)return'';const{A,r}=x;return`<div class="cvr agw"><span class="agc">${agAv(A.id)}<strong>${A.n}</strong></span>${m.fx!==undefined?`<p>${esc(agMk(m.fx))}</p>`:!r?'<p>Não estou mais no seu time.</p>':agCorpo(A,r)}${ult&&r&&!r.bt?`<div class="agk">${A.q.map(q=>btn('xper',q,'btn',`data-v="${q}"`)).join('')}</div>`:''}</div>`}
async function agResp(d){
  const x=agL().find(x=>x.A.id===d.v),r=x?.r,b=r?.bt?.[+d.i];if(!b||r.k!==d.k)return render();
  const velho=agTx(r.t);if(await b[1]()==='x')return;agC=null;agSel=d.v;agSalva();agLe();
  if(view!=='conversa')return render();agPara(d.v,velho);CV.push({eu:agTx(b[0])},{ag:d.v});if(CV.length>60)CV=CV.slice(-60);cvFim()}

/* ---------- o número grande da tela conta até o valor; ao trocar de mês, sai do valor que estava ---------- */
let conV='',conN=0;
function conta(an){
  const e=document.querySelector('#main .gde>b,#main .dth>b,#main .fcab>b,.v-cats .rosc b'),m=e&&e.childElementCount===0&&/^([^\d]*)([\d.]+,\d\d)$/.exec(e.textContent);if(!m){conV=view;conN=0;return}
  const v=+m[2].replace(/\D/g,'')*(/[−-]/.test(m[1])?-1:1),de=conV===view?conN:0;conV=view;conN=v;
  if(!an||de===v||arJa||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  const fim=e.textContent,t0=performance.now(),pre=/\+/.test(m[1])?'+':'',q=t=>{if(!e.isConnected)return;const p=Math.max(0,Math.min(1,(t-t0)/1400)),s=p<.5?4*p*p*p:1-(2-2*p)**3/2;if(p>=1)return e.textContent=fim;const a=Math.round(de+(v-de)*s);e.textContent=(a>0?pre:'')+fmt(a);requestAnimationFrame(q)};
  q(t0)}

const NOVOS={voltar:voltaTela,
  xpv(d){pvN=d.v;render()},xpl(d){const l=parcSoltas().filter(x=>!d.id||x.t.id===d.id);if(l.length)commit(l.map(({t,a,of})=>['tx',t.id,parcDaqui(t,a,of)]),l.length===1?'Próximas parcelas lançadas.':`Próximas parcelas de ${l.length} compras lançadas.`)},
  xpd(d){const t=S.tx[d.id],a=+$('xpa').value,of=+$('xpo').value;if(!t)return;if(!(Number.isInteger(a)&&Number.isInteger(of)&&a>=1&&of>=2&&of<=99&&a<=of)){$('xpe').textContent='Confira: a parcela vai de 1 até o total.';return $('xpo').focus()}commit([['tx',t.id,parcDaqui(t,a,of)]],of===a?'Marcada como a última parcela.':'Próximas parcelas lançadas.')},xpvs(){smT='e';abreTela('sim')},xsm(d){smT=d.v;render()},xsn(d){sim.n=+d.v;$('simn').value=sim.n;reSim()},sim(d){sim.by=d.by||sim.by;smT='c';abreTela('sim')},
  xsem(d){semN=Math.max(0,semN+ +d.v);render();scrollTo(0,0)},xsemc(d){fil={...fil0(),p:'px',de:d.d,ate:addD(d.d,6),c:[d.k]};flt='d';abreTela('lanc')},
  xemt(d){emT=d.v;render();scrollTo(0,0)},xect(d){ecT=d.v;if(view!=='eco')view='eco';render();scrollTo(0,0)},
  xcal(d){calOn=!!d.v;calM=ymOf(today());calT='m';calD=today();render();scrollTo(0,0)},xcalm(d){calM=addM(calM,+d.v);calD=calM===ymOf(today())?today():calM+'-01';render()},xcalt(d){calT=d.v;render()},xcald(d){calD=d.d;calM=ymOf(calD);calT='d';render();scrollTo(0,0)},
  xct(d){ctT=d.v;render()},xctd(){ctDia=!ctDia;render()},xctl(d){const a=isY()?ym.slice(0,4)+'-01-01':ym+'-01',z=isY()?ym.slice(0,4)+'-12-31':dateIn(ym,31);fil={...fil0(),p:'px',de:a,ate:z,c:[d.k]};flt='d';abreTela('lanc')},
  xavok(d){avOk=[...avOk.filter(k=>k!==d.k),d.k].slice(-200);guarda('avok',JSON.stringify(avOk));render()},async xcopia(d){const m=CV[+d.v];if(!m)return;const e=document.createElement('div');e.innerHTML=cvResposta(m.q).h.replace(/<\/(p|span|small)>/g,'$& ').replace(/<\/p>/g,'\n');try{await navigator.clipboard.writeText(e.textContent.replace(/[ \u00a0]+/g,' ').replace(/ ?\n ?/g,'\n').trim());toast('Copiado.')}catch{toast('Não consegui copiar.')}},
  view(d){if(d.v==='semana'&&semN){semN=0;render()}if(d.v==='cats'){if(d.t){ctDia=d.t==='dia';ym=ymOf(today());mode='m';render()}}if(['cartoes','assin'].includes(d.v)&&calOn){calOn=false;render()}if(d.f&&(fil.p!=='m'||fil.a.length||fil.c.length||fil.o!=='rec')){fil=fil0();render()}},
  xdet(d){det={id:d.id,m:d.m};abreTela('detalhe')},xsim(d){det={id:d.id,m:d.m};abreTela('similares')},xrec:recorre,xcat:trocaCat,async xcatok(d){const o=detO(),[cat,sub]=d.v.split('|');$('mais').close();if(o)await commit([['tx',o.id,{...S.tx[o.id],cat,sub}]],'Categoria trocada.')},
  xfd(d){fdToca(d.k,d.s)},xfmais(){fdM=true;filtros()},xflim(){fd={...fil0(),t:'tudo',ym:ymOf(today()),mode:'m'};filtros()},xfapl(){const{t,ym:m,mode:o,...r}=fd;fil=r;flt=t;ym=m;mode=o;$('mais').close();render();scrollTo(0,0)},
  xmes(d){mesP=d.m;render()},xfx(d){fxT=d.v;render()},xfxp(d){fxP=d.v;render()},xgs(d){gsP=d.v;render()},
  xgc(d){const P=gsPer();fil={...fil0(),p:'px',de:P.a,ate:P.z,c:[d.k]};flt='d';mode='m';ym=ymOf(today());abreTela('lanc')},
  xag(d){if(!AGS.some(a=>a.id===d.v))return;agSel=d.v;agLe();abreTela('agente')},xago(){delete agS.t[agSel];agC=null;agSalva();render();scrollTo(0,0);toast(AGS.find(a=>a.id===agSel).n+' saiu do time.')},xaga(){agS.t[agSel]=1;agC=null;agSalva();agLe();render(true);scrollTo(0,0);toast(AGS.find(a=>a.id===agSel).n+' entrou no time.')},xagr:agResp,xagp(d){agS.op[agSel]=d.v;agC=null;agSalva();agLe();render()},xagc(){const r=agL().find(x=>x.A.id===agSel)?.r;if(!r)return;agPara(agSel,agTx(r.t));CV.push({ag:agSel});cvS='';abreTela('conversa');cvFim()},
  xsgp(){segFaz('pin')},xsgb(){segFaz('bio')},xsgo(){segFaz('tira')},xsgl(){window.seg.tranca()},xsgt(d){window.seg.tempo(d.v);render()},xbks:folhaB,xdps:dpSalva,xbka(d){bkA=bkA===+d.v?-1:+d.v;bkPinta();bkp.querySelector(`.bkm[data-v="${d.v}"]`)?.focus({preventScroll:true})},xbki(d){if(imp?.busy)return toast('Ainda estou gravando a importação anterior.');bkp.close();const k=d.t+':'+d.id;if(d.t==='c'){if(!(imp?.fat&&imp.list&&imp.dest===k))imp={dest:k,fat:1};imp.ver=invMonth(today(),S.card[d.id])}else if(!(imp?.list&&imp.dest===k))imp={dest:k};abreTela('importar')},xbkv(d){bkp.close();if(d.c){selCard=d.c;ym=d.m;mode='m'}abreTela(d.v)},xbkn(d){bkp.close();bancos(d.v)},xbke(d){open(bkT,{},d.v?{name:d.v}:undefined);if(d.v)$(bkT==='acc'?'v':'close')?.focus()},
  xconv(){cpAbre()},xcpx(){$('cmp').close()},xcps(){cpManda()},xcpc(){cvT=$('cpT').value;$('cmp').close();abreTela('conversa')},xcpm(){$('cmp').close();abreTela('conversa');cvVoz()},xper(d){cvManda(d.v)},xlimpa(){$('mais').close();cvNova();render(true);scrollTo(0,0)},xpapo(){if(!CV.some(m=>m.x&&!m.st))cvNova();abreTela('conversa')},xhis:folhaH,xhab(d){const c=cvHis().find(c=>c.em===+d.v);$('mais').close();if(!c)return;cvNova();cvId=c.em;CV=c.p.flatMap(q=>[{eu:q},{q}]);cvFim()},xhap(){guarda('papos','[]');cvId=0;folhaH()},xanx:anxAbre,xcha(d){agSel=d.v;NOVOS.xagc()},xmic(){if(cvT.trim())cvManda(cvT);else cvVoz()},xlan(d){cvLanca(+d.v)},xmud(d){cvMuda(+d.v)},xnao(d){CV[+d.v].st='Certo, não lancei.';cvFim()},xcas(d){cvCasa(+d.v,+d.k)},
  flta(d){flt=flt===d.v?'tudo':d.v;render()},fili(){fd=filAt();fdM=false;filtros()},filx(){flt='tudo';fil=fil0();q='';$('mais').close();render()},lmes(){anoP=+ym.slice(0,4);escolheMes()},lyr(d){anoP+=+d.v;escolheMes()},lmok(d){ym=d.m;if(view!=='cats')fil.p='m';mode=d.v==='y'?'y':'m';$('mais').close();render(true)},...AW,...AP,
  abac(d){abaC=d.v;render()},soc(d){soC=d.v;render()},abaf(d){abaF=d.v;render()},fotox(){try{localStorage.removeItem('foto')}catch{}render()}};

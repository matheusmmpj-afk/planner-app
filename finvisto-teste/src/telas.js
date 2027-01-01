
/* ==================== telas novas, no formato dos prints de referência ====================
   Início em quadros, Cartões, Fatura e Perfil. Os cálculos são os mesmos das telas antigas. */
Object.assign(P,{carro:'<path d="M5 17v2M19 17v2M4 17h16v-4l-2-5.500A2 2 0 0 0 16.100 6H7.900A2 2 0 0 0 6 7.500L4 13zM4 12.500h16M7.500 15h.01M16.500 15h.01"/>',cart:'<path d="M3 4h2.200l2 11h10.300l2-8H6M9 19.500h.01M16 19.500h.01"/>',garfo:'<path d="M7 3v18M4.500 3v4.500a2.500 2.500 0 0 0 5 0V3M17 21v-7M17 14c-2 0-3-1.500-3-5s1.500-6 3-6z"/>',cam:'<path d="M4 8h3l1.500-2.500h7L17 8h3v11H4zM12 16.500a3.200 3.200 0 1 0 0-6.400 3.200 3.200 0 0 0 0 6.400z"/>',scan:'<path d="M4 8.500V6.500A2.500 2.500 0 0 1 6.500 4h2M15.500 4h2A2.500 2.500 0 0 1 20 6.500v2M20 15.500v2a2.500 2.500 0 0 1-2.500 2.500h-2M8.500 20h-2A2.500 2.500 0 0 1 4 17.500v-2M8 10h8M5 13h14M8 16h8"/>',filt:'<path d="M4 7h9M17 7h3M4 12h3M11 12h9M4 17h9M17 17h3M15 5v4M9 10v4M15 15v4"/>',sai:'<path d="M7 17 17 7M9 7h8v8"/>',entra:'<path d="M17 7 7 17M15 17H7V9"/>',sino:'<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.500 2h-15zM10 20.500h4"/>'});
const ICAT={moradia:'casa',mercado:'cart',transporte:'carro',extras:'garfo',pessoais:'bag',educacao:'luz',saude:'cora',assinaturas:'tv',temporarios:'clock'};
// símbolo redondo do lançamento: ícone nas categorias de fábrica, emoji nas criadas pela pessoa
const sbo=o=>o.inv?`<span class="sb0">${ic('card')}</span>`:ICAT[o.cat]?`<span class="sb0" style="--c:var(--c${corOf(o.cat)})">${ic(ICAT[o.cat])}</span>`:o.type==='r'?`<span class="sb0" style="--c:var(--grn)">${ic('down')}</span>`:allCats()[o.cat]?cem(o.cat,o.sub):`<span class="sb0">${ic(o.type==='t'?'swap':'tag')}</span>`;
BANKS.push([/roxo/i,7],[/verde/i,3]);
const inic=(n,c)=>`<span class="bco" style="--c:var(--c${c})" aria-hidden="true">${esc([...n.replace(/^cart[ãa]o /i,'').trim()][0]?.toUpperCase()||'?')}</span>`;
const fim4=c=>cardEnd(c)?' •••• '+cardEnd(c):'';
const linhaT=(o,s)=>`<div class="ro"><button type="button" class="nm x" data-a="${o.inv?'fat':'edit'}" ${dat(o)}>${sbo(o)}<span class="x"><strong>${ttl(o)}</strong><small>${s||`${dm(o.date)} • ${esc(o.inv?'Fatura do cartão':o.type==='t'?'Transferência':catShow(o))}`}</small></span><b class="vlr ${o.val<0||o.type==='r'?'grn':''}">${o.type==='r'?'+'+fmt(o.val):o.val<0?'+'+fmt(-o.val):fmt(o.val)}</b></button></div>`;
const dLonga=d=>`${+d.slice(8)} de ${cap1(mLow(d))}`;

/* ---------- caminho de volta: cada tela sabe de onde veio ---------- */
let pilha=['inicio'];
const marcaPilha=()=>{const i=pilha.indexOf(view);if(view==='inicio')pilha=['inicio'];else if(i>=0)pilha.length=i+1;else pilha.push(view)};
const voltaTela=()=>{marcaPilha();view=pilha.at(-2)||'inicio';go()};

/* ---------- topo e barra de baixo ---------- */
const foto=()=>{try{const f=localStorage.getItem('foto');return/^data:image\/jpeg;base64,[\w+/=]+$/.test(f||'')?f:''}catch{return''}};
const rosto=()=>{const n=window.meuNome?.()?.trim(),f=foto();return f?`<img src="${f}" alt="">`:n?esc([...n][0].toUpperCase()):ic('pen')};
const TIT={fatura:'Fatura',perfil:'Perfil',cats:'Gastos por categoria'};
function shell(){
  marcaPilha();const c=recolhido(),b=document.body.classList,ini=view==='inicio',n=NAV.find(x=>x[0]===atual()),barra=['inicio','lanc','cartoes','fatura','avisos'].includes(view);
  const t=view==='importar'?imp?.fat?'Importar fatura':'Importar arquivo':TIT[view]||n?.[1]||'';
  b.toggle('col',c);b.toggle('pini',ini);b.toggle('cbar',barra);b.toggle('semt',['cartoes','fatura','perfil','lanc'].includes(view));b.toggle('vlan',view==='lanc');
  $('side').innerHTML=`<div class="in">${logo()}${navs()}</div>${btn('col',`<i>${ic('l')}</i>`,'edge',`aria-label="${c?'Expandir':'Recolher'} menu"`)}`;
  $('hd').innerHTML=`${ini?btn('view',rosto(),'ib av','data-v="perfil" aria-label="Seu perfil"'):view==='lanc'?'':btn('voltar',ic('back'),'ib','id="volt" aria-label="Voltar"')}<div><h1 id="ttl">${t}</h1></div>${btn('hide',ic(hidden?'eyeo':'eye'),'ib',`id="hide" aria-pressed="${hidden}" aria-label="Esconder valores"`)}${ini&&corAcc().length?btn('view',bolas(corAcc())+ic('r'),'ib cts','data-v="contas" aria-label="Ver suas contas"'):''}${view==='lanc'?btn('lmes',(isY()?ym.slice(0,4):cap1(mShort(ym))+' '+ym.slice(0,4))+ic('abaixo'),'ib mesb',`aria-label="Mudar o período: ${isY()?'ano de '+ym.slice(0,4):mY(ym)}"`):''}${btn('theme',ic(escuro()?'sun':'moon'),'ib dsk',`id="tema" aria-label="Usar tema ${escuro()?'claro':'escuro'}"`)}${btn('new',ic('plus'),'ib on dsk',`id="add" aria-label="Novo lançamento" ${loaded?'':'hidden'}`)}`;
  const fx=['lanc','avisos'].includes(view)?view:'inicio',m=(v,i,t)=>btn('view',ic(i),v===fx?'fixo':'',`data-v="${v}" ${v==='lanc'?'data-f="tudo"':''} aria-label="${t}" title="${t}" ${view===v?'aria-current="page"':''}`);
  $('bn').innerHTML=barra?`<div class="b1">${btn('impf',ic('scan'),'','aria-label="Importar fatura"')}${btn('voz','Fale ou escreva um gasto','',`id="vozB" ${loaded?'':'disabled'}`)}</div><div class="b0">${m('inicio','casa','Início')}${m('lanc','troca','Lançamentos')}${m('avisos','sino','Avisos')}</div>${btn('new',ic('plus'),'b2',`aria-label="Novo lançamento" ${loaded?'':'disabled'}`)}`:'';encolhe()}
// no topo da página, a barra fica sobre o menu; ao rolar, tudo vira uma linha só
const encolhe=()=>{const y=scrollY>60;document.body.classList.toggle('curto',y);document.querySelectorAll('.b0 button:not(.fixo)').forEach(b=>b.tabIndex=y?-1:0)};
addEventListener('scroll',encolhe,{passive:true});

/* ---------- Início: quadros que a pessoa escolhe e ordena ---------- */
const abasIni=()=>`<div class="qab" role="group" aria-label="Ir para">${[['contas','Contas'],['cartoes','Cartões'],['invest','Investimentos']].map(([v,t],i)=>btn('view',t,i?'':'lig',`data-v="${v}"`)).join('')}</div>`;
// [nome, meio quadro, começa ligado, o que abre, conteúdo]
const WID={
faturas:['Faturas dos cartões',0,1,()=>{
  const td=today(),cs=live('card');if(!cs.length)return`<div class="w">${wt('Cartões')}<p class="wv0">Nenhum cartão cadastrado.</p>${btn('card','Cadastrar cartão','btn')}</div>`;
  return`<div class="w wfat"><div class="desl" tabindex="0" role="group" aria-label="Seus cartões">${cs.map(c=>{const m=invMonth(td,c),v=invPaid(c.id,m)?0:invTotal(c.id,m)-invPago(c.id,m);return`<button type="button" class="wcar" style="--c:var(--c${bankC(c)})" data-a="fat" data-c="${esc(c.id)}" data-m="${m}"><span class="faixa"><strong>${esc(cardName(c))}</strong><span>${cardEnd(c)?'•••• '+cardEnd(c):''}</span></span><small>Fatura de ${mLow(m)}</small><b class="wv">${fmt(v)}</b><small>Vence em ${dLonga(dueDate(c,m))}</small></button>`}).join('')}</div>${cs.length>1?`<div class="pts" aria-hidden="true">${cs.map((_,i)=>`<i class="${i?'':'on'}"></i>`).join('')}</div>`:''}</div>`}],
saldo:['Saldo em contas',0,1,()=>{
  const l=live('acc').map(a=>({a,v:bal(a)})).sort((x,y)=>y.v-x.v),T=sum(l,x=>x.v),pos=sum(l,x=>Math.max(0,x.v)),pc=pos>0&&l.every(x=>x.v>=0);
  return wa('contas',wt('Saldo em contas',1)+`<b class="wv ${T<0&&!hidden?'red':''}">${fmt(T)}</b>${pos>0?partes(l.map(x=>[Math.max(0,x.v),`var(--c${bankC(x.a)})`])):''}${l.slice(0,4).map(x=>`<span class="wl">${inic(accName(x.a),bankC(x.a))}<span class="x"><strong>${esc(accName(x.a))}</strong></span><span class="wr"><strong class="${x.v<0&&!hidden?'red':''}">${fmt(x.v)}</strong>${pc&&!hidden?`<small>${pctOf(x.v,pos)}</small>`:''}</span></span>`).join('')||'<span class="wv0">Nenhuma conta cadastrada.</span>'}`)}],
vence:['Vencem em breve',0,1,()=>{
  const td=today(),ate=addD(td,7),L=pend(ymOf(ate)).filter(o=>o.type==='d'&&o.val>0&&o.date<=ate),at=L.filter(o=>o.date<td),q=d=>d<td?'Atrasada':d===td?'Hoje':d===addD(td,1)?'Amanhã':'Em '+pl(days(td,d),'dia','dias');
  return`<div class="w">${btn('view',wt('Vencem em breve',1),'wtb','data-v="lanc" data-f="p"')}${L.length?`${at.length?`<p class="wat">${ic('al')}${pl(at.length,'conta atrasada','contas atrasadas')}, ${fmt(sum(at,o=>o.val))}</p>`:''}${L.slice(0,3).map(o=>linhaT(o,`<span class="${o.date<td?'red':''}">${q(o.date)}</span> • ${dm(o.date)}`)).join('')}${L.length>3?`<small class="wm">E mais ${L.length-3} até ${dm(ate)}</small>`:''}`:'<small class="wm">Nada vence nos próximos 7 dias.</small>'}</div>`}],
fluxo:['Fluxo de caixa',0,1,()=>{
  const t=totals(ymOf(today())),mx=Math.max(t.rp,t.dp,1),f=t.rp-t.dp,l=(n,v,c)=>`<span class="wf"><strong>${n}</strong><b class="${c==='red'&&v?'red':''}">${fmt(v)}</b></span>${bar(v,mx,`var(--${c})`)}`;
  return wa('lanc',wt('Fluxo de caixa nas contas • este mês',1)+l('Entrada',t.rp,'grn')+l('Saída',t.dp,'red')+`<span class="wf fim"><strong>Fluxo de caixa</strong><b class="${f<0&&!hidden?'red':''}">${fmt(f)}</b></span>`,'data-f="tudo"')}],
limite:['Limite usado',0,1,()=>{
  const L=live('card').filter(c=>c.limit),T=sum(L,c=>c.limit),U=sum(L,usedOf);if(!T)return'';
  return wa('cartoes',wt('Limite usado',1)+`<b class="wv">${fmt(U)}</b><span class="wesp"></span>${bar(U,T,`var(--${U>T?'red':'ora'})`)}<span class="w2"><small>${U>T?'Passou: '+fmt(U-T):'Disp.: '+fmt(T-U)}</small><small>Total: ${fmt(T)}</small></span>`,'data-t="l"')}],
parc:['Parcelamentos',1,1,()=>{const I=installments();return wa('cartoes',`<span class="wtp"><span class="sb0" style="--c:var(--ora)">${ic('card')}</span>${ic('r')}</span><small>Parcelamentos</small><b class="wn">${hidden?'••':I.list.length}</b><small>Em andamento</small>`,'data-t="p"')}],
atual:['Fatura atual',1,1,()=>{
  const c=live('card')[0];if(!c)return'';const m=invMonth(today(),c),v=invPaid(c.id,m)?0:invTotal(c.id,m)-invPago(c.id,m);
  return`<button type="button" class="w" data-a="fat" data-c="${esc(c.id)}" data-m="${m}"><span class="wtp">${inic(cardName(c),bankC(c))}<strong class="x">${cardEnd(c)?'•••• '+cardEnd(c):''}</strong>${ic('r')}</span><small>Fatura atual</small><b class="wn">${fmt(v)}</b><small>Vence ${dLonga(dueDate(c,m))}</small></button>`}],
gastos:['Gastos do mês',0,1,()=>{
  const m=ymOf(today()),D=mesmoDia(),q=D.b>0?Math.round((D.a-D.b)/D.b*100):0;
  return wa('cats',wt('Gastos do dia a dia • este mês',1)+`<b class="wv">${fmt(D.a)}</b><small>${D.b>0&&!hidden&&q?`<span class="${q>0?'red':'grn'}">${q>0?'↑':'↓'} ${Math.abs(q)}%</span> sobre ${mLow(addM(m,-1))} até o mesmo dia`:'Sem contas fixas nem parcelas antigas'}</small>${linhaG(m)||'<span class="wesp"></span>'}`)}],
ult:['Transações recentes',0,1,()=>{
  const td=today(),c=ymOf(td),L=[addM(c,-1),c].flatMap(m=>items(m).filter(o=>!o.inv&&o.paid)).concat(Object.values(S.tx).filter(t=>t.card&&!t.rep).map(t=>occ(t,t.im)).filter(Boolean)).filter(o=>o.date<=td).sort(novos).slice(0,5);
  return`<div class="w">${btn('view',wt('Transações recentes',1),'wtb','data-v="lanc" data-f="tudo"')}${L.map(o=>linhaT(o)).join('')||'<p class="wv0 meio">Sem transações recentes</p>'}</div>`}],
cat:['Gastos por categoria',1,1,()=>{
  const l=byCat(month(ymOf(today()))),T=sum(l,x=>x[1]);
  return wa('cats',`<span class="wtp"><span></span>${ic('r')}</span>${partes(l.length?l.map(([k,v])=>[v,k?`var(--c${corOf(k)})`:'var(--fline)']):[])}<small class="desce">Gastos • este mês</small><b class="wn">${fmt(T)}</b>`)}],
assin:['Assinaturas',1,1,()=>{const L=asL();return wa('assin',`<span class="wtp"><span class="pilh">${L.slice(0,3).map(x=>inic(x.o.desc,hue(x.r))).join('')}</span>${ic('r')}</span><small class="desce">Assinaturas</small><b class="wn">${fmt(sum(L,x=>x.mes))}</b><small>${L.length?pl(L.length,'assinatura','assinaturas'):'Nenhuma'}</small>`)}],
inv:['Investimentos',0,0,()=>{const l=iok()?invs():[],T=sum(l,x=>x.val||0);return wa('invest',wt('Investimentos',1)+`<b class="wv">${fmt(T)}</b>${T>0?partes(l.map(x=>[x.val||0,`var(--c${corDe(x)})`])):''}${l.slice(0,3).map(x=>`<span class="wl">${inic(x.name,corDe(x))}<span class="x"><strong>${esc(x.name)}</strong></span><span class="wr"><strong>${fmt(x.val||0)}</strong></span></span>`).join('')||'<span class="wv0">Nenhum investimento anotado.</span>'}`)}]};
const wt=(t,r)=>`<span class="wt">${t}${r?ic('r'):''}</span>`,wa=(v,h,d='')=>btn('view',h,'w',`data-v="${v}" ${d}`);
const partes=l=>{const T=sum(l,x=>x[0]);return`<span class="parts" aria-hidden="true">${T>0?l.filter(x=>x[0]>0).map(([v,c])=>`<i style="--c:${c};--w:${v/T*100}%"></i>`).join(''):''}</span>`};
let wid={o:[],x:{}};try{const w=JSON.parse(localStorage.getItem('quadros'));if(Array.isArray(w?.o)&&w.x)wid=w}catch{}
const widL=()=>{const k=Object.keys(WID),o=wid.o.filter((x,i,a)=>k.includes(x)&&a.indexOf(x)===i);k.forEach((x,i)=>{if(!o.includes(x))o.splice(wid.o.length?o.length:i,0,x)});return o},widOn=k=>wid.x[k]??!!WID[k][2];
function widsIni(){
  const L=widL().filter(widOn).map(k=>[k,WID[k][1],WID[k][3]()]).filter(x=>x[2]);
  // meio quadro sem par ocupa a linha inteira
  let par=0;const H=L.map(([k,m,h],i)=>{let c='';if(m){if(par)par=0;else if(L[i+1]?.[1])par=1;else c=' so'}return`<div class="wc${m?' m':''}${c}" data-w="${k}">${h}</div>`});
  return`<div class="wids">${H.join('')}</div>`}
function editaWid(foco){
  const o=widL();janela('Quadros do Início',`<p class="mut">Escolha o que aparece e em que ordem. Fica guardado neste aparelho.</p><div class="wed">${o.map((k,i)=>`<div><label><input type="checkbox" data-wid="${k}" ${widOn(k)?'checked':''}><span>${WID[k][0]}</span></label>${btn('widm',ic('up2'),'ib',`data-id="${k}" data-v="-1" aria-label="Subir ${WID[k][0]}" ${i?'':'disabled'}`)}${btn('widm',ic('d'),'ib',`data-id="${k}" data-v="1" aria-label="Descer ${WID[k][0]}" ${i<o.length-1?'':'disabled'}`)}</div>`).join('')}</div>`);
  if(foco)document.querySelector(foco)?.focus()}
P.up2='<path d="m6 15 6-6 6 6"/>';
V.inicio=()=>{const novo=!Object.keys(S.tx).length;return abasIni()+sauda()+vozFeito()+(novo?steps(live('acc'),live('card')):'')+widsIni()+`<div class="wmais">${btn('wedit',ic('plus')+'Editar quadros','btn')}</div>`};
V.cats=()=>period()+grupos(month(ym),0);

/* ---------- Lançamentos: do mais novo para o mais antigo, por dia ---------- */
let fil={a:'',c:''},anoP=0;
const nFil=()=>(flt!=='tudo')+!!fil.a+!!fil.c,dCurta=d=>`${+d.slice(8)} de ${mShort(d)}`;
const diaN=d=>{const t=today(),n=days(d,t);return n===0?'Hoje':n===1?'Ontem':n>1&&n<=7?SEM[diaSem(d)]+(/^(S.b|Dom)/.test(SEM[diaSem(d)])?'':'-feira'):dCurta(d)+(d.slice(0,4)===t.slice(0,4)?'':' de '+d.slice(0,4))};
function linhaA(o){
  const c=o.inv?S.card[o.id]:S.card[o.card],a=c||S.acc[o.acc],ab=!o.paid&&!o.card,at=ab&&o.date<today(),v=o.type==='t'?0:o.type==='r'?o.val:-o.val;
  return`<div class="ro at"><button type="button" class="nm x" data-a="${o.inv?'fat':'edit'}" ${dat(o)}><span class="sbb">${sbo(o)}${a?inic(c?cardName(c):accName(a),bankC(a)):''}</span><span class="x"><strong>${ttl(o)}</strong><small>${dCurta(o.date)} • ${esc(o.inv?'Fatura do cartão':o.type==='t'?'Transferência':catShow(o))}</small><small>${esc(o.inv?cardName(c):onde(o))}${ab?` • <span class="${at?'red':'ora'}">${at?'Atrasado':o.type==='r'?'A receber':'Em aberto'}</span>`:''}${o.inv&&o.pago&&!o.paid?', já pagou '+fmt(o.pago):''}</small></span></button><span class="vla"><b class="${v>0?'grn':v<0?'red':''}">${o.est?'≈ ':''}${o.type==='t'?fmt(o.val):signed(v)}</b>${ab?btn('pay',o.type==='r'?'Receber':o.type==='t'?'Feita':'Pagar','pgb',`${dat(o)} aria-pressed="false" aria-label="${o.type==='r'?'Marcar como recebido':'Marcar como pago'}: ${esc(o.desc)}"`):''}</span></div>`}
function lista(){
  const k=plainTxt(q.trim()),ms=per(),td=today(),acha=o=>!k||plainTxt(o.desc+' '+(o.inv?'':catShow(o))+' '+(o.note||'')+' '+plain(Math.abs(o.val))+' '+fmtN(Math.abs(o.val))).includes(k);
  // com busca, categoria ou cartão escolhido, as compras aparecem uma a uma no lugar da fatura, para nada contar duas vezes
  const um=k||fil.c||flt==='c'||S.card[fil.a];let l=flt==='p'?pend(ms.at(-1)):ms.flatMap(m=>um?month(m):items(m));
  if(flt==='c')l=l.filter(o=>o.card);else if(/^[rdt]$/.test(flt))l=l.filter(o=>o.type===flt);
  if(fil.a)l=l.filter(o=>o.inv?o.id===fil.a||invDe(o.id,o.m,fil.a)>0:(o.card||o.acc)===fil.a||o.to===fil.a);
  if(fil.c)l=l.filter(o=>!o.inv&&o.type!=='t'&&(allCats()[o.cat]?o.cat:'-')===fil.c);l=l.filter(acha);
  const E=sum(l,o=>o.type==='r'?o.val:0),D=sum(l,o=>o.type==='d'?o.val:0),tem=k||nFil();
  const topo=`<p class="atr">${pl(l.length,'resultado','resultados')} em ${isY()?ym.slice(0,4):mLow(ym)}</p><div class="att"><div><i class="grn">${ic('entra')}</i><span><small>Total entradas</small><b>${fmt(E)}</b></span></div><div><i class="red">${ic('sai')}</i><span><small>Total saídas</small><b>${fmt(D)}</b></span></div></div>`;
  if(!l.length)return topo+vaz(k?'find':'list',tem?'Nada encontrado com esse filtro.':'Nenhum lançamento neste período.',tem?btn('filx','Limpar filtros','btn'):btn('new','Novo lançamento','btn pri'));
  const dias=x=>{let d='',h='';for(const o of x){if(o.date!==d){d=o.date;h+=`<h2 class="dia">${diaN(d)}</h2>`}h+=linhaA(o)}return h},cedo=(a,b)=>a.date<b.date?-1:a.date>b.date?1:0;
  if(flt==='p')return topo+dias(l.sort(cedo));
  const F=l.filter(o=>o.date>td).sort(cedo),A=l.filter(o=>o.date<=td).sort(novos),corta=A.length>200&&!k;
  return topo+(F.length?A.length?`<details class="prox" data-k="prox"><summary><strong>Próximos</strong><span>${pl(F.length,'lançamento','lançamentos')}</span>${ic('d','cv1')}</summary>${dias(F)}</details>`:dias(F):'')+dias(corta?A.slice(0,200):A)+(corta?'<p class="cap">Mostrando os 200 mais recentes. A busca procura em todo o período.</p>':'')}
V.lanc=()=>`<h2 class="tit">Lançamentos</h2><label class="bsc">${ic('find')}<span class="sr">Buscar por descrição, categoria ou valor</span><input id="q" type="search" autocomplete="off" placeholder="Buscar" value="${esc(q)}"></label>
  <div class="qab">${btn('fili',ic('filt')+'Filtros'+(nFil()?` (${nFil()})`:''),nFil()?'lig':'','aria-haspopup="dialog"')}${[['r','Entradas'],['d','Saídas'],['p','Em aberto'],['c','No cartão'],['t','Transferências']].map(([k,t])=>btn('flta',t,'',`data-v="${k}" aria-pressed="${flt===k}"`)).join('')}</div>
  ${semCat().length?btn('cls',`<span class="sb0">${ic('tag')}</span><span class="x"><strong>Classificar ${semCat().length} sem categoria</strong><small>Junta os parecidos em uma lista só</small></span>${ic('r')}`,'k avl'):''}<div id="list">${lista()}</div>`;
function filtros(){
  const sel=(i,t,v,l)=>`<label>${t}<select id="${i}">${l.map(([k,n])=>`<option value="${esc(k)}" ${k===v?'selected':''}>${esc(n)}</option>`).join('')}</select></label>`;
  janela('Filtros',`<div class="filg">${sel('flT','Tipo',flt,FLT)}${sel('flA','Conta ou cartão',fil.a,[['','Todos'],...live('acc').map(a=>[a.id,accName(a)]),...live('card').map(c=>[c.id,c.name])])}${sel('flC','Categoria',fil.c,[['','Todas'],...cats('d').concat(cats('r')).map(c=>[c.id,c.name]),['-','Sem categoria']])}</div><div class="fa">${btn('filx','Limpar','btn')}${btn('xmais','Ver resultados','btn pri')}</div>`)}
function escolheMes(){
  janela('Período',`<div class="mpk"><div>${btn('lyr',ic('l'),'ib',`data-v="-1" aria-label="${anoP-1}"`)}<strong>${anoP}</strong>${btn('lyr',ic('r'),'ib',`data-v="1" aria-label="${anoP+1}"`)}</div><div class="gm">${MES.map((x,i)=>{const m=anoP+'-'+p2(i+1);return btn('lmok',x.slice(0,3),'',`data-m="${m}" aria-label="${x} de ${anoP}" aria-pressed="${m===ym&&!isY()}"`)}).join('')}</div>${btn('lmok','Ano de '+anoP+' inteiro','btn',`data-m="${anoP}-${ym.slice(5)}" data-v="y"`)}</div>`)}

/* ---------- Cartões: Faturas, Parcelas e Limites ---------- */
let abaC='f',soC='';
const sitF=(c,m)=>{const t=invTotal(c.id,m),a=invMonth(today(),c);return invPaid(c.id,m)?['Paga','grn']:t>0&&dueDate(c,m)<today()?['Vencida','red']:m>a?['Futura','mut']:m===a?['Aberta','ora']:t?['Fechada','ora']:['Sem compras','mut']};
function barrasM(M,sel,nome){ // [mês, valor]; sel: o mês escolhido, ou nada quando não dá para tocar
  const mx=Math.max(1,...M.map(x=>x[1])),h=([m,v])=>`<i style="--h:${hidden?50:Math.max(0,v)/mx*100}%"></i><span>${mShort(m).toUpperCase()}/${m.slice(2,4)}</span>`;
  return`<div class="bms rol" role="group" aria-label="${nome}">${M.map(x=>sel?btn('mon',h(x),'',`data-m="${x[0]}" aria-pressed="${x[0]===sel}" aria-label="${mY(x[0])}, ${fmt(x[1])}"`):`<div role="img" aria-label="${mY(x[0])}, ${fmt(x[1])}">${h(x)}</div>`).join('')}</div>`}
V.cartoes=()=>{
  const cs=live('card'),td=today();if(!cs.length)return`<section class="sec">${vaz('card','Nenhum cartão ainda. Com os dias de fechamento e vencimento, cada compra cai sozinha na fatura certa.',btn('card','Cadastrar cartão','btn pri'))}</section>`;
  if(soC&&!cs.some(c=>c.id===soC))soC='';const L=soC?cs.filter(c=>c.id===soC):cs;
  const abas=`<div class="tri" role="group" aria-label="Ver">${[['f','Faturas'],['p','Parcelas'],['l','Limites']].map(([k,t])=>btn('abac',t,'',`data-v="${k}" aria-pressed="${abaC===k}"`)).join('')}</div>`;
  const quais=cs.length>1?`<div class="qab">${btn('soc',ic('card')+'Todos os cartões','',`data-v="" aria-pressed="${!soC}"`)}${cs.map(c=>btn('soc',inic(cardName(c),bankC(c))+(cardEnd(c)?'•••• '+cardEnd(c):esc(cardName(c))),'',`data-v="${esc(c.id)}" aria-pressed="${soC===c.id}" aria-label="${esc(c.name)}"`)).join('')}</div>`:'';
  const novo=`<div class="wmais">${btn('card',ic('plus')+'Novo cartão','btn')}</div>`,topo=(t,v,s='')=>`<div class="gde"><span>${t}</span><b style="--n:${ems(fmt(v))}">${fmt(v)}</b>${s?`<small>${s}</small>`:''}</div>`;
  const lim=c=>{const u=usedOf(c);return c.limit?`<span class="clm"><small>Limite</small>${bar(u,c.limit,u>c.limit?'var(--red)':`var(--c${bankC(c)})`)}<span class="w2"><small>Usado: ${fmt(u)}</small><small>Total: ${fmt(c.limit)}</small></span></span>`:'<span class="clm"><small>Sem limite cadastrado</small></span>'};
  const cab=c=>`<span class="cct">${inic(cardName(c),bankC(c))}<strong class="x">${esc(cardName(c))}${fim4(c)}</strong>${ic('r')}</span>`;
  if(abaC==='p'){
    const I=installments(),l=I.list.filter(x=>soC?x.t.card===soC:1),M=I.months.map(([m])=>[m,0]),g=Object.fromEntries(M.map((x,i)=>[x[0],i])),cur=ymOf(td);
    for(const{t}of l)for(let i=0;i<t.n;i++){const o=occ(t,addM(t.card?t.im:ymOf(t.date),i));if(o&&!o.paid){const k=g[o.m<cur?cur:o.m];if(k!==undefined)M[k][1]+=o.val}}
    return abas+topo('Falta pagar em parcelas',sum(l,x=>x.left),l.length?pl(l.length,'parcelamento em andamento','parcelamentos em andamento'):'')+(l.length?barrasM(M,'','Parcelas por mês'):'')+quais+`<section class="sec lim0">${l.map(({t,left,n,end})=>`<div class="ro"><span class="nm x">${sbo(t)}<span class="x"><strong>${esc(t.desc)}</strong><small>${n===1?'Falta 1':'Faltam '+n} de ${fmt(t.val)} • até ${mShort(end)}/${end.slice(2,4)}</small></span><b class="vlr">${fmt(left)}</b></span></div>`).join('')||'<p class="empty">Nenhuma parcela em aberto.</p>'}</section>`}
  if(abaC==='l'){
    const C=L.filter(c=>c.limit),T=sum(C,c=>c.limit),U=sum(C,usedOf);
    return abas+topo(U>T?'Acima do limite':'Limite disponível',Math.abs(T-U),`${fmt(U)} usados de ${fmt(T)}`)+quais+L.map(c=>btn('card',cab(c)+lim(c),'sec ccb',`data-id="${esc(c.id)}" style="--c:var(--c${bankC(c)})"`)).join('')+novo}
  const v=m=>sum(L,c=>invTotal(c.id,m)),hj=Math.max(...cs.map(c=>num(invMonth(td,c)))),a=Math.min(hj-7,num(ym)),z=Math.max(hj+4,num(ym)),M=[...Array(z-a+1).keys()].map(i=>toYm(a+i)).map(m=>[m,v(m)]);
  return abas+topo('Total em faturas em '+mLow(ym),v(ym))+barrasM(M,ym,'Mês da fatura')+quais+L.map(c=>{const[s,k]=sitF(c,ym);return`<button type="button" class="sec ccb" style="--c:var(--c${bankC(c)})" data-a="fat" data-c="${esc(c.id)}" data-m="${ym}">${cab(c)}<span class="ccv"><b>${fmt(invTotal(c.id,ym))}</b><span class="slo ${k}">${s}</span></span>${lim(c)}</button>`}).join('')+novo};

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
  return`<div class="fcab">${inic(cardName(c),bankC(c))}<span>${esc(cardName(c))}${fim4(c)}</span><b style="--n:${ems(fmt(tot))}">${fmt(tot)}</b><small>Vencimento ${dLonga(du)}, ${du.slice(0,4)}</small></div>${impFeito(c)}
  <section class="sec fres"><div class="frt"><div><small>Fatura</small><strong>${mY(ym)}</strong></div>${btn('mon',ic('l'),'ib',`data-m="${addM(ym,-1)}" aria-label="Fatura anterior"`)}${btn('mon',ic('r'),'ib',`data-m="${addM(ym,1)}" aria-label="Próxima fatura"`)}<span class="slo ${k}">${s}</span></div>${partes(R.slice(0,3).map(x=>[x[1],`var(${x[2]})`]))}
  ${R.map(([n,v,c])=>`<div class="frl"><i style="--c:var(${c})"></i><span>${n}</span><b class="${v<0?'grn':''}">${v<0?'+'+fmt(-v):fmt(v)}</b></div>`).join('')}${parte?`<div class="frl"><i></i><span>Já pago</span><b>${fmt(pago)}</b></div><div class="frl"><i></i><span>Falta pagar</span><b class="ora">${fmt(tot-pago)}</b></div>`:''}</section>
  <div class="facs">${tot||paid?`<button type="button" class="btn ${paid?'':'pri'}" data-a="pay" data-c="${esc(c.id)}" data-m="${ym}">${paid?'Desfazer pagamento':parte?'Pagar o que falta':'Pagar fatura'}</button>`:''}${parte?btn('pay','Desfazer pagamento','btn',`data-c="${esc(c.id)}" data-m="${ym}" data-v="x"`):''}${btn('impf','Importar','btn',`data-id="${esc(c.id)}" aria-label="Importar fatura"`)}${btn('card','Editar','btn',`data-id="${esc(c.id)}" aria-label="Editar cartão"`)}</div>
  ${IV&&(parte||pago!==tot||IV.mais)?`<p class="cap">${invPgs(IV).map(p=>`Pago ${fmt(p.val)} em ${dm(p.on||du)}${S.acc[p.acc]?', '+esc(accName(S.acc[p.acc])):''}`).join('<br>')}${pago>tot?`<br>São ${fmt(pago-tot)} a mais que a soma das compras.`:''}</p>${pago!==tot?btn('pay',`Na verdade paguei ${fmt(tot)}`,'lk',`data-c="${esc(c.id)}" data-m="${ym}" data-v="tot"`):''}`:''}
  <div class="tri q4" role="group" aria-label="Mostrar">${FAB.map(([k,n])=>btn('abaf',n,'',`data-v="${k}" aria-pressed="${abaF===k}"`)).join('')}</div>
  <label class="bsc">${ic('find')}<span class="sr">Buscar na fatura</span><input id="fq" type="search" autocomplete="off" placeholder="Buscar" value="${esc(qF)}"></label><div class="lst flst" id="flst">${fatLista()}</div>`};

/* ---------- Perfil ---------- */
V.perfil=()=>{
  const n=window.meuNome?.()||'',g=(t,l)=>`<h2 class="pft">${t}</h2><section class="sec pfg">${l.map(([v,i,x,a])=>btn(a||'view',ic(i)+`<span class="x">${x}</span>`+ic('r'),'',`data-v="${v}"`)).join('')}</section>`,q=(v,i,a,b)=>btn('view',ic(i)+`<strong>${a}</strong><small>${b}</small>`,'sec',`data-v="${v}"`);
  return`<div class="pfc"><label class="pfo" aria-label="Escolher foto"><span>${rosto()}</span><i>${ic('cam')}</i><input type="file" id="pff" accept="image/*" class="sr"></label>${btn('nome',n?esc(n):'Colocar meu nome','pfn','aria-label="Mudar nome"')}${foto()?btn('fotox','Tirar foto','lk'):''}</div>
  <div class="pfq">${q('contas','bank',pl(live('acc').length,'conta','contas'),'Saldos')}${q('cartoes','card',pl(live('card').length,'cartão','cartões'),'Faturas e limites')}</div>
  ${g('Dinheiro',[['lanc','troca','Lançamentos'],['invest','up','Investimentos'],['empr','juro','Empréstimos'],['assin','tv','Assinaturas']])}
  ${g('Organizar',[['cats','bars','Gastos por categoria'],['importar','file','Importar fatura ou extrato'],['','home','Quadros do Início','wedit']])}
  ${g('Preferências',[['avisos','sino','Avisos'],['ajustes','gear','Aparência, categorias e arquivos']])}`};
document.addEventListener('change',e=>{const t=e.target;
  if(t.dataset.wid){wid={o:widL(),x:{...wid.x,[t.dataset.wid]:t.checked}};guarda('quadros',JSON.stringify(wid));if(view==='inicio')render();return}
  if(/^fl[TAC]$/.test(t.id)){if(t.id==='flT')flt=t.value;else fil[t.id==='flA'?'a':'c']=t.value;return render()}
  if(t.id!=='pff'||!t.files[0])return;const u=URL.createObjectURL(t.files[0]),i=new Image;
  i.onerror=()=>{URL.revokeObjectURL(u);toast('Não consegui abrir esta imagem.')};
  i.onload=()=>{const c=document.createElement('canvas'),k=Math.min(i.width,i.height);c.width=c.height=256;c.getContext('2d').drawImage(i,(i.width-k)/2,(i.height-k)/2,k,k,0,0,256,256);URL.revokeObjectURL(u);guarda('foto',c.toDataURL('image/jpeg',.85));render();toast(foto()?'Foto salva neste aparelho.':'Não coube neste navegador.')};i.src=u});
document.addEventListener('input',e=>{if(e.target.id==='fq'){qF=e.target.value;$('flst').innerHTML=fatLista()}});
document.addEventListener('scroll',e=>{const d=e.target;if(!d.classList?.contains('desl'))return;const n=Math.round(d.scrollLeft/Math.max(1,d.scrollWidth-d.clientWidth)*(d.children.length-1));d.nextElementSibling?.querySelectorAll('i').forEach((x,i)=>x.classList.toggle('on',i===n))},true);
// botões que só existem nestas telas
const NOVOS={voltar:voltaTela,flta(d){flt=flt===d.v?'tudo':d.v;render()},fili(){filtros()},filx(){flt='tudo';fil={a:'',c:''};q='';$('mais').close();render()},lmes(){anoP=+ym.slice(0,4);escolheMes()},lyr(d){anoP+=+d.v;escolheMes()},lmok(d){ym=d.m;mode=d.v==='y'?'y':'m';$('mais').close();render(true)},wedit(){editaWid()},widm(d){const o=widL(),i=o.indexOf(d.id),j=i+ +d.v;if(j<0||j>=o.length)return;[o[i],o[j]]=[o[j],o[i]];wid={...wid,o};guarda('quadros',JSON.stringify(wid));if(view==='inicio')render();editaWid(`.wed [data-id="${d.id}"][data-v="${d.v}"]:not(:disabled),.wed [data-id="${d.id}"]:not(:disabled)`)},
  abac(d){abaC=d.v;render()},soc(d){soC=d.v;render()},abaf(d){abaF=d.v;render()},fotox(){try{localStorage.removeItem('foto')}catch{}render()}};

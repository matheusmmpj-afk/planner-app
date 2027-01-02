// Telas novas: quadros do Início, menu que encolhe, Lançamentos, Cartões, Fatura, Perfil e o caminho de volta. No teste, hoje é quinta, 24/12/2026.
(async()=>{const T=(id,date,val,cat,o={})=>({[id]:{id,type:'d',date,val,desc:id,cat,sub:'',acc:'a',paid:true,...o}}),C=(im,o={})=>({card:'c',im,acc:undefined,paid:false,...o});
const S0={acc:{a:{id:'a',name:'Banco Azul',ini:900000},b:{id:'b',name:'Carteira <b>',ini:5000}},card:{c:{id:'c',name:'Loja Roxa 1234',close:28,due:10,limit:400000},d:{id:'d',name:'Outro 9999',close:28,due:10,limit:100000}},inv:{'c_2026-12':{card:'c',m:'2026-12',acc:'a',on:'2026-12-10'}},inve:{i:{id:'i',name:'CDB',val:30000}},
tx:{...T('Salario','2026-12-05',500000,'salario',{type:'r'}),...T('Luz','2026-12-15',15000,'moradia'),...T('Agua','2026-12-20',9000,'moradia',{paid:false}),...T('Gas','2026-12-28',7000,'moradia',{paid:false}),...T('Pao','2026-12-24',1000,'mercado'),...T('Velha','2026-11-25',4000,'mercado',C('2026-12')),
 ...T('Tenis','2026-12-10',30000,'extras',C('2027-01')),...T('Devolvido','2026-12-11',-5000,'extras',C('2027-01')),...T('Netflix','2026-12-09',4000,'assinaturas',C('2027-01',{rep:'m'})),...T('Sofa','2026-12-12',20000,'extras',C('2027-01',{rep:'p',of:4,k0:1,n:4})),...T('Mesa','2026-12-12',8000,'extras',C('2027-01',{card:'d'}))}};
const{p,ok,fim}=await require('./base.js')(5147,S0,true),D=e=>p.evaluate(e=>__dentro(e),e),w=(n=180)=>p.waitForTimeout(n),t=async s=>(await p.innerText(s)).replace(/\s+/g,' '),cabe=()=>p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),clica=s=>p.evaluate(s=>document.querySelector(s).click(),s);
const tam=async(a,b)=>{await p.evaluate(()=>document.fullscreenElement&&document.exitFullscreen());await w(300);await p.setViewportSize({width:a,height:b});await w(300)};await tam(390,844);
const q=k=>t(`[data-w=${k}]`);let x=await q('saldo');
ok('saldo soma as contas',/R\$ 13\.850,00/.test(x)&&/Banco Azul R\$ 13\.800,00 100%/.test(x)&&/Carteira <b> R\$ 50,00/.test(x),x);
x=await q('faturas');ok('fatura do cartão: compras menos estorno',/Fatura de janeiro R\$ 490,00 Vence em 10 de Janeiro/.test(x),x);
x=await q('vence');ok('vencem: atrasada e próxima',/1 conta atrasada, R\$ 90,00/.test(x)&&/Agua Atrasada/.test(x)&&/Gas Em 4 dias/.test(x),x);
x=await q('fluxo');ok('fluxo: só o que entrou e saiu das contas',/Entradas R\$ 5\.000,00 Já entrou R\$ 5\.000,00/.test(x)&&/Já saiu R\$ 200,00/.test(x),x);
x=await q('limite');ok('limite usado',await D("document.querySelector('[data-w=limite] .wv').textContent===fmt(usedOf(S.card.c)+usedOf(S.card.d))")&&/Total: R\$ 5\.000,00/.test(x),x);
ok('parcelamentos e assinaturas',/Parcelamentos 1/.test(await q('parc'))&&/R\$ 40,00 1 assinatura/.test(await q('assin')),await q('assin'));
ok('Investimentos começa desligado',!await p.$('[data-w=inv]'));
// editar quadros
await p.click('[data-a=wedit]');await w();await p.click('[data-a=xwa][data-id=inv][data-v=g]');await w();await p.click('[data-w=parc]',{button:'right'});await w();await p.click('#wmn [data-a=wmr]');await w();await D("(modoW(true),0)");await p.click('[data-w=saldo] .wo');await p.click('#wmn [data-a=wmv][data-v="-1"]');await w();await D("(modoW(false),0)");
ok('liga, desliga e reordena',!!await p.$('[data-w=inv]')&&!await p.$('[data-w=parc]')&&await p.$eval('.wc',e=>e.dataset.w)==='saldo');ok('meio widget sem par fica com meia linha',await p.$eval('[data-w=atual]',e=>e.offsetWidth<e.parentElement.offsetWidth*.6));
await p.reload();await p.waitForFunction(()=>document.querySelector('#msg').hidden);await w();ok('lembra os quadros',await p.$eval('.wc',e=>e.dataset.w)==='saldo'&&!!await p.$('[data-w=inv]'));
// menu encolhe ao rolar
const cx=s=>p.$eval(s,e=>{const r=e.getBoundingClientRect();return{x:r.left,y:r.top,r:r.right,b:r.bottom,w:r.width,h:r.height}});
for(const[W,H]of[[320,658],[360,740],[390,844]]){await tam(W,H);await p.evaluate(()=>scrollTo(0,0));await w(450);let a=await cx('.b1'),m=await cx('.b0'),r=await cx('.b2');ok('no topo, barra em cima do menu, '+W,a.b<=m.y&&m.r<=r.x&&r.r<=W&&m.w>W*.6&&await cabe(),[a,m,r]);
 await p.evaluate(()=>scrollTo(0,400));await w(500);a=await cx('.b1');m=await cx('.b0');r=await cx('.b2');ok('texto da barra inteiro, '+W,await p.$eval('#vozB',e=>{const s=e.firstElementChild,r=s.getBoundingClientRect(),b=e.getBoundingClientRect();return s.scrollWidth<=s.clientWidth&&r.width>80&&r.right<=b.right&&r.left>=b.left&&/^Pergunte ou lance$/.test(s.innerText.trim())}));ok('rolado, tudo numa linha, '+W,m.r<=a.x&&a.r<=r.x&&Math.abs(a.b-r.b)<2&&m.w<60,[a,m,r]);
 await p.evaluate(()=>scrollTo(0,1e6));await w(300);ok('o fim não fica atrás do menu, '+W,await p.evaluate(()=>document.querySelector('#main .vw').getBoundingClientRect().bottom<=document.querySelector('.b1').getBoundingClientRect().top))}
await tam(390,844);await p.evaluate(()=>scrollTo(0,0));await w(450);
// Lançamentos
await p.click('.b0 [data-v=lanc]');await w();x=await t('#list');
ok('Lançamentos: totais do mês',/7 resultados em dezembro Total entradas R\$ 5\.000,00 Total saídas R\$ 360,00/.test(x)||/Total entradas R\$ 5\.000,00 Total saídas R\$ 360,00/.test(x),x.slice(0,160));
ok('por dia, do mais novo ao mais antigo',/Hoje B Pao.*Domingo B Agua.*15 de dez B Luz.*5 de dez B Salario/.test(x)&&/Próximos 1 lançamento/.test(x),x);
const soma=()=>p.$$eval('#list .vla b',l=>l.reduce((s,e)=>s+(/[−-]/.test(e.textContent)?-1:1)*+e.textContent.replace(/\D/g,''),0));ok('linhas batem com os totais',await soma()===500000-36000,await soma());
await p.click('.qab [data-v=p]');await w();x=await t('#list');ok('Em aberto',/Agua/.test(x)&&/Gas/.test(x)&&!/Pao/.test(x)&&/Filtros \(1\)/.test(await t('.qab')),x);
await p.click('.at .pgb');await w(300);ok('conta atrasada pede confirmação',await p.evaluate(()=>document.querySelector('#dlg').open));await p.click('#dlg .pri');await w(400);ok('Pagar direto da lista',await D("S.tx.Agua.paid===true")&&!/Agua/.test(await t('#list')));await p.click('.qab [data-v=p]');await w();
await p.click('[data-a=fili]');await p.click('#fdl [data-k="a:c"]');await w();await p.click('#mais [data-a=xfapl]');await w();x=await t('#list');ok('filtro por cartão mostra as compras uma a uma',/Velha/.test(x)&&!/Fatura/.test(x)&&/Total saídas R\$ 40,00/.test(x),x);
await p.click('[data-a=fili]');await p.click('[data-a=xflim]');await p.click('[data-a=xfapl]');await w();await p.fill('#q','pao');await w();ok('busca',/1 resultado /.test(await t('#list'))&&await p.evaluate(()=>document.activeElement.id)==='q');await p.fill('#q','nada disso');await w();ok('busca vazia oferece limpar',/Nada encontrado/.test(await t('#list')));await p.click('[data-a=filx]');await w();
await p.click('.mesb');await w();await p.click('#mais [data-m="2026-11"]');await w();ok('troca de mês',/Nov 2026/.test(await t('.mesb'))&&/em novembro/.test(await t('#list')));await p.click('.mesb');await w();await p.click('#mais .mpk>.btn');await w();ok('ano inteiro',/em 2026/.test(await t('#list'))&&/Pao/.test(await t('#list')));
await D("(mode='m',ym='2026-12',0)");await p.click('.b0 [data-v=inicio]');await w();
// Cartões e Fatura
await p.click('.qab [data-v=cartoes]');await w();x=await t('#main');ok('Cartões: total das faturas',/Total em faturas em janeiro R\$ 570,00/.test(x),x);ok('mês escolhido na barra',await p.getAttribute('.bms [aria-pressed=true]','data-m')==='2027-01');
await p.click('.bms [data-m="2026-12"]');await w();ok('fatura paga',/em dezembro R\$ 40,00/.test(await t('.gde'))&&/Paga/.test(await t('.ccb')));await p.click('.bms [data-m="2027-01"]');await w();
await p.click('.tri [data-v=p]');await w();x=await t('#main');ok('Parcelas',/Comprometido em janeiro R\$ 200,00 Restam R\$ 800,00 no total/.test(x)&&/Sofa 0 de 4 pagas R\$ 200,00 Pago: R\$ 0,00 Falta: R\$ 800,00 Última parcela em abril de 2027/.test(x),x);
await p.click('.tri [data-v=l]');await w();ok('Limites: disponível mais usado dá o total',await D("(()=>{const u=usedOf(S.card.c)+usedOf(S.card.d);return document.querySelector('.gde b').textContent===fmt(u)&&document.querySelector('.gde small').textContent.includes(fmt(500000-u))&&document.querySelector('.ros b').textContent===Math.round(u/5000)+'%'})()"));
await p.click('.tri [data-v=f]');await w();await p.click('.ccb');await w();x=await t('#main');
ok('Fatura: partes',/Parcelas R\$ 200,00 Transações R\$ 300,00 Assinaturas R\$ 40,00 Estornos \+R\$ 50,00/.test(x)&&/Vencimento 10 de Janeiro, 2027/.test(x)&&/Loja Roxa •••• 1234 R\$ 490,00/.test(x),x);
for(const[k,sim,nao]of[['t','Tenis','Sofa'],['p','Sofa','Tenis'],['a','Netflix','Tenis'],['e','Devolvido','Tenis']]){await p.click(`.q4 [data-v=${k}]`);await w(80);const l=await t('#flst');ok('aba da fatura '+k,l.includes(sim)&&!l.includes(nao),l)}
await p.click('.q4 [data-v=t]');await p.fill('#fq','tên');await w(80);ok('busca sem acento na fatura',/Tenis/.test(await t('#flst'))&&!/Devolvido/.test(await t('#flst')));
await p.click('.frt [data-m="2026-12"]');await w();ok('fatura anterior',/Velha|Nada/.test(await t('#flst'))&&/Dezembro de 2026/.test(await t('.frt')));
await p.goBack();await w(300);ok('voltar do Android: Fatura para Cartões',await D('view')==='cartoes');await p.goBack();await w(300);ok('e para o Início',await D('view')==='inicio');
await p.click('[data-w=atual] .w');await w();await p.click('#volt');await w();ok('Fatura aberta do Início volta ao Início',await D('view')==='inicio'&&await D('ym')==='2026-12');
// Perfil
await p.click('#hd .av');await w();await p.setInputFiles('#pff',{name:'f.png',mimeType:'image/png',buffer:await p.screenshot()});await w(600);ok('foto do perfil',await p.evaluate(()=>/^data:image\/jpeg/.test(localStorage.getItem('foto')))&&!!await p.$('.pfo img'));
await p.click('.pfg [data-v=categs]');await w();await p.click('#volt');await w();ok('volta ao Perfil',await D('view')==='perfil');await p.click('.pfg [data-v=dados]');await w();await p.click('[data-a=fotox]');await w();await p.click('#volt');await w();ok('tira a foto',!await p.$('.pfo img'));
// todas as telas, tamanhos, temas, escondido e vazio
const TELAS=['inicio','lanc','cartoes','fatura','perfil','cats','contas','invest','assin','empr','avisos','ajustes','dados','categs','copia','gastos','fluxo','detalhe','similares','conversa'];await D("(det={id:'Netflix',m:'2027-01'},CV=[{eu:'x'},{q:'quanto gastei este mês?'}],0)");
const roda=async n=>{const r=[];for(const v of TELAS){await D(`(view='${v}',render(),0)`);await w(60);if(!await cabe()||/NaN|undefined|Infinity|\[object/.test(await t('#main')))r.push(v)}ok(n,!r.length,r)};
for(const[W,H]of[[320,658],[390,844],[820,1100],[1440,900]]){await tam(W,H);for(const a of['f','p','l']){await D(`(abaC='${a}',0)`);if(a!=='f'){await D("(view='cartoes',render(),0)");await w(50);ok('Cartões '+a+' em '+W,await cabe())}}await D("(abaC='f',0)");await roda('todas as telas em '+W)}
await D("(view='lanc',go(),0)");await w();await p.click('#add');await w();ok('no computador, o + abre o formulário',await p.evaluate(()=>document.querySelector('#dlg').open));await p.keyboard.press('Escape');await w();await tam(390,844);
await D("(hidden=true,0)");for(const v of['inicio','lanc','cartoes','fatura','gastos','fluxo','contas','detalhe','similares','conversa','assin']){await D(`(view='${v}',render(),0)`);await w(60);ok('valores escondidos em '+v,!/\d,\d\d/.test(await t('#main')),(await t('#main')).match(/.{20}\d,\d\d/)?.[0])}await D("(hidden=false,0)");
await D("(root.dataset.theme='light',0)");await roda('tema claro');await D("(root.dataset.theme='dark',S.card={},S.inve={},S.acc={},S.tx={},S.inv={},0)");await roda('tudo vazio');
ok('sem erros',!p.errs.length,p.errs);await fim()})().catch(e=>{console.log('ERRO',e.message);process.exit(1)});

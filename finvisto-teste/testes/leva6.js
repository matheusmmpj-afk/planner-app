// Limites: semana, cartões e vontades. No teste, hoje é quinta, 24/12/2026; a semana vai de 21 a 27.
(async()=>{const T=(id,date,val,cat,o={})=>({[id]:{id,type:'d',date,val,desc:id,cat,sub:'',acc:'a',paid:true,...o}}),R={rep:'m',paid:undefined,ov:{'2026-10':'p','2026-11':'p','2026-12':'p'}};
const S0={acc:{a:{id:'a',name:'Caixa',ini:9000000}},card:{c:{id:'c',name:'Nubank 1234',close:28,due:10,limit:900000},d:{id:'d',name:'Itaú 9999',close:28,due:10}},inv:{},bud:{_edu:{id:'_edu',m:{},ini:'2026-12',on:'2026-12-21',v:{v1:{t:'Fone <b>',v:30000,de:'2026-12-10',d:7},v2:{t:'Bola',v:5000,de:'2026-12-23',d:3}}}},
tx:{...T('Salario','2026-10-05',500000,'salario',{type:'r',...R}),...T('Aluguel','2026-10-08',190000,'moradia',R),...T('Padaria','2026-12-22',20000,'mercado'),...T('Uber','2026-12-23',5000,'transporte',{card:'c',im:'2027-01',acc:undefined,paid:false}),...T('Antes','2026-12-15',999,'mercado'),...T('Depois','2026-12-26',777,'mercado')}};
const{p,ok,fim}=await require('./base.js')(5151,S0,true),D=e=>p.evaluate(e=>__dentro(e),e),w=(n=180)=>p.waitForTimeout(n),t=async s=>(await p.innerText(s)).replace(/\s+/g,' ');p.setDefaultTimeout(2500);
await p.setViewportSize({width:390,height:844});await w();const vai=async(v,e)=>{await D(`(${e?`edt='${e}',`:''}NOVOS.view({v:'${v}'}),view='${v}',render(),0)`);await w(90)},f=v=>D(`fmt(${v}).replace(/\\s/g,' ')`);let x;
// renda 5.000 menos aluguel 1.900 = 3.100 no mês; 100 por dia, 700 na semana
ok('limite confere com a conta à mão',await D('efSem().lim')===70000&&await D('efSem().g')===25000,[await D('efSem().lim'),await D('efSem().g')]);
ok('quadro no Início',/Limite da semana R\$ 450,00 para gastar até domingo Gasto: R\$ 250,00 Limite: R\$ 700,00/.test(await t('#main')),await t('#main'));await p.click('.w[data-a=edt]');await w();x=await t('#main');
ok('abre Limites na Semana',await D('view+edt')==='edulim'&&/R\$ 450,00 ainda cabem nesta semana Gasto R\$ 250,00 Limite R\$ 700,00 Por dia R\$ 112,00/.test(x),x);ok('gastos só desta semana, sem o futuro',/Padaria/.test(x)&&/Uber/.test(x)&&!/Antes|Depois/.test(x));
ok('sete dias, hoje marcado',await p.$$eval('.sma>div',l=>l.length)===7&&await p.getAttribute('.sma .hj','aria-label')==='Quinta, R$\u00a00,00'||/^Quinta/.test(await p.getAttribute('.sma .hj','aria-label')));
await p.click('[data-k=li-cta] summary');await w();x=await t('[data-k=li-cta]');ok('explica a conta',/5\.000,00/.test(x)&&/1\.900,00/.test(x)&&/3\.100,00/.test(x),x);await p.click('[data-k=li-niv] summary');await w();ok('níveis',/Juros zero/.test(await t('[data-k=li-niv]')));
await vai('avisos');ok('abaixo de 80% não avisa',!/Limite da semana/.test(await t('#main')));
await D("(S.tx={...S.tx,Feira:{...S.tx.Padaria,id:'Feira',desc:'Feira',val:33000}},0)");await vai('avisos');x=await t('#main');ok('acima de 80% avisa',/Limite da semana Gastos da semana Ainda cabem R\$ 120,00 82%/.test(x),x);ok('vontade vencida avisa',/Ainda quer comprar\? Fone <b>/.test(x)&&!/Bola/.test(x));
await D("(S.tx={...S.tx,Festa:{...S.tx.Padaria,id:'Festa',desc:'Festa',val:22000}},0)");await vai('avisos');x=await t('#main');ok('passou do limite',/Passou R\$ 100,00 do limite/.test(x),x);await p.click('#main [data-a=edt][data-v=lim]');await w();x=await t('#main');ok('tela mostra o excesso e o desconto da próxima',/R\$ 100,00 acima do limite/.test(x)&&/Semana que vem − R\$ 100,00/.test(x),x);
await D("((({Festa,Feira,...r})=>S.tx=r)(S.tx),0)");
// cartões
await vai('edu','car');x=await t('#main');const te=await D('efTeto().t'),v=await D('efTeto().v');ok('teto e quanto cabe',x.includes(await f(te-v))&&x.includes(await f(te)),x);ok('cartões com logo e valor',await p.$$eval('#main .ctx0 .bco.mk',l=>l.length)===2&&/Nubank Fecha em 28\/12 R\$ 50,00/.test(x),x);
await p.click('.lgo[data-a=teto]');await w();await p.fill('#dlg #v','30,00');await p.click('#dlg button[type=submit], #dlg .pri');await w(300);x=await t('#main');ok('teto definido à mão, estourado',/R\$ 20,00 acima do teto/.test(x)&&/Evite compras novas/.test(x)&&/Mudar o teto/.test(x),x);
await p.click('[data-k=li-jz] summary');await w();ok('plano das faturas junto',/Plano juros zero/.test(await t('[data-k=li-jz]')));
// vontades
await p.click('.tri [data-v=von]');await w();x=await t('#main');ok('separa quem acabou de esperar',/Ainda quer\? Fone <b> A espera acabou.*Esperando Bola Faltam 2 dias/.test(x),x);await p.click('[data-a=vond]');await w(300);x=await t('#main');ok('desistir soma na economia',/Você deixou de gastar R\$ 300,00/.test(x)&&!/Ainda quer\?/.test(x),x);
await p.click('.adi');await w();await p.fill('#dlg #name','Mochila');await p.fill('#dlg #v','120,00');await p.click('#dlg button[type=submit], #dlg .pri');await w(300);ok('anotar nova',/Mochila Faltam 7 dias R\$ 120,00/.test(await t('#main')),await t('#main'));
// desligar e ligar
await p.click('.tri [data-v=lim]');await w();await p.click('[data-a=edoff]');await w(300);x=await t('#main');ok('desligado sugere começar',/Seu limite por semana R\$ 700,00/.test(x)&&/Começar com este limite/.test(x),x);await vai('inicio');ok('e sai do Início',!await p.$('.w[data-a=edt]'));await vai('edu');await p.click('[data-a=edon]');await w(300);ok('liga de novo',/ainda cabem/.test(await t('#main')),await t('#main'));
await vai('inicio');ok('Início leva a Limites',!!await p.$('#main .wids [data-w=semana] button'));
await D("(edt='emp',0)");await vai('edu');ok('aba antiga guardada cai na Semana',await D('edt')==='lim');
// larguras, escondido, contas acima da renda e vazio
const cabe=()=>p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth);const todas=async n=>{const r=[];for(const e of['lim','car','von']){await D(`(edt='${e}',view='edu',render(),document.querySelectorAll('#main details').forEach(d=>d.open=true),0)`);await w(70);if(!await cabe()||/NaN|undefined|Infinity|\[object/.test(await t('#main')))r.push(e)}ok(n,!r.length,r)};
await p.evaluate(()=>document.fullscreenElement&&document.exitFullscreen());await w(300);for(const W of[320,820,1440,390]){await p.setViewportSize({width:W,height:800});await w(250);await todas('cabe em '+W)}
await D("(hidden=true,0)");{const r=[];for(const e of['lim','car','von']){await D(`(edt='${e}',render(),0)`);await w(60);if(/\d,\d\d/.test(await t('#main')))r.push(e)}ok('valores escondidos',!r.length,r)}await D("(hidden=false,0)");
await D("(S.tx={...S.tx,Aluguel:{...S.tx.Aluguel,val:600000}},0)");await todas('contas acima da renda');await vai('edu','lim');ok('e explica o que falta',/As contas já passam da renda R\$ 1\.000,00/.test(await t('#main')),await t('#main'));
await D("(S.card={},S.acc={},S.tx={},S.inv={},S.bud={},0)");await todas('tudo vazio');
ok('sem erros',!p.errs.length,p.errs);await fim()})().catch(e=>{console.log('ERRO',e.message);process.exit(1)});

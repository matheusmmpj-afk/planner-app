// Previsão com os gastos de costume e comparação até o mesmo dia. No teste, hoje é quinta, 24/12/2026.
(async()=>{const tx={};let k=0;const g=(date,val,o={})=>{const id='t'+k++;tx[id]={id,type:'d',date,val,desc:'Mercado',cat:'mercado',sub:'',acc:'a',paid:date<='2026-12-24',...o}},cc=(date,im,val)=>g(date,val,{card:'c',im,acc:undefined,paid:false,desc:'Compra'});
// conta: 31000 por mês; em dezembro já foram 15000
for(const m of['2026-09','2026-10','2026-11']){g(m+'-05',10000);g(m+'-20',10000);g(m+'-28',11000)}g('2026-12-05',7500);g('2026-12-20',7500);
// cartão fecha 28, vence 10 do mês seguinte: 12000 por fatura; a de janeiro (compras de 29/11 a 28/12) já tem 3000
for(const[d,m]of[['2026-08-10','2026-09'],['2026-09-10','2026-10'],['2026-10-10','2026-11'],['2026-11-10','2026-12']])cc(d,m,12000);cc('2026-12-02','2027-01',3000);
const inv=Object.fromEntries(['2026-09','2026-10','2026-11','2026-12'].map(m=>['c_'+m,{card:'c',m,acc:'a',on:m+'-10',val:12000}]));
tx.al={id:'al',type:'d',rep:'m',date:'2026-11-27',val:50000,desc:'Aluguel',cat:'moradia',sub:'',acc:'a',ov:{'2026-11':'p'}};
const{p,ok,fim}=await require('./base.js')(5115,{acc:{a:{id:'a',name:'Banco Azul',ini:1000000}},card:{c:{id:'c',name:'Bege',close:28,due:10,limit:400000}},inv,tx},true);
const D=e=>p.evaluate(e=>__dentro(e),e),R=v=>new RegExp(v.replace(/[$.()]/g,'\\$&').replace(/ /g,'\\s')),t=async s=>{await p.$$eval('#main details',l=>l.forEach(e=>e.open=true));return p.innerText(s)};
const gasto=93000+15000+48000+50000,now=1000000-gasto;
ok('saldo de hoje',await D('sum(live("acc"),bal)')===now,await D('sum(live("acc"),bal)'));
ok('média separada',await D('(x=>[x.n,x.v,x.a,x.c.c].join())(mediaVar())')==='3,43000,31000,12000',await D('JSON.stringify(mediaVar())'));
// dezembro: faltam 16000 da média, mas restam 8 de 31 dias: 8000. A fatura de dezembro já fechou
ok('dezembro: só os dias que restam',await D('(x=>[x.a,x.c].join())(costume("2026-12"))')==='8000,0',await D('JSON.stringify(costume("2026-12"))'));
// janeiro: conta 31000; fatura fecha em 28/12, restam 5 de 30 dias: 12000*5/30=2000
ok('janeiro soma a fatura que ainda está aberta',await D('(x=>[x.a,x.c].join())(costume("2027-01"))')==='39000,2000',await D('JSON.stringify(costume("2027-01"))'));
ok('fevereiro com a fatura cheia',await D('(x=>[x.a,x.c].join())(costume("2027-02"))')==='70000,14000');
await D('(view="inicio",render())');const pr=await t('#prev');ok('mostra o lançado e o que falta gastar, sem repetir o provável',R('R$ 7.440,00').test(pr)&&R('R$ 80,00').test(pr)&&!R('R$ 7.360,00').test(pr)&&/Livre por dia/i.test(pr),pr);
ok('topo usa o provável',/Provável em 31\/12:\sR\$\s7\.360,00/.test(await t('.ks')),await t('.ks'));ok('topo compara até o mesmo dia',/Dia a dia: 44% a menos que novembro até o dia 24/.test(await t('.ks')),await t('.ks'));
// dia a dia até 24: dezembro 15000 + 3000; novembro 20000 + 12000
const rs=await t('#resumo');ok('resumo até o mesmo dia',/até o dia 24, foram R\$\s180,00, 44% a menos que em novembro até o mesmo dia \(R\$\s320,00\)/.test(rs),rs);ok('explica o motivo',/O que mais caiu foi Supermercado, com R\$\s140,00 a menos: 3 compras nos dois meses, em média mais baratas/.test(rs),rs);ok('fixas pelo mês inteiro',/Contas fixas e parcelas antigas somam R\$\s500,00 no mês inteiro, o mesmo que em novembro/.test(rs),rs);
await p.screenshot({path:__dirname+'/saida/prev1.png',fullPage:true});await p.locator('#prev').screenshot({path:__dirname+'/saida/prev2.png'});
// simulador e Início chegam ao mesmo número no fim do mês
ok('simulador dá o mesmo',await D('simBase().D.find(x=>x.d==="2026-12-31").b')===736000&&await D('simBase().D.find(x=>x.d==="2027-01-31").b')===now-50000*2-3000-41000,await D('simBase().D.find(x=>x.d==="2027-01-31").b'));
await D('(view="cal",render())');const cal=await t('.mes');ok('calendário com os dois',/Saldo provável/.test(cal)&&/R\$\s7\.360,00\s*Só o lançado: R\$\s7\.440,00/.test(cal),cal);await p.locator('.mes').screenshot({path:__dirname+'/saida/prev3.png'});
await D('(view="inicio",ym="2027-01",render())');ok('mês futuro',/Saldo provável/i.test(await t('.ks'))&&/Previsão de janeiro/.test(await t('#prev'))&&R('R$ 6.500,00').test(await t('.ks')+await t('#prev')),await t('.ks')+await t('#prev'));
await D('(ym="2026-11",render())');ok('mês passado sem previsão e com o texto de antes',!await p.$('#prev')&&/Novembro somou/.test(await t('#resumo')),await t('#resumo'));
await D('(ym="2026-12",render())');ok('no azul dos dois jeitos não avisa',!/faltariam/.test(await t('#prev')));await D(`(S.acc={a:{...S.acc.a,ini:${gasto+50000+5000}}},render())`);ok('no azul só pelo lançado',/faltariam R\$\s30,00/.test(await t('#prev')),await t('#prev'));
// um mês só de histórico: ainda não prevê
await D('(S.tx=Object.fromEntries(Object.entries(S.tx).filter(([,t])=>t.date>="2026-11-15"&&!t.card)),S.inv={},render())');ok('cedo demais',/Com dois meses fechados/.test(await t('#prev'))&&/Previsto em/.test(await t('.ks')),await t('#prev'));
await D('(S.tx={},render())');ok('sem lançamentos',!await p.$('#prev'));
ok('não transborda',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));ok('sem NaN',!/NaN|undefined|Infinity/.test(await t('#main')));ok('sem erros',!p.errs.length,p.errs);await fim()})().catch(e=>{console.log('ERRO',e.message);process.exit(1)});

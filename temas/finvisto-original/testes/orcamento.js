// Resumo do Orçamento: só o gasto das categorias com limite conta contra o planejado.
(async()=>{const d=(id,cat,val,x)=>({[id]:{id,type:'d',desc:id,date:'2026-12-10',val,cat,acc:'a',pd:'2026-12-10',...x}});
const{p,ok,fim}=await require('./base.js')(5148,{acc:{a:{id:'a',name:'Banco Azul',ini:900000}},card:{},bud:{mercado:{id:'mercado',m:{'2026-10':50000}},transporte:{id:'transporte',m:{'2026-10':20000}}},tx:{...d('x1','mercado',30000),...d('x2','transporte',15000),...d('x3','moradia',200000),...d('x4','',7000)}},true);
const vai=async x=>{await p.evaluate(x=>__dentro(`(mode='m',ym='2026-12',${x}view='orc',go(),0)`),x);await p.waitForTimeout(150);return(await p.locator('.sec.bh .bx').innerText()).replace(/\s+/g,' ')};
let t=await vai('');ok('conta só as com limite',/700,00 Em 2 categorias/.test(t)&&/GASTO NELAS R\$ 450,00 De R\$ 2\.520,00 no mês todo/i.test(t)&&/RESTAM R\$ 250,00/i.test(t)&&/Nenhuma/.test(t),t);
t=await vai("S.tx.x1.val=60000,");ok('passou de verdade',/PASSOU R\$ 50,00/i.test(t)&&/1 categoria\b/.test(t),t);
t=await vai("S.tx.x1.val=52000,");ok('uma acima, mas o total ainda cabe',/RESTAM R\$ 30,00/i.test(t)&&/1 categoria\b/.test(t),t);
t=await vai("delete S.bud.transporte,");ok('uma categoria só',/Em 1 categoria/.test(t)&&/GASTO NELA /i.test(t),t);
t=await vai("S.bud={},");ok('sem limites mostra o mês todo',/GASTO NO MÊS R\$ 2\.740,00/i.test(t)&&!/PASSOU|RESTAM/i.test(t),t);
for(const w of[320,390,1180]){await p.evaluate(()=>document.fullscreenElement&&document.exitFullscreen());await p.waitForTimeout(250);await p.setViewportSize({width:w,height:900});await vai("S.bud={mercado:{id:'mercado',m:{'2026-10':5000000}},transporte:{id:'transporte',m:{'2026-10':20000}}},S.tx.x3.val=123456789,");ok('cabe em '+w,await p.$$eval('.sec.bh .bx *',l=>l.every(e=>e.getBoundingClientRect().right<=e.closest('.sec').getBoundingClientRect().right))&&await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await p.screenshot({path:__dirname+'/saida/orc-'+w+'.png'})}
ok('sem erros',!p.errs.length,p.errs.join());await fim()})().catch(e=>{console.log('ERRO',e.message);process.exit(1)});

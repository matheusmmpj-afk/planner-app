// Fechamento do mês: aqui hoje é 02/01/2027, e o card fala de dezembro.
process.env.HOJE='2027-01-02T09:00:00-03:00';
(async()=>{const tx={},n=(id,date,val,cat,o={})=>tx[id]={id,type:'d',date,val,desc:id,cat,sub:'',acc:'a',paid:true,...o};
for(const m of['10','11','12']){n('sal'+m,`2026-${m}-05`,500000,'salario',{type:'r'});n('mer'+m,`2026-${m}-10`,m==='12'?120000:80000,'mercado');n('laz'+m,`2026-${m}-12`,m==='12'?20000:50000,'lazer')}
n('luz','2026-12-20',15000,'moradia',{paid:false});
const{p,ok,fim}=await require('./base.js')(5125,{acc:{a:{id:'a',name:'Banco Azul',ini:100000}},bud:{mercado:{id:'mercado',m:{'2026-10':100000}},lazer:{id:'lazer',m:{'2026-10':60000}},_fecha:{id:'_fecha',m:{},p:{'2026-12':140000}}},tx},true);
const D=e=>p.evaluate(e=>__dentro(e),e),w=()=>p.waitForTimeout(300),t=async()=>(await p.innerText('#fecha')).replace(/\s+/g,' '),cat=await D("JSON.stringify(Object.values(allCats()).map(c=>c.id))");
const x=await t();console.log(x);
ok('título e sobra',/Fechamento de dezembro/.test(x)&&/sobraram R\$ 3\.450,00/.test(x),x);ok('totais',/5\.000,00/.test(x)&&/1\.550,00/.test(x));ok('contra a previsão guardada',/150,00 a mais que o previsto no começo do mês, R\$ 1\.400,00/.test(x));
ok('o que subiu e o que caiu',/mais subiu foi [^:]+: R\$ 800,00 em novembro, R\$ 1\.200,00 em dezembro/.test(x)&&/mais caiu foi [^:]+: R\$ 500,00 em novembro, R\$ 200,00/.test(x));ok('em aberto',/1 conta \(R\$ 150,00\)/.test(x));
ok('limites',!/"mercado"/.test(cat)||/Passou do limite: [^,]+, R\$ 200,00 acima/.test(x));
ok('guarda a previsão de janeiro',(await p.evaluate(()=>__S.bud._fecha.p['2027-01']))>0,JSON.stringify(await p.evaluate(()=>__S.bud._fecha)));const g0=await p.evaluate(()=>__S.bud._fecha.p['2027-01']);
await D("many([['tx','extra',{id:'extra',type:'d',date:'2027-01-02',val:900000,desc:'Extra',cat:'lazer',sub:'',acc:'a',paid:true}]],null,true)");await w();ok('e ela não muda depois',(await p.evaluate(()=>__S.bud._fecha.p['2027-01']))===g0);
for(const[W,H]of[[320,658],[384,832]]){await p.evaluate(()=>document.fullscreenElement&&document.exitFullscreen());await p.setViewportSize({width:W,height:H});await w();ok(W+' cabe',await p.evaluate(()=>{const s=document.querySelector('#fecha').getBoundingClientRect();return document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('#fecha *')].every(e=>e.getBoundingClientRect().right<=s.right+1)&&[...document.querySelectorAll('#fecha .bx b')].every((e,i,l)=>!i||l[i-1].getBoundingClientRect().right<=e.getBoundingClientRect().left+1)}))}
await p.screenshot({path:__dirname+'/saida/fechamento.png'});
await p.click('#fecha [data-a=goto]');await w();ok('Ver dezembro',/Dezembro de 2026/.test(await p.innerText('.per .mon'))&&!await p.$('#fecha'));await p.click('.pl [data-a=now]');await w();
await p.click('#fecha [data-a=fechaok]');await w();ok('Entendi some',!await p.$('#fecha')&&await p.evaluate(()=>__S.bud._fecha.ok)==='2026-12');ok('sem perder a previsão',(await p.evaluate(()=>__S.bud._fecha.p['2026-12']))===140000);
await D("(delete S.bud._fecha.ok,delete S.bud._fecha.p,render())");await w();ok('sem previsão guardada, não fala dela',await p.isVisible('#fecha')&&!/previsto no começo/.test(await t()));
await p.clock.setFixedTime(new Date('2027-01-11T09:00:00-03:00'));await D('render()');await w();ok('depois do dia 10 some',!await p.$('#fecha'));
ok('orçamento não mostra o registro interno',await D("(view='orc',render(),!/_fecha/.test(document.querySelector('#main').innerHTML))"));ok('sem erros',!p.errs.length,p.errs);await fim()})().catch(e=>{console.log('ERRO',e.message);process.exit(1)});

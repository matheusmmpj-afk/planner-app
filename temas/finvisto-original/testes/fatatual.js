// Cartões abre na fatura aberta de cada cartão. No teste, hoje é 24/12/2026.
(async()=>{const g=(id,c,date,im,val)=>({id,type:'d',date,val,desc:id,cat:'lazer',sub:'',card:c,im});
const{p,ok,fim}=await require('./base.js')(5121,{acc:{a:{id:'a',name:'Banco Azul',ini:500000}},card:{c:{id:'c',name:'Dourado',close:20,due:28,limit:500000},z:{id:'z',name:'Verde',close:26,due:5,limit:0}},tx:{
 livro:g('livro','c','2026-12-22','2027-01',4000),tenis:g('tenis','c','2026-12-10','2026-12',30000),pao:g('pao','z','2026-12-20','2027-01',1500),velha:g('velha','z','2026-11-10','2026-12',2500)}},true);
const D=e=>p.evaluate(e=>__dentro(e),e),w=()=>p.waitForTimeout(250),h=()=>p.innerText('.fatu h2'),abre=async()=>{await p.click('.bn [data-v=cartoes]');await w()},M=()=>p.innerText('#main');
const esp=async c=>D(`mLow(invMonth(today(),S.card['${c}']))`);
await abre();const c0=await D('selCard'),o=c0==='c'?'z':'c';ok('abre na fatura aberta',(await h()).includes(await esp(c0))&&/Aberta/.test(await p.innerText('.fatu')),await h());ok('fechou dia 20, a aberta é a de janeiro',await esp('c')==='janeiro'||await esp('c')==='janeiro de 2027',await esp('c'));
if(c0!=='c'){await p.locator('.car [data-id=c][data-a=sel]').click();await w()}ok('Dourado mostra janeiro',/janeiro/.test(await h())&&/livro/.test(await M()),await h());
ok('avisa a que fechou e falta pagar',/dezembro já fechou: vence em 28\/12, faltam R\$\s300,00/.test(await p.innerText('.fdv')),await p.innerText('.fdv').catch(()=>'sem aviso'));await p.screenshot({path:__dirname+'/saida/fatatual.png'});
await p.click('.fdv [data-a=mon]');await w();ok('Ver leva até ela',/dezembro/.test(await h())&&!await p.$('.fdv'));
await p.locator('.car [data-id=z][data-a=sel]').click();await w();ok('em outro mês, trocar de cartão mantém o mês',/dezembro/.test(await h()),await h());
await abre();ok('tocar em Cartões de novo volta para a atual',(await h()).includes(await esp('z')),await h());
await p.locator('.car [data-id=c][data-a=sel]').click();await w();ok('na atual, trocar de cartão vai para a atual dele',(await h()).includes(await esp('c')),await h());
await p.click('.bn [data-v=inicio]');await w();ok('as outras telas continuam no mês delas',await D('ym')==='2026-12'&&/Dezembro de 2026/.test(await M()));
await D("(ym='2026-10',render())");await abre();ok('abre na atual mesmo vindo de outro mês',(await h()).includes(await esp(await D('selCard'))),await h());await p.click('.bn [data-v=inicio]');await w();ok('e devolve o mês de antes',await D('ym')==='2026-10');
await D("(S.inv['c_2026-12']={id:'c_2026-12',card:'c',m:'2026-12',val:30000,acc:'a',on:'2026-12-23'},selCard='c')");await abre();ok('fatura paga não aparece no aviso',!await p.$('.fdv'));
ok('não transborda',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));ok('sem erros',!p.errs.length,p.errs);await fim()})().catch(e=>{console.log('ERRO',e.message);process.exit(1)});

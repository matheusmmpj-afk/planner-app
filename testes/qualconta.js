// Pago sem conta: avisa no Início, escolhe a conta ali mesmo e o saldo muda uma vez só.
(async()=>{const id=d=>new Date(d).getTime().toString(36)+'abcdef',O=id('2026-12-23T12:00:00-03:00'),V=id('2026-06-01T12:00:00-03:00');
const T=(id,x)=>({id,type:'d',date:'2026-12-22',val:4100,desc:'Conta teste',cat:'',sub:'',acc:'',paid:true,...x});
const {p,ok,fim}=await require('./base.js')(5142,{acc:{a:{id:'a',name:'Banco',ini:100000},b:{id:'b',name:'Carteira',ini:0}},card:{c:{id:'c',name:'Azul',close:5,due:12,limit:0}},inv:{},goal:{},gmov:{},inve:{},bud:{},tx:{
[O]:T(O,{date:'2026-09-10',desc:'Atrasada antiga'}),[V]:T(V,{date:'2026-06-01',desc:'Velha de verdade'}),n:T('n',{}),m:T('m',{desc:'Mensal',rep:'m',ov:{'2026-12':'p'}}),ab:T('ab',{desc:'Aberta',paid:false}),k:T('k',{desc:'Cartão',card:'c',im:'2027-01'}),ok:T('ok',{desc:'Com conta',acc:'a',val:1000})}},true);
const D=e=>p.evaluate(e=>__dentro(e),e),txt=async()=>await p.locator('#sac').count()?p.locator('#sac').innerText():'';try{
const t=await txt();ok('avulsa, mensal e atrasada lançada agora',['Conta teste','Mensal','Atrasada antiga'].every(x=>t.includes(x)),t);ok('fora: velha, aberta, no cartão e com conta',!/Velha|Aberta|Cartão|Com conta/.test(t),t);
await p.locator('#sac').screenshot({path:__dirname+'/saida/qualconta.png'});const s0=await D('bal(S.acc.a)');
await p.selectOption(`[data-sct="${O}"]`,'a');await p.waitForTimeout(300);ok('sai do saldo uma vez',s0-await D('bal(S.acc.a)')===4100);ok('diz o saldo novo',/949,00/.test(await p.innerText('#toast')),await p.innerText('#toast'));ok('some da lista',!(await txt()).includes('Atrasada antiga'));
await p.click('#toast [data-a=undo]');await p.waitForTimeout(300);ok('desfazer volta',await D('bal(S.acc.a)')===s0&&(await txt()).includes('Atrasada antiga'));
await p.click('#sac [data-a=edit]');await p.waitForTimeout(250);ok('a mensal abre o lançamento',await p.isVisible('#dlg'));await p.click('#dlg [data-a=close]');await p.waitForTimeout(200);
await p.click('#sac [data-a=scok]');await p.waitForTimeout(300);ok('deixar sem conta fecha o aviso',!await txt()&&await D('bal(S.acc.a)')===s0);
await p.click('.bn [data-a=new]');await p.waitForTimeout(250);await p.fill('#v','1200');await p.fill('#desc','Lanche');if(!await p.isChecked('#paid'))await p.evaluate(()=>document.querySelector('#paid').click());await p.click('#dlg .fa .pri');await p.waitForTimeout(300);ok('ao salvar sem conta, avisa',/mas sem conta/.test(await p.innerText('#toast')),await p.innerText('#toast'));ok('e aparece no Início',(await txt()).includes('Lanche'));
ok('diferença enorme vira reais',/147,00 a mais que/.test((await D('difP(15400,700)')).replace(/\u00a0/g,' '))&&await D('difP(1500,1000)')==='50% a mais que');
await p.evaluate(()=>document.fullscreenElement&&document.exitFullscreen());await p.waitForTimeout(300);for(const w of[320,412,1200]){await p.setViewportSize({width:w,height:800});await p.waitForTimeout(150);ok('cabe em '+w,await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))}
ok('sem erros',!p.errs.length,p.errs)}catch(e){ok('ERRO '+e.message,false)}await fim()})()

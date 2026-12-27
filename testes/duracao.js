// Conta fixa com fim e parcela que vai caindo. Hoje é 24/12/2026.
(async()=>{const f=(id,date,val,o={})=>({[id]:{id,type:'d',rep:'m',date,val,desc:id,cat:'moradia',sub:'Energia',acc:'a',ov:{},...o}});
const{p,ok,fim}=await require('./base.js')(5136,{acc:{a:{id:'a',name:'Banco Azul',ini:900000}},card:{c:{id:'c',name:'Bege',close:3,due:10,limit:900000}},inv:{},goal:{},gmov:{},inve:{},bud:{},tx:{
 ...f('Casa','2026-11-15',180000,{est:true,ov:{'2026-11':'p'},vs:{'2026-11':180000}}),...f('Loja','2026-12-27',90000),...f('Luz','2026-12-18',20000)}},true);
const D=e=>p.evaluate(e=>__dentro(e),e),w=()=>p.waitForTimeout(250),x=async(s='#main')=>(await p.innerText(s)).replace(/\s+/g,' '),V=(d,m)=>D(`(t=>t?occ(t,'${m}')?.val??null:null)(Object.values(S.tx).filter(t=>t.desc==='${d}'&&occ(t,'${m}'))[0])`);
const tam=async(a,b)=>{await p.evaluate(()=>document.fullscreenElement&&document.exitFullscreen());await w();await p.setViewportSize({width:a,height:b});await w()};
const ir=async m=>{await D(`(view='fixos',ym='${m}',go())`);await w()},abre=async d=>{const[i,m]=await D(`(t=>[t.id,ym])(Object.values(S.tx).filter(t=>t.desc==='${d}'&&occ(t,ym))[0])`);await p.click(`#main .nm[data-id="${i}"][data-m="${m}"]`);await w()},salva=async()=>{await p.click('#dlg .fa .pri');await w()};
await ir('2027-01');await abre('Casa');ok('começa sem fim',await p.inputValue('#dur')===''&&!await p.isVisible('#durB'));
await p.fill('#v','1700,00');await p.selectOption('#dur','n');await w();await salva();ok('exige quantas faltam',/quantas parcelas faltam/.test(await x('#dlg')));
await p.fill('#dn','111');await p.fill('#dv','600,00');await w();let t=await x('#durH');ok('mostra a última e a queda',/março de 2036/.test(t)&&/cai cerca de R\$ 10,00 por mês: R\$ 1\.690,00 no próximo/.test(t),t);ok('vale para os próximos',await p.isChecked('#sc2'));
await tam(384,832);await p.locator('#durL').scrollIntoViewIfNeeded();await p.screenshot({path:__dirname+'/saida/duracao-1.png'});await salva();
ok('cai em linha até a última',await V('Casa','2027-01')===170000&&await V('Casa','2027-02')===169000&&await V('Casa','2036-03')===60000&&await V('Casa','2036-04')===null,[await V('Casa','2027-01'),await V('Casa','2027-02'),await V('Casa','2036-03')]);ok('passado não muda',await V('Casa','2026-11')===180000);
t=await x();ok('lista diz quantas faltam',/faltam 111, até mar\/36/.test(t),t);
await p.click('.toast [data-a=undo], #toast [data-a=undo]').catch(()=>0);await w();ok('desfaz',await V('Casa','2027-02')===180000&&await V('Casa','2036-04')===180000);
// empréstimo com fim, valor igual
await ir('2027-01');await abre('Loja');await p.selectOption('#dur','n');await p.fill('#dn','8');await w();await salva();ok('empréstimo acaba',await V('Loja','2027-08')===90000&&await V('Loja','2027-09')===null);
await tam(384,1000);await p.evaluate(()=>{scrollTo(0,0);document.querySelector('#toast').style.visibility='hidden'});await p.screenshot({path:__dirname+'/saida/duracao-2.png'});
// só este mês não mexe na queda; dividir de novo também não
await ir('2027-01');await abre('Casa');await p.fill('#v','1700,00');await p.selectOption('#dur','n');await p.fill('#dn','111');await p.fill('#dv','600,00');await salva();
await ir('2027-03');await abre('Casa');ok('reabre com o que falta',await p.inputValue('#dn')==='109'&&await p.inputValue('#dv')==='600,00'&&await p.inputValue('#v')==='1.680,00',[await p.inputValue('#dn'),await p.inputValue('#v')]);
await p.fill('#v','1684,37');await p.check('#sc1',{force:true});await salva();ok('valor certo só daquele mês',await V('Casa','2027-03')===168437&&await V('Casa','2027-04')===167000,await V('Casa','2027-04'));
await ir('2027-04');await abre('Casa');await p.fill('#desc','Casa');await p.fill('#note','Banco');await p.check('#sc2',{force:true});await salva();ok('dividir mantém os valores',await V('Casa','2027-02')===169000&&await V('Casa','2027-04')===167000&&await V('Casa','2027-05')===166000&&await V('Casa','2036-03')===60000&&await V('Casa','2036-04')===null,[await V('Casa','2027-02'),await V('Casa','2027-05')]);
ok('não acusa aumento nem troca de preço',!/subi(u|ram)/.test(await x()));
await ir('2027-05');await abre('Casa');await p.selectOption('#dur','');await w();await salva();ok('volta a não ter fim',await V('Casa','2036-04')===166000,await V('Casa','2036-04'));
// novo, no cartão também; previsão e cópia
await ir('2027-01');await D("open('tx',{p:'f'})");await w();ok('novo gasto fixo tem a opção',await p.isVisible('#dur'));await p.fill('#v','100,00');await p.fill('#desc','Curso');await p.selectOption('#acc','c:c');await p.evaluate(()=>{const c=document.querySelector('#cat');c.value=[...c.options].find(o=>o.value.split('|')[1]).value});await p.selectOption('#dur','n');await p.fill('#dn','3');await salva();
ok('no cartão, três faturas',await D("Object.values(S.tx).filter(t=>t.desc==='Curso').map(t=>['2027-01','2027-02','2027-03','2027-04'].filter(m=>occ(t,m)).length).join()")==='3',await x('#dlg').catch(()=>''));
await D("(view='eco',go())");await w();t=await x('.eco[data-k=presa]');ok('quando alivia conta o empréstimo',/A partir de setembro de 2027 Loja: última em agosto \+ R\$ 900,00/.test(t),t);
await D("open('tx',{p:'r'})");await w();ok('avulso não mostra duração',!await p.isVisible('#dur'));await p.keyboard.press('Escape');await w();
await tam(320,658);await ir('2027-02');await abre('Loja');await w();ok('320 cabe',await p.evaluate(()=>{const d=document.querySelector('#dlg');return d.scrollWidth<=d.clientWidth+1&&document.documentElement.scrollWidth<=innerWidth}));
ok('sem erros',!p.errs.length,p.errs);await fim()})().catch(e=>{console.log('ERRO',e.message);process.exit(1)});

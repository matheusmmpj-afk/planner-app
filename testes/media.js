// Conta que varia segue a média; conta de preço fixo pergunta. No teste, hoje é quinta, 24/12/2026.
(async()=>{const f=(id,desc,date,o={})=>({id,type:'d',date,val:10000,desc,cat:'moradia',sub:'Energia',acc:'a',rep:'m',ov:{},...o});
const{p,ok,fim}=await require('./base.js')(5119,{acc:{a:{id:'a',name:'Banco Azul',ini:9000000}},card:{c:{id:'c',name:'Dourado',close:5,due:12}},tx:{
 e:f('e','Energia','2026-12-20',{est:true}),
 h:f('h','Gás','2026-08-10',{est:true,ov:{'2026-08':'p','2026-09':'p','2026-10':'p','2026-11':'p','2026-12':'x'},vs:{'2026-08':90000,'2026-09':20000,'2026-10':30000,'2026-11':40000},ac:{'2026-11':{j:500,m:100}}}),
 i:f('i','Internet','2026-10-15',{ov:{'2026-10':'p','2026-11':'p'}}),
 v:f('v','Aluguel','2026-10-31',{ov:{'2026-10':'p','2026-11':'p'},vs:{'2026-11':12000}}),
 r:f('r','Comissão','2026-11-10',{type:'r',est:true,ov:{'2026-11':'p'},vs:{'2026-11':50000}}),
 s:f('s','Streaming','2026-10-20',{est:true,acc:undefined,card:'c',im:'2026-11',vs:{'2026-10':16000}})}},true);
const D=e=>p.evaluate(e=>__dentro(e),e),T=i=>p.evaluate(i=>JSON.parse(JSON.stringify(__S.tx[i]||null)),i),w=()=>p.waitForTimeout(300),V=(i,m)=>D(`occ(S.tx['${i}'],'${m}')?.val`),q=n=>p.evaluate(n=>Object.values(__S.tx).filter(t=>t.desc===n),n),salva=async()=>{await p.click('#dlg .fa .pri');await w();return await p.evaluate(()=>document.querySelector('#dlg').open)?p.innerText('#dlg #err'):''},abre=async(i,m)=>{await D(`open('tx',{id:'${i}',m:'${m}'})`);await w()},desfaz=async()=>{await p.click('#toast [data-a=undo]');await w()};
// o exemplo combinado: lançou 100, pagou 200, os próximos viram 150
ok('antes de pagar, vale o palpite',await V('e','2027-01')===10000);await p.click('.cvs [data-a=cv][data-id=e]');await p.fill('#v','20000');await salva();ok('100 e 200 viram 150',await V('e','2027-01')===15000&&await V('e','2027-06')===15000&&await V('e','2026-12')===20000,await V('e','2027-01'));ok('conta no aviso',/cerca de R\$\s150,00/.test(await p.innerText('#toast')),await p.innerText('#toast'));
await desfaz();ok('desfazer volta ao palpite',await V('e','2027-01')===10000);
ok('com 3 pagamentos, sai o palpite e o mais antigo, sem juros',await V('h','2027-01')===30000,await V('h','2027-01'));ok('cada mês olha só os anteriores',await D("mediaE(S.tx.h,'2026-10').v")===Math.round((90000+20000+10000)/3));ok('juros continuam no mês pago',await V('h','2026-11')===40600);
ok('cartão: valor confirmado entra',await V('s','2027-01')===13000,await V('s','2027-01'));ok('recebimento estimado não muda sozinho',await V('r','2027-01')===10000);
await D("(view='fixos',ym='2027-01',go())");await w();ok('lista explica a média',/média dos 3 últimos pagamentos/.test(await p.innerText('#main'))&&/valor estimado/.test(await p.innerText('#main')),await p.innerText('#main'));await p.screenshot({path:__dirname+'/saida/med1.png'});
// renomear mantém a média; estimativa nova recomeça
await abre('h','2027-01');await p.click('#dlg label:has(#sc2)');await p.fill('#desc','Gás novo');await salva();let n=(await q('Gás novo'))[0];ok('renomear mantém a média',n.val===10000&&!n.mb&&await V(n.id,'2027-02')===30000,JSON.stringify(n));
await abre(n.id,'2027-01');await p.click('#dlg label:has(#sc2)');await p.fill('#v','50000');await salva();ok('estimativa nova recomeça',await V(n.id,'2027-02')===50000,await V(n.id,'2027-02'));
await abre(n.id,'2027-03');await p.fill('#v','70000');await salva();ok('valor digitado em um mês fica só nele',await V(n.id,'2027-03')===70000&&await V(n.id,'2027-04')===50000);
// preço fixo: mudar o valor obriga a escolher, e só este mês continua na série
await abre('i','2026-12');ok('sem mexer no valor, vem marcado',await p.isChecked('#sc1'));await p.fill('#v','12000');ok('valor mudou, nada marcado',!await p.isChecked('#sc1')&&!await p.isChecked('#sc2'));await p.check('#paid');ok('não salva sem escolher',/só para este mês/.test(await salva()));await p.screenshot({path:__dirname+'/saida/med2.png'});await p.fill('#v','10000');ok('valor de volta remarca',await p.isChecked('#sc1'));await p.fill('#v','12000');await p.click('#dlg label:has(#sc1)');await salva();
let t=await T('i');ok('só este mês fica na série',t.vs['2026-12']===12000&&t.ov['2026-12']==='p'&&(await q('Internet')).length===1&&await V('i','2027-01')===10000,JSON.stringify(t));
ok('continua nos gastos fixos',await D("month('2026-12').filter(fixo).some(o=>o.id==='i'&&o.val===12000)"));
await abre('i','2026-12');await p.uncheck('#paid');await salva();t=await T('i');ok('tirar a baixa mantém o valor',t.vs['2026-12']===12000&&!t.ov['2026-12']);await desfaz();
await abre('i','2026-11');await p.fill('#desc','Internet promoção');await salva();ok('outro campo só neste mês ainda sai da série',(await T('i')).ov['2026-11']==='x'&&(await q('Internet promoção')).length===1);
await D("(view='inicio',ym='2026-12',go())");await w();let c=await p.$$eval('.pre',l=>l.map(e=>e.innerText).join('|'));ok('já respondeu no formulário: não pergunta de novo',!/Internet/.test(c),c);
// veio diferente por importação ou voz: pergunta no Início
ok('pergunta no Início',/Aluguel veio R\$\s120,00 em novembro, e o preço fixo é R\$\s100,00/.test(c),c);await p.screenshot({path:__dirname+'/saida/med3.png'});await p.click('.pre [data-a=prenao]');await w();ok('só este mês',!await p.$('.pre')&&await V('v','2026-12')===10000);await desfaz();
await p.click('.pre [data-a=presim]');await w();const N=(await q('Aluguel')).find(x=>x.id!=='v');ok('os próximos ficam com o preço novo',N?.val===12000&&!N.vs&&N.prev==='v'&&N.ov['2026-11']==='p'&&(await T('v')).end==='2026-10'&&!await p.$('.pre'),JSON.stringify(N));
ok('dia 31 não se perde',await D(`occ(S.tx['${N.id}'],'2026-11').date+occ(S.tx['${N.id}'],'2026-12').date`)==='2026-11-302026-12-31');ok('avisa que subiu',await D(`rise(S.tx['${N.id}'],'2026-11')`)===2000);
await desfaz();ok('desfazer junta de novo',(await q('Aluguel')).length===1&&!(await T('v')).end);
ok('não transborda',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));ok('sem erros',!p.errs.length,p.errs);await fim()})().catch(e=>{console.log('ERRO',e.message);process.exit(1)});

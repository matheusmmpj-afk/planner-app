// Fatura: guarda quanto foi pago, aceita parte, avisa quando a compra entra depois. Hoje, no teste, é 24/12/2026.
(async()=>{const T=(id,val,im,o={})=>[id,{id,type:'d',date:'2026-12-01',val,desc:id,cat:'mercado',sub:'',acc:'',card:'c',im,...o}];
const{p,ok,fim}=await require('./base.js')(5110,{acc:{a:{id:'a',name:'Banco Azul',ini:500000}},card:{c:{id:'c',name:'Bege',close:28,due:5,limit:1000000},v:{id:'v',name:'Velho',close:28,due:5,limit:0}},
 inv:{'v_2026-12':{id:'v_2026-12',card:'v',m:'2026-12',acc:'a',on:'2026-12-05'}},tx:Object.fromEntries([T('x',100000,'2027-01'),T('w',70000,'2026-12',{card:'v'})])},true);
const D=e=>p.evaluate(e=>__dentro(e),e),w=()=>p.waitForTimeout(250),sal=()=>D('bal(S.acc.a)'),ab=()=>D("sum(pend('2027-01').filter(o=>o.inv),o=>o.val)"),uso=()=>D('usedOf(S.card.c)'),S=async(n,...e)=>{const r=[await sal(),await ab(),await uso()];ok(n,r.join()===e.join(),r.join()+' em vez de '+e.join())};
await S('registro antigo vale a soma',430000,100000,100000);
await p.click('.bn [data-v=cartoes]');await p.click('.chp [data-m="2027-01"]');await p.click('#main [data-a=pay].pri');await w();ok('sugere o total e hoje',await p.inputValue('#v')==='1.000,00'&&await p.inputValue('#pon')==='2026-12-24');
await p.fill('#v','0');await p.click('#dlg .fa .pri');ok('não aceita zero',/quanto você pagou/.test(await p.innerText('#err')));
await p.fill('#v','40000');await p.click('#dlg .fa .pri');await w();await S('parte: o resto continua',390000,60000,60000);ok('tela mostra o que falta',/Faltam R\$\s600,00/.test(await p.innerText('.fatu'))&&/Pagar o que falta/.test(await p.innerText('.fatu')),await p.innerText('.fatu'));
ok('rótulos da fatura cabem',await p.evaluate(()=>[...document.querySelectorAll('.bx .lb')].every(e=>e.scrollWidth<=e.clientWidth+1&&e.getClientRects()[0].height<20)));await p.screenshot({path:__dirname+'/saida/pagamento.png'});
await p.click('#main .fatu [data-a=pay].pri');await w();ok('oferece o resto',await p.inputValue('#v')==='600,00');await p.click('#dlg .fa .pri');await w();await S('dois pagamentos quitam',330000,0,0);
ok('contas do mês batem',await D("(t=>[t.d,t.dp].join())(totals('2027-01'))")==='100000,100000');
await p.evaluate(()=>0);const add=(id,val,card,im)=>D(`commit([['tx','${id}',{id:'${id}',type:'d',date:'2026-12-02',val:${val},desc:'${id}',cat:'mercado',sub:'',card:'${card}',im:'${im}'}]],'Salvo.')`);
await add('y',30000,'c','2027-01');await w();await S('compra depois não mexe no saldo',330000,30000,30000);ok('avisa',/já estava paga: agora faltam R\$\s300,00/.test(await p.innerText('#toast')),await p.innerText('#toast'));
await p.click('#toast button');await w();await S('desfazer volta',330000,0,0);
await add('z',5000,'v','2026-12');await w();await S('fatura antiga também guarda o valor',330000,5000,0);ok('gravou o valor antigo',await p.evaluate(()=>__S.inv['v_2026-12'].val)===70000);
await D("commit([['tx','z',null]],'x')");await w();await S('tirar a compra quita de novo',330000,0,0);
await D("commit([['tx','x',{...S.tx.x,val:90000}]],'x')");await w();await S('compra corrigida para menos não devolve dinheiro',330000,0,0);await p.click('.fatu [data-v=tot]');await w();await S('acertar o pagamento',340000,0,0);
await p.click('.fatu [data-a=pay]:not([data-v])');await w();await S('desfaz só o último',400000,60000,60000);ok('sem erros',!p.errs.length,p.errs);await fim()})().catch(e=>{console.log('ERRO',e.message);process.exit(1)});

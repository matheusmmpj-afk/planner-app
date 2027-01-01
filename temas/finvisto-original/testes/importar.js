// Importar: extrato dá baixa no que já estava lançado, transferência e fatura; fatura cria as parcelas que faltam.
(async()=>{const T=(id,o)=>({[id]:{id,type:'d',val:10000,desc:id,cat:'moradia',sub:'',acc:'',...o}});
const{p,ok,fim}=await require('./base.js')(5114,{acc:{a:{id:'a',name:'Banco Azul',ini:500000},b:{id:'b',name:'Poupança Verde',ini:0}},card:{c:{id:'c',name:'Loja 1',close:5,due:12,limit:400000}},
tx:{...T('net',{date:'2026-10-10',desc:'Internet',val:10000,rep:'m',acc:'a',ov:{'2026-10':'p','2026-11':'p'}}),...T('luz',{date:'2026-11-15',desc:'Energia',val:15000,rep:'m',ov:{}}),...T('agua',{date:'2026-12-18',desc:'Água',val:7000,acc:'a',paid:true}),
...T('comp',{date:'2026-11-20',desc:'Compra velha',val:30000,card:'c',im:'2026-12',acc:undefined,cat:'lazer'})}});
const db=()=>p.evaluate(()=>JSON.parse(JSON.stringify(__S))),lanc=async()=>{await p.click('.bn [data-v=lanc]');await p.click('[data-v=importar]')},arq=async(n,t)=>{await p.setInputFiles('#ifile',{name:n,mimeType:'text/plain',buffer:Buffer.from(t)});await p.waitForSelector('.ir')},
como=()=>p.$$eval('.ir .cm',l=>l.map(e=>e.value)),txt=s=>p.innerText(s),saldo=d=>d.acc.a.ini,vai=async()=>{await p.click('#igo');await p.waitForTimeout(400)};
const X='Data;Descrição;Valor\n10/12/2026;PIX INTERNET FIBRA;-100,00\n16/11/2026;ENERGIA SP;-155,00\n16/12/2026;ENERGIA SP;-163,40\n19/12/2026;AGUA CIDADE;-70,00\n12/12/2026;PAGAMENTO FATURA CARTAO;-300,00\n20/12/2026;ENVIO POUPANCA VERDE;-500,00\n21/12/2026;PADARIA;-12,00',ini=await db();
await lanc();await arq('x.csv',X);let k=await como();ok('sugere baixa, fatura e deixa o resto novo',k.join()==='b:net:2026-12,b:luz:2026-11,b:luz:2026-12,,f:c:2026-12,,',k.join());
ok('já paga fica de fora',/Já está paga/.test(await txt('.ir[data-r="3"]'))&&!await p.isChecked('.ir[data-r="3"] [data-f=on]'),await txt('.ir[data-r="3"]'));ok('avisa que parece transferência',/transferência para Poupança Verde/.test(await txt('.ir[data-r="5"] small')),await txt('.ir[data-r="5"]'));
await p.selectOption('.ir[data-r="5"] .cm','t:b');ok('transferência não pede categoria',!await p.$('.ir[data-r="5"] .ca'));await p.screenshot({path:__dirname+'/saida/importar.png',fullPage:true});
const w=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);ok('nada passa da largura',w<=0,w);
await vai();let d=await db();const novos=o=>Object.values(o.tx).filter(t=>!ini.tx[t.id]);
const oc=(m)=>Object.values(d.tx).filter(t=>/Energia/.test(t.desc)&&t.ov?.[m]==='p').map(t=>t.vs?.[m]+':'+t.acc).join();
ok('internet recebeu baixa',d.tx.net.ov['2026-12']==='p');ok('energia de dois meses com o valor do banco',oc('2026-11')==='15500:a'&&oc('2026-12')==='16340:a',JSON.stringify(Object.values(d.tx).filter(t=>/Ener/.test(t.desc))));
ok('fatura paga',d.inv['c_2026-12']?.val===30000&&d.inv['c_2026-12'].on==='2026-12-12'&&d.inv['c_2026-12'].acc==='a',JSON.stringify(d.inv));
const tr=novos(d).filter(t=>t.type==='t');ok('transferência gravada',tr.length===1&&tr[0].acc==='a'&&tr[0].to==='b'&&tr[0].val===50000&&tr[0].paid,JSON.stringify(tr));ok('nada em dobro',novos(d).filter(t=>t.type==='d'&&!/Energia/.test(t.desc)).map(t=>t.desc).join()==='PADARIA',JSON.stringify(novos(d)));
ok('conta as baixas',/4 deram baixa em contas/.test(await txt('#main')),await txt('#main'));ok('saldo inicial intacto',saldo(d)===500000);
await p.click('[data-a=iundo]');await p.waitForTimeout(400);d=await db();const lim=o=>JSON.stringify(o,(k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).filter(e=>e[1]!=null).sort()):v);ok('desfazer volta tudo como era',lim(d.tx)===lim(ini.tx)&&!d.inv?.['c_2026-12']&&lim(d.acc)===lim(ini.acc),lim(d.tx));
// de novo, mantendo o saldo de hoje: a conta e a poupança não mudam
await lanc();await arq('x.csv',X);await p.selectOption('.ir[data-r="5"] .cm','t:b');await p.check('#ikeep');await vai();d=await db();ok('manter o saldo compensa as duas contas',d.acc.a.ini===500000+10000+15500+16340+30000+50000+1200&&d.acc.b.ini===-50000,d.acc.a.ini+' '+d.acc.b.ini);
await p.click('[data-a=inew]');await arq('x.csv',X);ok('repetir o extrato não marca nada',/Nada marcado/.test(await txt('#igo')),await txt('#irows'));
// escolher à mão tira a baixa da outra linha
await arq('y.csv','Data;Descrição;Valor\n09/01/2027;INTERNET;-100,00\n11/01/2027;INTERNET;-101,00');k=await como();ok('uma baixa por conta',k.join()==='b:net:2027-01,',k.join());await p.selectOption('.ir[data-r="1"] .cm','b:net:2027-01');k=await como();ok('trocar de linha',k.join()===',b:net:2027-01',k.join());
// fatura: parcelas que faltam
const abre=async()=>{await p.click('.bn [data-v=cartoes]');await p.click('#main .fatu [data-a=impf], .feito [data-a=impf]')},parc=async()=>Object.values((await db()).tx).filter(t=>/Loja X|Loja Y/.test(t.desc));
await abre();await arq('Nubank_2026-12-12.csv','date,title,amount\n2026-08-02,Loja X - Parcela 4/6,100.00\n2026-11-02,Loja Y 6/6,50.00\n2026-11-10,Mercado,20.00');ok('diz o que cria',/Cria também as parcelas 5\/6 e 6\/6/.test(await txt('.ir[data-r="0"]')),await txt('.ir[data-r="0"]'));await p.screenshot({path:__dirname+'/saida/importar2.png',fullPage:true});
await vai();let q=(await parc()).find(t=>/X/.test(t.desc));ok('grava 4/6 a 6/6',q.rep==='p'&&q.k0===4&&q.n===3&&q.of===6&&q.im==='2026-12'&&q.desc==='Loja X',JSON.stringify(q));ok('avisa as criadas',/criei as 2 parcelas que faltam/.test(await txt('.feito')),await txt('.feito'));
await abre();await arq('Nubank_2027-01-12.csv','date,title,amount\n2026-08-02,Loja X - Parcela 5/6,100.03\n2026-12-20,Outra,30.00');ok('fatura seguinte reconhece a parcela',/Importar 1 /.test(await txt('#igo'))&&/já está na fatura/.test(await txt('.ir[data-r="0"]')),await txt('.ir[data-r="0"]'));await vai();
await abre();await arq('Nubank_2026-12-12.csv','date,title,amount\n2026-10-02,Loja Y 2/4,40.00');await p.uncheck('#iparc');ok('dá para não criar',!/Cria também/.test(await txt('.ir[data-r="0"]')));await vai();ok('sem criar, fica avulsa',!(await parc()).find(t=>/Y 2\/4/.test(t.desc))?.rep,JSON.stringify(await parc()));
ok('sem erros',!p.errs.length,p.errs);await fim()})().catch(e=>{console.log('ERRO',e.message);process.exit(1)});

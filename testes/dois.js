// Dois aparelhos na mesma conta: o que um marca sem internet não apaga o que o outro marcou. Precisa do emulador e do srv.js.
const ir=require('./ir.js');
const{chromium}=require('playwright');let bad=0;const ok=(n,c,x='')=>{if(!c)bad++;console.log(c?'ok   ':'FALHA',n,c?'':x)};
(async()=>{const b=await chromium.launch(),P='teste-longo-123',mail='dois'+Date.now()+'@ex.com',novo=async()=>{const c=await b.newContext({viewport:{width:390,height:844},hasTouch:true,locale:'pt-BR',timezoneId:'America/Sao_Paulo'}),p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));p.setDefaultTimeout(9000);await p.goto('http://localhost:5055/planner/');await p.waitForSelector('#lgf');return p};
const pronto=p=>p.waitForFunction(()=>document.querySelector('#msg').hidden&&document.querySelector('#entra').hidden),w=ms=>new Promise(r=>setTimeout(r,ms||500));
const cel=await novo();await cel.click('[data-n=troca]');for(const[k,v]of Object.entries({nm:'Ana',sb:'Souza',em:mail,pw:P,pw2:P}))await cel.fill('#'+k,v);await cel.click('#lgb');await pronto(cel);
const M=k=>{const d=new Date();d.setDate(1);d.setMonth(d.getMonth()+k);return d.toISOString().slice(0,7)},lote=(p,l)=>p.evaluate(async l=>{(await claude.use('db')).lote(l).catch(()=>{});await new Promise(r=>setTimeout(r,300))},l);
const le=(p,c,id)=>p.evaluate(([c,id])=>new Promise(async r=>{let u;u=(await claude.use('db')).collection(c).onSnapshot(s=>setTimeout(()=>{u?.();r(s.docs.find(d=>d.id===id)?.data()||null)}))}),[c,id]);
const T=(id,o={})=>['tx',id,{id,type:'d',date:M(-3)+'-05',val:1000,desc:id,cat:'moradia',sub:'Energia',acc:'a',...o}];
await lote(cel,[['acc','a',{id:'a',name:'Conta',ini:50000}],T('luz',{rep:'m',ov:{[M(-3)]:'p'}}),T('pao'),['bud','moradia',{id:'moradia',m:{[M(-1)]:100}}]]);await w();
const pc=await novo();await pc.fill('#em',mail);await pc.fill('#pw',P);await pc.click('#lgb');await pronto(pc);await w(800);
// um toque em um botão com estes dados, sem depender de onde ele está na tela
const toca=(p,d)=>p.evaluate(d=>{const b=document.createElement('button');Object.assign(b.dataset,d);document.querySelector('#main').append(b);b.click();b.remove()},d);
const vai=async p=>{await ir(p,'lanc');await w(200)},paga=async(p,m)=>{await toca(p,{a:'pay',id:'luz',m});await w(300);if(await p.evaluate(()=>document.querySelector('#dlg').open))await p.click('#dlg .fa .pri');await w(500)};
await cel.evaluate(()=>navigator.serviceWorker.ready);await cel.context().setOffline(true);await w(300);
await vai(cel,-1);await paga(cel,M(-1));ok('celular marca sem internet',(await le(cel,'tx','luz')).ov[M(-1)]==='p');
await vai(pc,-2);await paga(pc,M(-2));ok('computador marca outro mês',(await le(pc,'tx','luz')).ov[M(-2)]==='p');
// no mesmo intervalo: o computador muda a descrição e um limite; o celular, o limite de outro mês
let x=await le(pc,'tx','luz');await lote(pc,[['tx','luz',{...x,desc:'Luz nova'},x]]);let y=await le(pc,'bud','moradia');await lote(pc,[['bud','moradia',{...y,m:{...y.m,[M(0)]:200}},y]]);y=await le(cel,'bud','moradia');await lote(cel,[['bud','moradia',{...y,m:{...y.m,[M(1)]:300}},y]]);
// o computador exclui o pão, e o celular, sem saber, mexe nele
await lote(pc,[['tx','pao',null]]);y=await le(cel,'tx','pao');await lote(cel,[['tx','pao',{...y,paid:true},y]]);
await cel.context().setOffline(false);await cel.waitForFunction(()=>!window.nuvemFalta(),null,{timeout:25000});const t0=Date.now();for(let i=0;i<40&&((await le(cel,'tx','luz')).desc!=='Luz nova'||(await le(cel,'bud','moradia')).m[M(0)]!==200||await le(cel,'tx','pao'));i++)await w(500);await w(1500); // a mudança do computador precisa chegar; se não chegar em 20 s, as checagens abaixo falham
const chegou=Date.now()-t0;if((await le(cel,'bud','moradia')).m[M(0)]!==200){const a=JSON.stringify(await le(cel,'bud','moradia'));await w(8000);console.log('DIAG espera',chegou,a,'8 s depois',JSON.stringify(await le(cel,'bud','moradia')))}
for(const[n,p]of[['celular',cel],['computador',pc]]){x=await le(p,'tx','luz');ok(n+': os dois pagamentos ficam',x.ov[M(-1)]==='p'&&x.ov[M(-2)]==='p'&&x.ov[M(-3)]==='p'&&x.desc==='Luz nova',JSON.stringify(x));y=await le(p,'bud','moradia');ok(n+': os limites dos dois ficam',Object.values(y.m).join()==='100,200,300'||Object.keys(y.m).length===3,JSON.stringify(y));ok(n+': o que foi excluído não volta pela metade',await le(p,'tx','pao')===null)}
// desfazer só desfaz o que este aparelho fez
await vai(cel,0);await paga(cel,M(0)).catch(e=>ok('achou o mês atual',false,e.message));x=await le(pc,'tx','luz');const ov={...x.ov};delete ov[M(-2)];await lote(pc,[['tx','luz',{...x,ov},x]]);await w(500);await cel.click('#toast button');await w(900);x=await le(pc,'tx','luz');ok('desfazer mexe só no próprio mês',x.ov[M(0)]===undefined&&x.ov[M(-2)]===undefined&&x.ov[M(-1)]==='p',JSON.stringify(x.ov));
ok('sem erros',!cel.errs.length&&!pc.errs.length,[cel.errs,pc.errs].join());await b.close();console.log(bad?bad+' falhas':'tudo certo');process.exit(bad?1:0)})().catch(e=>{console.log('ERRO',e.message);process.exit(1)});

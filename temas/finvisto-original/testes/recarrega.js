// Recarregar mantém a tela; abrir de novo começa no Início. Números inventados.
// O relógio falso esconde o tipo de navegação, então aqui vale o de verdade.
process.env.HOJE='real';
(async()=>{const tx={};for(let i=0;i<40;i++)tx['t'+i]={id:'t'+i,type:'d',date:'2027-01-'+String(1+i%28).padStart(2,'0'),val:1000+i,desc:'Compra '+i,cat:'mercado',sub:'',acc:'a',paid:false};
const S0={acc:{a:{id:'a',name:'Banco Azul',ini:500000}},card:{c:{id:'c',name:'Bege',close:3,due:10,limit:900000},d:{id:'d',name:'Verde',close:3,due:10,limit:900000}},inv:{},goal:{g:{id:'g',name:'Viagem',target:100000,on:'2026-12-01'}},gmov:{},inve:{},bud:{},tx};
const{p,ok,fim}=await require('./base.js')(5140,S0,true),D=e=>p.evaluate(e=>__dentro(e),e),w=()=>p.waitForTimeout(250),pronto=async()=>{await p.waitForFunction(()=>document.querySelector('#msg').hidden);await w()},re=async()=>{await p.reload();await pronto()},onde=()=>D('JSON.stringify([view,ym,mode,edt,selCard,selGoal,flt])');
for(const v of await D('Object.keys(V)')){if(v==='eco')continue;await D(`(view='${v}',ym='2027-01',selGoal='g',go())`);await w();const a=await onde();await re();const b=await onde();ok('mantém '+v,a===b,a+' '+b)}
await D("(view='edu',edt='emp',go())");await w();await re();ok('mantém a aba',/Empréstimo/.test(await p.innerText('.rol [aria-pressed=true]')));
await D("(view='cartoes',selCard='d',ym='2027-02',go())");await w();await re();ok('mantém cartão e mês',/"2027-02".*"d"/.test(await onde()),await onde());
await D("(view='lanc',flt='tudo',ym='2027-01',go())");await w();await p.evaluate(()=>scrollTo(0,700));await w();await re();ok('mantém a posição',Math.abs(await p.evaluate(()=>scrollY)-700)<60,await p.evaluate(()=>scrollY));
ok('não guarda valores',await p.evaluate(()=>{dispatchEvent(new Event('pagehide'));const s=sessionStorage.getItem('tela');return s&&!/Compra|Banco|Viagem/.test(s)}));
await p.evaluate(()=>{scrollTo(0,0)});await p.click('#nav [data-v=lanc], [data-a=view][data-v=lanc]').catch(()=>{});await w();await re();await p.click('h1');await w();await p.goBack();await w();ok('voltar leva ao Início',/^\["inicio"/.test(await onde()),await onde());
await D("(view='fixos',go())");await w();await p.goto('about:blank');await p.goto('http://localhost:5140/');await pronto();ok('abrir de novo começa no Início',/^\["inicio"/.test(await onde()),await onde());
await D("(view='fixos',go())");await w();await p.goto('http://localhost:5140/?abre=edu');await pronto();ok('atalho vale mais',/^\["edu"/.test(await onde()),await onde());
ok('sem erros',!p.errs.length,p.errs);await fim()})().catch(e=>{console.log('ERRO',e.message);process.exit(1)});

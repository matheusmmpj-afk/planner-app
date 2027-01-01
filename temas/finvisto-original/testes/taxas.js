// Selic, CDI e IPCA em Investimentos: mostra, guarda para abrir sem internet, avisa quando falha ou está velho.
(async()=>{const base={acc:{a:{id:'a',name:'Banco',ini:100000}},card:{},inv:{},goal:{},gmov:{},inve:{},bud:{},tx:{}},{p,ok,fim}=await require('./base.js')(5141,base,true);
let modo='ok',n=0;const D={selic:{v:10.5,ref:'2027-01-27'},cdi:{v:10.4,ref:'2026-12-23'},ipca12:{v:4,ref:'2026-11-01'},ipca:{v:-0.1,ref:'2026-11-01'},poup:{v:0.67,ref:'2026-12-23'},em:'2026-12-23'};
await p.route('**/dados/indices.json',r=>{n++;modo==='ok'?r.fulfill({json:D,headers:{'access-control-allow-origin':'*'}}):modo==='ruim'?r.fulfill({json:{selic:{v:'<img>'}},headers:{'access-control-allow-origin':'*'}}):r.abort()});
const vai=()=>p.evaluate(()=>__dentro("(taxT=0,view='invest',go())")),txt=()=>p.locator('#taxas').innerText(),espera=async s=>{await p.waitForFunction(s=>document.querySelector('#taxas')?.innerText.includes(s),s).catch(()=>{});return(await txt()).includes(s)};
try{ok('não busca fora da tela',n===0);
modo='cai';await vai();ok('sem internet avisa',await espera('Não consegui buscar'),await txt());
await p.evaluate(()=>__dentro('render()'));await p.waitForTimeout(150);ok('não insiste sem parar',n===1,n);
modo='ruim';await vai();await p.waitForTimeout(200);ok('recusa resposta estranha',await espera('Não consegui buscar')&&!await p.locator('#taxas img').count());
modo='ok';await vai();ok('mostra as três',await espera('10,50%')&&await espera('10,40%')&&await espera('4,00%'),await txt());
const t=await txt();ok('ganho real, mês e data',t.includes('6,15% ao ano acima')&&t.includes('novembro')&&t.includes('−0,10%')&&t.includes('23/12/2026'),t);
const k=n;await p.evaluate(()=>__dentro('render()'));await p.waitForTimeout(150);ok('relê só de hora em hora',n===k);
const R=()=>p.locator('#rende').innerText(),r=await R();
// 1 ano, IR 17,5%: 10,40 x 0,825 = 8,58; 115% por dia útil dá 12,05 bruto e 9,94 líquido; poupança 0,67 ao mês dá 8,34 ao ano
ok('compara já sem imposto',r.includes('8,58%')&&r.includes('9,94%')&&r.includes('8,34%')&&/Turbo do Nubank é a que mais rende/.test(r),r);ok('sem empréstimo não fala de dívida',!r.includes('dívida'));
await p.click('#rende [data-a=rpz][data-v="0"]');ok('6 meses paga mais imposto',(await R()).includes('8,02%'),await R());await p.click('#rende [data-a=rpz][data-v="1"]');
await p.fill('#ofp','130');ok('oferta entra na lista e ganha',/Sua oferta é a que mais rende/.test(await R()));await p.fill('#ofp','95');await p.selectOption('#ofk','lci');ok('LCI em 2026 sem imposto',(await R()).includes('9,86%'),await R());
await p.fill('#ofp','<b>9');ok('oferta só aceita número',await p.inputValue('#ofp')==='9');await p.fill('#ofp','');
await p.evaluate(()=>__dentro("(S.tx.e={id:'e',type:'d',desc:'Empréstimo teste',date:'2026-11-05',val:50000,rep:'p',n:12,acc:'a'},S.bud._edu={id:'_edu',m:{},ant:{e:{j:4,em:'2026-12-01'}}},render())"));ok('com empréstimo caro, avisa antes',(await R()).includes('4,00% ao mês'),await R());
await p.locator('#rende').screenshot({path:__dirname+'/saida/taxas.png'});
await p.evaluate(()=>document.fullscreenElement&&document.exitFullscreen());await p.waitForTimeout(300);
for(const w of[320,360,412,1200]){await p.setViewportSize({width:w,height:800});await p.waitForTimeout(150);ok('cabe em '+w,await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))}
modo='cai';await p.evaluate(()=>__dentro("(taxas=JSON.parse(localStorage.getItem('taxas')))"));await vai();await p.waitForTimeout(200);ok('sem internet mantém o último',(await txt()).includes('10,50%'));
await p.evaluate(()=>__dentro("(taxas={...taxas,em:'2026-12-01'},render())"));ok('avisa quando está velho',(await txt()).includes('pode ter mudado'));
ok('sem erros',!p.errs.length,p.errs)}catch(e){ok('ERRO '+e.message,false)}await fim()})()

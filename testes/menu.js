// Menu por assunto: tudo o que existe continua acessível, no celular e no computador.
(async()=>{const S0={acc:{a:{id:'a',name:'Conta',ini:500000}},card:{c:{id:'c',name:'Loja 1',close:5,due:12,limit:400000}},tx:{}};
const{p,ok,fim}=await require('./base.js')(5133,S0,true),w=(n=250)=>p.waitForTimeout(n),D=e=>p.evaluate(e=>__dentro(e),e),ks=s=>p.$$eval(s+' [data-a=view]',l=>l.map(e=>e.dataset.v));
const tam=async(a,b)=>{await p.evaluate(()=>document.fullscreenElement&&document.exitFullscreen());await w(300);await p.setViewportSize({width:a,height:b});await w(300)},todas=await D('NAV.map(x=>x[0])'),barra=await ks('.bn');
await p.click('.bn [data-a=mais]');await w();const M=await ks('#mais');ok('menu e barra somam todas as telas, sem repetir',[...M,...barra].sort().join()===[...todas].sort().join(),[M,barra].join('|'));
ok('títulos dos grupos',(await p.$$eval('#mais h3',l=>l.map(e=>e.textContent))).join()==='Entradas e saídas,Meu dinheiro,Planejar');ok('tamanho dos grupos',(await p.$$eval('#mais .mgr',l=>l.map(e=>e.querySelectorAll('button').length))).join()==='4,5,4,2');
await p.click('#mais [data-v=invest]');await w();ok('abre a tela e fecha o menu',await p.innerText('#ttl')==='Investimentos'&&!await p.$eval('#mais',e=>e.open));
await p.click('.bn [data-a=mais]');await w();ok('marca onde está',await p.$eval('#mais [aria-current]',e=>e.dataset.v)==='invest');
for(const[a,b]of[[320,640],[384,790]]){await tam(a,b);ok(a+' cabe',await p.$eval('#mais',e=>e.scrollWidth<=e.clientWidth&&e.scrollHeight<=e.clientHeight+1&&[...e.querySelectorAll('.t')].every(x=>x.scrollWidth<=x.clientWidth+1)),await p.$eval('#mais',e=>e.scrollHeight+'/'+e.clientHeight));await p.screenshot({path:`${__dirname}/saida/menu-${a}.png`})}
await p.click('#mais [data-a=xmais]');
for(const h of[850,740]){await tam(1300,h);const L=await ks('#side');ok('computador tem todas, '+h,[...L].sort().join()===[...todas].sort().join());ok('lateral sem rolar, '+h,await p.$eval('#side .in',e=>e.scrollHeight<=e.clientHeight+1),await p.$eval('#side .in',e=>e.scrollHeight+'/'+e.clientHeight));await p.screenshot({path:`${__dirname}/saida/menu-${h}.png`})}
await D("(col=true,shell(),0)");await w(400);ok('recolhido cabe',await p.$eval('#side .in',e=>e.scrollWidth<=e.clientWidth&&e.scrollHeight<=e.clientHeight+1));await p.screenshot({path:__dirname+'/saida/menu-col.png'});
ok('sem erros',!p.errs.length,p.errs);await fim()})().catch(e=>{console.log('ERRO',e.message);process.exit(1)});

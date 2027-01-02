// Animações: luz que respira na abertura, caixa sobre a tela com a borda acesa, arco no campo da conversa, abas que deslizam e nome no topo ao rolar.
const{chromium}=require('playwright'),fs=require('fs'),D=__dirname+'/../site/',T={html:'text/html',js:'text/javascript',css:'text/css',woff2:'font/woff2',png:'image/png'};
const s=require('http').createServer((q,r)=>{const f=q.url.slice(1).split('?')[0]||'index.html';if(!fs.existsSync(D+f)){r.statusCode=404;return r.end()}r.setHeader('content-type',T[f.split('.').pop()]||'application/octet-stream');r.end(fs.readFileSync(D+f))}).listen(5277,async()=>{
const b=await chromium.launch();let bad=0;const ok=(n,c,x='')=>{if(!c)bad++;console.log(c?'ok   ':'FALHA',n,c?'':x)};
try{const c=await b.newContext({viewport:{width:384,height:832},hasTouch:true,isMobile:true,locale:'pt-BR',timezoneId:'America/Sao_Paulo'}),p=await c.newPage(),er=[];p.setDefaultTimeout(8000);p.on('pageerror',e=>er.push(e.message));p.on('console',m=>{if(/Content Security/.test(m.text()))er.push(m.text())});
  await c.clock.setFixedTime(new Date('2027-01-12T13:00:00-03:00'));const w=(t=350)=>p.waitForTimeout(t),ir=()=>p.goto('http://localhost:5277/');
  const pos=()=>p.$eval('.luz>div',e=>new DOMMatrix(getComputedStyle(e).transform).f),tela=()=>p.evaluate(()=>document.querySelector('.vw').className.match(/v-(\w+)/)[1]),aberta=()=>p.$eval('#cmp',e=>e.open),dados=()=>p.evaluate(()=>Object.keys(JSON.parse(localStorage.getItem('ft:dados')).tx).length);
  await ir();await p.waitForSelector('.luz.resp',{state:'attached'});let max=0;for(let i=0;i<14;i++){max=Math.max(max,await pos());await w(130)}ok('a luz desce na abertura',max>120,max);await w(2900);ok('e volta para o lugar',Math.abs(await pos())<1);
  const y0=await pos();await w(600);ok('depois fica quieta',await pos()===y0&&await p.$$eval('.luz i',l=>l.every(e=>!e.getAnimations().length)));
  const op=q=>p.$eval(q,e=>+getComputedStyle(e).opacity);ok('no topo, nome escondido',await op('.nmt')===0&&await op('.pini .oi')===1);
  await p.evaluate(()=>scrollTo(0,65));await w(200);ok('no meio da rolagem, nome e abas não se misturam',!(await op('.nmt')>.05&&await op('.pini .qab')>.05));
  await p.evaluate(()=>scrollTo(0,420));await w();ok('rolando, o nome aparece no topo',await op('.nmt')===1&&await p.$eval('.nmt',e=>{const r=e.getBoundingClientRect();return r.top>0&&r.bottom<80&&r.right<innerWidth-120}));
  await p.click('#vozB');await w();ok('a caixa abre sem sair da tela',await aberta()&&await tela()==='inicio');ok('o teclado já pode digitar',await p.evaluate(()=>document.activeElement.id==='cpT'));ok('enviar começa desligado',await p.$eval('#cpB',e=>e.disabled));
ok('brilho só nas laterais, barra do relógio intocada',await p.$eval('.brl',e=>getComputedStyle(e,'::before').content==='none')&&await p.$eval('meta[name=theme-color]',e=>e.content)==='#0a0a0c');
  ok('a borda acende',await op('.brl i')>.8);await w(2700);ok('e assenta',Math.abs(await op('.brl i')-.42)<.02);
  const cx=()=>p.$eval('.cpx',e=>{const r=e.getBoundingClientRect();return[r.top,r.bottom]});const a=await cx();await p.evaluate(()=>document.querySelector('#cmp').style.setProperty('--tec','310px'));await w(400);const d=await cx();ok('sobe com o teclado',Math.abs(a[1]-d[1]-310)<2&&d[0]>60,[a,d].join());
  await p.goBack();await w();ok('voltar fecha a caixa e fica na tela',!await aberta()&&await tela()==='inicio');await p.evaluate(()=>scrollTo(0,0));
  await p.click('#vozB');await w();await p.click('.cpf');await w();ok('o X fecha',!await aberta());
  await p.click('#vozB');await w();const n=await dados();await p.fill('#cpT','o que vence nos próximos 7 dias?');ok('com texto, enviar liga',!await p.$eval('#cpB',e=>e.disabled));await p.press('#cpT','Enter');await w(500);
  ok('enviar leva à conversa com a resposta',!await aberta()&&await tela()==='conversa'&&/vence/.test(await p.innerText('.cvm'))&&(await p.innerText('.cvm')).length>40);ok('pergunta não grava nada',await dados()===n);
  const arc=()=>p.$$eval('.arco rect',l=>l.map(e=>parseFloat(getComputedStyle(e).strokeDashoffset)));const A=await arc();await w(300);const B=await arc();ok('o arco corre em volta do campo',A.length===14&&A.every((v,i)=>v!==B[i]));
  ok('a ponta de todos os traços anda junta',await p.$$eval('.arco rect',l=>{const t=l.map(e=>{const k=getComputedStyle(e);return parseFloat(k.getPropertyValue('--l'))-parseFloat(k.strokeDashoffset)});return Math.max(...t)-Math.min(...t)<.5}));
  ok('o arco não atrapalha o toque',await p.$eval('#cvT',e=>{const r=e.getBoundingClientRect();return document.elementFromPoint(r.x+60,r.y+r.height/2)===e}));
  await p.click('#volt');await w();await p.click('.qab [data-v=invest]');await w(120);ok('as abas deslizam',await p.evaluate(()=>document.documentElement.dataset.ir==='d'));await w(700);ok('e chega em Investimentos',await tela()==='invest'&&await p.evaluate(()=>!document.documentElement.dataset.ir));
  await p.click('.qab [data-v=inicio]');await w(900);ok('volta para Contas',await tela()==='inicio');await p.click('.qab [data-v=cartoes]');await w(900);ok('e vai a Cartões',await tela()==='cartoes');
  await p.emulateMedia({reducedMotion:'reduce'});await ir();await w(1700);await p.click('#vozB');await w();ok('com movimento reduzido, tudo abre parado',await aberta()&&await p.evaluate(()=>!document.getAnimations().some(x=>x.playState==='running')));
  ok('sem erro na página',!er.length,er.join(' | '));await c.close()
}catch(e){bad++;console.log('ERRO',e.message)}await b.close();s.close();console.log(bad?bad+' falhas':'tudo certo');process.exit(bad?1:0)});

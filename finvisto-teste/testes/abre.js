// Abre o site/ montado, como no ar, e confere: exemplos no mês atual, gravação neste navegador, volta aos exemplos e nenhum pedido ao Firebase.
const{chromium,devices}=require('playwright'),fs=require('fs'),D=__dirname+'/../site/',O=process.env.FOTOS||'',T={html:'text/html',js:'text/javascript',css:'text/css',woff2:'font/woff2',png:'image/png'};
const s=require('http').createServer((q,r)=>{const f=q.url.slice(1).split('?')[0]||'index.html';if(!fs.existsSync(D+f)){r.statusCode=404;return r.end()}r.setHeader('content-type',T[f.split('.').pop()]||'application/octet-stream');r.end(fs.readFileSync(D+f))}).listen(5271,async()=>{
const b=await chromium.launch();let bad=0;const ok=(n,c,x='')=>{if(!c)bad++;console.log(c?'ok   ':'FALHA',n,c?'':x)};
try{for(const dia of['2027-01-01','2027-01-20','2027-07-31']){
  const c=await b.newContext({...devices['Galaxy S9+'],locale:'pt-BR',timezoneId:'America/Sao_Paulo'}),p=await c.newPage(),er=[],fora=new Set;p.setDefaultTimeout(8000);
  await c.clock.setFixedTime(new Date(dia+'T12:00:00-03:00'));p.on('pageerror',e=>er.push(e.message));p.on('console',m=>{if(/Content Security/.test(m.text()))er.push(m.text())});
  p.on('request',r=>{const h=new URL(r.url()).host;if(h&&h!=='localhost:5271')fora.add(h)});
  const abre=async()=>{await p.goto('http://localhost:5271/');await p.waitForFunction(()=>document.querySelector('#msg').hidden&&!document.querySelector('#abre'))},le=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('ft:dados')));
  await abre();const d=await le(),m=dia.slice(0,7),tx=Object.values(d.tx);
  ok(dia+' gastos no mês atual',tx.filter(t=>t.date.startsWith(m)).length>=16,tx.map(t=>t.date).sort().at(-1));
  ok(dia+' nada lançado no futuro',!tx.some(t=>!t.rep&&t.date>dia));ok(dia+' datas válidas',!/20\d\d-(00|1[3-9])/.test(JSON.stringify(d)));
  ok(dia+' faturas antigas pagas',Object.entries(d.inv).every(([k,x])=>k===x.card+'_'+x.m)&&!/Atrasad[ao]|Vencida/.test(await p.innerText('body')),JSON.stringify(Object.keys(d.inv)));ok(dia+' tela com valores',/R\$/.test(await p.innerText('#app, body')));
  if(O&&dia.endsWith('20'))await p.screenshot({path:O+'ft1.png'});
  if(dia==='2027-01-20'){
    await p.evaluate(async()=>{const db=await window.claude.use('db');await db.lote([['tx','novo1',{id:'novo1',type:'d',desc:'Teste gravado',val:1234,date:'2027-01-20',acc:'a',cat:'extras',sub:'',paid:true}]])});
    await abre();ok('o lançamento continua depois de recarregar',(await le()).tx.novo1?.val===1234);
    await p.evaluate(()=>{const d=document.createElement('div');d.id='zz';d.innerHTML=window.contaNuvem();document.body.append(d);d.querySelector('[data-ft=volta]').click()});
    ok('um toque só não apaga',!!(await le()).tx.novo1);
    await Promise.all([p.waitForEvent('load'),p.evaluate(()=>document.querySelector('#zz [data-ft=volta]').click())]);await p.waitForTimeout(500);ok('segundo toque volta aos exemplos',!(await le()).tx.novo1);
    await p.evaluate(()=>navigator.serviceWorker.ready);await p.waitForTimeout(600);await c.setOffline(true);await abre();ok('abre sem internet',true);await c.setOffline(false)}
  ok(dia+' sem erro na página',!er.length,er.join(' | '));ok(dia+' só fala com o próprio site e as taxas',![...fora].some(h=>h!=='raw.githubusercontent.com'),[...fora]);await c.close()}
  if(O){const p=await b.newPage({viewport:{width:1440,height:900}});await p.goto('http://localhost:5271/');await p.waitForTimeout(1500);await p.screenshot({path:O+'ft2.png'})}
}catch(e){bad++;console.log('ERRO',e.message)}await b.close();s.close();console.log(bad?bad+' falhas':'tudo certo');process.exit(bad?1:0)});

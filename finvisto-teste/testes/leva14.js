// O botão redondo abre a conversa, lançar fica em Lançamentos, agentes assinam as respostas, histórico e fundo vivo.
process.env.HOJE='2027-01-13T12:00:00-03:00';
(async()=>{const S0={acc:{a:{id:'a',name:'Inter',ini:900000}},card:{c:{id:'c',name:'Nubank 8765',close:28,due:10,limit:100000}},inv:{},bud:{},goal:{g:{id:'g',name:'Viagem <i>',target:12000000,due:'2027-04-20',on:'2027-01-01'}},gmov:{},inve:{},tx:{t:{id:'t',type:'d',date:'2027-01-12',val:3000,desc:'Feira',cat:'mercado',sub:'',acc:'a',paid:true}}};
const{p,ok,fim}=await require('./base.js')(5161,S0,true),D=e=>p.evaluate(e=>__dentro(e),e),w=(n=150)=>p.waitForTimeout(n),t=async s=>(await p.innerText(s)).replace(/\s+/g,' ');p.setDefaultTimeout(3000);let x;
const sai=()=>p.evaluate(()=>document.fullscreenElement&&document.exitFullscreen());
await D("(modoFs='0',0)");await sai();await p.setViewportSize({width:390,height:844});await w(300);
ok('sem botão de lançar no Início',!await p.$('#hd [data-a=new],#bn [data-a=new]'));
for(const v of['agentes','cartoes','invest']){await D(`(view='${v}',go(),0)`);ok('nem em '+v,!await p.$('#hd [data-a=new],#bn [data-a=new]'))}
await D("(view='lanc',go(),0)");await w();x=await p.$eval('#add',e=>{const r=e.getBoundingClientRect();return[innerWidth-r.right,r.top,r.width,getComputedStyle(e).backgroundColor]});
ok('mais verde no canto de Lançamentos',x[0]<24&&x[1]<40&&x[2]>=44&&x[3]==='rgb(201, 236, 60)',x);
await p.click('#add');await w();ok('abre o lançamento',await p.isVisible('#dlg #v'));await p.evaluate(()=>document.querySelector('#dlg').close());
await D("(view='inicio',go(),0)");await p.click('.b2');await w();x=await t('#main');
ok('botão redondo abre a conversa',await D("view==='conversa'")&&/Como posso te ajudar\?/.test(x)&&/Conhecer os agentes/.test(x),x);
ok('pontinhos desenhados',await p.$eval('.pix',c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=3;i<d.length;i+=4)n+=d[i]>0;return n>200&&n<c.width*c.height*.9}));
const pic=()=>p.$eval('.pix',c=>c.toDataURL());let a=await pic();await w(400);ok('parado com animações reduzidas',a===await pic());
await p.emulateMedia({reducedMotion:'no-preference'});await D('(render(),0)');a=await pic();await w(900);ok('e passeia no normal',a!==await pic());
ok('a luz gira em 3,7 s',await p.$eval('.arco rect',e=>getComputedStyle(e).animationDuration)==='3.7s');await p.emulateMedia({reducedMotion:'reduce'});
// time
await D("(['vigia','meta','freio'].forEach(k=>agS.t[k]=1),agC=null,agSalva(),render(),0)");ok('time na conversa',await p.$$eval('.cvtl button',l=>l.map(e=>e.innerText.trim()).join())==='Vigia,Freio,Meta');
await p.click('.cvtl [data-v=meta]');await w();x=await t('#cvm');ok('chamar o agente traz o recado dele',/^Meta .*Viagem <i>/.test(x),x);
const diz=async f=>{await p.fill('#cvT',f);await p.keyboard.press('Enter');await w()};
await diz('Como estão minhas metas?');ok('o agente do assunto assina',await p.$$eval('.cvr',l=>l.at(-1).querySelector('.agc strong')?.textContent)==='Meta');
ok('valor longo não vaza',await p.$$eval('.cvl b',l=>l.every(e=>e.getBoundingClientRect().right<=innerWidth-10)));
await diz('quanto entrou este mês?');ok('sem dono, responde sem assinatura',!await p.$$eval('.cvr',l=>l.at(-1).querySelector('.agc')));
await diz('30 padaria');await p.click('#volt');await w();await p.click('.b2');await w();ok('lançamento esperando resposta não se perde',/Posso lançar assim/.test(await t('#cvm')));
await p.click('[data-a=xnao]');await p.click('#volt');await p.click('.b2');await w();ok('depois disso, conversa nova',/Como posso/.test(await t('#main')));
// histórico
await p.click('[data-a=xhis]');await w();x=await t('#mais');ok('histórico guarda perguntas, não lançamentos',/Como estão minhas metas\? .*2 perguntas/.test(x)&&!/padaria/.test(x),x);
ok('e nenhum valor',!/R\$|\d,\d\d/.test(await p.evaluate(()=>localStorage.getItem('papos'))));
await p.click('[data-a=xhab]');await w();ok('reabre com as respostas de agora',await D('CV.length===4')&&/em 1 meta/.test(await t('#cvm')));
await p.click('[data-a=xhis]');await p.click('[data-a=xhap]');await w();ok('apagar todas',/vão aparecer aqui/.test(await t('#mais')));
await p.click('#mais [data-a=xlimpa]');await w();ok('nova conversa',await D('CV.length===0'));
await p.evaluate(()=>localStorage.setItem('papos','[3,null,{"em":1,"p":[5]},{"em":2,"p":["<b>oi"]}]'));await p.click('[data-a=xhis]');await w();
ok('guardado estragado não quebra',(await p.$$('[data-a=xhab]')).length===1&&/<b>oi/.test(await t('#mais')));await p.click('#mais [data-a=xmais]');
// menu do mais
await p.click('#cvA');await w();ok('menu do mais',/Arquivo.*Agentes/.test(await t('#anx'))&&await p.getAttribute('#cvA','aria-expanded')==='true');
await p.keyboard.press('Escape');ok('Esc fecha só o menu',!await p.$('#anx')&&await D("view==='conversa'"));
await p.click('#cvA');await p.click('.cv0 h2');ok('tocar fora fecha',!await p.$('#anx'));
await p.click('#cvA');const[f]=await Promise.all([p.waitForEvent('filechooser'),p.click('#anx label')]);
await f.setFiles({name:'extrato.csv',mimeType:'text/csv',buffer:Buffer.from('Data,Descrição,Valor\n10/01/2027,Loja Azul,-25.50\n11/01/2027,Loja Verde,-12.00\n')});await w(600);
ok('arquivo vai para a importação',await D("view==='importar'&&imp.name==='extrato.csv'")&&await D("JSON.stringify(imp.list||imp.raw).includes('Loja Azul')"),(await t('#main')).slice(0,300));
for(const[W,H]of[[320,568],[390,844],[820,1100],[1440,900]]){await sai();await p.setViewportSize({width:W,height:H});await D("(CV=[],view='conversa',go(),0)");await w();await p.click('#cvA');
 ok('conversa cabe em '+W,await p.evaluate(()=>{const r=document.querySelector('#anx').getBoundingClientRect(),b=document.querySelector('.cvi>div').getBoundingClientRect();return document.documentElement.scrollWidth<=innerWidth&&r.left>=0&&r.right<=innerWidth&&r.bottom<=b.top+4}));
 await p.keyboard.press('Escape');await D("(view='lanc',go(),0)");await w();ok('Lançamentos cabe em '+W,await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&document.querySelector('#add').offsetWidth>0))}
ok('sem erros',!p.errs.length,p.errs);await fim()})().catch(e=>{console.log('FALHA',e.message);process.exit(1)});

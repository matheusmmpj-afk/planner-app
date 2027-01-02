// Widgets do Início: segurar abre o menu, três tamanhos, ocultar, arrastar com o dedo e galeria.
process.env.HOJE='2027-01-13T12:00:00-03:00';
(async()=>{const tx={},T=(id,date,val,desc,o={})=>tx[id]={id,type:'d',date,val,desc,cat:'mercado',sub:'',acc:'a',paid:true,...o};
T('t1','2027-01-12',3000,'Feira <b>');T('t2','2027-01-10',4500,'Padaria');T('t3','2027-01-15',12000,'Luz',{paid:false});T('t4','2027-01-09',2990,'Netflix',{rep:'m',cat:'assin'});
T('t5','2027-01-08',20000,'Notebook',{acc:undefined,card:'c',im:'2027-02',rep:'p',n:10,from:1,of:10,paid:false});
const S0={acc:{a:{id:'a',name:'Inter',ini:900000},b:{id:'b',name:'Carteira',ini:5000}},card:{c:{id:'c',name:'Nubank 8765',close:28,due:10,limit:500000}},inv:{},bud:{},goal:{},gmov:{},inve:{i:{id:'i',name:'CDB',val:100000}},tx};
const{p,ok,fim}=await require('./base.js')(5163,S0,true),D=e=>p.evaluate(e=>__dentro(e),e),w=(n=150)=>p.waitForTimeout(n),t=async s=>(await p.innerText(s)).replace(/\s+/g,' ');p.setDefaultTimeout(3000);let x;
const sai=()=>p.evaluate(()=>document.fullscreenElement&&document.exitFullscreen()),cdp=await p.context().newCDPSession(p);
const to=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]}),meio=async k=>p.$eval(`#main .wids [data-w=${k}]`,e=>{e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]});
const segura=async(k,ms=600)=>{const c=await meio(k);await w(80);await to('touchStart',...c);await w(ms);return c},ordem=()=>p.$$eval('#main .wids .wc',l=>l.map(e=>e.dataset.w)),guardado=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('quadros')));
await D("(modoFs='0',0)");await sai();await p.setViewportSize({width:390,height:844});await w(300);
// segurar
await segura('cat',200);await to('touchEnd');await w();ok('toque curto abre a tela, não o menu',!await p.$('#wmn[open]')&&await D("view==='cats'"),await D('view'));await D("(view='inicio',go(),0)");await w();
await segura('cat');ok('segurar abre o menu',await p.isVisible('#wmn'));await to('touchEnd');await w();x=await t('#wmn');ok('soltar não fecha nem abre outra tela',/Ocultar dados Editar widgets Remover 2x2 2x4 4x4/.test(x)&&await D("view==='inicio'"),x);
ok('menu dentro da tela',await p.$eval('#wmn',e=>{const r=e.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight}));ok('tamanho atual marcado',await p.$eval('#wmn [aria-pressed=true]',e=>e.textContent)==='2x2');
// tamanhos
const larg=k=>p.$eval(`#main .wids [data-w=${k}]`,e=>[e.offsetWidth/e.parentElement.offsetWidth,e.offsetHeight]);const a1=await larg('cat');await p.click('#wmn [data-a=wms][data-v=m]');await w();const a2=await larg('cat');await segura('cat');await to('touchEnd');await p.click('#wmn [data-a=wms][data-v=g]');await w();const a3=await larg('cat');
ok('três tamanhos de verdade',a1[0]<.55&&a2[0]>.95&&a3[0]>.95&&a3[1]>a2[1]+20,[a1,a2,a3]);
// ocultar
await segura('saldo');await to('touchEnd');await p.click('#wmn [data-a=wmh]');await w();ok('oculta só este',!/\d,\d\d/.test(await t('#main .wids [data-w=saldo]'))&&/\d,\d\d/.test(await t('#main .wids [data-w=cat]'))&&await D('hidden===false'),await t('#main .wids [data-w=saldo]'));
await p.reload();await p.waitForFunction(()=>document.querySelector('#msg').hidden);await w(200);ok('lembra tamanho e oculto',(await larg('cat'))[1]>a2[1]&&!/\d,\d\d/.test(await t('#main .wids [data-w=saldo]')));
await segura('saldo');await to('touchEnd');ok('agora oferece mostrar',/Mostrar dados/.test(await t('#wmn')));await p.click('#wmn [data-a=wmh]');await w();ok('mostra de novo',/\d,\d\d/.test(await t('#main .wids [data-w=saldo]')));
// voltar fecha o menu
await segura('saldo');await to('touchEnd');await w();await p.keyboard.press('Escape');await w();ok('voltar fecha só o menu',!await p.$('#wmn[open]')&&await D("view==='inicio'"));
// rolar não abre menu
{const c=await meio('ult');await to('touchStart',...c);for(let i=1;i<8;i++){await to('touchMove',c[0],c[1]-i*20);await w(16)}await w(500);await to('touchEnd');await w();ok('rolar a tela não abre o menu',!await p.$('#wmn[open]')&&await D("view==='inicio'&&!wEd"))}
// edição e arrasto
await segura('saldo');await to('touchEnd');await p.click('#wmn [data-a=wme]');await w();ok('modo de edição',await D('wEd')&&(await p.$$('.wx')).length===(await ordem()).length);const o0=await ordem();
const leva=async(de,ate)=>{const A=await segura(de,300),B=await p.$eval(`#main .wids [data-w=${ate}]`,e=>{const r=e.getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]});for(let i=1;i<=10;i++){await to('touchMove',A[0]+(B[0]-A[0])*i/10,A[1]+(B[1]-A[1])*i/10);await w(20)}await w(60);await to('touchEnd');await w()};
const d0=o0.indexOf('saldo');await leva('saldo',o0[d0+1]);let o1=await ordem();ok('arrastar para baixo troca o lugar',o1.indexOf('saldo')===d0+1&&o1.length===o0.length&&new Set(o1).size===o0.length,[o0,o1]);ok('guardou',(await guardado()).o.indexOf('saldo')>(await guardado()).o.indexOf(o0[d0+1]));
await leva('saldo',o0[d0+1]);ok('arrastar para cima volta',(await ordem()).join()===o0.join(),await ordem());ok('soltar não abre nada',await D("view==='inicio'&&wEd")&&!await p.$('#wmn[open]'));
ok('tocar não abre a tela do widget',(await p.$eval('#main .wids [data-w=cat] .wi',e=>e.inert)));await p.click('#main .wids [data-w=cat]',{position:{x:60,y:60}});await w();ok('tocar na edição abre as opções com Subir e Descer',/Subir Descer/.test(await t('#wmn')));const i0=(await ordem()).indexOf('cat');await p.click('#wmn [data-a=wmv][data-v="-1"]');await w();ok('Subir',(await ordem()).indexOf('cat')===i0-1);
await p.click('#main .wids [data-w=assin] .wx');await w();ok('o x remove',!(await ordem()).includes('assin'));await p.click('.wmais [data-a=wok]');await w();ok('concluir',!await D('wEd')&&!await p.$('.wx'));
// segurar e já arrastar
{const c=await segura('limite');const antes=(await ordem()).indexOf('limite');await to('touchMove',c[0],c[1]+40);await w(60);ok('segurar e mover já arrasta',await D('wEd')&&!await p.$('#wmn[open]')&&!!await p.$('.wdr'));await to('touchEnd');await w();ok('solta no lugar certo',!await p.$('.wdr')&&(await ordem()).indexOf('limite')>=antes);await D('(modoW(false),0)')}
// galeria
await p.click('.wmais [data-a=wedit]');await w();x=await t('.wgal');ok('o removido volta para a galeria',/Assinaturas/.test(x)&&!/Saldo em contas/.test(x),x.slice(0,200));ok('três amostras de cada',(await p.$$('.wgal [data-n=assin] [data-a=xwa]')).length===3);await p.fill('#wq','assi');ok('busca',await p.$$eval('.wgal section',l=>l.filter(e=>e.offsetHeight).map(e=>e.dataset.n).join())==='assin');
await p.click('.wgal [data-n=assin] [data-v=g]');await w(300);ok('adiciona no tamanho escolhido, no fim',(await ordem()).at(-1)==='assin'&&/Netflix/.test(await t('#main .wids [data-w=assin]'))&&!await p.$('#mais[open]'),await ordem());
// todos, em todos os tamanhos e larguras
const ruins=[];for(const[W,H]of[[320,640],[390,844],[820,1100],[1440,900]]){await sai();await p.setViewportSize({width:W,height:H});for(const s of['p','m','g'])for(const h of[0,1]){await D(`(hidden=${!!h},wid={o:Object.keys(WID),x:Object.fromEntries(Object.keys(WID).map(k=>[k,true])),s:Object.fromEntries(Object.keys(WID).map(k=>[k,'${s}'])),h:{}},view='inicio',render(),0)`);
 const r=await p.evaluate(()=>[document.documentElement.scrollWidth>innerWidth,...[...document.querySelectorAll('#main .wids .wc')].filter(e=>{const R=e.getBoundingClientRect();return[...e.querySelectorAll('.wn,.wv,.wr,.wt,.w3,.wduo,small')].some(x=>x.getBoundingClientRect().right>R.right+1)}).map(e=>e.dataset.w)]);if(r[0]||r.length>1)ruins.push([W,s,h,...r]);if(h&&/\d,\d\d/.test(await t('.wids')))ruins.push(['vazou',W,s,(await t('.wids')).match(/.{20}\d,\d\d/)[0]])}}
ok('nada vaza nem aparece escondido em nenhum tamanho',!ruins.length,JSON.stringify(ruins));await D('(hidden=false,0)');
await p.evaluate(()=>localStorage.setItem('quadros','{"o":["xx",3,"cat"],"x":{"cat":true},"s":{"cat":"z"},"h":[1]}'));await p.reload();await p.waitForFunction(()=>document.querySelector('#msg').hidden);ok('guardado estragado não quebra',(await ordem())[0]==='cat');
await D("(S.tx={},S.acc={},S.card={},S.inve={},render(),0)");ok('sem dados, ainda abre a galeria',await p.click('.wmais [data-a=wedit]').then(()=>true));
ok('sem erros',!p.errs.length,p.errs);await fim()})().catch(e=>{console.log('FALHA',e.message);process.exit(1)});

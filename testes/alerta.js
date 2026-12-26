// Pendências do topo do Início: borda vermelha, rótulo e botão, nos dois temas.
(async()=>{const tx={},n=(id,date,o={})=>tx[id]={id,type:'d',date,val:2300,desc:id,cat:'mercado',sub:'',acc:'a',paid:true,...o};
for(let i=0;i<11;i++)n('Compra '+i,'2026-12-1'+i%10,{cat:''});n('Luz','2026-12-20',{est:true,paid:false,cat:'moradia',val:18000});
const{p,ok,fim}=await require('./base.js')(5127,{acc:{a:{id:'a',name:'Banco Azul',ini:161327}},tx},true),w=()=>p.waitForTimeout(300);
const L=async()=>p.$$eval('#main .alr',l=>l.map(e=>({t:e.innerText.replace(/\s+/g,' '),b:getComputedStyle(e).borderTopColor,w:getComputedStyle(e).borderTopWidth})));
const cor=()=>p.evaluate(()=>{const d=document.createElement('i');d.style.color='var(--red)';document.body.append(d);const c=getComputedStyle(d).color;d.remove();return c});
const lum=c=>{const[r,g,b]=c.match(/[\d.]+/g).map(Number).map(x=>(x/=255)<=.03928?x/12.92:((x+.055)/1.055)**2.4);return .2126*r+.7152*g+.0722*b},ct=(a,b)=>{const[x,y]=[lum(a),lum(b)].sort((m,n)=>n-m);return(x+.05)/(y+.05)};
for(const tema of['escuro','claro']){if(tema==='claro'){await p.click('#tema');await w()}
const l=await L(),c=await cor();ok(tema+': pendências marcadas',l.length>=1&&l.some(x=>/Precisa resolver 11 lançamentos sem categoria Classificar/.test(x.t))&&l.every(x=>/^Precisa resolver/.test(x.t)&&x.b===c&&x.w==='2px'),JSON.stringify(l));
const b=await p.$eval('.bd.alr button',e=>[getComputedStyle(e).color,getComputedStyle(e).backgroundColor]);ok(tema+': botão com contraste',ct(...b)>=4.5,b);
for(const[W,H]of[[320,658],[384,832],[1300,850]]){await p.evaluate(()=>document.fullscreenElement&&document.exitFullscreen());await w();await p.setViewportSize({width:W,height:H});await w();ok(`${tema} ${W} cabe`,await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('.alr *')].every(e=>e.getBoundingClientRect().right<=e.closest('.alr').getBoundingClientRect().right+1)));await p.screenshot({path:`${__dirname}/saida/alerta-${tema}-${W}.png`})}}
await p.click('.bd.alr [data-a=cls]');await w();ok('botão abre a classificação',await p.isVisible('#clsb'));ok('sem erros',!p.errs.length,p.errs);await fim()})().catch(e=>{console.log('ERRO',e.message);process.exit(1)});

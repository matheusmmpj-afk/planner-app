// Abre o planner sozinho, com um banco de mentira na memória.
const{chromium,devices}=require('playwright'),fs=require('fs');
module.exports=async(porta,dados,aberto)=>{const b=await chromium.launch(),c=await b.newContext({...devices['Galaxy S9+'],deviceScaleFactor:2,locale:'pt-BR',timezoneId:'America/Sao_Paulo'}),p=await c.newPage(),u='http://localhost:'+porta+'/';p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));p.setDefaultTimeout(6000);
await c.clock.setFixedTime(new Date(process.env.HOJE||'2026-12-24T12:00:00-03:00'));
await p.addInitScript(S=>{const L={},snap=c=>({metadata:{fromCache:false},docs:Object.entries(S[c]||={}).map(([id,d])=>({id,data:()=>JSON.parse(JSON.stringify(d))}))});window.__S=S;
 const w=(p,d)=>{const[c,id]=p.split('/');if(d)(S[c]||={})[id]=d;else delete S[c][id];(L[c]||[]).forEach(f=>f(snap(c)))};window.claude={use:async n=>n==='db'?{collection:c=>({onSnapshot:f=>{(L[c]||=[]).push(f);setTimeout(()=>f(snap(c)))}}),lote:async l=>{for(const[c,id,d]of l)w(c+'/'+id,d)},doc:p=>({set:async d=>w(p,d),delete:async()=>w(p,null)})}:null}},dados);
await p.route('**/*',r=>r.request().url().split('?')[0]===u?r.fulfill({contentType:'text/html; charset=utf-8',body:fs.readFileSync(__dirname+'/../src/planner.html','utf8').replace(/(<script>\n)\{\n/,(m,s)=>s+(aberto?'window.__dentro=e=>eval(e);':'')+'{\n').replace(/\n\}\n<\/script>/,(m)=>aberto?'\nwindow.__dentro=e=>eval(e);'+m:m)}):r.abort());
await p.goto('about:blank');await p.goto(u);await p.waitForFunction(()=>document.querySelector('#msg').hidden);
let bad=0;return{b,p,ok:(n,c,x='')=>{if(!c)bad++;console.log(c?'ok   ':'FALHA',n,c?'':x)},fim:async()=>{await b.close();console.log(bad?bad+' falhas':'tudo certo');process.exit(bad?1:0)}}};

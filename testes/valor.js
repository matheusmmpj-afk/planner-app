// Vírgula automática nos campos de valor. Usa o planner sozinho, com um banco de mentira.
const{chromium,devices}=require('playwright'),fs=require('fs');let bad=0;const ok=(n,c,x='')=>{if(!c)bad++;console.log(c?'ok   ':'FALHA',n,c?'':x)};
(async()=>{const b=await chromium.launch(),c=await b.newContext({...devices['Galaxy S9+'],locale:'pt-BR',timezoneId:'America/Sao_Paulo'});await c.grantPermissions(['clipboard-read','clipboard-write'],{origin:'http://localhost:5073'});const p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));p.setDefaultTimeout(6000);
await p.addInitScript(()=>{const S={acc:{a:{id:'a',name:'Conta',ini:0}},card:{c:{id:'c',name:'Loja 1',close:5,due:12,limit:400000}}},L={};window.__log=[];const snap=c=>({metadata:{fromCache:false},docs:Object.entries(S[c]||={}).map(([id,d])=>({id,data:()=>JSON.parse(JSON.stringify(d))}))});
 const w=(p,d)=>{const[c,id]=p.split('/');__log.push([c,id,d]);if(d)(S[c]||={})[id]=d;else delete S[c][id];(L[c]||[]).forEach(f=>f(snap(c)))};window.claude={use:async n=>n==='db'?{collection:c=>({onSnapshot:f=>{(L[c]||=[]).push(f);setTimeout(()=>f(snap(c)))}}),doc:p=>({set:async d=>w(p,d),delete:async()=>w(p,null)})}:null}});
await p.route('**/*',r=>r.request().url()==='http://localhost:5073/'?r.fulfill({contentType:'text/html; charset=utf-8',body:fs.readFileSync(__dirname+'/../src/planner.html','utf8')}):r.abort());
await p.goto('http://localhost:5073/');await p.waitForFunction(()=>document.querySelector('#msg').hidden);
const val=q=>p.inputValue(q),tecla=async(q,t)=>{await p.fill(q,'');await p.focus(q);await p.keyboard.type(t);return val(q)},log=()=>p.evaluate(()=>__log.at(-1)),salva=async()=>{await p.click('#dlg .fa .pri');await p.waitForTimeout(200)};
await p.click('.bn .add');await p.focus('#v');const passos=[];for(const k of'172945'){await p.keyboard.type(k);passos.push(await val('#v'))}
ok('digitar 172945 anda sozinho',passos.join(' ')==='0,01 0,17 1,72 17,29 172,94 1.729,45',passos);
ok('digitar com vírgula também',await tecla('#v','1729,45')==='1.729,45');
await p.keyboard.press('Backspace');ok('apagar volta uma casa',await val('#v')==='172,94',await val('#v'));
for(let i=0;i<6;i++)await p.keyboard.press('Backspace');ok('apagar tudo deixa vazio',await val('#v')==='',await val('#v'));
ok('zero à esquerda não atrapalha',await tecla('#v','00550')==='5,50');ok('valor grande',await tecla('#v','99999999999')==='999.999.999,99');ok('não passa do limite',await tecla('#v','9999999999988')==='999.999.999,99');
await tecla('#v','172945');await p.evaluate(()=>document.querySelector('#v').setSelectionRange(1,1));await p.keyboard.type('5');ok('corrigir no meio mantém o cursor',await val('#v')==='15.729,45'&&await p.evaluate(()=>document.querySelector('#v').selectionStart)===2,await val('#v')+' '+await p.evaluate(()=>document.querySelector('#v').selectionStart));
await p.keyboard.press('Backspace');await p.keyboard.press('Backspace');ok('apagar no meio não trava no ponto',await val('#v')==='729,45',await val('#v'));
for(const[t,q]of[['R$ 1.729,45','1.729,45'],['1500','1.500,00'],['1729.45','1.729,45']]){await p.evaluate(t=>navigator.clipboard.writeText(t),t);await p.fill('#v','');await p.focus('#v');await p.keyboard.press('Control+V');await p.waitForTimeout(80);ok('colar '+t,await val('#v')===q,await val('#v'))}
await tecla('#v','172945');await p.fill('#desc','Teste');await salva();ok('grava R$ 1.729,45',(await log())[2].val===172945,JSON.stringify(await log()));
await p.click('.bn [data-v=lanc]');await p.locator('#main [data-a=edit]').first().click();ok('ao editar vem formatado',await val('#v')==='1.729,45',await val('#v'));await salva();ok('salvar sem mexer mantém o valor',(await log())[2].val===172945);
await p.click('.bn [data-v=cartoes]');await p.locator('#main [data-a=card][data-id]').first().click();ok('limite vem formatado',await val('#v')==='4.000,00');await tecla('#v','1360000');await salva();ok('limite grava',(await log())[2].limit===1360000);
await p.click('.bn [data-a=mais]');await p.click('#mais [data-v=contas]');await tecla('#cfv','-25010');ok('negativo na conferência',await val('#cfv')==='-250,10',await val('#cfv'));
await p.locator('#main [data-a=acc][data-id=a]').first().click();await tecla('#v','-5000');ok('saldo negativo',await val('#v')==='-50,00',await val('#v'));await salva();const l=await log();ok('saldo grava',l[0]==='acc'&&l[2].ini===-5000+172945,JSON.stringify(l));
await p.click('.bn [data-a=mais]');await p.click('#mais [data-v=sim]');await tecla('#simv','350000');ok('simulação',await val('#simv')==='3.500,00'&&/3\.500|350,00/.test(await p.innerText('#sr')));
ok('sem erros',!errs.length,errs);await b.close();console.log(bad?bad+' falhas':'tudo certo');process.exit(bad?1:0)})().catch(e=>{console.log('ERRO',e.message);process.exit(1)});

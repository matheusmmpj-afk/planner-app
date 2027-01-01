// Atalhos do ícone: o manifesto aponta para telas que existem, e cada uma abre direto.
const fs=require('fs'),D=__dirname+'/../docs/';(async()=>{const dados={acc:{a:{id:'a',name:'Banco Azul',ini:100000}},card:{c:{id:'c',name:'Dourado',close:5,due:12,limit:0}}};
const{p,ok,fim}=await require('./base.js')(5122,dados);const A=JSON.parse(fs.readFileSync(D+'manifest.webmanifest','utf8')).shortcuts,u=p.url().split('?')[0];
ok('três atalhos',A.length===3&&A.map(a=>a.url).join()==='./?abre=novo,./?abre=voz,./?abre=importar',JSON.stringify(A));
ok('ícones existem, 192 por 192',A.every(a=>a.icons.every(i=>{const b=fs.readFileSync(D+i.src);return b.readUInt32BE(16)===192&&b.readUInt32BE(20)===192})));
// um microfone de mentira, que ouve uma frase
await p.addInitScript(()=>{window.SpeechRecognition=window.webkitSpeechRecognition=class{start(){window.__ouve=(window.__ouve||0)+1;setTimeout(()=>{window.__tela=!!document.querySelector('#vzT')?.offsetParent;this.onresult?.({results:[[{transcript:'Zorblax 15 reais'}]]});this.onend?.()},400)}stop(){}abort(){}}});
const vai=async a=>{await p.goto(u+a.url.slice(2));await p.waitForFunction(()=>document.querySelector('#msg').hidden);await p.waitForTimeout(250)};
await vai(A[0]);ok('Novo lançamento abre o formulário',await p.isVisible('#dlg #v'));ok('endereço limpo, para não reabrir',!/abre/.test(p.url()));await p.click('#dlg [data-a=close]');await p.reload();await p.waitForFunction(()=>document.querySelector('#msg').hidden);await p.waitForTimeout(250);ok('recarregar não abre de novo',!await p.isVisible('#dlg'));
await vai(A[1]);ok('Falar um gasto já começa a ouvir',await p.waitForFunction(()=>window.__tela!==undefined).then(()=>p.evaluate(()=>window.__ouve===1&&window.__tela)));await p.waitForTimeout(700);ok('e lança o que ouviu',/Zorblax, R\$\s15,00/.test(await p.innerText('#main')),(await p.innerText('body')).slice(0,300));
await vai(A[2]);ok('Importar fatura abre no cartão',/^Importar fatura/.test(await p.innerText('#hd'))&&/Escolher arquivo/.test(await p.innerText('#main'))&&/Dourado/.test(await p.innerText('#main')),(await p.innerText('body')).slice(0,400));
await vai({url:'./?abre=qualquer'});ok('endereço desconhecido abre o Início',/Início|Boa tarde/.test(await p.innerText('body'))&&!await p.isVisible('#dlg'));
ok('sem erros',!p.errs.length,p.errs);await fim()})().catch(e=>{console.log('ERRO',e.message);process.exit(1)});

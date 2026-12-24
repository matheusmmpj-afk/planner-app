// Botão voltar. O navegador de teste não tem a tecla do Android: history.back() faz o mesmo caminho, e Esc é o que fecha as janelas.
(async()=>{const{p,ok,fim}=await require('./base.js')(5075,{acc:{a:{id:'a',name:'Conta',ini:0}},card:{c:{id:'c',name:'Loja 1',close:5,due:12,limit:0}}});
const volta=async()=>{await p.evaluate(()=>history.back());await p.waitForTimeout(150)},t=()=>p.innerText('#ttl'),sai=()=>p.isVisible('#sai'),n=()=>p.evaluate(()=>history.state?.n||0),w=()=>p.waitForTimeout(120);
await p.click('.bn [data-v=lanc]');await p.click('.bn [data-v=cartoes]');await p.click('.fatu [data-a=impf]');ok('várias telas, um degrau',await n()===2);await volta();ok('voltar vai ao Início',await t()==='Início'&&!await sai());
await volta();ok('voltar no Início pergunta',await sai());ok('texto',/Tem certeza que deseja sair\?/.test(await p.innerText('#sai')));await p.screenshot({path:__dirname+'/saida/sair.png'});ok('mais um voltar sai (fim do histórico)',await n()===0);
await p.click('#sai [data-v=ficar]');ok('continuar fecha e rearma',!await sai()&&await n()===1);await volta();ok('pergunta de novo',await sai());await p.mouse.click(5,5);ok('tocar fora continua',!await sai()&&await n()===1);
await p.click('.bn [data-v=lanc]');await p.click('.bn [data-v=inicio]');await w();ok('tocar em Início desce o degrau',await n()===1&&await t()==='Início');
await p.click('.bn [data-v=lanc]');await p.evaluate(()=>{document.querySelector('.bn [data-v=inicio]').click();document.querySelector('.bn [data-v=cartoes]').click()});await w();ok('toques rápidos não se perdem',await n()===2&&/Cart/.test(await t()),await t());
await p.click('.bn [data-a=mais]');await p.keyboard.press('Escape');await w();ok('fechar o menu mantém a tela',/Cart/.test(await t())&&await n()===2);
await p.click('.bn .add');await volta();ok('navegador antigo: voltar fecha a janela e fica na tela',!await p.isVisible('#dlg')&&/Cart/.test(await t())&&await n()===2);await volta();ok('depois vai ao Início',await t()==='Início');
await p.click('.bn .add');await volta();ok('janela sobre o Início: fecha sem perguntar',!await p.isVisible('#dlg')&&!await sai()&&await n()===1);
await p.click('.bn [data-v=lanc]');await p.reload();await p.waitForFunction(()=>document.querySelector('#msg').hidden);await w();ok('depois de atualizar o app, acerta o degrau',await n()===1&&await t()==='Início',await n()+await t());await volta();ok('e pergunta',await sai());
await p.click('#sai [data-v=sair]');await p.waitForTimeout(400).catch(()=>{});if(!p.isClosed()){ok('Sair: se o Android não deixar fechar, explica',/mais uma vez/.test(await p.innerText('#saip')))}else ok('Sair fecha',true);
ok('sem erros',!p.errs.length,p.errs);await fim()})().catch(e=>{console.log('ERRO',e.message);process.exit(1)});

// Antecipar empréstimo: taxa, economia e quando cabe. Números inventados; hoje é 24/12/2026.
(async()=>{const m=(id,date,val,o={})=>({[id]:{id,type:'d',rep:'m',date,val,desc:id,cat:'moradia',sub:'Energia',acc:'a',ov:{},...o}});
// 10 parcelas de 300,00 a partir de 10/01/2027
const S0={acc:{a:{id:'a',name:'Banco Azul',ini:50000}},card:{},inv:{},goal:{},gmov:{},inve:{},bud:{},tx:{...m('Sal','2027-01-05',200000,{type:'r',cat:'salario',sub:''}),...m('Aluguel','2027-01-08',160000),...m('Moto','2027-01-10',30000,{end:'2027-10'}),bonus:{id:'bonus',type:'r',date:'2027-03-15',val:400000,desc:'Bônus',cat:'plr',sub:'',acc:'a',est:true,paid:false}}};
const{p,ok,fim}=await require('./base.js')(5137,S0,true),D=e=>p.evaluate(e=>__dentro(e),e),w=()=>p.waitForTimeout(250),aba=async v=>{await p.click(`#main .per [data-a=edt][data-v=${v}]`);await w()},x=async(s='#ant')=>(await p.innerText(s)).replace(/\s+/g,' '),salva=async()=>{await p.click('#dlg .fa .pri');await w()};
const tam=async(a,b)=>{await p.evaluate(()=>document.fullscreenElement&&document.exitFullscreen());await w();await p.setViewportSize({width:a,height:b});await w()};
await D("(view='edu',edt='emp',go())");await w();let t=await x();ok('lista o empréstimo e pede o valor',/Moto 10 parcelas até outubro de 2027 R\$ 3\.000,00/.test(t)&&/Informar valor/.test(t)&&!/Aluguel/.test(t),t);
await p.click('#ant [data-a=antq]');await w();await p.fill('#v','3100,00');await salva();ok('recusa valor maior que as parcelas',/menor que a soma/.test(await x('#dlg')));
await p.fill('#v','2650,00');await salva();t=await x();ok('economia hoje',/Quitar hoje custaria R\$ 2\.650,00|Juros de cerca de .* ao mês R\$ 2\.650,00/.test(t)&&/Economia hoje R\$ 350,00/.test(t),t);
const j=await D('Object.values(S.bud._edu.ant)[0].j');
// confere a taxa por fora: soma das parcelas trazidas a hoje
const dias=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/864e5),vp=[...Array(10)].reduce((s,_,i)=>s+30000/(1+j/100)**(dias('2026-12-24',`2027-${String(i+1).padStart(2,'0')}-10`)/30),0);ok('taxa confere',Math.abs(vp-265000)<20&&j>1&&j<4,j+' '+vp);
const K=await D("(()=>{const l=antL()[0],k=antPlano(l.F,antR(l.t).j);return{d:k.ok&&k.ok.d,v:k.ok&&k.ok.v,n:k.ok&&k.ok.n,eco:k.ok&&k.ok.eco}})()");ok('cabe quando o bônus entra',K.d==='2027-03-15'&&K.n===7&&K.v+K.eco===210000&&K.v<210000,JSON.stringify(K));ok('diz quando cabe',/Cabe em 15\/03 de 2027/.test(t)&&/7 parcelas de R\$ 300,00/.test(t),t);
// simula de verdade: quita na data e tira as parcelas seguintes; o saldo não pode ficar negativo dali em diante, nem caber na véspera
const sim=(d,v)=>D(`(()=>{const P=efPlanoMes(12),F=antL()[0].F;let ok=true,s=0;for(const c of P.C){if(c.d<'${d}')continue;s=F.filter(o=>o.d>'${d}'&&o.d<=c.d).reduce((a,o)=>a+o.v,0);if(c.c-${v}+s<0)ok=false}return ok})()`);
ok('simulação confirma',await sim(K.d,K.v)&&!await sim('2027-03-14',await D("(()=>{const l=antL()[0];return antV(l.F.filter(o=>o.d>'2027-03-14'),'2027-03-14',antR(l.t).j)})()")));
await tam(384,832);await p.click('#ant summary');await w();t=await x();ok('mês a mês',/Fevereiro de 2027 .*Faltam/.test(t)&&/Março de 2027 .*Cabe/.test(t),t);await tam(384,2600);await p.evaluate(()=>document.querySelector('#toast').style.visibility='hidden');await p.locator('#ant').screenshot({path:__dirname+'/saida/antecipar.png'});await tam(384,832);
// dia a dia tira a folga
await aba('pla');await p.click('#efm [data-a=ddm]');await w();await p.fill('#v','700,00');await salva();t=await x('#efm');ok('plano conta o dia a dia',/Conta R\$ 700,00 por mês/.test(t),t);await aba('emp');t=await x();ok('com o dia a dia, só parte ou nada',/Inteiro não cabe|Ainda não cabe/.test(t)&&!/ainda não conta mercado/.test(t),t);
await aba('pla');await p.click('#efm [data-a=ddm]');await w();await p.fill('#v','200,00');await salva();await aba('emp');t=await x();ok('sem caber inteiro, sugere as últimas ou espera',/Cabe em|últimas? parcelas?|Ainda não cabe/.test(t),t);
ok('parcial paga menos e respeita a folga',await D("(()=>{const l=antL()[0],j=antR(l.t).j,R=antPlano(l.F,j);return R.L.every(x=>{const f=antFim(x,j);return f.v<=Math.max(0,x.a)&&f.eco>=0&&f.n<=x.n})})()"));
// pela taxa
await p.click('#ant [data-a=antq]');await w();await p.fill('#v','');await p.fill('#aj','2,5');await salva();ok('aceita juros ao mês',/2,5% ao mês/.test(await x())&&/Pela taxa que você informou/.test(await x()),await x());
await p.click('#ant [data-a=antq]');await w();await p.fill('#aj','80');await salva();ok('recusa taxa absurda',/até 30%/.test(await x('#dlg')));await p.keyboard.press('Escape');await w();
// propostas: hoje 10 de 300,00 (3.000,00) a 2,5% ao mês
ok('convida a comparar',/Trocar por um mais barato/.test(await x())&&/Adicionar proposta/.test(await x()));
const hj=await D("(()=>{const l=antL()[0];return antV(l.F,today(),2.5)})()"),nova=async(n,v,q,e)=>{await p.click('#ant [data-a=prp]:not([data-id])');await w();await p.fill('#name',n);await p.fill('#v',v);await p.fill('#pn',q);if(e)await p.fill('#pe',e);await salva()};
await p.click('#ant [data-a=prp]');await w();ok('já vem com o prazo atual',await p.inputValue('#pn')==='10');await p.keyboard.press('Escape');await w();
await nova('Banco Baixo','200,00','10');ok('recusa parcela que não paga o valor',/somam R\$ 2\.000,00, menos que/.test(await x('#dlg')),await x('#dlg'));await p.keyboard.press('Escape');await w();
await nova('Banco Bom','280,00','10');t=await x();ok('mesmo prazo, mais barata',/Banco Bom 10 de R\$ 280,00\. Juros de cerca de [\d,]+% ao mês Vale a pena Economiza R\$ 200,00 no total\. A parcela cai R\$ 20,00 por mês\./.test(t),t);
const pj=(await D("(()=>{const l=antL()[0];return propL(l.t,l.F,"+hj+",2.5)[0].J})()")),vb=[...Array(10)].reduce((s,_,i)=>s+28000/(1+pj/100)**(i+1),0);ok('juro da proposta confere',Math.abs(vb-hj)<2&&pj<2.5,pj+' '+vb+' '+hj);
await nova('Banco Longo','200,00','20');t=await x();ok('parcela menor que sai mais cara',/Banco Longo .*Não compensa Você pagaria R\$ 1\.000,00 a mais no total\. A parcela cai R\$ 100,00 por mês\. Dura 10 meses a mais\./.test(t),t);
await nova('Banco Curto','540,00','5');await nova('Banco Troco','330,00','10','400,00');t=await x();ok('dinheiro a mais entra na conta',/Banco Troco .*Economiza R\$ 100,00 no total\. A parcela sobe R\$ 30,00 por mês\. Inclui R\$ 400,00/.test(t),t);ok('uma só é a melhor e vem primeiro',(t.match(/Melhor juro/g)||[]).length===1&&t.indexOf('Melhor juro')<t.indexOf('Não compensa'),t);
ok('ordena pelo juro',await D("(()=>{const l=antL()[0],L=propL(l.t,l.F,"+hj+",2.5).filter(x=>x.ok);return L.every((x,i)=>!i||L[i-1].J<=x.J)})()"));
await tam(384,2600);await p.evaluate(()=>document.querySelector('#toast').style.visibility='hidden');await p.locator('#ant').screenshot({path:__dirname+'/saida/propostas.png'});await tam(384,832);
await p.click('#ant [data-a=prp][data-id]:has-text("Longo")');await w();await p.fill('#v','160,00');await salva();ok('edita',/20 de R\$ 160,00/.test(await x()),await x());
await p.click('#ant [data-a=prp][data-id]:has-text("Longo")');await w();await p.click('#dlg [data-a=del]');await w();if(await p.$('#dlg[open] [data-a=del]')){await p.click('#dlg [data-a=del]');await w()}ok('exclui',!/Banco Longo/.test(await x()),await x());
// dividir a série não perde a taxa
await D("(S.tx={...S.tx,Moto:{...S.tx.Moto,end:'2027-02'},M2:{...S.tx.Moto,id:'M2',prev:'Moto',date:'2027-03-10'}},render())");await w();ok('série dividida mantém a taxa e as propostas',/2,5% ao mês/.test(await x())&&/Banco Bom/.test(await x()),await x());
await p.click('[data-a=hide]');await w();ok('valores escondidos',!/R\$ ?\d|\d,\d\d(?!\d*%)/.test((await x())+(await aba('pla'),await x('#efm'))));await p.click('[data-a=hide]');await aba('emp');
for(const[a,b]of[[320,658],[1300,850]]){await tam(a,b);ok(a+' cabe',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('#ant *')].every(e=>e.getBoundingClientRect().right<=document.querySelector('#ant').getBoundingClientRect().right+1)))}
await D("(S.tx={Sal:S.tx.Sal},render())");await w();ok('sem empréstimo, some',!await p.$('#ant'));ok('sem erros',!p.errs.length,p.errs);await fim()})().catch(e=>{console.log('ERRO',e.message);process.exit(1)});

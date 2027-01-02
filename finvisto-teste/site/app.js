{
/* ---------- utilidades ---------- */
const $=i=>document.getElementById(i), p2=n=>String(n).padStart(2,'0');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const MES=['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
const today=()=>{const d=new Date();return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())};
const ymOf=d=>d.slice(0,7), num=m=>+m.slice(0,4)*12+ +m.slice(5,7)-1;
const toYm=n=>Math.floor(n/12)+'-'+p2(n%12+1), addM=(m,k)=>toYm(num(m)+k);
const dim=m=>new Date(+m.slice(0,4),+m.slice(5,7),0).getDate();
const dateIn=(m,d)=>m+'-'+p2(Math.min(d,dim(m)));
const addD=(s,k)=>{const d=new Date(+s.slice(0,4),+s.slice(5,7)-1,+s.slice(8)+k);return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())};
const mName=m=>MES[+m.slice(5,7)-1], mShort=m=>mName(m).slice(0,3).toLowerCase();
const dm=d=>d.slice(8)+'/'+d.slice(5,7);
const dayName=d=>new Date(+d.slice(0,4),+d.slice(5,7)-1,+d.slice(8)).toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'});
const BRL=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
const fmt=c=>hidden?'R$\u00a0••••':BRL.format((c||0)/100).replace('-','−');
const fmtN=c=>(c/100).toLocaleString('pt-BR',{minimumFractionDigits:2});
const sho=c=>hidden?'••':(c<0?'−':'')+(Math.abs(c)>=1e8?(Math.abs(c)/1e8).toLocaleString('pt-BR',{maximumFractionDigits:1})+' mi':Math.abs(c)>=1e6?(Math.abs(c)/1e5).toLocaleString('pt-BR',{maximumFractionDigits:1})+' mil':Math.round(Math.abs(c)/100).toLocaleString('pt-BR'));
const plain=c=>(c/100).toFixed(2).replace('.',',');
// valor dentro de um campo: 1.729,45
const campo=c=>(c<0?'-':'')+(Math.abs(c)/100).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
function parse(s){s=String(s).replace(/[^\d,.-]/g,'');if(!/\d/.test(s))return NaN;
  if(s.includes(','))s=s.replace(/\./g,'').replace(',','.');else if(/^-?\d{1,3}(\.\d{3})+$/.test(s))s=s.replace(/\./g,'');
  return Math.round(parseFloat(s)*100)}
// do mais novo para o mais velho; no mesmo dia, o último lançado vem antes (o id começa pela hora em que foi criado)
const novos=(a,b)=>a.date<b.date?1:a.date>b.date?-1:a.id<b.id?1:a.id>b.id?-1:0;
// mais perto de hoje primeiro: hoje e os próximos em ordem de chegada, depois os que passaram, do mais recente para trás
const futuro=o=>o.date>=today(),perto1=(a,b)=>futuro(a)!==futuro(b)?(futuro(a)?-1:1):futuro(a)&&a.date!==b.date?(a.date<b.date?-1:1):novos(a,b);
// tabelas sem título de dia: só vira quando tudo ainda vai acontecer
const tabOrd=l=>l.sort(l.every(futuro)?perto1:novos);
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const sum=(a,f)=>a.reduce((s,x)=>s+f(x),0);

/* ---------- categorias iniciais (edições ficam no banco e prevalecem) ---------- */
const DEF=[['salario','r','Salário'],['decimo','r','13º salário'],['ferias','r','Férias'],['plr','r','PLR'],['pensao','r','Pensão/Ajuda'],['outrasrec','r','Outras receitas'],
['moradia','d','Moradia','Financiamento,Energia,Água,Internet,Telefone/Celular,Manutenção casa'],['mercado','d','Supermercado'],
['transporte','d','Transporte','Combustível,Aplicativo,Seguro,Pedágio/Estacionamento,Financiamento auto,Manutenção carro'],
['extras','d','Gastos extras','Alimentação/Bebida,iFood,Restaurante,Lazer,Compras variadas,Presentes,Viagens'],
['pessoais','d','Gastos pessoais','Estética/Beleza,Roupas/Sapatos'],['educacao','d','Educação','FIES,Material escolar'],
['saude','d','Saúde','Academia,Farmácia,Plano de saúde'],['assinaturas','d','Assinaturas'],['temporarios','d','Gastos temporários','Empréstimo/Dívidas,IPTU,IPVA,Outros']]
.map(([id,t,name,s])=>({id,t,name,subs:s?s.split(','):[]}));

/* ---------- estado ---------- */
const COLS=['tx','acc','card','cat','bud','inv'];
const S={};COLS.forEach(c=>S[c]={});
let db=null,ready=false,view='inicio',ym=ymOf(today()),flt='tudo',q='',selCard='',hidden=false,form=null,undo=null,tt;
try{hidden=localStorage.getItem('hide')==='1'}catch{}

const allCats=()=>{const m={};DEF.forEach(c=>m[c.id]=c);Object.values(S.cat).forEach(c=>m[c.id]={...c,subs:c.subs||[]});return m};
const cats=t=>Object.values(allCats()).filter(c=>!c.off&&(!t||c.t===t));
const live=c=>Object.values(S[c]).filter(x=>!x.off).sort((a,b)=>(c==='card'?!!b.fav-!!a.fav:0)||String(a.name).localeCompare(b.name));
const catTxt=o=>{const c=allCats()[o.cat];return c?c.name+(o.sub?' · '+o.sub:''):'Sem categoria'};

/* ---------- regras ---------- */
// mês da fatura (mês do vencimento) para uma compra
function invMonth(date,c){const m=ymOf(date),cl=Math.min(c.close,dim(m));return addM(m,(+date.slice(8)>=cl?1:0)+(c.due>c.close?0:1))}
const dueDate=(c,m)=>dateIn(m,c.due);
const closeDate=(c,m)=>dateIn(addM(m,c.due>c.close?0:-1),c.close);
/* Pagamentos da fatura: {card,m,acc,on,val} e, se houve mais de um, mais:[{acc,on,val}]. Registro antigo não tem val: vale a
   soma das compras, até que uma compra entre ou saia da fatura; aí o valor pago fica gravado (veja faturas()). */
const invPgs=v=>v.val===undefined?[{acc:v.acc,on:v.on,val:invTotal(v.card,v.m)}]:[{acc:v.acc,on:v.on,val:v.val},...(v.mais||[])];
const invPago=(card,m)=>{const v=S.inv[card+'_'+m];return v?sum(invPgs(v),p=>p.val):0};
const invDe=(card,m,acc)=>{const v=S.inv[card+'_'+m];return v?sum(invPgs(v).filter(p=>p.acc===acc),p=>p.val):0};
const invPaid=(card,m)=>{const v=S.inv[card+'_'+m];return!!v&&(v.val===undefined||invPago(card,m)>=invTotal(card,m))};
const invMais=(card,m,p)=>{const v=S.inv[card+'_'+m];return v?{...v,val:v.val??invTotal(card,m),mais:[...(v.mais||[]),p]}:{card,m,...p}};
const invMenos=(v,fica)=>{const l=invPgs(v).filter(fica);return l.length?{card:v.card,m:v.m,...l[0],...(l[1]?{mais:l.slice(1)}:{})}:null};
// feriados nacionais do ano; a Sexta-feira Santa vem da Páscoa. Carnaval e Corpus Christi são ponto facultativo e ficam de fora
const FER={};
function feriados(y){if(FER[y])return FER[y];const a=y%19,b=y/100|0,c=y%100,d=b>>2,e=b%4,f=(b+8)/25|0,g=(b-f+1)/3|0,h=(19*a+b-d-g+15)%30,i=c>>2,k=c%4,l=(32+2*e+2*i-h-k)%7,m=(a+11*h+22*l)/451|0,n=h+l-7*m+114,pas=y+'-'+p2(n/31|0)+'-'+p2(n%31+1);
  return FER[y]=new Set(['01-01','04-21','05-01','09-07','10-12','11-02','11-15',...(y>2023?['11-20']:[]),'12-25'].map(x=>y+'-'+x).concat(addD(pas,-2)))}
// n-ésimo dia útil do mês (-1 é o último). sab: sábado conta; se cair no sábado, vale o dia útil de antes, que é quando o banco paga
function diaUtil(m,n,sab){
  const F=feriados(+m.slice(0,4)),L=[...Array(dim(m)).keys()].map(i=>dateIn(m,i+1)).filter(d=>!F.has(d)).map(d=>[d,new Date(+m.slice(0,4),+m.slice(5,7)-1,+d.slice(8)).getDay()]).filter(x=>x[1]&&(sab||x[1]<6));
  let i=n<0?L.length-1:Math.min(n,L.length)-1;if(L[i][1]===6)i+=i?-1:1;return L[i][0]}
// dd: dia certo de uma série que começou em mês curto
const dataM=(t,k)=>t.du?diaUtil(k,t.du,t.dus):dateIn(k,t.dd||+t.date.slice(8));
const duNome=t=>t.du<0?'último dia útil':t.du+'º dia útil';
/* Conta que varia (est): os meses sem valor certo seguem a média dos 3 últimos pagamentos anteriores a eles. Com menos de 3, o palpite
   da série (val) entra na média. Nada é gravado: desfazer um pagamento já refaz a conta. Passa pelas séries ligadas (prev) até a que
   tiver mb, onde a pessoa informou uma estimativa nova. No cartão, vale o valor confirmado. */
function mediaE(t,k){
  const L=[],vi=[];let x=t;
  while(x?.rep==='m'&&!vi.includes(x.id)){vi.push(x.id);const a=ymOf(x.date);
    for(const m of new Set([...Object.keys(x.vs||{}),...(x.est||x.card?[]:Object.keys(x.ov||{}))]))if(m<k&&m>=a&&(!x.end||m<=x.end)&&(x.card?x.ov?.[m]!=='x':x.ov?.[m]==='p')&&!L.some(l=>l[0]===m))L.push([m,x.vs?.[m]??x.val]);
    x=x.mb?null:x.prev&&S.tx[x.prev]}
  const U=L.sort((a,b)=>a[0]<b[0]?1:-1).slice(0,3).map(l=>l[1]),n=U.length;if(n<3)U.push(t.val);
  return{n,v:Math.round(U.reduce((a,b)=>a+b,0)/U.length)}}
/* Conta com fim: end é o último mês. dec: {v, a, z} quando o valor muda aos poucos (financiamento com parcela decrescente): vale val no
   mês a, v no mês z e anda em linha reta entre os dois. Fica preso a esses meses, então dividir a série não muda os valores. */
const planV=(t,k)=>{const d=t.dec;if(!d)return t.val;const n=num(d.z)-num(d.a),i=Math.max(0,Math.min(n,num(k)-num(d.a)));return n>0?Math.round(t.val+(d.v-t.val)*i/n):d.v};
const temFim=t=>t.rep==='m'&&!t.cad&&!!t.end&&!depois(t.id).length;
const fimT=o=>{const t=S.tx[o.id];if(!t||!temFim(t))return'';const n=num(t.end)-num(o.key)+1;return n<2?' · última':` · faltam ${n}, até ${mLow(t.end).slice(0,3)}/${t.end.slice(2,4)}`};
const usaMed=t=>!!t.est&&!t.dec&&t.rep==='m'&&t.type==='d';
const medT=n=>n===1?'média com o último pagamento':n?`média dos ${n} últimos pagamentos`:'valor estimado';
const estT=o=>o.est?' · '+(usaMed(o)?medT(mediaE(S.tx[o.id],o.key).n):'valor estimado'):'';
// valor de um mês: o confirmado (vs), senão o da série, que pode ser só estimativa (est)
const baseM=(t,k)=>t.vs?.[k]??(usaMed(t)&&t.ov?.[k]!=='p'?mediaE(t,k).v:planV(t,k));
// juros e multa de um pagamento atrasado. ac: {'AAAA-MM':{j,m}}. Valem só para aquele mês e só enquanto ele estiver pago
const acM=(t,k)=>{const a=(t.rep?t.ov?.[k]==='p':t.paid)&&!t.card&&t.ac?.[k];return a?(a.j||0)+(a.m||0):0};
const valM=(t,k)=>baseM(t,k)+acM(t,k);
const comAc=(t,k,a)=>{const{ac,...r}=t,n={...ac};delete n[k];if(a)n[k]=a;return Object.keys(n).length?{...r,ac:n}:r};
// ocorrência de um lançamento no mês m. ov: {'AAAA-MM':'p' pago | 'x' excluído}
function occ(t,m,cru){ // cru: não olha se a fatura está paga
  const base=ymOf(t.date),i=num(m)-num(t.card?t.im:base);
  if(i<0||(!t.rep&&i)||(t.rep==='p'&&i>=t.n)||t.cad&&i%t.cad)return null; // cad: 12 no que repete uma vez por ano
  const key=addM(base,i);
  if(t.rep==='m'&&t.end&&key>t.end)return null;
  const o=t.ov?.[key];if(o==='x')return null;
  const pg=t.card?!cru&&invPaid(t.card,m):t.rep?o==='p':!!t.paid;
  return{...t,val:valM(t,key),extra:acM(t,key),est:!!t.est&&!pg&&t.vs?.[key]===undefined,i,key,m,date:i?dataM(t,key):t.date,lbl:t.rep==='p'?(t.k0+i)+'/'+t.of:t.lbl,
    paid:pg}}
const month=m=>Object.values(S.tx).map(t=>occ(t,m)).filter(Boolean);
// total da fatura, guardado até os lançamentos mudarem
let totTx=null,totM=null;
const invTotal=(card,m)=>{
  if(totTx!==S.tx){totTx=S.tx;totM=new Map}const k=card+'_'+m;let v=totM.get(k);
  if(v===undefined){v=0;for(const id in S.tx){const t=S.tx[id];if(t.card===card)v+=occ(t,m,1)?.val||0}totM.set(k,v)}return v};
function invItem(c,m){const val=invTotal(c.id,m),pago=invPago(c.id,m),paid=invPaid(c.id,m);return val||pago||paid?{inv:1,id:c.id,type:'d',m,val,pago,date:dueDate(c,m),desc:'Fatura '+c.name,paid}:null}
const items=m=>[...month(m).filter(o=>!o.card),...Object.values(S.card).map(c=>invItem(c,m)).filter(Boolean)];
function pend(until){
  const out=[],end=num(until),cm={};
  for(const t of Object.values(S.tx)){const a=num(t.card?t.im:ymOf(t.date));
    for(let n=a;n<=end;n++){if(!t.rep&&n>a)break;const o=occ(t,toYm(n));if(!o)continue;
      if(t.card)(cm[t.card]??=new Set).add(o.m);else if(!o.paid)out.push(o)}}
  for(const id in cm)for(const m of cm[id])if(!invPaid(id,m)&&S.card[id]){const v=invItem(S.card[id],m);v&&out.push(v.pago?{...v,val:v.val-v.pago}:v)} // paga em parte: só o que falta
  return out.sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:0)}
function moves(id){let s=0;
  const put=(t,v)=>{if(t.type==='t'){if(t.acc===id)s-=v;if(t.to===id)s+=v}else if(t.acc===id)s+=t.type==='r'?v:-v};
  for(const t of Object.values(S.tx)){if(t.card)continue;if(!t.rep){if(t.paid)put(t,valM(t,ymOf(t.date)))}else for(const k in t.ov||{})if(t.ov[k]==='p')put(t,valM(t,k))}
  for(const v of Object.values(S.inv))for(const p of invPgs(v))if(p.acc===id)s-=p.val;
  return s}
const bal=a=>(a.ini||0)+moves(a.id);
const sgn=o=>o.type==='r'?o.val:o.type==='d'?-o.val:0;
function budget(id,m){const b=S.bud[id]?.m||{};const k=Object.keys(b).filter(x=>x<=m).sort().pop();return k?b[k]:0}

/* ---------- gravação ---------- */
/* Compra que entra, sai ou muda em fatura já paga: o pagamento não muda. Devolve as faturas antigas que precisam guardar
   agora o valor pago e o aviso do que ficou faltando ou sobrando. */
function faturas(ops){
  const tx=ops.filter(o=>o[0]==='tx'),cs=new Set(tx.flatMap(([,id,d])=>[S.tx[id]?.card,d?.card]).filter(Boolean)),mais=[],av=[];
  if(cs.size)for(const v of Object.values(S.inv)){const k=v.card+'_'+v.m;if(!cs.has(v.card)||ops.some(o=>o[0]==='inv'&&o[1]===k))continue;
    const q=t=>t?.card===v.card?occ(t,v.m,1)?.val||0:0,df=sum(tx,([,id,d])=>q(d)-q(S.tx[id]));if(!df)continue;
    const T=invTotal(v.card,v.m),pg=invPago(v.card,v.m),N=T+df;if(v.val===undefined){if(!T)continue;mais.push(['inv',k,{...v,val:T}])}
    if(pg>=T&&N>pg)av.push(`A fatura de ${mLow(v.m)} já estava paga: agora faltam ${fmt(N-pg)}.`);else if(pg===T&&N<pg)av.push(`A fatura de ${mLow(v.m)} ficou ${fmt(pg-N)} menor que o pagamento.`)}
  return{mais,av:av.join(' ')}}
/* Pagar sem saldo: antes de gravar, vê se a conta ficaria negativa por causa do que está sendo pago agora. A pessoa escolhe deixar
   pendente (fs guarda o mês, e o Início alerta) ou confirmar que pagou assim mesmo. Quem muda o saldo da conta na mão não passa aqui. */
let semSal=false;
const pagoJa=(t,k)=>!!t&&(t.rep?t.ov?.[k]==='p':!!t.paid),pagos=t=>!t||t.card?[]:t.rep?Object.keys(t.ov||{}).filter(k=>t.ov[k]==='p'):t.paid?[ymOf(t.date)]:[];
function faltaSaldo(ops){
  if(ops.some(o=>o[0]==='acc')||!ops.some(([c,id,d])=>d&&(c==='inv'||c==='tx'&&pagos(d).some(k=>!pagoJa(S.tx[id],k)))))return null;
  const A=Object.values(S.acc),de=A.map(bal),T=S.tx,I=S.inv;let ate;
  try{S.tx={...T};S.inv={...I};for(const[c,id,d]of ops)if(c==='tx'||c==='inv'){if(d)S[c][id]=d;else delete S[c][id]}ate=A.map(bal)}finally{S.tx=T;S.inv=I}
  const i=A.findIndex((a,i)=>ate[i]<0&&ate[i]<de[i]);return i<0?null:{a:A[i],tem:de[i],sai:de[i]-ate[i],falta:-ate[i]}}
const pergSaldo=(F,fat)=>new Promise(r=>{const d=$('smd');d.returnValue='';
  d.innerHTML=`<div class="dh"><h2 id="smt">Falta saldo em ${esc(accName(F.a))}</h2></div><p>A conta tem <b>${fmt(F.tem)}</b> e vão sair <b>${fmt(F.sai)}</b>. Faltam <b class="red">${fmt(F.falta)}</b>.</p><p class="hint" style="margin-top:8px">${fat?'A fatura continua em aberto até você pagar.':'Pendente, ela fica em alerta no Início e aviso quando já der para pagar.'}</p><div class="acts" style="margin-top:16px"><button type="button" class="btn pri" data-r="p">Deixar pendente</button><button type="button" class="btn" data-r="s">Já paguei assim mesmo</button></div>`;
  d.onclick=e=>{const v=e.target.closest('[data-r]')?.dataset.r;if(v)d.close(v)};d.onclose=()=>r(d.returnValue);d.showModal()});
const poePend=ops=>ops.filter(o=>o[0]!=='inv').map(([c,id,d])=>{if(c!=='tx'||!d||d.type==='r')return[c,id,d];const N=pagos(d).filter(k=>!pagoJa(S.tx[id],k));if(!N.length)return[c,id,d];
  const n={...d,fs:N.sort().at(-1)};if(d.rep){n.ov={...d.ov};for(const k of N)delete n.ov[k]}else n.paid=false;return[c,id,n]});
function esperaL(){return Object.values(S.tx).filter(t=>t.fs&&!t.card).map(t=>occ(t,t.fs)).filter(o=>o&&!o.paid).sort((a,b)=>a.date<b.date?-1:1)}
const esperaCard=()=>{const l=esperaL();return l.length?`<section class="sec alr" id="esp">${hd('Esperando saldo','Contas que ficaram pendentes por falta de dinheiro na conta')}<div class="lst">${l.map(o=>{const a=S.acc[o.acc],f=a?o.val-bal(a):0;return`<div class="ro">${emo(o)}<span class="x"><strong>${esc(o.desc)}, ${fmt(o.val)}</strong><small>${a?esc(accName(a))+' · ':''}${f>0?'faltam '+fmt(f):'<b class="grn">já dá para pagar</b>'}</small></span>${btn('pay','Pagar',f>0?'btn':'btn pri',`${dat(o)} aria-label="Pagar ${esc(o.desc)}"`)}</div>`}).join('')}</div></section>`:''};
async function commit(ops,txt,isUndo){
  if(!db||!ready){toast('Ainda sem conexão com seus dados. Nada foi salvo.');return false}
  if(ops.some(o=>/^g(oal|mov)$/.test(o[0]))&&!xok()){toast('Os cofrinhos não carregaram. Nada foi salvo.');return false}
  if(ops.some(o=>o[0]==='inve')&&!iok()){toast('Os investimentos não carregaram. Nada foi salvo.');return false}
  semSal=false;
  if(!isUndo){ops=ops.map(([c,id,d])=>{const o=c==='tx'&&d&&S.tx[id];return o?.fs&&d.fs===undefined?[c,id,{...d,fs:o.fs}]:[c,id,d]});
    const F=faltaSaldo(ops);if(F){const r=await pergSaldo(F,ops.some(o=>o[0]==='inv'));if(!r){semSal=true;return false}
      if(r==='p'){ops=poePend(ops);if(!ops.length){toast('A fatura continua em aberto.');return true}txt='Ficou pendente: falta saldo.'}}}
  if(!isUndo){const f=faturas(ops);ops=[...f.mais,...ops];if(f.av)txt+=' '+f.av}
  const prev=ops.map(([c,id,d])=>[c,id,S[c][id]||null,d||null]);
  const{done,err:e}=await many(ops,null,true);if(e){if(done.length){undo=prev.slice(0,done.length).reverse();toast('Só uma parte foi salva. Toque em Desfazer e tente de novo.',true);render();return false}toast(/quota_exceeded|resource-exhausted/.test(e?.code)?'O espaço de dados está cheio. Nada foi salvo.':'Não consegui salvar. Confira a conexão e tente de novo.');return false}
  undo=isUndo?null:prev.reverse();toast(txt+falta(),!isUndo);return true}
const falta=()=>window.nuvemFalta?.()?' Ainda não subiu para a nuvem.':'';
function toast(t,u){$('toast').hidden=false;$('toast').firstElementChild.textContent=t;$('toast').lastElementChild.hidden=!u;clearTimeout(tt);tt=setTimeout(()=>$('toast').hidden=true,6000)}

/* ---------- textos, cores e ícones ---------- */
const P={casa:'<path d="M4 11 12 4l8 7v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM9.5 20v-5a2.5 2.5 0 0 1 5 0v5"/>',troca:'<path d="M4 8h15l-3-3M20 16H5l3 3"/>',cora:'<path d="M12 20S4 15 4 9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11z"/>',star:'<path d="m12 3 2.75 5.6 6.15.9-4.45 4.35 1.05 6.15L12 17.1 6.5 20l1.05-6.15L3.1 9.5l6.15-.9z"/>',mic:'<rect x="9" y="2.5" width="6" height="11.5" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3.5M8.5 21.5h7"/>',home:'<rect x="3" y="3" width="7" height="8" rx="2"/><rect x="14" y="3" width="7" height="5" rx="2"/><rect x="14" y="12" width="7" height="9" rx="2"/><rect x="3" y="15" width="7" height="6" rx="2"/>',
list:'<path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>',
rep:'<path d="m17 2 4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/>',
bag:'<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4zM3 6h18M16 10a4 4 0 0 1-8 0"/>',
card:'<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M2 10h20"/>',
abaixo:'<path d="M6 9.5l6 6 6-6"/>',down:'<path d="M12 3v13M6 11l6 6 6-6M4 21h16"/>',
pig:'<path d="M19 9c-1-3-4-4-8-4-5 0-8 3-8 7 0 2 1 4 3 5v3h4v-2h4v2h4v-4c1-.6 1.7-1.4 2-2.500h2v-5h-2.500L19 5c-1.5 0-2.7.7-3.3 1.500M7.5 11h.01"/>',
bank:'<path d="M3 21h18M4 10h16M12 3 4 7v3h16V7zM6 10v8M10 10v8M14 10v8M18 10v8M4 18h16"/>',
up:'<path d="m22 7-8.5 8.5-5-5L2 17M16 7h6v6"/>',
dn:'<path d="m22 17-8.5-8.5-5 5L2 7M16 17h6v-6"/>',
bars:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
cal:'<rect x="3" y="4" width="18" height="17" rx="3"/><path d="M3 9h18M8 2v4M16 2v4"/>',
juro:'<circle cx="7" cy="7" r="3"/><circle cx="17" cy="17" r="3"/><path d="M19 5 5 19"/>',
calc:'<rect x="4" y="2" width="16" height="20" rx="3"/><path d="M8 6h8M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15v3M8 18h4"/>',
gear:'<path d="M4 7h9M18 7h2M4 17h2M11 17h9"/><circle cx="15.5" cy="7" r="2.5"/><circle cx="8.5" cy="17" r="2.5"/>',
menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',
sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.400M17.6 17.6 19 19M5 19l1.4-1.400M17.6 6.4 19 5"/>',
moon:'<path d="M20 14.500A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.500z"/>',
eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
eyeo:'<path d="m3 3 18 18M10.5 5.200A9.8 9.8 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3 3.800M6.5 6.600A16.5 16.5 0 0 0 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5-1.400M9.9 9.900a3 3 0 0 0 4.2 4.2"/>',
plus:'<path d="M12 5v14M5 12h14"/>',
l:'<path d="m15 18-6-6 6-6"/>',
r:'<path d="m9 18 6-6-6-6"/>',
d:'<path d="m6 9 6 6 6-6"/>',
back:'<path d="M19 12H5M12 19l-7-7 7-7"/>',
ok:'<path d="m5 12.5 4.5 4.500L19 7.5"/>',
okc:'<circle cx="12" cy="12" r="9"/><path d="m8 12.3 2.7 2.700L16 9.7"/>',
clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5.300l3.3 2"/>',
wal:'<path d="M19 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0 0 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5M17 14h.01"/>',
al:'<path d="M12 3 2 20h20zM12 10v4M12 17.300h.01"/>',
pen:'<path d="M4 20l1-4L16.5 4.500a2.1 2.1 0 0 1 3 3L8 19z"/>',
bin:'<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6"/>',
x:'<path d="M6 6l12 12M18 6 6 18"/>',
find:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
swap:'<path d="M4 8h15l-4-4M20 16H5l4 4"/>',
file:'<path d="M12 16V4M7 9l5-5 5 5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',
aju:'<circle cx="12" cy="12" r="9.200"/><path d="M9.500 9.400a2.600 2.600 0 0 1 5.100.700c0 1.700-2.600 2.200-2.600 3.700M12 17v.010"/>',
luz:'<path d="M9 18h6M10 21.5h4M12 2.5a6.500 6.500 0 0 0-4 11.600c.7.6 1 1.300 1 2.100V15h6v1.200"/><path d="M15 15c0-.8.4-1.400 1-2a6.500 6.500 0 0 0-4-10.500"/>',
tv:'<rect x="3" y="5" width="18" height="13" rx="3"/><path d="m10.500 9 4 2.500-4 2.500zM8 21h8"/>',
tag:'<path d="M3 12V4h8l10 10-8 8zM7.5 8.5h.01"/>'};
const ic=(n,c='')=>`<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true">${P[n]||P.tag}</svg>`;
const mLow=m=>mName(m).toLowerCase();
const isBad=v=>v<0?'bad':'';
// valor com sinal explícito, sem sinal quando é zero
const signed=v=>(v>0?'+':'')+fmt(v);
// largura aproximada do texto em "em", para o número encolher até caber
const ems=s=>[...s].reduce((n,c)=>n+(/[.,\s]/.test(c)?.29:/[RSM]/.test(c)?.68:.65),0).toFixed(2);

// valor que encolhe até caber na largura disponível
const fitB=(v,c='')=>{const s=fmt(v);return`<span class="fit"><b class="${c}" style="--n:${ems(s)}">${s}</b></span>`};
const big=v=>fitB(v,'hu');
const cardName=c=>c.name.replace(/\s*\d{4}$/,'')||c.name;
const cardEnd=c=>(String(c.name).match(/\d{4}$/)||[''])[0];
const accName=a=>a.name.replace(/ - Principal$/,'');
const catShow=o=>{const c=allCats()[o.cat];return c?c.name+(o.sub?', '+o.sub:''):'Sem categoria'};
const yr=()=>[...Array(12).keys()].map(i=>ym.slice(0,4)+'-'+p2(i+1));
const totals=m=>{
  const its=items(m),of=t=>its.filter(o=>o.type===t),s=(l,p)=>sum(p?l.filter(o=>o.paid):l,o=>o.val),R=of('r'),D=of('d');
  return{r:s(R),d:s(D),rp:s(R,1),dp:s(D,1)+sum(D,o=>o.paid?0:o.pago||0),open:its.some(o=>!o.paid&&o.type!=='t')}};
const usedOf=c=>{const op=num(invMonth(today(),c));let u=0;for(const t of Object.values(S.tx)){if(t.card!==c.id)continue;const a=num(t.im),e=t.rep==='p'?a+t.n-1:t.rep?op:a;for(let n=a;n<=e;n++){const o=occ(t,toYm(n));if(o&&!o.paid)u+=o.val}}
  for(const v of Object.values(S.inv))if(v.card===c.id&&!invPaid(v.card,v.m))u-=invPago(v.card,v.m);return u};

const cap1=s=>s[0].toUpperCase()+s.slice(1), pl=(n,a,b)=>`${n} ${n===1?a:b}`;
const dayN=d=>Date.UTC(+d.slice(0,4),+d.slice(5,7)-1,+d.slice(8))/864e5, days=(a,b)=>dayN(b)-dayN(a);
const dmy=d=>dm(d)+'/'+d.slice(0,4), dl=d=>`${+d.slice(8)} de ${mShort(d)}.`;
const pctOf=(v,t)=>hidden?'••%':t>0?v>0&&v/t<.01?'<1%':Math.round(v/t*100)+'%':'0%';
// emoji e cor de cada categoria inicial; o emoji escolhido pela pessoa fica no banco e prevalece
const EMO={salario:['💼',3],decimo:['🎁',1],ferias:['🏖️',4],plr:['🏆',6],pensao:['🤝',5],outrasrec:['💰',7],moradia:['🏠',1],mercado:['🛒',2],transporte:['🚗',3],extras:['🛍️',7],pessoais:['💇',5],educacao:['📚',6],saude:['💊',4],assinaturas:['🎬',8],temporarios:['⏳',0]};
// emoji de cada subcategoria: o que a pessoa escolheu, senão o padrão; sem nenhum, vale o da categoria
const SUBE={'Financiamento':'🏦','Energia':'💡','Água':'💧','Internet':'🌐','Telefone/Celular':'📱','Manutenção casa':'🔧','Combustível':'⛽','Aplicativo':'🚕','Seguro':'🛡️','Pedágio/Estacionamento':'🅿️','Financiamento auto':'🚙','Manutenção carro':'🔩','Alimentação/Bebida':'🥪','iFood':'🛵','Restaurante':'🍽️','Lazer':'🎮','Compras variadas':'📦','Presentes':'🎁','Viagens':'✈️','Estética/Beleza':'💅','Roupas/Sapatos':'👕','FIES':'🎓','Material escolar':'✏️','Academia':'🏋️','Farmácia':'🩹','Plano de saúde':'🩺','Empréstimo/Dívidas':'💳','IPTU':'🏘️','IPVA':'🚘','Outros':'📌'};
const pega=(o,k)=>o&&Object.hasOwn(o,k)?o[k]:undefined,subEmo=(id,sb)=>sb?pega(S.cat[id]?.subEmo,sb)??pega(SUBE,sb)??'':'';
const emoOf=(id,sb)=>subEmo(id,sb)||S.cat[id]?.emoji||EMO[id]?.[0]||'🏷️', corOf=id=>EMO[id]?.[1]||0;
const cv=c=>`--c:var(--c${c})`, em=(e,c,k='')=>`<span class="em ${k}" style="${cv(c)}" aria-hidden="true">${e}</span>`;
const cem=(id,sb)=>em(esc(emoOf(id,sb)),corOf(id)), chip=(i,c='--mut')=>`<span class="em" style="--c:var(${c})">${ic(i)}</span>`;
const tag=id=>`<span class="tg c" style="${cv(corOf(id))}"><span aria-hidden="true">${esc(emoOf(id))}</span>${esc(allCats()[id]?.name||'Sem categoria')}</span>`;
// cor fixa para quem não tem cor guardada: a mesma sempre, tirada do id
const hue=id=>[3,1,7,5,4,2,6,8][[...String(id)].reduce((s,c)=>s+c.charCodeAt(0),0)%8];
const corDe=x=>x.cor>=1&&x.cor<=8?+x.cor:hue(x.id);
const BANKS=[[/nubank|\bnu\b/i,7],[/bradesco|santander/i,8],[/ita[uú]|\binter\b/i,2],[/caixa|brasil|\bbb\b|porto|mercado ?pago|neon/i,1],[/picpay|sicredi|sicoob|original/i,3]];
const bankC=x=>BANKS.find(b=>b[0].test(x.name))?.[1]||hue(x.id);
const accEm=a=>em(/dinheiro|carteira/i.test(a.name)?'👛':/digital|nu\b|nubank|inter\b|c6|neon|picpay|mercado ?pago/i.test(a.name)?'📱':'🏦',/dinheiro|carteira/i.test(a.name)?4:bankC(a));
const goalEm=(g,k)=>em(esc(g.emoji||'🎯'),corDe(g),k);

/* ---------- peças ---------- */
const bar=(v,t,c='var(--c)',big='')=>{const p=t>0?Math.max(0,Math.min(100,v/t*100)):0;return`<span class="bar" ${big} style="--c:${c};--w:${p}%;--mw:${v>0?'8px':0}"><i></i></span>`};
const hd=(t,s='',r='',i='')=>`<div class="sh"><div><h2>${i?ic(i):''}${t}</h2>${s?`<p>${s}</p>`:''}</div>${r}</div>`;
const st=a=>`<div class="st">${a.map(([l,v,c])=>`<div><span class="lb">${l}</span><b class="${c||''}">${v}</b></div>`).join('')}</div>`;
const fitS=(s,c='')=>`<span class="fit"><b class="${c}" style="--n:${ems(s)}">${s}</b></span>`;
const val=v=>typeof v==='number'?fitB(v):/R\$/.test(v)?fitS(v):`<b>${v}</b>`;
const bx=(a,k='')=>`<div class="bx ${k}">${a.map(([l,v,c,s])=>`<div class="${c||''}" data-l="${l}"><span class="lb">${l}</span>${val(v)}${s?`<small>${s}</small>`:''}</div>`).join('')}</div>`;
const btn=(a,t,c='',d='')=>`<button type="button" class="${c}" data-a="${a}" ${d}>${t}</button>`;
const lk=(v,t,d='')=>btn('view',t,'lk',`data-v="${v}" ${d}`);
const kpi=(l,v,s,c,i)=>`<article class="k" style="--c:var(--${c})"><div class="r"><h2 class="lb">${l}</h2><span class="ci">${ic(i)}</span></div>${fitB(v)}<small>${s}</small></article>`;
const vaz=(i,t,b='')=>`<div class="vaz">${chip(i,'--acc')}<p>${t}</p>${b}</div>`;
const dat=o=>o.inv?`data-c="${esc(o.id)}" data-m="${o.m}"`:`data-id="${esc(o.id)}" data-k="${o.key}" data-m="${o.m}"`;
const tick=o=>btn('pay',`<i>${ic('ok')}</i>`,'tick',`${dat(o)} aria-pressed="${o.paid}" aria-label="${o.type==='r'?'Recebido':'Pago'}: ${esc(o.desc)}"`);
function stat(o){ // situação da conta, com o prazo em dias
  const r=o.type==='r';
  if(o.card)return o.paid?'<span class="tg o">Fatura paga</span>':'<span class="tg">Na fatura</span>';
  if(o.paid)return`<span class="tg o">${r?'Recebido':o.type==='t'?'Feita':'Pago'}</span>`;
  const n=days(today(),o.date);if(n<0)return`<span class="tg r">${ic('clock')}Atrasada ${pl(-n,'dia','dias')}</span>`;
  return`<span class="tg ${n<4?'w':''}">${n===0?(o.type==='d'?'Vence hoje':'Previsto hoje'):n===1?'Amanhã':n<31?`Em ${n} dias`:'Dia '+dm(o.date)}</span>`}
const emo=o=>o.inv?em('💳',S.card[o.id]?bankC(S.card[o.id]):0):o.type==='t'?chip('swap'):cem(o.cat,o.sub);
const exT=o=>o.extra?' · inclui '+fmt(o.extra)+' de juros e multa':'';
const ttl=o=>esc(o.desc)+(o.lbl?` <span class="lb2">${esc(o.lbl)}</span>`:'');
const onde=o=>{const n=i=>S.acc[i]&&accName(S.acc[i]);return o.inv?'Fatura do cartão':o.type==='t'?`${n(o.acc)||'?'} para ${n(o.to)||'?'}`:o.card?(S.card[o.card]?cardName(S.card[o.card]):'Cartão'):n(o.acc)||'Sem conta'};
const mais=o=>o.type==='r'?'+'+fmt(o.val):o.type==='t'?fmt(o.val):o.val<0?'+'+fmt(-o.val):'−'+fmt(o.val);
function row(o,plano){ // linha de lançamento; plano: valor sem sinal, nas listas de contas em aberto
  const s=o.inv||o.type==='t'?onde(o):plano?`${allCats()[o.cat]?.name||'Sem categoria'} · ${o.m===ym&&!isY()?'dia '+ +o.date.slice(8):dl(o.date)}`:`${catShow(o)} · ${onde(o)}`,c=allCats()[o.cat],
    sH=!plano&&!o.inv&&o.type!=='t'&&c&&o.sub?`<span class="cp">${esc(c.name)}, </span>${esc(o.sub)} · ${esc(onde(o))}`:esc(s);
  return`<div class="ro row">${o.card?plano?'<span class="tick"></span>':'':tick(o)}<button type="button" class="nm x" data-a="${o.inv?'fat':'edit'}" ${dat(o)}>${emo(o)}<span class="x"><strong>${ttl(o)}</strong><small>${sH}${o.inv&&o.pago&&!o.paid?' · já pagou '+fmt(o.pago):''}${o.du?' · '+duNome(o):''}${estT(o)}${exT(o)}${o.note?` · ${esc(o.note)}`:''}</small></span><span class="y"><b class="${o.type==='r'?'grn':''}">${o.est?'≈ ':''}${plano?fmt(o.val):mais(o)}</b>${o.card&&!plano?`<span class="tg">${dm(o.date)}</span>`:stat(o)}</span></button></div>`}
const purch=o=>`<div class="ro"><button type="button" class="nm x" data-a="edit" ${dat(o)}>${cem(o.cat,o.sub)}<span class="x"><strong>${ttl(o)}</strong><small>${dl(o.date)} · ${esc(catShow(o))}</small></span><span class="y"><b>${o.val<0?'+'+fmt(-o.val):fmt(o.val)}</b></span></button></div>`;
const byCat=os=>{const m={};os.filter(o=>o.type==='d').forEach(o=>{const k=allCats()[o.cat]?o.cat:'';m[k]=(m[k]||0)+o.val});return Object.entries(m).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1])};
// barra dividida por cor e uma linha para cada parte: [nome, valor, cor, símbolo, texto menor, dá para classificar]
const fatias=(R,T)=>`<div class="gpb" aria-hidden="true">${R.map(x=>`<i style="--c:${x[2]};--w:${x[1]/T*100}%"></i>`).join('')}</div>${R.map(x=>{const h=`${x[3]}<span class="x"><strong>${esc(x[0])}</strong>${x[4]?`<small>${esc(x[4])}</small>`:''}</span><b>${fmt(x[1])}</b>`;return x[5]?btn('cls',h,'gpr'):`<div class="gpr">${h}</div>`}).join('')}`;
const ciG=(i,c)=>`<span class="ci" style="--c:${c}">${ic(i)}</span>`;
function porCat(os,none){
  const l=byCat(os),T=sum(l,x=>x[1]);if(!l.length)return`<p class="empty">${none}</p>`;
  return fatias(l.map(([k,v])=>k?[allCats()[k].name,v,`var(--c${corOf(k)})`,cem(k),pctOf(v,T)]:['Sem categoria',v,'var(--fline)',ciG('tag','var(--fline)'),pctOf(v,T)]),T)}
// colunas do ano: cada mês é um botão; vals devolve os valores e lab o texto lido
const cols=(vals,cs,lab,act)=>{
  const l=yr().map(m=>[m,vals(m)]),mx=Math.max(1,...l.flatMap(x=>x[1])),on=m=>m===ym&&!isY();
  return`<div class="cw"><div class="cols">${l.map(([m,v])=>`<button type="button" data-a="${act}" data-m="${m}" class="${on(m)?'on':''}" ${on(m)?'aria-current="true"':''} aria-label="${mName(m)}: ${lab(v)}" title="${mName(m)}: ${lab(v)}"><span>${v.map((x,i)=>`<i style="--c:var(${cs[i]});height:${x>0?Math.max(2,x/mx*100):0}%"></i>`).join('')}</span>${mShort(m)}</button>`).join('')}</div></div>`};
// comparação com o mês anterior
const versus=(a,b,m)=>{if(hidden)return'';if(!b)return a?`Sem dados de ${mLow(m)}`:'Nada lançado';const p=Math.round((a-b)/Math.abs(b)*100);return Math.abs(p)>=300?`Em ${mLow(m)}: ${fmt(b)}`:p?`${p>0?'+':'−'}${Math.abs(p)}% sobre ${mLow(m)}`:`Igual a ${mLow(m)}`};

/* ---------- período: um mês ou o ano inteiro ---------- */
let mode='m',pop=false,popY=0,pt='d',more=false,bk='',selGoal='',allFix=false;
const HASY=['inicio','lanc','var','rec','cats'],hasY=()=>HASY.includes(view),isY=()=>mode==='y'&&hasY();
const per=()=>isY()?yr():[ym], mY=m=>cap1(monthYear(m)), pname=()=>isY()?'Ano de '+ym.slice(0,4):ym===ymOf(today())?'Este mês':mY(ym);
/* Gastos pelo dia da compra, e não pelo mês da fatura. dc: dia da compra; fora: conta fixa ou parcela de compra antiga, que
   entra no orçamento mas não no mapa. Parcelado conta uma parcela por mês, a partir do mês da compra. Fatura importada pode
   trazer a parcela 4/6 com a data original: a distância normal entre a compra e a fatura diz em que mês cada uma conta. */
function gastosDe(m){
  const out=[];
  for(const t of Object.values(S.tx)){if(t.type!=='d'||t.oc)continue;const c=S.card[t.card];let o,dc;
    if(!t.card){o=occ(t,m);dc=o?.date}
    else if(!t.rep){if(ymOf(t.date)!==m)continue;o=occ(t,t.im);dc=t.date}
    else{const L=c&&(t.k0||1)>1?num(invMonth(t.date,c))-num(ymOf(t.date)):num(t.im)-num(ymOf(t.date));o=occ(t,addM(m,L));dc=dateIn(m,t.dd||+t.date.slice(8))}
    if(o)out.push({...o,dc,fora:t.rep==='m'||t.rep==='p'&&(t.k0||1)+o.i>1||/^([2-9]|\d\d+)\/\d+$/.test(t.lbl||'')})}
  return out}
const SEM=['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'],diaSem=d=>(dayN(d)+4)%7,catDe=o=>allCats()[o.cat]?o.cat:'-';
// média de cada dia da semana nos 3 meses que terminam em m. Só aponta um dia se ele ganha mesmo sem a sua maior compra
function padrao(m,f){
  const td=today(),fim=dateIn(m,31)<td?dateIn(m,31):td,L=[-2,-1,0].flatMap(k=>gastosDe(addM(m,k))).filter(o=>!o.fora&&o.dc<=fim),ini=L.map(o=>o.dc).sort()[0],F=L.filter(f);if(!ini||!F.length)return null;
  const D={},s=Array(7).fill(0),n=Array(7).fill(0),mx=Array(7).fill(0),q=Array(7).fill(0);F.forEach(o=>D[o.dc]=(D[o.dc]||0)+o.val);
  for(let d=ini;d<=fim;d=addD(d,1)){const w=diaSem(d),v=D[d]||0;n[w]++;s[w]+=v;if(v>0){q[w]++;mx[w]=Math.max(mx[w],v)}}
  const N=days(ini,fim)+1,me=s.map((v,i)=>n[i]?Math.max(0,v/n[i]):0),w=me.indexOf(Math.max(...me)),T=sum(s,x=>x),re=(T-s[w])/Math.max(1,N-n[w]);
  const fs=n[0]+n[6]?(s[0]+s[6])/(n[0]+n[6]):0,ut=N-n[0]-n[6]?(T-s[0]-s[6])/(N-n[0]-n[6]):0;
  return{N,me,w,re,fs,ut,ini,poucos:N<28,vale:N>=28&&q[w]>=3&&(s[w]-mx[w])/Math.max(1,n[w]-1)>=re*1.2}}
let modoCal='s',catMapa='';
function mapa(){
  const td=today(),cur=ymOf(td),f=o=>!catMapa||catDe(o)===catMapa,all=gastosDe(ym).filter(f),A=all.filter(o=>!o.fora&&o.dc<=td),fora=all.filter(o=>o.fora),fut=all.filter(o=>!o.fora&&o.dc>td);
  const nd=ym<cur?dim(ym):ym>cur?0:+td.slice(8),dias=[...Array(dim(ym)).keys()].map(i=>{const d=dateIn(ym,i+1),l=A.filter(o=>o.dc===d);return{d,l,v:sum(l,o=>o.val)}}),T=sum(A,o=>o.val),top=dias.reduce((a,b)=>b.v>a.v?b:a);
  const pm=addM(ym,-1),PA=nd?gastosDe(pm).filter(f).filter(o=>!o.fora&&(ym<cur||+o.dc.slice(8)<=nd)):[],PT=sum(PA,o=>o.val),df=T-PT,c=catMapa&&allCats()[catMapa],nome=c?c.name:catMapa==='-'?'Sem categoria':'';
  if(!selDay||ymOf(selDay)!==ym)selDay=ym===cur?td:top.d;const s=dias[+selDay.slice(8)-1]||dias[0],niv=v=>v>0?Math.min(4,Math.ceil(4*Math.sqrt(v/top.v))):0,P=nd?padrao(ym,f):null,ant=fora.filter(o=>o.rep!=='m');
  const usadas=[...new Set([-2,-1,0].flatMap(k=>gastosDe(addM(ym,k))).map(catDe))],op=[...cats('d').map(x=>x.id),...usadas.filter(k=>k==='-'||allCats()[k]?.off),catMapa].filter((k,i,a)=>k&&a.indexOf(k)===i);
  return`<label class="dc mcl">Categoria<select id="mcat"><option value="">Todas</option>${op.map(k=>opt(k,k==='-'?'Sem categoria':emoOf(k)+' '+(allCats()[k]?.name||''),catMapa)).join('')}</select></label>
  ${bx([[nome?'Gasto em '+esc(nome):'No dia a dia',T,'',pl(A.length,'compra','compras')],['Média por dia',nd?Math.round(T/nd):0,'',nd?`em ${pl(nd,'dia','dias')}`:'O mês não começou'],['Dia mais caro',top.v>0?'Dia '+ +top.d.slice(8):'Nenhum','',top.v>0?`${fmt(top.v)}, ${SEM[diaSem(top.d)].toLowerCase()}`:'Sem compras'],['Ante '+mLow(pm),!PT?'Sem base':!df?'Igual':fmt(Math.abs(df)),PT&&df?df>0?'red':'grn':'',!PT?'':(df?df>0?'a mais':'a menos':'')+(ym===cur?(df?', ':'')+'até o dia '+nd:'')]])}
  <div class="cal2"><section class="sec">${hd('Mapa de gastos','Cada compra no dia em que foi feita, também as do cartão')}<div class="cal mp">${['dom','seg','ter','qua','qui','sex','sáb'].map(x=>`<span class="wd">${x}</span>`).join('')}${dias.map((p,i)=>`<button type="button" class="n${niv(p.v)} ${p.d===td?'hj':''} ${p.d>td?'vir':''}" ${i?'':`style="grid-column:${diaSem(p.d)+1}"`} data-a="day" data-v="${p.d}" aria-pressed="${p.d===selDay}" aria-label="Dia ${i+1}, ${p.d>td?'ainda não chegou':p.v?fmt(p.v)+' em '+pl(p.l.length,'compra','compras'):'sem compras'}"><span class="d">${i+1}</span>${p.v>0?`<span class="mv">${sho(p.v)}</span>`:''}</button>`).join('')}</div>
  <div class="mpl"><span>Menos</span>${[0,1,2,3,4].map(k=>`<i class="n${k}"></i>`).join('')}<span>Mais</span></div>
  ${fora.length?`<p class="cap">Fora do mapa: ${fmt(sum(fora,o=>o.val))} em contas fixas${ant.length?' e parcelas de compras antigas':''}. Não dependem do dia.</p>`:''}${fut.length?`<p class="cap">${fmt(sum(fut,o=>o.val))} com data mais à frente entram quando o dia chegar.</p>`:''}</section>
  <section class="sec" id="dia">${hd(`${+s.d.slice(8)} de ${mLow(s.d)}`,SEM[diaSem(s.d)]+(s.d===td?', hoje':''))}${s.l.length?bx([['Gasto no dia',s.v]]):''}<div class="lst">${s.l.slice().sort((a,b)=>b.val-a.val).map(o=>`<div class="ro"><button type="button" class="nm x" data-a="edit" ${dat(o)}>${cem(o.cat,o.sub)}<span class="x"><strong>${ttl(o)}</strong><small>${esc(catShow(o))} · ${esc(onde(o))}</small></span><span class="y"><b>${o.val<0?'+'+fmt(-o.val):fmt(o.val)}</b></span></button></div>`).join('')||`<p class="empty">${s.d>td?'Este dia ainda não chegou.':'Nenhuma compra neste dia.'}</p>`}</div></section></div>
  ${P?`<section class="sec pad">${hd('Seu padrão na semana',`De ${dm(P.ini)} a ${dm(ym<cur?dateIn(ym,31):td)}, média por dia${nome?' em '+esc(nome):''}`)}<p class="pdt"><strong>${P.poucos?'Ainda é cedo para apontar um padrão':P.vale?`${SEM[P.w]} é seu dia mais caro`:'Nenhum dia da semana se destaca'}</strong><span>${P.poucos?'Com pelo menos quatro semanas de compras, o Finvisto diz qual dia pesa mais.':P.vale?`Em média ${fmt(Math.round(P.me[P.w]))}, contra ${fmt(Math.round(P.re))} nos outros dias.`:'Quando um dia sobe, é por uma compra grande isolada ou por pouca diferença.'}${P.poucos?'':` No fim de semana são ${fmt(Math.round(P.fs))} por dia; de segunda a sexta, ${fmt(Math.round(P.ut))}.`}</span></p>
  <div class="smn">${[1,2,3,4,5,6,0].map(w=>`<div><span>${SEM[w]}</span>${bar(P.me[w],Math.max(...P.me),`var(--${P.vale&&w===P.w?'ora':'c0'})`)}<b>${fmt(Math.round(P.me[w]))}</b></div>`).join('')}</div></section>`:''}`}
function period(){
  const y=isY(),cur=ymOf(today()),t=!y&&ym===cur,k=y?12:1,b=addM(ym,-k),n=addM(ym,k),nm=m=>y?'Ano de '+m.slice(0,4):mName(m)+' de '+m.slice(0,4);
  const ar=(v,m)=>btn('ym',ic(v==='b'?'l':'r'),'ib',`data-v="${v}" data-m="${m}" aria-label="${nm(m)}"`);
  return`<div class="per" id="per"><div class="pn"><div><span class="lb">Período</span><strong class="mon" aria-live="polite">${y?'Ano de '+ym.slice(0,4):mY(ym)}</strong></div>${ar('b',b)}${ar('n',n)}</div><div class="pl">
  ${btn('now','Este mês','',`aria-pressed="${t}"`)}${btn('pop',(t||y?'Outro mês':cap1(mShort(ym))+' '+ym.slice(0,4))+ic('abaixo'),'',`aria-pressed="${!t&&!y}" aria-expanded="${pop}"`)}${hasY()?btn('ano','Ano','',`aria-pressed="${y}"`):''}</div>
  ${pop?`<div class="pop" role="group" aria-label="Escolher mês"><div>${btn('popy',ic('l'),'ib',`data-v="-1" aria-label="${popY-1}"`)}<strong>${popY}</strong>${btn('popy',ic('r'),'ib',`data-v="1" aria-label="${popY+1}"`)}</div><div class="gm">${MES.map((x,i)=>{const m=popY+'-'+p2(i+1);return btn('mon',x.slice(0,3),'',`data-m="${m}" aria-label="${x} de ${popY}" aria-pressed="${m===ym&&!y}"`)}).join('')}</div></div>`:''}</div>`}

/* ---------- saldo dia a dia ----------
   Os lançamentos guardam a data prevista e se foram pagos, mas não o dia do pagamento. Por isso:
   - dias passados do mês atual: parte do saldo de hoje e desfaz, de trás para frente, o que já foi
     baixado, pela data prevista (faturas, pelo dia em que foram pagas). O que foi pago adiantado entra hoje;
   - hoje: soma dos saldos das contas; daí em diante entra o que está em aberto. Vencidas contam a partir
     de hoje, e assim o último dia é igual ao saldo previsto do mês;
   - meses passados: resultado acumulado (receitas menos despesas), que termina no resultado do mês. */
function settled(){ // tudo o que já mexeu nas contas ativas, com as mesmas regras de moves()
  const on=new Set(live('acc').map(a=>a.id)),out=[],td=today();
  const add=(date,v,desc,o)=>{if(v)out.push({date:date>td?td:date,v,desc,o})};
  const eff=t=>t.type==='t'?(on.has(t.to)?t.val:0)-(on.has(t.acc)?t.val:0):on.has(t.acc)?(t.type==='r'?t.val:-t.val):0;
  for(const t of Object.values(S.tx)){if(t.card)continue;
    if(!t.rep){if(t.paid)add(t.date,eff({...t,val:valM(t,ymOf(t.date))}),t.desc,t)}
    else for(const k in t.ov||{})if(t.ov[k]==='p')add(k===ymOf(t.date)?t.date:dataM(t,k),eff({...t,val:valM(t,k)}),t.desc,t)}
  for(const v of Object.values(S.inv))for(const p of invPgs(v))if(on.has(p.acc)){const c=S.card[v.card];
    add(p.on||(c?dueDate(c,v.m):v.m+'-01'),-p.val,'Fatura '+(c?cardName(c):''),{inv:1,id:v.card})}
  return out}
function daily(m){
  const td=today(),cur=ymOf(td),now=sum(live('acc'),bal),days=[...Array(dim(m)).keys()].map(i=>dateIn(m,i+1));
  const on=(l,d)=>l.filter(e=>e.date===d),tot=l=>sum(l,e=>e.v),as=o=>({date:o.date,v:sgn(o),desc:o.desc,o,open:!o.paid});
  let v,open,P;
  if(m<cur){
    const l=items(m).map(as).filter(e=>e.v);open=v=0;
    P=days.map(d=>{const ev=on(l,d);v+=tot(ev);return{date:d,v,end:v,ev}})}
  else{
    const first=m+'-01',S0=m===cur?settled():[],pe=pend(m).map(as).filter(e=>e.v).map(e=>e.date<td?{...e,date:td}:e);
    open=v=m===cur?now-tot(S0.filter(e=>e.date>=first)):now+tot(pe.filter(e=>e.date<first));
    P=days.map(d=>{const a=on(S0,d),b=on(pe,d);v+=tot(a);const p={date:d,v,ev:[...a,...b]};v+=tot(b);p.end=v;if(d!==td)p.v=v;return p})}
  return{P,open,past:m<cur,ti:m===cur?+td.slice(8)-1:m<cur?P.length-1:-1,cur:m===cur}}
const axis=(v,st,mx)=>{
  if(!v)return hidden?'••':'0';if(hidden)return'••';
  const a=Math.abs(v)/100,u=st>=1e7&&mx>=1e8?[1e6,'mi']:st>=1e5?[1e3,'mil']:[1,''];
  return(v<0?'−':'')+(a/u[0]).toLocaleString('pt-BR',{maximumFractionDigits:2})+(u[1]&&'\u00a0'+u[1])};

/* ---------- saldo no fim de cada mês ----------
   Meses passados: parte do saldo de hoje e desfaz o que foi baixado depois. Daí em diante, o previsto. */
const endOf=m=>{const now=sum(live('acc'),bal);return m<ymOf(today())?now-sum(settled().filter(e=>e.date>dateIn(m,31)),e=>e.v):now+sum(pend(m),sgn)};
function series(){
  if(isY())return yr().map(m=>{const t=totals(m),v=endOf(m);return{l:cap1(mShort(m)),d:m,v,end:v,r:t.r,g:t.d,ev:[]}});
  return daily(ym).P.map(p=>({l:dm(p.date),d:p.date,v:p.v,end:p.end,ev:p.ev,r:sum(p.ev,e=>e.v>0?e.v:0),g:sum(p.ev,e=>e.v<0?-e.v:0)}))}
// curva suave que não passa dos valores reais
function mono(p){
  const n=p.length;if(n<2)return'';const s=[],t=[];for(let i=0;i<n-1;i++)s.push((p[i+1][1]-p[i][1])/(p[i+1][0]-p[i][0]));
  t[0]=s[0];t[n-1]=s[n-2];for(let i=1;i<n-1;i++)t[i]=s[i-1]*s[i]<=0?0:2*s[i-1]*s[i]/(s[i-1]+s[i]);
  let d=`M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`;
  for(let i=0;i<n-1;i++){const h=(p[i+1][0]-p[i][0])/3;d+=`C${[p[i][0]+h,p[i][1]+t[i]*h,p[i+1][0]-h,p[i+1][1]-t[i+1]*h,p[i+1][0],p[i+1][1]].map(x=>x.toFixed(1)).join(' ')}`}
  return d}
let G=null;
function draw(an){
  document.querySelectorAll('.cw,#main .chp').forEach(w=>{const on=w.querySelector('.on,[aria-pressed=true]');if(on)w.scrollLeft=on.offsetLeft-w.offsetLeft-w.clientWidth/2+on.offsetWidth/2});
  const el=$('saldo');G=null;if(!el||!el.clientWidth)return;
  const y=isY(),td=today(),cur=ymOf(td),D=series(),n=D.length,W=el.clientWidth,zer=D.every(p=>!p.v&&!p.end&&!p.r&&!p.g),H=zer?170:W<560?250:300,R=W<560?10:20,T=14,B=28,past=y?ym.slice(0,4)<cur.slice(0,4):ym<cur;
  const all=[0,...D.flatMap(p=>[p.v,p.end,p.r,-p.g])],max=Math.max(...all),min=Math.min(...all),raw=(max-min||40000)/5,p10=10**Math.floor(Math.log10(raw)),sp=[1,2,2.5,5,10].map(k=>k*p10).find(k=>k>=raw);
  const lo=Math.floor(min/sp)*sp;let hi=Math.ceil(max/sp)*sp;if(hi===lo)hi+=sp*4;const mx=Math.max(-lo,hi),ticks=[];for(let v=lo;v<=hi+sp/2;v+=sp)if(!zer||!v)ticks.push(Math.round(v));
  const L=Math.max(...ticks.map(v=>axis(v,sp,mx).length))*7+12,X=i=>L+(W-L-R)*i/(n-1),Y=v=>T+(H-T-B)*(hi-v)/(hi-lo);
  // k: último ponto do traço cheio; ti: hoje, ou o mês atual no ano
  const ti=D.findIndex(p=>p.d===(y?cur:td)),k=past?n-1:ti<0?-1:y?ti-1:ti,z=Y(0),ar=(d,a,b)=>d?`${d}L${X(b)} ${z}L${X(a)} ${z}Z`:'';
  const sl=D.map((p,i)=>[X(i),Y(i>k?p.end:p.v)]),real=k>0?mono(sl.slice(0,k+1)):'',f0=Math.max(0,k),ft=k<n-1?mono(sl.slice(f0)):'';
  const salto=!past&&k===n-1&&D[k].end!==D[k].v?`<path d="M${X(k)} ${Y(D[k].v)}V${Y(D[k].end)}" stroke="var(--line1)" stroke-width="2.4" stroke-dasharray="3 5"/>`:'';
  const gr=mono(D.map((p,i)=>[X(i),Y(p.r)])),re=mono(D.map((p,i)=>[X(i),Y(-p.g)]));
  const grid=ticks.map(v=>`<line class="${v?'gr':'z'}" x1="${L}" x2="${W-R}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${L-9}" y="${Y(v)+4}" text-anchor="end">${axis(v,sp,mx)}</text>`).join('');
  const ev=y?(W<560?2:1):W<560?6:W<900?3:2,xs=D.map((p,i)=>{const h=i===ti;return h||(i%ev===0&&(ti<0||Math.abs(i-ti)>=(y?ev:W<560?4:2)))?`<text class="${h?'n':''}" x="${X(i)}" y="${H-7}" text-anchor="middle">${h&&!y?'hoje':y?p.l:W<560?+p.d.slice(8):p.l}</text>`:''}).join('');
  const what=!y&&past?'Resultado acumulado':'Saldo',onde=y?ym.slice(0,4):mLow(ym),first=y?D[0].end:daily(ym).open;
  el.innerHTML=`<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" tabindex="0" role="img" aria-label="${what} de ${onde}. Use as setas para percorrer; os números também estão em Ver os números. Começa em ${fmt(first)} e termina em ${fmt(D.at(-1).end)}"><defs>${[['s','--line1',.3,.02],['g','--grn',.35,.02],['r','--red',.05,.4]].map(([i,c,a,b])=>`<linearGradient id="g${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(${c})" stop-opacity="${a}"/><stop offset="1" style="stop-color:var(${c})" stop-opacity="${b}"/></linearGradient>`).join('')}</defs>${grid}${xs}
  <g class="${an?'dw':''}"><path d="${ar(real,0,k)}" fill="url(#gs)"/><path d="${ar(ft,f0,n-1)}" fill="url(#gs)" opacity=".5"/><path d="${ar(gr,0,n-1)}" fill="url(#gg)"/><path d="${ar(re,0,n-1)}" fill="url(#gr)"/><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${gr}" stroke="var(--grn)" stroke-width="1.8"/><path d="${re}" stroke="var(--red)" stroke-width="1.8"/><path d="${ft}" stroke="var(--line1)" stroke-width="2.4" stroke-dasharray="3 6"/>${salto}<path d="${real}" stroke="var(--line1)" stroke-width="2.6"/></g>${ti>=0&&k>=0?`<circle cx="${X(k)}" cy="${Y(D[k].v)}" r="5" fill="var(--line1)" stroke="var(--card)" stroke-width="2.5"/>`:''}</g><g id="hv"></g></svg><div class="tip" hidden></div>`;
  el.style.minHeight=H+'px';G={D,X,Y,W,H,L,R,T,B,y,k,ti,past,i:-1}}
function tip(i){ // detalhe do dia ou do mês, por toque, mouse ou setas
  const el=$('saldo');if(!G||!el?.firstChild)return;const t=el.querySelector('.tip'),h=$('hv');
  if(i<0){t.hidden=true;h.innerHTML='';G.i=-1;return}
  G.i=i=Math.max(0,Math.min(G.D.length-1,i));const p=G.D[i],x=G.X(i),v=i>G.k?p.end:p.v,ps=i>G.k&&!G.past;
  h.innerHTML=`<line x1="${x}" x2="${x}" y1="${G.T}" y2="${G.H-G.B}" stroke="var(--fline)"/><circle cx="${x}" cy="${G.Y(v)}" r="4.5" fill="var(--line1)" stroke="var(--card)" stroke-width="2"/>`;
  t.hidden=false;t.innerHTML=`<strong>${G.y?mY(p.d):dl(p.d)}${ps?' · previsto':!G.y&&i===G.ti?' · hoje':''}</strong><p><span>${G.past&&!G.y?'Resultado':'Saldo'}</span><b>${fmt(v)}</b></p>${v!==p.end?`<p><span>Com o em aberto</span><b>${fmt(p.end)}</b></p>`:''}${p.r?`<p><span class="grn">Entradas</span><b>${fmt(p.r)}</b></p>`:''}${p.g?`<p><span class="red">Saídas</span><b>${fmt(p.g)}</b></p>`:''}${p.ev.length?`<small>${esc(p.ev.slice(0,3).map(e=>e.desc).join(', '))}${p.ev.length>3?` e mais ${p.ev.length-3}`:''}</small>`:''}`;
  t.style.left=Math.max(0,Math.min(G.W-212,x<G.W/2?x+14:x-226))+'px';t.style.top='6px'}
/* ---------- gastos fixos e aviso de conta que subiu ----------
   "Este e os próximos" encerra a série e cria outra. A nova guarda em prev o id da anterior; é por essa
   ligação que se compara preço. Séries antigas, sem prev, têm um valor só e nunca geram aviso. */
const fixo=o=>o.type==='d'&&o.rep==='m';
const late=o=>!o.card&&!o.paid&&o.date<today();
function precos(t,s0){ // devolve uma função mês → valor cobrado, seguindo as séries ligadas; s0: o preço da série, sem os meses que vieram diferentes
  const L=[];let x=t;while(x&&!L.includes(x)&&x.type===t.type&&x.rep==='m'){L.push(x);x=x.prev?S.tx[x.prev]:null}
  return m=>{for(const s of L){const o=occ(s,m);if(o)return s0&&!s.est?planV(s,o.key):o.val-o.extra}return null}}
function rise(t,m){ // quanto subiu sobre a última cobrança anterior; 0 quando subiu menos de 3%
  if(!t?.prev||t.est||t.dec||!fixo(t))return 0;const v1=t.vs?.[occ(t,m)?.key];if(v1!==undefined&&v1!==t.val)return 0;const p=precos(t,1),b=p(m);if(!(b>0))return 0;
  for(let k=1;k<=12;k++){const a=p(addM(m,-k));if(a!==null)return a>0&&b*100>=a*103?b-a:0}
  return 0}
const risen=()=>month(ym).filter(fixo).map(o=>({o,u:rise(S.tx[o.id],ym)})).filter(x=>x.u);
function riseBand(){
  const l=isY()?[]:risen();if(!l.length)return'';const t=sum(l,x=>x.u),n=l.map(x=>x.o.desc),nm=n.length>3?n.slice(0,3).join(', ')+` e mais ${n.length-3}`:n.length>1?n.slice(0,-1).join(', ')+' e '+n.at(-1):n[0];
  return`<div class="bd w alta">${ic('up')}<span>${esc(nm)} ${l.length>1?'subiram':'subiu'} em ${mLow(ym)}: ${signed(t)} ${l.some(x=>x.o.cad)?'neste mês':'por mês'}, ${fmt(sum(l,x=>x.u*(x.o.cad?1:12)))} em um ano.</span>${l.length===1?btn('hist','Ver histórico','',`data-id="${esc(l[0].o.id)}" data-m="${ym}"`):view==='fixos'?'':btn('view','Ver quais','','data-v="fixos"')}</div>`}
function hist(id,m){
  const t=S.tx[id];if(!t)return;const p=precos(t),L=[...Array(12).keys()].map(i=>addM(m,i-11)).map(x=>[x,p(x)]).filter(x=>x[1]!==null),u=rise(t,m),mx=Math.max(1,...L.map(x=>x[1])),f=L[0]?.[1]||0,z=L.at(-1)?.[1]||0,d=z-f;
  const up=L.map(([,v],i)=>i>0&&L[i-1][1]>0&&v*100>=L[i-1][1]*103);
  janela('Preço de '+esc(t.desc),L.length?`<p class="mut">De ${monthYear(L[0][0])} a ${monthYear(L.at(-1)[0])}.${up.some(Boolean)?' As barras amarelas marcam aumento de 3% ou mais.':''}</p><div class="hb" role="img" aria-label="De ${fmt(f)} a ${fmt(z)}">${L.map(([x,v],i)=>`<div class="${up[i]?'u':''}" title="${mY(x)}: ${fmt(v)}"><i style="height:${Math.max(0,v)/mx*82}%"></i>${mShort(x)[0].toUpperCase()}</div>`).join('')}</div>${bx([['Começo',f],['Agora',z],['Mudou',d?signed(d):fmt(0),d>0?'ora':d<0?'grn':'']])}
    <p>${L.length<2?'Ainda só há um mês registrado.':u?`Subiu ${fmt(u)} em ${mLow(m)}, ${hidden?'••':Math.round(u/(z-u)*100)}% a mais. Se continuar assim, são ${fmt(u*(t.cad?1:12))} a mais em um ano.`:'Não houve aumento de 3% ou mais neste mês.'}</p>`:'<p class="empty">Nenhuma cobrança nos últimos 12 meses.</p>',`<p class="hint mt">Quando o valor mudar, edite o gasto e escolha “Este e os próximos”. O preço antigo continua no histórico.</p>`)}
const copiaB=()=>window.copiaBanda?.(Object.keys(S.tx).length)||'';
const janela=(t,...h)=>{const d=$('mais');d.className='';d.dataset.n=d.open?'':'1';d.innerHTML=`<div class="dh"><h2 id="mst">${t}</h2>${btn('xmais',ic('x'),'ib','aria-label="Fechar"')}</div>`+h.join('');if(!d.open)d.showModal();d.scrollTop=0};
// linhas de gastos fixos do mês, mais as de meses anteriores ainda em aberto
const fixRows=()=>{const all=month(ym).filter(fixo).sort((a,b)=>a.date<b.date?-1:1),old=pend(ym).filter(o=>!o.inv&&fixo(o)&&o.m<ym);return{all,old,rows:[...old,...all]}};
function tabela(l,fx){
  return`<table><thead><tr><th><span class="sr">Baixa</span></th><th>${fx?'Nome':'Descrição'}</th><th>Categoria</th><th>${fx?'Dia':'Data'}</th><th class="n">Valor</th><th>Situação</th><th><span class="sr">Ações</span></th></tr></thead><tbody>${l.map(o=>{const u=fx?rise(S.tx[o.id],o.m):0;
    return`<tr class="row"><td>${o.card?'':tick(o)}</td><td><button type="button" class="nm" data-a="edit" ${dat(o)}>${emo(o)}<span class="x"><strong>${ttl(o)}</strong><small><span class="so">${esc(allCats()[o.cat]?.name||'Sem categoria')} · ${fx&&o.m===ym?'dia '+ +o.date.slice(8):dl(o.date)}${o.du?' · '+duNome(o):''}${estT(o)}${fx?fimT(o):''}${exT(o)}</span><span class="dk">${!fx&&o.rep==='m'?o.cad?'Todo ano · ':'Todo mês · ':''}${esc(o.note||(o.card?'Cartão '+onde(o):onde(o)))}</span></small></span></button></td><td class="hh">${tag(o.cat)}</td><td class="hh">${fx&&o.m===ym?+o.date.slice(8):dm(o.date)}</td>
    <td class="n"><b class="${o.type==='r'?'grn':''}">${o.est?'≈ ':''}${fmt(o.val)}</b><div class="so">${stat(o)}</div>${u?btn('hist',ic('up')+signed(u),'tg w hs',`data-id="${esc(o.id)}" data-m="${o.m}" aria-label="${esc(o.desc)} subiu ${fmt(u)}, ver histórico"`):''}</td><td class="hh">${stat(o)}</td><td class="hh"><div class="ac">${fx?btn('hist',ic('bars'),'',`data-id="${esc(o.id)}" data-m="${o.m}" aria-label="Histórico de preço de ${esc(o.desc)}"`):''}${btn('dx',ic('bin'),'',`${dat(o)} aria-label="Excluir ${esc(o.desc)}"`)}</div></td></tr>`}).join('')}</tbody></table>`}

/* ---------- contas em aberto, por prazo ---------- */
function dueBlock(pe,f=()=>true){
  const td=today(),w=addD(td,7),v=l=>sum(l,o=>o.type==='t'?0:o.val),r=pt==='r',all=pe.filter(o=>r?o.type==='r':o.type!=='r').filter(f);
  const G=[['v',r?'Atrasadas':'Vencidas',o=>o.date<td],['h','Hoje',o=>o.date===td],['s','Próximos 7 dias',o=>o.date>td&&o.date<=w],['d','Depois',o=>o.date>w]],late=all.filter(G[0][2]);
  const l=bk?all.filter(G.find(g=>g[0]===bk)[2]):all,s=more?l:l.slice(0,12);
  return`<div class="due"><div class="sh"><div><h2>${r?'Contas a receber':'Contas a pagar'}</h2><p><span class="money">${fmt(v(all))}</span> em aberto até ${dm(dateIn(per().at(-1),31))}, com as atrasadas</p></div><div class="sg">${btn('pt','A pagar','',`data-v="d" aria-pressed="${!r}"`)}${btn('pt','A receber','',`data-v="r" aria-pressed="${r}"`)}</div></div>
  ${late.length?`<div class="bd">${ic('al')}<span>${r?pl(late.length,'atrasada','atrasadas'):pl(late.length,'conta vencida','contas vencidas')}, <span class="money">${fmt(v(late))}</span></span></div>`:''}
  ${all.length?`<div class="bk">${G.map(([k,n,f])=>btn('bk',`${n}<b class="${k==='v'&&late.length?'bad':''}">${fmt(v(all.filter(f)))}</b>`,'',`data-v="${k}" aria-pressed="${bk===k}"`)).join('')}</div>`:''}
  <div class="lst">${s.map(o=>row(o,1)).join('')||`<p class="empty">${all.length?'Nada neste prazo.':r?'Nada a receber.':'Nada a pagar.'}</p>`}</div>
  ${l.length>12?btn('more',more?'Mostrar menos':`Mostrar todas (${l.length})`,'lk'):''}</div>`}

/* ---------- melhor cartão pela data da compra ---------- */
let buy='';
const prazos=d=>live('card').map(c=>{const m=invMonth(d,c),v=dueDate(c,m);return{c,m,d:v,n:days(d,v)}}).sort((a,b)=>b.n-a.n);
function bestBox(full){
  const td=today(),d=full&&/^\d{4}-\d\d-\d\d$/.test(buy)?buy:td,l=prazos(d),b=l[0];if(!b)return'';const um=l.length===1,tie=l.filter(x=>x.n===b.n).length>1,q=d===td?'hoje':'em '+dm(d);
  return`<article class="mc best ${full?'sec':''}" style="${cv(bankC(b.c))}"><span class="h"><span><strong>${um?'Prazo de uma compra '+q:'Melhor cartão '+q}</strong><small>${um?'Quando vence o que você comprar':'Para ter mais prazo; não compara juros nem anuidade'}</small></span></span><span class="va"><b>${esc(b.c.name)}</b></span><small style="margin:4px 0 2px">${pl(b.n,'dia','dias')} para pagar, vence em ${dm(b.d)}${tie?', empatado':''}</small>${um?'':`<small>${l.slice(1,4).map(x=>`${esc(x.c.name)}: ${pl(x.n,'dia','dias')}, vence em ${dm(x.d)}`).join('<br>')}</small>`}
  ${full?`<label class="dc">Data da compra<input type="date" id="buy" value="${d}"></label>`:`<span class="ft">${btn('sim','Simular uma compra','lk',`data-by="c:${esc(b.c.id)}" style="margin:-11px 0"`)}</span>`}</article>`}
/* ---------- visual dos cartões ----------
   Desenhos inspirados nos cartões da pessoa, em 480 x 302. skin guardado no cartão vence; sem ele, vale o nome.
   Só enfeite: nome e final ficam em texto fora do desenho. */
let nArt=0;
const chipArt=(x,y,w,h,f,l)=>`<g transform="translate(${x} ${y}) scale(${w/60} ${h/44})"><rect width="60" height="44" rx="6" fill="${f}"/><path d="M0 13H18M0 31H18M42 13H60M42 31H60M18 0V6Q23 6 23 10T18 14V31Q18 34 18 44M42 0V6Q37 6 37 10T42 14V31Q37 32 37 35T42 39V44" fill="none" stroke="${l}" stroke-width="1.3"/></g>`;
const SKINS={
  prime:{n:'Bradesco Prime',re:/bradesco/i,art:i=>`<defs><linearGradient id="${i}" x2="1" y2=".25"><stop stop-color="#a7a2a4"/><stop offset=".35" stop-color="#f4f3f3"/><stop offset=".7" stop-color="#b3aeb0"/><stop offset="1" stop-color="#e9e7e8"/></linearGradient><linearGradient id="${i}v" x2="0" y2="1"><stop stop-color="#a9a7a8"/><stop offset=".45" stop-color="#fff"/><stop offset="1" stop-color="#98989a"/></linearGradient></defs>
    <rect width="480" height="302" fill="#53585a"/><g fill="none" stroke="#33383a" stroke-width="1.4"><path d="M334 0L178 302"/><path d="M0 238C110 262 190 214 262 154S388 30 480 88"/></g>
    <g fill="none" stroke="url(#${i})" stroke-linecap="round"><path d="M57 25C44 14 28 24 31 38C32 43 34 46 37 48" stroke-width="4"/><path d="M26 33C40 25 60 28 63 37C64 42 59 46 53 47" stroke-width="3.6"/></g><path d="M41 57V48L45 45V57ZM46.300 57V44H50V57Z" fill="url(#${i})"/>
    <g fill="url(#${i})"><text x="71" y="57" font-size="32" font-weight="800" textLength="122" lengthAdjust="spacingAndGlyphs">bradesco</text><text x="71" y="80" font-size="25" font-weight="500" textLength="57" lengthAdjust="spacingAndGlyphs">prime</text></g>
    ${chipArt(59,115,59,43,`url(#${i})`,'#2b2f31')}<g fill="none" stroke="#d3d0d1" stroke-width="3.6" stroke-linecap="round"><path d="M134 131Q138 137 134 143"/><path d="M141 126Q148 137 141 148"/><path d="M148 122Q158 137 148 152"/><path d="M155 118Q168 137 155 156"/></g>
    <g fill="url(#${i}v)"><path d="M358 227H368Q374 227 375.500 233L379 247L386 227H395L383 260H375L368 236Q366 229 358 227ZM393 260L401 227H409.500L401.500 260Z"/><path fill-rule="evenodd" d="M430 260L446 227H456L463 260H455L453.700 253H441.500L438.500 260ZM444.500 246.500H452.500L450.300 235Z"/></g><path d="M433 231.500Q417 227.500 416 236C415.500 243 429 242 427.500 249.500Q425.500 258 409.500 254.500" fill="none" stroke="#e4e3e4" stroke-width="7.500"/><text x="460" y="281" text-anchor="end" font-size="17" fill="#c4c1c2" textLength="68" lengthAdjust="spacingAndGlyphs">Signature</text>`},
  croma:{n:'Nubank Croma',re:/nubank|\bnu\b/i,art:i=>{const n='<path d="M26 87V58C26 43 35 34 50 32.500C43 38 40 46 40 56V87Z"/><path d="M45 33.500C48 31 53 30 57 30.500C69 32 75 43 75 57V87H61.500V57C61.500 45 55 37 45 33.500Z"/>';return`<defs><linearGradient id="${i}" x2="1" y2="1"><stop stop-color="#d9d9d7"/><stop offset=".45" stop-color="#cbcbc9"/><stop offset="1" stop-color="#b9baba"/></linearGradient></defs>
    <rect width="480" height="302" fill="url(#${i})"/><g fill="#5a1f86">${n}<g transform="rotate(180 77.500 58.500)">${n}</g></g>
    <circle cx="387" cy="66" r="31" fill="#d8432a"/><circle cx="425" cy="66" r="31" fill="#dfae3c"/><path d="M406 41.500A31 31 0 0 1 406 90.500A31 31 0 0 1 406 41.500Z" fill="#e57a2c"/>
    <g fill="none" stroke="#5a5b5c" stroke-width="1.600"><rect x="359" y="161" width="61" height="48" rx="7" fill="#cfcfcd"/><path d="M359 177H378M359 193H378M401 177H420M401 193H420M378 161V172M401 161V172M378 209V177Q379 171 389.500 171T401 177V209M385 209V183Q385 178 389.500 178T394 183V209"/></g>`}}};
const skinOf=c=>c.skin==='liso'?'':SKINS[c.skin]?c.skin:Object.keys(SKINS).find(k=>SKINS[k].re.test(c.name))||'';
const cardArt=k=>`<svg class="plas" viewBox="0 0 480 302" aria-hidden="true" focusable="false">${SKINS[k].art('ca'+ ++nArt)}</svg>`;
const visuais=c=>{const on=c?skinOf(c)||'liso':'';return`<div class="fl">Visual do cartão<div class="vis" role="radiogroup" aria-label="Visual do cartão">${[...Object.keys(SKINS),'liso'].map(k=>`<label><input type="radio" name="skin" id="skin-${k}" value="${k}" ${k===on?'checked':''}><span>${SKINS[k]?cardArt(k):`<i class="plas">${ic('card')}</i>`}<small>${SKINS[k]?.n||'Simples'}</small></span></label>`).join('')}</div></div>`};
function cardMini(c,m,sel){ // fatura do mês m; sel: na página de cartões, escolhe o cartão
  const v=invTotal(c.id,m),u=usedOf(c),f=c.limit-u,k=skinOf(c);
  return`<button type="button" class="mc cc${k?' art':''}" style="${cv(bankC(c))}" ${sel===undefined?`data-a="fat" data-c="${esc(c.id)}" data-m="${m}"`:`data-a="sel" data-id="${esc(c.id)}" aria-pressed="${sel}"`}>${k?cardArt(k):''}<span class="h"><span><strong>${esc(cardName(c))}</strong><small>${cardEnd(c)?'final '+cardEnd(c):'Cartão de crédito'}</small></span><span class="fav" data-a="fav" data-id="${esc(c.id)}" title="${c.fav?'Tirar dos favoritos':'Favoritar'}">${ic('star',c.fav?'on':'')}<span class="sr">${c.fav?'Favorito':''}</span></span></span><span class="va">${fitB(v)}<span>fatura de ${mShort(m)}.</span></span>${sel!==undefined?'':`${c.limit?bar(u,c.limit,`var(--${f<0?'red':'line1'})`):''}<small class="us ${c.limit&&f<0?'bad':''}">${c.limit?f<0?`${fmt(-f)} acima do limite de ${fmt(c.limit)}`:`${pctOf(u,c.limit)} de ${fmt(c.limit)}, ${fmt(f)} livres`:'Sem limite cadastrado'}</small>`}<span class="ft"><span>${ic('cal')}Vence dia ${esc(c.due)}</span><span>Fecha dia ${esc(c.close)}</span></span></button>`}

/* ---------- telas ---------- */
const FLT=[['tudo','Tudo'],['r','Entradas'],['d','Saídas'],['t','Transferências'],['c','No cartão'],['p','Em aberto']];
const PRE={fixos:'f',var:'v',rec:'r'};
// página de cadastro: formulário e "Nova categoria" à esquerda no computador; no celular, um botão no topo
// duas colunas no computador: a seção .big ocupa um lado inteiro e as outras ficam empilhadas no outro. No celular o grupo não existe
const duo=(h,e)=>`<div class="duo${e?' esq':''}">${h}</div>`;
const cad=(h,t)=>{const f=`<div class="sd"><section class="sec" id="fh"></section>${btn('cat',ic('plus')+'Nova categoria','sec nc',view==='rec'?'data-v="r"':'')}</div>`,l=`<div class="vw">${t?btn('new',ic('plus')+t,'bt p f nfx',`data-p="${PRE[view]}"`):''}${h}</div>`;return`<div class="cad fx dir">${l}${f}</div>`};
/* Blocos do Início que abrem com um toque. No celular começam fechados, no computador abertos; o que a pessoa abre ou fecha fica
   guardado neste aparelho. Fechado, mostra o número principal. */
let dobs={};try{dobs=JSON.parse(localStorage.getItem('blocos'))||{}}catch{}
const dobAb=k=>dobs[k]??matchMedia('(min-width:761px)').matches;
const dob=(k,t,v,h)=>`<details class="dob" data-k="d-${k}" ${dobAb(k)?'open':''}><summary><strong>${t}</strong><span>${v||''}</span>${ic('d','cv1')}</summary>${h}</details>`;
document.addEventListener('toggle',e=>{const x=e.target,k=x.dataset?.k;if(!k?.startsWith('d-'))return;const n=k.slice(2);if(dobAb(n)!==x.open){dobs[n]=x.open;guarda('blocos',JSON.stringify(dobs))}if(x.open&&x.querySelector('#saldo,.cw'))draw()},true);
// vencidas primeiro, depois o que vence em até 7 dias
function contasJa(){
  const td=today(),l=pend(addM(ymOf(td),1)).filter(o=>o.type==='d'&&o.date<=addD(td,7)),L=l.filter(o=>o.date<td),P=l.filter(o=>o.date>=td);if(!l.length)return{ven:0,h:''};
  const s=a=>fmt(sum(a,o=>o.val)),v=l.slice(0,Math.max(3,Math.min(5,L.length)));
  return{ven:L.length,h:`<section class="sec ${L.length?'ven':''}" id="ja">${hd(L.length?'Contas vencidas':'Vencem em até 7 dias',L.length?`${pl(L.length,'vencida','vencidas')}, ${s(L)}${P.length?`. Mais ${s(P)} em até 7 dias`:''}`:`${pl(P.length,'conta','contas')}, ${s(P)}`)}<div class="lst">${v.map(o=>row(o,1)).join('')}</div>${l.length>v.length?`<div class="va"><span></span>${lk('lanc',`Ver as outras ${l.length-v.length}`,'data-f="p"')}</div>`:''}</section>`}}

/* Resumo da semana, de segunda a domingo: o que ainda entra e sai, o mês até agora e o gasto do dia a dia na semana passada,
   pela data da compra. Toda segunda o celular avisa (semAvisos); os valores ficam só na tela. */
const segDe=d=>addD(d,-((wdOf(d)+6)%7));
function semana(){
  const td=today(),a=segDe(td),z=addD(a,6),na=(d,x,y)=>d>=x&&d<=y,P=pend(addM(ymOf(z),1)).filter(o=>na(o.date,a,z)&&o.val>0),R=P.filter(o=>o.type==='r'),D=P.filter(o=>o.type==='d'),ms=[...new Set([addM(ymOf(a),-1),ymOf(a),ymOf(z)])];
  const feitas=ms.flatMap(items).filter(o=>o.paid&&na(o.date,a,z)&&(o.rep||o.inv||o.lbl||o.type==='r')),ft=k=>sum(feitas.filter(o=>o.type===k),o=>o.val),s=l=>sum(l,o=>o.val),t=totals(ymOf(td));
  const gasto=(x,y)=>[...new Set([ymOf(x),ymOf(y)])].flatMap(gastosDe).filter(o=>!o.fora&&(o.card||o.paid)&&na(o.dc,x,y)),p0=addD(a,-7),G=gasto(p0,addD(a,-1)),A=gasto(addD(a,-14),addD(a,-8)),g=s(G),an=s(A),top=byCat(G)[0];
  const bl=(n,l,ja,feito,vz)=>`<h3>${n}<b>${fmt(s(l))}</b></h3>${l.length?`<div class="lst">${l.map(o=>row(o,1)).join('')}</div>`:`<p class="cap">${vz}</p>`}${ja?`<p class="cap">${feito} nesta semana: ${fmt(ja)}.</p>`:''}`,mes=(n,f,tt,c)=>`<div><span>${n}</span>${bar(f,tt,`var(--${c})`)}<b>${fmt(f)}</b><small>de ${fmt(tt)} previstos</small></div>`;
  return{v:D.length?fmt(s(D)):'Nada a pagar',h:`<section class="sec smr"><p class="cap">De ${dm(a)} a ${dm(z)}</p>${bl('A receber',R,ft('r'),'Já recebido','Nada a receber até domingo.')}${bl('A pagar',D,ft('d'),'Já pago','Nada a pagar até domingo.')}
  <h3>${cap1(mLow(ymOf(td)))} até agora</h3><div class="smm">${mes('Recebido',t.rp,t.r,'grn')}${mes('Pago',t.dp,t.d,'red')}</div>
  <h3>Semana passada<b>${fmt(g)}</b></h3><p class="cap">${G.length?`${pl(G.length,'compra','compras')} no dia a dia, de ${dm(p0)} a ${dm(addD(a,-1))}, sem contas fixas nem parcelas antigas.${top?` O que mais pesou foi <b>${esc(allCats()[top[0]]?.name||'Sem categoria')}</b>, com ${fmt(top[1])}.`:''}${an>0&&!hidden&&g!==an?` Foram ${fmt(Math.abs(g-an))} ${g>an?'a mais':'a menos'} que na semana anterior.`:''}`:`Nenhuma compra lançada de ${dm(p0)} a ${dm(addD(a,-1))}.`}</p></section>`}}
const semAvisos=(td,ate)=>{const L=[];if(lemD().sem!==0)for(let d=segDe(addD(td,6));d<=ate;d=addD(d,7))L.push({k:'sem|'+d,d,n:'Seu resumo da semana está pronto',t:'Veja o que entra e o que vence até domingo.',l:1,v:'semana'});return L};

/* ---------- Início: abas, dois quadros e gastos por grupo ---------- */
let abaI='c',gpS='g';try{if(localStorage.getItem('grupos')==='c')gpS='c'}catch{}
const bolas=l=>l.length?`<span class="bola" aria-hidden="true">${l.slice(0,3).map(c=>`<i style="--c:var(--c${c})"></i>`).join('')}</span>`:'<span></span>';
const corAcc=()=>live('acc').slice(0,3).map(bankC);
const topoIni=()=>{const n=window.meuNome?.()?.trim(),c=corAcc();return btn('view',n?esc([...n][0].toUpperCase()):ic('gear'),'ib mb av','data-v="ajustes" aria-label="Ajustes"')+(c.length?btn('view',bolas(c)+ic('abaixo'),'mb cts','data-v="contas" aria-label="Ver suas contas"'):'')};
// uma linha embaixo da saudação: o que está vencido ou, sem isso, quanto ainda cabe na semana
function subIni(){
  const td=today(),L=pend(ymOf(td)).filter(o=>o.type==='d'&&o.date<td),b=(t,v,d='')=>btn('view',t+ic('r'),'ois',`data-v="${v}" ${d}`);
  if(L.length)return b(`${pl(L.length,'conta vencida','contas vencidas')}, ${fmt(sum(L,o=>o.val))}`,'lanc','data-f="p"');
  if(!efLigado())return'';const x=efSem();return b(x.resta<0?`Você passou ${fmt(-x.resta)} do limite da semana`:`Ainda pode gastar ${fmt(x.resta)} até domingo`,'edu')}
// gasto do dia a dia somado dia após dia: o mês em linha cheia, o anterior em pontilhada, até o mesmo dia
function linhaG(m){
  const td=today(),cur=ymOf(td);if(m>cur||hidden)return'';const pm=addM(m,-1),N=m===cur?+td.slice(8):31,ac=(k,n)=>{const l=gastosDe(k).filter(o=>!o.fora&&gasto1(o));let v=0;return[0,...[...Array(n).keys()].map(i=>v+=sum(l.filter(o=>+o.dc.slice(8)===i+1),o=>o.val))]};
  const A=ac(m,N),B=ac(pm,N),mx=Math.max(...A,...B);if(!(mx>0))return'';const Y=v=>56-Math.max(0,v)/mx*52,cv=l=>mono(l.map((v,i)=>[i*160/N,Y(v)])),a=cv(A),pt=(l,c)=>`<i class="${c}" style="top:${(12+Y(l.at(-1))).toFixed(1)}px"></i>`,tem=B.at(-1)>0;
  return`<div class="qg" role="img" aria-label="Dia a dia somado: ${mLow(m)} ${fmt(A.at(-1))}, ${mLow(pm)} ${fmt(B.at(-1))}${m===cur?' até o mesmo dia':''}"><svg viewBox="0 0 160 58" preserveAspectRatio="none" aria-hidden="true"><path class="l0" d="${a}L160 58L0 58Z"/>${tem?`<path class="l2" d="${cv(B)}"/>`:''}<path class="l1" d="${a}"/></svg>${tem?pt(B,'b'):''}${pt(A,'')}<small aria-hidden="true"><span>— ${mShort(m)}</span>${tem?`<span>···· ${mShort(pm)}</span>`:''}</small></div>`}
const quadro=(topo,baixo,ir='',c='')=>`<article class="k ${c}">${ir}<div class="qtp">${topo}${ir?ic('r'):''}</div><div class="qba">${baixo}</div></article>`;
function quadrosCartao(){
  const td=today(),cs=live('card');if(!cs.length)return`<div class="ks k3">${quadro(bolas([]),`<h2 class="lb">Cartões</h2><small>Nenhum cadastrado</small>${btn('card','Cadastrar','lk')}`)}</div>`;
  const ab=cs.map(c=>{const m=invMonth(td,c),v=invPaid(c.id,m)?0:invTotal(c.id,m)-invPago(c.id,m);return{c,v,d:dueDate(c,m),u:usedOf(c)}}),pr=ab.filter(x=>x.v>0).sort((a,b)=>a.d<b.d?-1:1)[0],L=ab.filter(x=>x.c.limit),T=sum(L,x=>x.c.limit),F=T-sum(L,x=>x.u);
  return`<div class="ks k3">${quadro(bolas(cs.map(bankC)),`<h2 class="lb">${pl(cs.length,'Fatura aberta','Faturas abertas').replace(/^\d+ /,'')}</h2>${fitB(sum(ab,x=>x.v))}<small>${pr?'Próxima vence em '+dm(pr.d):'Nada a pagar'}</small>`,btn('view','','qgo','data-v="cartoes" aria-label="Abrir cartões"'))}
  ${T?`<article class="k"><h2 class="lb">${F<0?'Limite excedido':'Limite livre'}</h2>${fitB(Math.abs(F),F<0?'red':'')}<small>de ${fmt(T)}</small><div class="qba">${L.slice(0,3).map(x=>`<small class="qli"><span>${esc(cardName(x.c))}</span><span>${pctOf(x.u,x.c.limit)}</span></small>${bar(x.u,x.c.limit,`var(--c${bankC(x.c)})`)}`).join('')}</div></article>`:''}</div>`}
function quadrosInvest(){
  const l=iok()?invs():[];if(!l.length)return`<div class="ks k3">${quadro(bolas([]),`<h2 class="lb">Investimentos</h2><small>${iok()?'Nenhum anotado':'Carregando…'}</small>`,btn('view','','qgo','data-v="invest" aria-label="Abrir investimentos"'))}</div>`;
  return`<div class="ks k3">${quadro(bolas(l.map(corDe)),`<h2 class="lb">Sua carteira</h2>${fitB(sum(l,x=>x.val||0))}<small>${pl(l.length,'investimento','investimentos')}</small>`,btn('view','','qgo','data-v="invest" aria-label="Abrir investimentos"'))}
  <article class="k"><h2 class="lb">Aporte por mês</h2>${fitB(sum(l,x=>x.ap||0))}<div class="qba">${l.slice(0,3).map(x=>`<small class="qli"><span>${esc(x.name)}</span><span>${fmt(x.val||0)}</span></small>`).join('')}</div></article></div>`}
// grupos: juntam as categorias de fábrica; as criadas pela pessoa ficam em Outras
const GPS=[['Casa','casa',7,['moradia','mercado']],['Dia a dia','bag',2,['transporte','extras']],['Pessoal','cora',5,['pessoais','educacao','saude','assinaturas']]];
function grupos(os,y){
  const l=byCat(os),T=sum(l,x=>x[1]),nm=k=>allCats()[k]?.name||'Sem categoria',sg=`<div class="sg" role="group" aria-label="Ver gastos por">${btn('gseg','Grupos','',`data-v="g" aria-pressed="${gpS==='g'}"`)}${btn('gseg','Categorias','',`data-v="c" aria-pressed="${gpS==='c'}"`)}</div>`,n0=semCat().length;
  if(!l.length)return`<section class="sec gpo" id="gpo">${sg}<p class="empty">Os gastos deste período aparecem aqui, separados por grupo e categoria.</p></section>`;
  const sem=l.find(x=>!x[0]);let R;
  if(gpS==='c')R=l.filter(x=>x[0]).map(([k,v])=>[nm(k),v,`var(--c${corOf(k)})`,cem(k),pctOf(v,T)+' dos gastos']);
  else{const us=new Set,G=GPS.map(([n,i,c,ks])=>{const f=l.filter(x=>ks.includes(x[0]));f.forEach(x=>us.add(x[0]));return[n,f,i,`var(--c${c})`]});G.push(['Outras',l.filter(x=>x[0]&&!us.has(x[0])),'tag','var(--c1)']);R=G.filter(g=>g[1].length).map(([n,f,i,c])=>[n,sum(f,x=>x[1]),c,ciG(i,c),f.map(x=>nm(x[0])).join(', ')])}
  if(sem)R.push(['Sem categoria',sem[1],'var(--fline)',ciG('tag','var(--fline)'),n0?'Toque para organizar':'',n0]);R.sort((a,b)=>b[1]-a[1]);
  const t=fmt(T);return`<section class="sec gpo" id="gpo">${sg}<h2 class="mut" style="font-weight:430;font-size:15px">${y?'Gastos de '+ym.slice(0,4):ym===ymOf(today())?'Gastos esse mês':'Gastos de '+mLow(ym)}</h2><b class="gpt" style="--n:${ems(t)}">${t}</b>${fatias(R,T)}</section>`}

const V={
inicio(){
  const td=today(),cur=ymOf(td),y=isY(),Y=ym.slice(0,4),past=y?Y<cur.slice(0,4):ym<cur,now0=!y&&ym===cur,pm=addM(ym,-1),ms=per(),E=ms.at(-1),end=dm(dateIn(E,31));
  const t=ms.map(totals).reduce((a,b)=>({r:a.r+b.r,d:a.d+b.d,rp:a.rp+b.rp,dp:a.dp+b.dp,open:a.open||b.open})),p=totals(pm),pe=pend(ym),accs=live('acc'),cs=live('card'),now=sum(accs,bal),prev=endOf(E),left=t.r-t.d;
  const open=pe.filter(o=>o.type==='d'),D=y?t.d-t.dp:sum(open,o=>o.val),fresh=!Object.keys(S.tx).length,D0=now0&&!fresh?perDay():null;
  const C=past||fresh?null:costume(E),pv=C?prev-C.v:prev,PV=C?'Provável':'Previsto',MD=now0?mesmoDia():null;
  const nu=v=>fmt(v).replace(/R\$\s/,''),linhas=v=>v.filter(Boolean).join('<br>');
  // três quadros: o saldo, os gastos contra o mês anterior, e o que entra e o que falta pagar
  const vs=(a,b)=>{const x=y?'':versus(a,b,pm);return/%|^Igual|^Em /.test(x)?x:''},ir=btn('view','','qgo','data-v="contas" aria-label="Abrir contas"'),heroi=(l,v,s,f=v,q='Fecha no vermelho')=>quadro(bolas(corAcc()),`<h2 class="lb">${l}</h2>${fitB(v)}<small>${s}</small>${f<0&&!hidden?`<span class="hn">${ic('al')}${q}</span>`:''}`,ir,'heroi'+(v<0&&!hidden?' neg':''));
  const cmp=()=>{if(!now0||!(MD.b>0)||hidden)return vs(t.d,p.d);const q=Math.round((MD.a-MD.b)/MD.b*100);return q>=300?`Dia a dia em ${mLow(pm)}: ${fmt(MD.b)}`:q?`<span class="${q>0?'up':'do'}">${q>0?'↑':'↓'} ${Math.abs(q)}% no dia a dia</span>`:'Dia a dia igual a '+mLow(pm)};
  const kps=abaI==='f'?quadrosCartao():abaI==='i'?quadrosInvest():`<div class="ks k3">${past?heroi(y?'Resultado de '+Y:'Resultado de '+mLow(ym),left,`Hoje há <span class="money">${fmt(now)}</span>`,left,'Fechou no vermelho'):now0||y?heroi('Saldo em contas',now,`${PV} em ${end}: <span class="money">${fmt(pv)}</span>`,Math.min(now,pv),now<0?'Saldo no vermelho':'Fecha no vermelho'):heroi(C?'Saldo provável':'Saldo previsto',pv,`Em ${end}. Hoje nas contas: <span class="money">${fmt(now)}</span>`)}
    <article class="k"><h2 class="lb">${y?'Gastos de '+Y:'Gastos em '+mLow(ym)}</h2>${fitB(t.d)}<small>${cmp()}</small>${y?'':linhaG(ym)}</article>
    <article class="k k2"><div><h2 class="lb">${past?'Entrou':'Entradas'}</h2>${fitB(t.r)}<small>${linhas([t.r?t.rp<t.r?fmt(t.rp)+' já recebidos':'Tudo já recebido':'Nada lançado',vs(t.r,p.r)])}</small></div><div><h2 class="lb">Falta pagar</h2>${fitB(D)}<small>${t.d>0?D>0?`de ${fmt(t.d)}`:'Tudo pago':'Nada lançado'}</small></div></article></div>`;
  const nums=fresh?'':`<details data-k="nums"><summary>${ic('d','cv1')}Ver os números</summary><p class="mut">Valores em reais.</p><table><thead><tr><th>${y?'Mês':'Dia'}</th><th class="n">Entradas</th><th class="n">Saídas</th><th class="n">${past&&!y?'Resultado':'Saldo'}</th></tr></thead><tbody>${series().filter(p=>p.r||p.g).map(p=>`<tr class="tn"><td>${p.l}</td><td class="n">${nu(p.r)}</td><td class="n">${nu(p.g)}</td><td class="n"><b>${nu(p.end)}</b></td></tr>`).join('')}</tbody></table></details>`;
  const nota=y?'Saldo no fim de cada mês, com entradas e saídas do mês. Meses passados são refeitos a partir do que foi lançado e baixado.':past?`Receitas menos despesas somadas dia a dia, pela data prevista. Faturas contam no vencimento${t.open?', e o que ficou em aberto também entra':''}.`:fresh?'A linha ganha forma com o primeiro lançamento.':ym===cur?'O que já foi pago ou recebido conta na data prevista; faturas, no dia do pagamento. As vencidas entram a partir de hoje.':'Parte do saldo de hoje, com tudo o que está em aberto entrando na data prevista.';
  const grafico=`<section class="sec evo">${hd('Evolução do saldo',y?'Fim de cada mês, com entradas e saídas do mês':past?'Resultado acumulado no mês, com entradas e saídas do dia':'Soma das contas no fim de cada dia, com entradas e saídas do dia',now0?st([['Hoje',fmt(now)],['Só o lançado '+end,fmt(prev)]]):past&&!y?st([['Resultado',fmt(left),isBad(left)]]):st([[past?'Saldo final':'Previsto em '+end,fmt(prev)]]))}
    <div class="lg"><span><i style="--c:var(--line1)"></i>${past&&!y?'Resultado':'Saldo'}</span>${past?'':'<span><i class="ds" style="--c:var(--line1)"></i>Previsto</span>'}<span><i style="--c:var(--grn)"></i>Entradas</span><span><i style="--c:var(--red)"></i>Saídas</span></div><div class="ch" id="saldo"></div><p class="cap">${nota}</p>${nums}</section>`;
  // a previsão do fim do mês já está no cartão do saldo; aqui ficam o valor por dia, ou o que falta e por quê, e de onde saem os números
  const como=x=>`<details data-k="pvc"><summary>${ic('d','cv1')}Como cheguei a esses números</summary>${D0?perDayText(D0):''}${x}</details>`;
  const previsao=y||past||fresh||!(D0||C)?'':`<section class="sec" id="prev">${hd(D0?'Previsão até '+dm(D0.free>0&&D0.H>D0.b.d?D0.H:D0.b.d):'Previsão de '+mLow(ym))}${D0?porDia(D0):''}${C?`${bx([['Só o lançado, '+end,prev,isBad(prev)],['Ainda deve gastar, '+end,C.v,'ora']],'pvb')}
    ${pv<0&&prev>=0?`<div class="bd">${ic('al')}<span>Pelo lançado o mês fecha no azul, mas com seus gastos de costume faltariam ${fmt(-pv)}.</span></div>`:''}${como(`<p class="cap">O provável, no cartão do saldo, é o que está lançado menos o que você ainda deve gastar no dia a dia, que custa em média ${fmt(C.md.v)} por mês, contando os últimos ${C.md.n} meses fechados. ${C.v?`Até ${end}, ${[C.a?`${fmt(C.a)} ainda devem sair das contas`:'',C.c?`${fmt(C.c)} devem entrar nas faturas que vencem até lá`:''].filter(Boolean).join(' e ')}.`:'O que já está lançado cobre essa média.'}${now0&&Object.values(C.md.c).some(x=>x)?' O que você comprar no cartão agora pesa no mês em que a fatura vencer.':''}</p>`)}`
    :como('<p class="cap">Com dois meses fechados de compras lançadas, o Finvisto soma aqui o que você costuma gastar no dia a dia. Por enquanto, a previsão conta só o que está lançado.</p>')}</section>`;
  const cartoes=`<section class="sec cre">${hd('Seus cartões','Fatura aberta, limite e vencimento',cs.length?lk('cartoes','Ver faturas'):'','card')}${cs.length?`<div class="g3 car">${cs.map(c=>cardMini(c,invMonth(td,c))).join('')}${bestBox()}</div>`:vaz('card','Com os dias de fechamento e vencimento, cada compra cai sozinha na fatura certa.',btn('card','Cadastrar cartão','btn pri'))}</section>`;
  if(fresh&&!y){const lim=cats('d').map(c=>[c,budget(c.id,ym)]).filter(x=>x[1]);
    return abasIni()+sauda()+period()+vozFeito()+kps+(past?'':steps(accs,cs))+(window.agBanda?.()||'')+copiaB()+lemCard()+asIni()+pendVal()+pendPre()+pendCat()+grafico+cartoes+(lim.length?`<section class="sec">${hd('Orçamento de '+mLow(ym),`<span class="money">${fmt(sum(lim,x=>x[1]))}</span> planejados, nada gasto ainda`,lk('orc','Ver orçamento'),'bars')}<div class="g3">${lim.map(([c,b])=>`<div class="mc" style="${cv(corOf(c.id))}"><span class="h" style="margin:0">${cem(c.id)}<span><strong>${esc(c.name)}</strong><small>${fmt(b)} por mês</small></span></span>${bar(0,b)}</div>`).join('')}</div></section>`:'')}
  const its=ms.flatMap(items),comp=ms.flatMap(m=>month(m).filter(o=>o.card)),rec=[...its.filter(o=>!o.inv&&o.paid),...comp].filter(o=>o.date<=td).sort(novos).slice(0,6);
  const ja=now0?contasJa():{ven:0,h:''},gsM=ms.flatMap(month),fx=y?[]:fixRows().all,sobe=y?[]:risen(),fat=sum(cs,c=>{const m=invMonth(td,c);return invPaid(c.id,m)?0:invTotal(c.id,m)-invPago(c.id,m)});
  const ult=`<section class="sec">${hd('Últimas transações','Movimentações recentes',lk('lanc','Ver todas'))}<div class="lst">${rec.map(o=>`<div class="ro">${emo(o)}<span class="x"><strong>${ttl(o)}</strong><small>${dl(o.date)} · ${esc(onde(o))}</small></span><b class="${o.type==='r'?'grn':''}">${mais(o)}</b></div>`).join('')||'<p class="empty">Nada até hoje neste período.</p>'}</div></section>`;
  return abasIni()+sauda()+(now0?subIni():'')+period()+vozFeito()+kps+(ja.ven?ja.h:'')+(now0?fechaCard()+esperaCard()+semAccCard():'')+grupos(gsM,y)+(window.agBanda?.()||'')+copiaB()+lemCard()+asIni()+pendVal()+pendPre()+pendCat()+(now0?passoTela()+efIni()+efVonHoje():'')+previsao+(ja.ven?'':ja.h)
  +`<div class="dbs"><div class="dbc">${now0?(s=>dob('semana','Resumo da semana',s.v,s.h))(semana()):''}${y?'':dob('resumo','Resumo de '+mLow(ym),MD?.b>0&&!hidden?difP(MD.a,MD.b).replace(' que',''):'',resumo())}${dob('saldo','Evolução do saldo',past&&!y?fmt(left):y?fmt(prev):'',grafico)}${y?dob('fluxo','Fluxo de caixa',fmt(t.r-t.d),fluxo(t))+dob('fixano','Gastos fixos do ano','',anoFixos(ms)):dob('fixos','Gastos fixos',sobe.length?pl(sobe.length,'subiu','subiram'):fmt(sum(fx,o=>o.val)),fixosBox(pe,now0))}</div><div class="dbc">${now0&&!y?(E=>E.length?dob('eco','Onde economizar',pl(E.length,'dica','dicas'),ecoCard(E[0])+(E.length>1?lk('eco','Ver todas as dicas'):'')):'')(ecoDicas().L):''}${dob('ult','Últimas transações','',ult)}${dob('cartoes','Seus cartões',cs.length?fmt(fat):'',cartoes)}</div></div>`},

lanc(){
  const t=per().map(totals).reduce((a,b)=>({r:a.r+b.r,d:a.d+b.d})),s=t.r-t.d;
  return period()+cad(`<div class="lct"><h2 class="sr">Lançamentos</h2><div class="tr3 tot">${[['Entrou',t.r,'grn'],['Saiu',t.d,''],['Resultado',s,s<0?'red':'']].map(([l,v,c])=>`<div class="k"><span class="lb">${l}</span>${fitB(v,c)}</div>`).join('')}</div>
  <div class="sch"><label><span class="sr">Buscar por descrição ou categoria</span>${ic('find')}<input id="q" type="search" autocomplete="off" placeholder="Buscar" value="${esc(q)}"></label>${btn('view',ic('file')+'<span>Importar</span>','btn','data-v="importar" aria-label="Importar extrato ou fatura"')}</div>
  <div class="chp" role="group" aria-label="Filtrar">${FLT.map(([k,n])=>btn('flt',n,'',`data-v="${k}" aria-pressed="${flt===k}"`)).join('')}</div>${semCat().length?btn('cls',`${ciG('tag','var(--fline)')}<span class="x"><strong>Classificar ${semCat().length} sem categoria</strong><small>Junta os parecidos em uma lista só</small></span>${ic('r')}`,'k avl'):''}<section class="sec"><div id="list">${lista()}</div></section></div>`)},

fixos(){
  const{all,old,rows}=fixRows(),pg=all.filter(o=>o.paid),ov=rows.filter(late),T=sum(all,o=>o.val),P=sum(pg,o=>o.val);
  return period()+cad(`<section class="sec">${hd('Lista de gastos fixos','Recorrentes em '+monthYear(ym))}${rows.length?bx([['Total do mês',T],['Pago',P,'pur'],['Falta pagar',T-P,'ora'],['Vencidas',sum(ov,o=>o.val),'red']]):''}
  ${ov.length?`<div class="bd">${ic('al')}<span>${pl(ov.length,'conta vencida','contas vencidas')}: ${esc([...new Set(ov.map(o=>o.desc))].join(', '))}</span></div>`:''}${riseBand()}
  ${rows.length?tabela(rows,1)+(old.length?'<p class="cap">As primeiras linhas são de meses anteriores e continuam em aberto. Elas não entram no total do mês.</p>':'')+(all.some(o=>o.card)?'<p class="cap">Os que estão no cartão são pagos junto com a fatura.</p>':'')
    :vaz('rep','Aluguel, energia, internet, plano de saúde: lance uma vez e o gasto aparece em todos os meses seguintes, com aviso quando o preço subir.',btn('new',ic('plus')+'Novo gasto fixo','btn pri','data-p="f"'))}</section>`,rows.length?'Novo gasto fixo':'')},

var(){
  const all=per().flatMap(month).filter(o=>o.type==='d'),l=tabOrd(all.filter(o=>!o.card&&o.rep!=='m')),T=sum(l,o=>o.val),P=sum(l.filter(o=>o.paid),o=>o.val),C=sum(all.filter(o=>o.card),o=>o.val);
  return period()+cad(`<section class="sec">${hd('Gastos variáveis','Pagos por conta ou dinheiro, avulsos ou parcelados. Compras no cartão ficam em Cartões.')}${bx([['Total',T,'red'],['Falta pagar',T-P,'ora'],['Registros',''+l.length],['No cartão',C,'','Somado nas faturas']])}
  ${l.length?tabela(l):vaz('bag',`Nenhum gasto variável em ${isY()?ym.slice(0,4):mLow(ym)}. Mercado, farmácia, combustível e outras compras pagas na hora entram aqui.`,btn('new',ic('plus')+'Novo gasto','btn pri','data-p="v"'))}</section>`,l.length?'Novo gasto':'')},

rec(){
  const l=tabOrd(per().flatMap(month).filter(o=>o.type==='r')),T=sum(l,o=>o.val),P=sum(l.filter(o=>o.paid),o=>o.val);
  return period()+cad(`<section class="sec">${hd('Recebimentos','Entradas de dinheiro, fixas e avulsas',lk('trab','Férias, 13º e PLR'))}${bx([['Total recebido',P,'grn'],['A receber',T-P,'blu'],['Registros',''+l.length]])}
  ${l.length?tabela(l):vaz('down',`Nenhum recebimento em ${isY()?ym.slice(0,4):mLow(ym)}. Lance o salário como fixo e ele aparece todo mês.`,btn('new',ic('plus')+'Novo recebimento','btn pri','data-p="r"'))}</section>`,l.length?'Novo recebimento':'')},

cartoes(){
  const cs=live('card'),I=parcelas();
  if(!cs.length)return`<section class="sec">${vaz('card','Nenhum cartão ainda. Com os dias de fechamento e vencimento, cada compra cai sozinha na fatura certa.',btn('card','Cadastrar cartão','btn pri'))}</section>`+I;
  const c=cs.find(x=>x.id===selCard)||cs[0];selCard=c.id;
  const td=today(),tot=invTotal(c.id,ym),paid=invPaid(c.id,ym),IV=S.inv[c.id+'_'+ym],pago=invPago(c.id,ym),parte=!!IV&&!paid,used=usedOf(c),l=month(ym).filter(o=>o.card===c.id).sort(novos),f=c.limit-used,o0=invMonth(td,c);
  const sd=closeDate(c,addM(ym,-1)),cl=closeDate(c,ym),du=dueDate(c,ym),ven=!paid&&tot>0&&du<td,s=paid?'Paga':ven?'Vencida':ym>o0?'Futura':ym===o0?'Aberta':tot?'Fechada':'Sem compras';
  const a=Math.min(num(o0)-3,num(ym)),b=Math.max(num(o0)+8,num(ym)),M=[...Array(b-a+1).keys()].map(i=>toYm(a+i)),de=[],dv=fatDeve(c);
  return`<div class="g3 car">${cs.map(x=>cardMini(x,ym===o0?invMonth(td,x):ym,x===c)).join('')}${btn('card',ic('plus')+'Novo cartão','nw')}</div>
  ${impFeito(c)}${dv&&dv.m!==ym&&ym===o0?`<div class="bd w pc fdv"><span>A fatura de ${mLow(dv.m)} já fechou: ${dv.d<td?'venceu':'vence'} ${dv.d===td?'hoje':'em '+dm(dv.d)}, faltam ${fmt(dv.v)}.</span>${btn('mon','Ver','',`data-m="${dv.m}"`)}</div>`:''}<div class="f2c"><section class="sec fatu"><div class="sh"><div><h2>${esc(cardName(c))}, fatura de ${mLow(ym)}</h2><p>Compras de ${dm(sd)} a ${dm(cl)}</p></div></div>
  <div class="chp" role="group" aria-label="Mês da fatura">${M.map((m,i)=>btn('mon',cap1(mShort(m))+(m.endsWith('-01')||!i?' '+m.slice(2,4):''),'',`data-m="${m}" aria-pressed="${m===ym}" aria-label="Fatura de ${monthYear(m)}"`)).join('')}</div>
  <div class="ftt"><div>${fitB(tot)}${parte?`<small>Faltam ${fmt(tot-pago)}</small>`:''}</div><span class="sit ${paid?'grn':ven?'red':tot?'ora':'mut'}">${s}</span></div><p class="mut ftd"><span>Fecha ${dm(cl)}</span><span>Vence ${dm(du)}</span></p>
  <div class="acts">${tot||paid?`<button class="btn ${paid?'':'pri'}" data-a="pay" data-c="${esc(c.id)}" data-m="${ym}">${paid?'Desfazer pagamento':parte?'Pagar o que falta':'Pagar fatura'}</button>`:''}${parte?btn('pay','Desfazer pagamento','btn',`data-c="${esc(c.id)}" data-m="${ym}" data-v="x"`):''}${btn('impf',ic('file')+'Importar fatura','btn',`data-id="${esc(c.id)}"`)}${btn('card',ic('pen')+'Editar cartão','btn',`data-id="${esc(c.id)}"`)}${btCls(semCat().filter(t=>t.card===c.id))}</div>${IV&&(parte||pago!==tot||IV.mais)?`<div class="pgf"><p>${invPgs(IV).map(p=>`Pago ${fmt(p.val)} em ${dm(p.on||du)}${S.acc[p.acc]?', '+esc(accName(S.acc[p.acc])):''}`).join('<br>')}${pago>tot?`<br>São ${fmt(pago-tot)} a mais que a soma das compras.`:''}</p>${pago!==tot?btn('pay',`Na verdade paguei ${fmt(tot)}`,'lk',`data-c="${esc(c.id)}" data-m="${ym}" data-v="tot"`):''}</div>`:''}<h3 class="fth">Compras da fatura<span>${l.length}</span></h3><div class="lst">${l.map(o=>row(o)).join('')||'<p class="empty">Nenhuma compra nesta fatura.</p>'}</div></section>
  <div class="f2l">${c.limit?`<section class="sec lim"><div class="va"><span>${f<0?'Limite excedido':'Limite livre'}</span><span>de ${fmt(c.limit)}</span></div><b class="gpt lv ${f<0?'red':''}" style="--n:${ems(fmt(Math.abs(f)))}">${fmt(Math.abs(f))}</b>${bar(used,c.limit,`var(--${f<0?'red':used/c.limit>=.8?'ora':'acc'})`)}<small class="mut">Usado <span class="us">${fmt(used)}</span>, ${pctOf(used,c.limit)}</small></section>`:''}${bestBox(1)}
  ${!Object.keys(S.tx).length?'':`<div class="h2"><section class="sec">${hd('Faturas de '+ym.slice(0,4),'Toque num mês para abrir')}${cols(m=>[invTotal(c.id,m)],['--pur'],v=>fmt(v[0]),'mon')}</section><section class="sec">${hd('Fatura por categoria','Como esta fatura se divide')}${porCat(l,'Sem gastos nesta fatura.')}</section></div>`}</div></div>${I}`},

cofres(){
  const g=live('goal'),now=sum(live('acc'),bal),sv=savedAll();
  if(!xok()||!g.length)return`<section class="sec">${cofreVazio()}</section>`;
  return`<div class="per"><div><strong>${pl(g.length,'cofrinho ativo','cofrinhos ativos')}, <span class="money">${fmt(sv)}</span> guardados</strong><span class="mut">O dinheiro continua nas suas contas</span></div>${btn('goal',ic('plus')+'Novo cofrinho','bt p')}</div>${sv>now?`<p class="warn" style="margin:0">O guardado passa do que há nas contas hoje, ${fmt(now)}.</p>`:''}<div class="g3">${g.map(x=>goalMini(x,1)).join('')}</div>`},

cofre(){
  const g=S.goal[selGoal];if(!xok()||!g||g.off){view='cofres';return V.cofres()}
  const p=goalPlan(g),h=movsOf(g.id),c=corDe(g);
  return`<div>${btn('view',ic('back')+'Voltar para cofrinhos','lk','data-v="cofres"')}</div><section class="sec gl" style="border-top:4px solid var(--c${c})"><div class="sh" style="align-items:center"><div style="display:flex;align-items:center;gap:15px">${goalEm(g,'g')}<div><h2 style="font-size:21px">${esc(g.name)}</h2><p>${g.due?'Até '+dmy(g.due):'Sem prazo'}</p></div></div>${btn('goal',ic('pen')+'Editar','bt',`data-id="${esc(g.id)}"`)}</div>
  ${bx([['Acumulado',p.saved],['Objetivo',g.target||0],['Falta',p.left]])}${bar(p.saved,g.target,`var(--c${c})`,'data-big')}<p class="mut ${p.late?'bad':''}"><strong>${pctGoal(p.saved,g.target)} guardado.</strong> ${p.txt}</p></section>
  <div class="cad cf"><section class="sec" id="fh"></section><section class="sec">${hd('Histórico','Toque num movimento para editar ou excluir')}<div class="lst">${h.map(m=>`<div class="ro"><button type="button" class="nm x" data-a="gmov" data-id="${esc(g.id)}" data-k="${esc(m.id)}"><span class="x"><strong>${m.val<0?'Retirada':'Depósito'}</strong><small>${dl(m.on)} ${m.on.slice(0,4)}${m.note?' · '+esc(m.note):''}</small></span><b class="${m.val<0?'red':'grn'}">${signed(m.val)}</b></button></div>`).join('')||'<p class="empty">Nenhum movimento ainda. O primeiro depósito aparece aqui.</p>'}</div></section></div>`},

contas(){
  const l=live('acc'),now=sum(l,bal),sv=savedAll();
  if(!l.length)return`<section class="sec">${vaz('bank','Cadastre onde seu dinheiro fica: conta corrente, conta digital, carteira.',btn('acc','Cadastrar conta','btn pri'))}</section>`;
  return`${bx([['Total nas contas',now,isBad(now)],['Em cofrinhos',sv],['Livre',now-sv,isBad(now-sv)]],'cb2 total')}
  <div class="g3 con">${l.map(a=>{const b=bal(a),z=!a.ini&&!moves(a.id);return`<article class="mc cv" style="${cv(/dinheiro|carteira/i.test(a.name)?4:bankC(a))}"><span class="h">${accEm(a)}<span><strong>${esc(accName(a))}</strong><small>${z?'Informe o saldo de hoje':a.conf?'Conferida em '+dmy(a.conf):'Ainda não conferida'}</small></span>${btn('acc',ic('pen'),'ib',`data-id="${esc(a.id)}" aria-label="Editar ${esc(accName(a))}"`)}</span><span class="va">${fitB(b,isBad(b))}</span><span style="height:14px"></span>${z?btn('acc','Informar saldo','bt f p',`data-id="${esc(a.id)}"`):btn('conf','Conferir saldo','bt f',`data-id="${esc(a.id)}" aria-pressed="${confAcc===a.id}"`)}</article>`}).join('')}${btn('acc',ic('plus')+'Nova conta','nw')}</div>
  ${l.length>1?`<div class="acts">${btn('new',ic('swap')+'Transferir entre contas','btn','data-v="t"')}</div>`:''}
  <section class="sec" id="cf">${hd('Conferir com o banco','Abra o app do seu banco, copie o saldo e veja se bate com o Finvisto')}<div class="cad cf"><form data-f="conf" novalidate><label>Conta<select id="cfa">${l.map(a=>opt(a.id,accName(a),(S.acc[confAcc]&&!S.acc[confAcc].off?confAcc:confAcc=l[0].id))).join('')}</select></label>
  <label>Saldo que aparece no banco<span class="vi"><em>R$</em><input id="cfv" autocomplete="off" placeholder="0,00" value="${esc(confTxt)}"></span></label><p class="hint">Digite só os números, a vírgula entra sozinha. Use o sinal de menos se estiver negativo.</p><button class="bt p f">Conferir</button></form><div id="cfr">${confRes()}</div></div></section>`},

invest(){
  const l=invs();if(!iok()||!l.length)return duo(`<section class="sec">${investVazio()}</section>`+taxasTela()+rendeTela());
  return`<div class="per"><div><strong>${pl(l.length,'investimento','investimentos')}</strong><span class="mut">Fora do saldo das contas, das despesas e das previsões</span></div>${btn('inve',ic('plus')+'Novo investimento','bt p')}</div>`+duo(`<section class="sec">${hd('Sua carteira','Toque em um investimento para atualizar o valor','','up')}${carteira(l,1)}<p class="cap">Os valores são os que você digita. O Finvisto não busca a cotação deles nem calcula rendimento, e o aporte mensal é só um lembrete: para sair do saldo, lance a saída em Lançamentos.</p></section>`+taxasTela()+rendeTela())},

empr(){return emTela()},

orc(){
  const os=gastosDe(ym),sp=id=>os.filter(o=>o.type==='d'&&(allCats()[o.cat]?o.cat:'')===id);
  const list=cats('d').map(c=>({c,l:sp(c.id),b:budget(c.id,ym)}));
  Object.values(allCats()).filter(c=>c.off&&sp(c.id).length).forEach(c=>list.push({c,l:sp(c.id),b:0}));
  if(sp('').length)list.push({c:{id:'',name:'Sem categoria'},l:sp(''),b:0});
  list.forEach(x=>x.s=sum(x.l,o=>o.val));list.sort((a,b)=>b.s-a.s||b.b-a.b);
  const B=sum(list,x=>x.b),T=sum(list,x=>x.s),nb=list.filter(x=>x.b).length,G=sum(list,x=>x.b?x.s:0),est=list.filter(x=>x.b&&x.s>x.b).length,ok=B>=G; // G: só o gasto das categorias com limite
  const item=x=>{
    const m={};x.l.forEach(o=>m[o.sub||'Geral']=(m[o.sub||'Geral']||0)+o.val);const e=Object.entries(m).sort((a,b)=>b[1]-a[1]),p=x.b?x.s/x.b:0,sub=e.length>1||(e[0]&&e[0][0]!=='Geral');
    return`<li class="bo" style="align-items:flex-start">${cem(x.c.id)}<div class="x"><div class="va">${btn('mapa',`${esc(x.c.name)}${ic('r')}`,'bnm',`data-id="${esc(x.c.id||'-')}" aria-label="Ver os dias de gasto em ${esc(x.c.name)}"`)}<span><b class="g">${fmt(x.s)}</b>${x.b?` <span class="lim">de ${fmt(x.b)}</span>`:''}</span></div>${x.b?bar(x.s,x.b,`var(--${p>1?'red':p>=.85?'c4':'grn'})`):''}
    <div class="va" style="align-items:center"><span class="${p>1?'red':''}">${x.b?p>1?`Passou ${fmt(x.s-x.b)}`:`${pctOf(x.s,x.b)}, restam ${fmt(x.b-x.s)}`:`Sem limite${T>0&&x.s>0?`, ${pctOf(x.s,T)} dos gastos`:''}`}</span>${x.c.id&&!x.c.off?btn('bud',x.b?'Alterar limite':'Definir limite','lk',`data-id="${esc(x.c.id)}" aria-label="${x.b?'Alterar':'Definir'} limite de ${esc(x.c.name)}"`):''}</div>
    ${sub?`<details data-k="s-${esc(x.c.id)}"><summary>${ic('d','cv1')}Subcategorias</summary><div class="sub">${e.map(([n,v])=>`<div class="va" style="padding:5px 0"><span>${esc(emoOf(x.c.id,n==='Geral'?'':n))} ${esc(n)}</span><b style="font-size:14px">${fmt(v)}</b></div>`).join('')}</div></details>`:''}</div></li>`};
  const A=list.filter(x=>x.b),Z=list.filter(x=>!x.b);
  return period()+`<section class="sec bh">${hd('Orçamento de '+mLow(ym),'Compra no cartão conta no mês em que foi feita. Toque na categoria para ver os dias.')}${bx([['Planejado',B,'',B?`Em ${pl(nb,'categoria','categorias')}`:''],B?[nb>1?'Gasto nelas':'Gasto nela',G,ok?'':'red',`De ${fmt(T)} no mês todo`]:['Gasto no mês',T],...(B?[[ok?'Restam':'Passou',Math.abs(B-G),ok?'grn':'red']]:[]),['Acima do limite',est?pl(est,'categoria','categorias'):B?'Nenhuma':'Sem limites',est?'red':'']])}${B?bar(G,B,`var(--${ok?'grn':'red'})`,'data-big'):'<p class="cap">Defina limites abaixo para acompanhar quanto ainda pode gastar.</p>'}</section>
  ${A.length?`<section class="sec">${hd('Com limite definido')}<ul class="ls">${A.map(item).join('')}</ul></section>`:''}${Z.length?`<section class="sec">${hd(A.length?'Sem limite definido':'Categorias')}<ul class="ls">${Z.map(item).join('')}</ul></section>`:''}`},

cal(){
  const abas=`<div class="sg abc" role="group" aria-label="O que mostrar">${btn('mcal','Saldo','',`data-v="s" aria-pressed="${modoCal==='s'}"`)}${btn('mcal','Gastos','',`data-v="g" aria-pressed="${modoCal==='g'}"`)}</div>`;if(modoCal==='g')return period()+abas+mapa();
  const{P,past}=daily(ym),td=today(),sv=savedAll(),fu=P.filter(p=>p.date>=td),F=fu.length?fu:P,g=p=>sum(p.ev,e=>e.v<0?-e.v:0),r=p=>sum(p.ev,e=>e.v>0?e.v:0),lo=F.reduce((a,b)=>b.end<a.end?b:a),hv=F.reduce((a,b)=>g(b)>g(a)?b:a),movs=P.some(p=>p.ev.length);
  if(!selDay||ymOf(selDay)!==ym)selDay=ym===ymOf(td)?td:lo.date;const s=P[+selDay.slice(8)-1],wd=new Date(+ym.slice(0,4),+ym.slice(5,7)-1,1).getDay(),now=sum(live('acc'),bal),R=past?'Resultado':'Saldo';
  return period()+abas+(movs?bx([[past?'Menor resultado':'Dia mais apertado','Dia '+ +lo.date.slice(8),'',fmt(lo.end)+(past?' acumulados':' nas contas')],...(past?[]:[['Livre nesse dia',lo.end-sv,lo.end-sv<0?'red':'grn',sv?'Sem mexer nos cofrinhos':'Nada em cofrinhos']]),['Dia que mais pesa',g(hv)?'Dia '+ +hv.date.slice(8):'Nenhum','',g(hv)?fmt(g(hv))+' em contas':'Nada a pagar']],'cb2'):`<section class="sec">${vaz('cal',`Nenhum movimento em ${mLow(ym)}. Quando você lançar contas e recebimentos, cada dia mostra o que entra, o que sai e quanto sobra.`,btn('new',ic('plus')+'Novo lançamento','btn pri'))}</section>`)
  +`<div class="cal2"><section class="sec">${hd('Calendário do dinheiro',past?'Entradas, saídas e resultado acumulado de cada dia':'Entradas, saídas e saldo ao fim de cada dia')}<div class="cal">${['dom','seg','ter','qua','qui','sex','sáb'].map(x=>`<span class="wd">${x}</span>`).join('')}${P.map((p,i)=>{const a=r(p),b=g(p);return`<button type="button" class="${p.date===td?'hj':''} ${movs&&p===lo?'lo':''}" ${i?'':`style="grid-column:${wd+1}"`} data-a="day" data-v="${p.date}" aria-pressed="${p.date===selDay}" aria-label="Dia ${i+1}${a?', entram '+fmt(a):''}${b?', saem '+fmt(b):''}, ${R.toLowerCase()} ${fmt(p.end)}"><span class="d">${i+1}</span>${a?`<span class="v grn">+${sho(a)}</span>`:''}${b?`<span class="v red">−${sho(b)}</span>`:''}<span class="e">${sho(p.end)}</span><span class="dt">${a?'<i style="background:var(--grn)"></i>':''}${b?'<i style="background:var(--red)"></i>':''}</span></button>`}).join('')}</div><div class="lg" style="margin:14px 0 0"><span><i style="--c:var(--grn)"></i>Entrada</span><span><i style="--c:var(--red)"></i>Saída</span>${movs?`<span><i style="--c:var(--yel)"></i>${past?'Menor resultado':'Dia mais apertado'}</span>`:''}</div></section>
  <section class="sec" id="dia">${hd(`${+selDay.slice(8)} de ${mLow(selDay)}`,past?'Mês encerrado':selDay===td?'Hoje':selDay>td?'Previsto':'Já passou')}${bx([[R+' no fim do dia',s.end]])}<div class="lst">${s.ev.map(e=>`<div class="ro" style="min-height:56px">${e.o?emo(e.o):chip('swap')}<span class="x"><strong>${esc(e.desc)}</strong><small>${e.open?e.o.date<td?'Atrasada desde '+dm(e.o.date):'Previsto':'Realizado'}</small></span><b class="${e.v>0?'grn':''}">${signed(e.v)}</b></div>`).join('')||'<p class="empty">Nenhum movimento neste dia.</p>'}</div></section></div>
  ${past?'':`<section class="sec mes">${costume(ym)?hd('Saldo provável no fim de cada mês','O que está lançado, mais o que você costuma gastar'):hd('Saldo previsto no fim de cada mês','Com tudo o que já está lançado')}<div class="fw">${[0,1,2,3,4,5].map(k=>{const m=addM(ym,k),l=now+sum(pend(m),sgn),C=costume(m),v=l-(C?.v||0);return`<div><span>${mName(m)}${m.slice(0,4)!==ym.slice(0,4)?' de '+m.slice(0,4):''}</span>${fitB(v,isBad(v))}${C?`<small>Só o lançado: ${fmt(l)}</small>`:''}</div>`}).join('')}</div></section>`}`},

sim(){
  const cs=live('card'),as=live('acc');if(!cs.length&&!as.length)return`<section class="sec">${vaz('calc','Cadastre um cartão ou uma conta para simular uma compra.',btn('card','Cadastrar cartão','btn pri'))}</section>`;
  if(!simBy())sim.by=cs.length?'c:'+prazos(today())[0].c.id:'a:'+as[0].id;
  return`<div class="cad sm"><section class="sec">${hd('Simular compra','Nada é lançado até você confirmar')}<form data-f="sim" novalidate><label>O que é<input id="simd" maxlength="60" autocomplete="off" placeholder="Ex.: Geladeira" value="${esc(sim.d)}"></label><label>Valor total<span class="vi"><em>R$</em><input id="simv" inputmode="decimal" autocomplete="off" placeholder="0,00" value="${esc(sim.v)}"></span></label>
  <label><span class="va"><span>Parcelas</span><b style="font-size:15px;color:var(--ink)" id="sn">${sim.n===1?'À vista':sim.n+'x'}</b></span><input type="range" min="1" max="24" value="${sim.n}" id="simn"></label><label>Pagar com<select id="simb">${cs.length?`<optgroup label="Cartões">${cs.map(c=>opt('c:'+c.id,`${c.name}, vence dia ${c.due}`,sim.by)).join('')}</optgroup>`:''}${as.length?`<optgroup label="Contas">${as.map(a=>opt('a:'+a.id,accName(a),sim.by)).join('')}</optgroup>`:''}</select></label></form></section><div class="vw" id="sr">${simRes()}</div></div>`},

ajustes(){
  const dk=escuro();
  return`${cabP('Preferências','Ajuste o app do seu jeito. Fica guardado neste aparelho.')}<section class="sec">${hd('Aparência')}<div class="fl" style="max-width:340px">Tema<div class="sg">${btn('theme','Escuro','',`data-v="dark" aria-pressed="${dk}"`)}${btn('theme','Claro','',`data-v="light" aria-pressed="${!dk}"`)}</div></div>${podeFs()?`<div class="fl mt" style="max-width:340px">Tela cheia no celular<div class="sg">${[['1','Com barra'],['2','Sem barras'],['0','Desligada']].map(([v,n])=>btn('fs',n,'',`data-v="${v}" aria-pressed="${modoFs===v}"`)).join('')}</div></div><p class="cap">Com barra mantém a barra de baixo do Android; Sem barras esconde tudo. As duas entram com qualquer toque fora de um campo.</p>${modoFs==='1'?`<div class="fl mt" style="max-width:340px">Espaço para a barra do Android<div class="sg">${[[24,'Pequeno'],[48,'Médio'],[72,'Grande']].map(([v,n])=>btn('folga',n,'',`data-v="${v}" aria-pressed="${folga===v}"`)).join('')}</div></div><p class="cap">Se o menu de baixo aparecer cortado, aumente. Se sobrar azul demais, diminua.</p>`:''}`:''}</section>`},
copia(){
  const y=ym.slice(0,4);
  return`${cabP('Dados e arquivos','O que entra e o que sai do app.')}<div class="h2"><section class="sec">${hd('Importar')}<p>Traga lançamentos de uma fatura em PDF, ou de extrato e fatura em CSV ou OFX, conferindo tudo antes de gravar.</p><div class="acts top">${btn('view',ic('file')+'Importar arquivo','btn','data-v="importar"')}</div></section>
  <section class="sec">${hd('Exportar')}<p>Todos os lançamentos de um ano em CSV, que abre no Excel.</p><div class="acts top" style="align-items:center">${btn('csv',ic('down')+'Baixar '+y,'btn')}${btn('ym',+y-1,'lk',`data-m="${addM(ym,-12)}" aria-label="Escolher ${+y-1}"`)}${btn('ym',+y+1,'lk',`data-m="${addM(ym,12)}" aria-label="Escolher ${+y+1}"`)}</div></section></div>
  ${window.contaNuvem?.()||''}`},
categs(){
  const l=xs=>xs.map(x=>`<div class="ro"><button type="button" class="nm x" data-a="cat" data-id="${esc(x.id)}">${cem(x.id)}<span class="x"><strong>${esc(x.name)}</strong><small>${esc(x.subs.map(b=>(subEmo(x.id,b)+' '+b).trim()).join(', ')||'Sem subcategorias')}</small></span>${ic('r')}</button></div>`).join('');
  return`${cabP('Categorias','Mude nome, emoji e subcategorias, ou crie as suas.')}<div class="h2"><section class="sec">${hd('Categorias de despesa','Toque para mudar nome, emoji ou subcategorias',btn('cat','Nova','lk'))}<div class="lst">${l(cats('d'))}</div></section>
  <section class="sec">${hd('Categorias de receita','',btn('cat','Nova','lk','data-v="r"'))}<div class="lst">${l(cats('r'))}</div></section></div>`}
};

/* ---------- partes do Início ---------- */
function steps(accs,cs){
  const it=(d,i,c,t,s)=>`<li><button type="button" ${d}>${chip(i,c)}<span><strong>${t}</strong><small>${s}</small></span>${ic('r')}</button></li>`,zero=accs.length&&accs.every(a=>!bal(a));
  return`<section class="sec ini">${hd('Comece por aqui','Lance uma vez o que se repete e o Finvisto preenche os meses seguintes.')}<ol class="steps">
  ${accs.length?'':it('data-a="acc"','wal','--blu','Cadastre uma conta','Onde seu dinheiro fica, com o saldo de hoje.')}
  ${zero?`<li class="ss"><div>${chip('wal','--blu')}<span><strong>Informe o saldo das contas</strong><small>Todas estão zeradas. Toque em cada uma e digite quanto há hoje.</small></span></div><div class="acts">${accs.map(a=>btn('acc',esc(accName(a)),'btn',`data-id="${esc(a.id)}"`)).join('')}</div></li>`:''}
  ${it('data-a="new" data-v="r"','up','--grn','Lance seu salário','Como receita fixa, todo mês, na conta em que ele cai.')}
  ${it('data-a="new" data-v="d"','rep','--red','Lance os gastos fixos','Moradia, energia, internet, celular, empréstimo.')}
  ${cs.length?it('data-a="new" data-v="c"','card','--pur','Lance as parcelas no cartão','Informe a parcela atual. Cada uma cai na fatura certa.'):it('data-a="card"','card','--pur','Cadastre seu cartão','Com fechamento e vencimento, cada compra cai na fatura certa.')}</ol>
  ${lk('importar',ic('file')+'Ou importe um extrato ou fatura')}</section>`}
function fixosBox(pe,semV){
  const{rows,all}=fixRows(),ov=rows.filter(late),nx=all.filter(o=>!o.paid&&!late(o)),L=pe.filter(o=>o.type==='d'&&o.date<today()),s=[...rows].sort((a,b)=>a.paid-b.paid),v=allFix?s:s.slice(0,6);
  const aviso=L.length&&!semV?`<div class="bd">${ic('al')}<span>${pl(L.length,'conta vencida','contas vencidas')}, ${fmt(sum(L,o=>o.val))}${L.length>ov.length&&ov.length?', com faturas e avulsas':''}</span>${btn('view','Ver em aberto','','data-v="lanc" data-f="p"')}</div>`:'';
  return`<section class="sec">${hd('Gastos fixos do mês','Repetem todo mês. Toque no círculo para dar baixa.',rows.length?st([['Total',fmt(sum(all,o=>o.val))],['Próximas',fmt(sum(nx,o=>o.val)),'ora'],['Vencidas',fmt(sum(ov,o=>o.val)),'red']]):'')}${aviso}${riseBand()}
  ${rows.length?`<div class="lst">${v.map(o=>row(o,1)).join('')}</div><div class="va" style="align-items:center">${rows.length>6?btn('allfix',allFix?'Mostrar menos':`Mostrar todos (${rows.length})`,'lk'):'<span></span>'}${lk('fixos','Abrir gastos fixos')}</div>`:vaz('rep',`Nenhum gasto fixo em ${mLow(ym)}. Lance uma vez e ele aparece todo mês.`,btn('new',ic('plus')+'Novo gasto fixo','btn','data-p="f"'))}</section>`}
const fluxo=t=>`<section class="sec">${hd('Fluxo de caixa de '+ym.slice(0,4),'Toque num mês para abrir',st([['Entrou',fmt(t.r),'grn'],['Saiu',fmt(t.d),'red'],['Sobra',fmt(t.r-t.d),isBad(t.r-t.d)]]))}<div class="lg"><span><i style="--c:var(--grn)"></i>Receitas</span><span><i style="--c:var(--red)"></i>Despesas</span></div>${cols(m=>{const t=totals(m);return[t.r,t.d]},['--grn','--red'],v=>`receitas ${fmt(v[0])}, despesas ${fmt(v[1])}`,'mon')}</section>`;
function anoFixos(ms){
  const raiz=t=>{const v=new Set;while(t.prev&&S.tx[t.prev]&&!v.has(t.id)){v.add(t.id);t=S.tx[t.prev]}return t.id},g={};
  ms.flatMap(month).filter(fixo).forEach(o=>{const x=g[raiz(S.tx[o.id])]||=({n:0,v:0,p:0});x.o=o;x.n++;x.v+=o.val;if(o.paid)x.p+=o.val});
  const F=Object.values(g).sort((a,b)=>b.v-a.v),t=sum(F,x=>x.v),p=sum(F,x=>x.p);
  return`<section class="sec">${hd('Gastos fixos do ano','Quanto cada conta soma no ano',F.length?st([['Total',fmt(t)],['Pago',fmt(p)],['Falta',fmt(t-p),'ora']]):'')}${F.length?`<ul class="ls">${F.map(({o,n,v})=>`<li>${cem(o.cat,o.sub)}<span class="x"><strong>${esc(o.desc)}</strong><small>${esc(catShow(o))} · ${pl(n,'mês','meses')}</small></span><span class="y"><b>${fmt(v)}</b><span class="mut">${fmt(Math.round(v/n))} por mês</span></span></li>`).join('')}</ul>`:'<p class="empty">Nenhum gasto fixo neste ano.</p>'}</section>`}
function resumo(){
  const g=digest(ym),li=l=>l.slice(0,4).map(x=>`<div>${cem(x.k)}<span>${esc(x.name)}<small>${fmt(x.was)} em ${mLow(g.pm)}, ${fmt(x.now)} em ${mLow(g.m)}${g.md?', até o dia '+g.md.nd:''}</small></span><b>${signed(x.d)}</b></div>`).join(''),b=(t,h)=>`<div><h3>${t}</h3><div class="ac2">${h}</div></div>`;
  return`<section class="sec" id="resumo">${hd('Resumo de '+mLow(ym))}<p class="say">${digestText(g).map(esc).join(' ')}</p>${g.has?`<div class="tres">${g.up.length?b(g.md?'Subiu no dia a dia':'Subiu',li(g.up)):''}${g.down.length?b(g.md?'Caiu no dia a dia':'Caiu',li(g.down)):''}${g.top.length?b('Maiores despesas',g.top.map(o=>`<div>${cem(o.cat,o.sub)}<span>${ttl(o)}<small>${esc(catShow(o))}, ${dm(o.date)}</small></span><b>${fmt(o.val)}</b></div>`).join('')):''}</div>`:''}</section>`}
function parcelas(){ // parcelas futuras, em cartão ou conta
  const I=installments(),mx=Math.max(1,...I.months.map(x=>x[1]));if(!I.list.length)return`<section class="sec">${hd('Parcelas futuras')}${vaz('card','Nenhuma parcela em aberto. Compras lançadas como parceladas aparecem aqui, com quanto falta e quando acabam.')}</section>`;
  return`<div class="h2 parc"><section class="sec">${hd('Parcelas por mês','Já comprometido nos próximos 12 meses',st([['A pagar',fmt(I.total)]]))}<div class="st12">${I.months.map(([m,v],i)=>`<div class="pr"><span>${mShort(m)}${i&&!m.endsWith('-01')?'':` ${m.slice(2,4)}`}</span>${bar(Math.max(0,v),mx,'var(--pur)')}${fitB(v)}</div>`).join('')}</div>
    <p class="cap">Parcelas no cartão contam no mês da fatura.${I.list.some(x=>x.late)?' O mês atual inclui parcelas atrasadas.':''}${I.after?` Depois desses 12 meses ainda há ${fmt(I.after)}.`:''}</p></section>
    <section class="sec">${hd('Cada parcelamento','Quanto falta e quando acaba')}<div class="ac2">${I.list.map(({t,left,n,end,late})=>`<div>${cem(t.cat,t.sub)}<span><strong>${esc(t.desc)}</strong><small>${n===1?'Falta 1 parcela':`Faltam ${n} parcelas`} de ${fmt(t.val)}, ${S.card[t.card]?esc(cardName(S.card[t.card]))+', ':''}acaba em ${monthYear(end)}${late?`. <span class="bad">${late} ${late===1?'atrasada':'atrasadas'}</span>`:''}</small></span><b>${fmt(left)}</b></div>`).join('')}</div></section></div>`}

/* ---------- cofrinhos e investimentos: cartões e estados vazios ---------- */
const pctGoal=(v,t)=>hidden?'••%':(t>0?Math.floor(Math.max(0,v)/t*100):0)+'%';
function goalMini(g,full){
  const p=goalPlan(g),c=corDe(g),t=full?'article':'button';
  return`<${t} ${full?'':`type="button" data-a="cofre" data-id="${esc(g.id)}"`} class="mc ${full?'cv gl':''}" style="${cv(c)}"><span class="h">${goalEm(g)}<span><strong>${esc(g.name)}</strong>${full?`<small>${g.due?'Até '+dmy(g.due):'Sem prazo'}</small>`:''}</span>${full?btn('goal',ic('pen'),'ib',`data-id="${esc(g.id)}" aria-label="Editar ${esc(g.name)}"`):''}</span><span class="va">${fitB(p.saved)}<span>de ${fmt(g.target)}</span></span>${bar(p.saved,g.target,`var(--c${c})`)}<span class="va"><span>${pctGoal(p.saved,g.target)} guardado</span>${full?`<span class="${p.late?'bad':p.left?'':'grn'}">${p.left?'Falta '+fmt(p.left):'Meta alcançada'}</span>`:''}</span>${full&&p.left?`<small class="${p.late?'bad':''}" style="margin-top:6px">${p.txt}</small>`:''}${full?btn('cofre',ic('wal')+'Abrir cofrinho','bt f',`data-id="${esc(g.id)}" style="margin-top:auto"`):''}</${t}>`}
const cofreVazio=()=>xbad('goal','gmov')?'<p class="empty">Os cofrinhos não carregaram. O resto do app funciona normalmente. Recarregue a página para tentar de novo.</p>':!xok()?'<p class="empty">Carregando cofrinhos…</p>':vaz('pig','Separe dinheiro para uma viagem, uma reserva ou uma compra. Ele continua nas suas contas, sem mudar saldo nem despesas, e só sai do valor para gastar por dia.',btn('goal','Criar cofrinho','btn pri'));
/* Selic, CDI e IPCA: um robô no GitHub busca no Banco Central (dados/busca.mjs) e o app só lê o arquivo público. Nada da pessoa é
   enviado. Fica guardado no aparelho para abrir sem internet; relê no máximo de hora em hora, com a tela Investimentos aberta. */
const TXU='https://raw.githubusercontent.com/matheusmmpj-afk/planner-app/main/dados/indices.json',txOk=x=>['selic','cdi','ipca12','ipca'].every(k=>Number.isFinite(x?.[k]?.v)&&/^\d{4}-\d\d-\d\d$/.test(x[k].ref))&&/^\d{4}-\d\d-\d\d$/.test(x.em);
let taxas=null,taxT=0,taxErro=false;try{const x=JSON.parse(localStorage.getItem('taxas'));if(txOk(x))taxas=x}catch{}
async function buscaTaxas(){
  if(Date.now()-taxT<36e5)return;taxT=Date.now();
  try{const r=await fetch(TXU,{cache:'no-cache',credentials:'omit',signal:AbortSignal.timeout(12000)}),x=r.ok&&await r.json();if(!txOk(x))throw 0;taxas=x;taxErro=false;guarda('taxas',JSON.stringify(x))}
  catch{taxErro=true;taxT=Date.now()-354e4} // tenta de novo depois de um minuto
  const e=$('taxas');if(e){e.outerHTML=taxasTela();rendeRe()}}
function taxasTela(){
  setTimeout(buscaTaxas);const x=taxas,p=v=>v.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2}).replace('-','−')+'%',cx=(l,v,s)=>`<div data-l="${l}"><span class="lb">${l}</span><b>${p(v)}</b><small>${s}</small></div>`;
  const topo=hd('Taxas de hoje','Selic, CDI e IPCA, direto do Banco Central');
  if(!x)return`<section class="sec" id="taxas">${topo}<p class="empty">${taxErro?'Não consegui buscar as taxas agora. Confira a internet e abra esta tela de novo em um minuto.':'Buscando as taxas…'}</p></section>`;
  const real=((1+x.cdi.v/100)/(1+x.ipca12.v/100)-1)*100,velha=x.em<addD(today(),-10);
  return`<section class="sec" id="taxas">${topo}<div class="bx">${cx('Selic',x.selic.v,'ao ano, meta do Copom')}${cx('CDI',x.cdi.v,'ao ano')}${cx('IPCA',x.ipca12.v,'em 12 meses, até '+mLow(ymOf(x.ipca12.ref)))}</div><p class="cap">${real>0?`Quem rende 100% do CDI ganha ${p(real)} ao ano acima da inflação, antes do imposto. `:''}IPCA só de ${mLow(ymOf(x.ipca.ref))}: ${p(x.ipca.v)}. ${velha?`<b>Última conferência em ${dmy(x.em)}: pode ter mudado.</b>`:`Conferido em ${dmy(x.em)}.`}</p></section>`}
/* Onde rende mais: tudo em % ao ano, já sem o imposto, para o prazo escolhido. Regras conferidas em dez/2026: poupança isenta; CDB,
   caixinha e Tesouro com IR de 22,5% até 180 dias, 17,5% de 361 a 720 e 15% acima; LCI e LCA novas com 5% a partir de 2027
   (Lei 15.588/2026). A oferta digitada fica só neste aparelho. */
const RPZ=[[.5,'6 meses',22.5],[1,'1 ano',17.5],[2.1,'2 anos ou +',15]];let rendP=1,ofer={p:'',k:'cdb'};
try{const o=JSON.parse(localStorage.getItem('oferta'));if(o&&/^[\d,.]{0,6}$/.test(o.p)&&/^(cdb|lci)$/.test(o.k))ofer={p:o.p,k:o.k}}catch{}
const cdiA=p=>(Math.pow(1+(Math.pow(1+taxas.cdi.v/100,1/252)-1)*p/100,252)-1)*100,liqA=(b,t,ir)=>(Math.pow(1+(Math.pow(1+b/100,t)-1)*(1-ir/100),1/t)-1)*100;
function rendeL(){
  const[t,,ir]=RPZ[rendP],of=+String(ofer.p).replace(',','.'),L=[{n:'Caixinha Turbo do Nubank',s:'115% do CDI. Pede R$ 900 por mês na conta e tem limite de valor',v:liqA(cdiA(115),t,ir)},{n:'Caixinha comum do Nubank',s:'100% do CDI. O Tesouro Selic rende perto disso',v:liqA(cdiA(100),t,ir)}];
  if(taxas.poup&&Number.isFinite(taxas.poup.v))L.push({n:'Poupança',s:'Sem imposto, mas só rende no dia do aniversário',v:(Math.pow(1+taxas.poup.v/100,12)-1)*100,po:1});
  if(of>=1&&of<=300)L.push({n:'Sua oferta',s:`${ofer.k==='lci'?'LCI ou LCA':'CDB'} a ${String(ofer.p).replace('.',',')}% do CDI`,v:liqA(cdiA(of),t,ofer.k==='lci'?(today()<'2027-01-01'?0:5):ir)});
  return L.sort((a,b)=>b.v-a.v)}
function rendeA(){ // a lista e a conclusão, refeitas enquanto a oferta é digitada
  const L=rendeL(),mx=L[0].v,po=L.find(x=>x.po),p=v=>v.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})+'%',iof=Math.max(0,...antL().map(x=>antR(x.t)?.j||0));
  const dv=iof&&(Math.pow(1+iof/100,12)-1)*100>mx?`<p class="efd"><b>Antes de investir, a dívida:</b> seu empréstimo custa ${p(iof)} ao mês. Nenhuma opção abaixo rende isso, então quitar parcelas compensa mais. Guarde só a reserva para emergência.</p>`:'';
  return dv+`<p class="efd"><b>${esc(L[0].n)}</b> é a que mais rende hoje: ${p(mx)} ao ano já sem o imposto${po&&po!==L[0]?`, ${(mx-po.v).toLocaleString('pt-BR',{minimumFractionDigits:1,maximumFractionDigits:1})} ${mx-po.v<1.95?'ponto':'pontos'} acima da poupança`:''}.</p>${L.map(x=>`<div class="eff">${efL(x.n,p(x.v),x.s)}${bar(x.v,mx,`var(--${x===L[0]?'grn':'c4'})`)}</div>`).join('')}`}
const rendeRe=()=>{const e=$('rende');if(e)e.outerHTML=rendeTela()};
function rendeTela(){
  if(!taxas)return'<section class="sec big" id="rende" hidden></section>';
  return`<section class="sec big" id="rende">${hd('Onde rende mais','Quanto sobra por ano, em %, já sem o imposto')}<div class="sg" role="group" aria-label="Por quanto tempo o dinheiro fica">${RPZ.map((x,i)=>btn('rpz',x[1],'',`data-v="${i}" aria-pressed="${i===rendP}"`)).join('')}</div><div id="rendA">${rendeA()}</div>
  <div class="f2" style="margin-top:14px"><label>Outra oferta, em % do CDI<input id="ofp" inputmode="decimal" autocomplete="off" maxlength="6" placeholder="Ex.: 102" value="${esc(ofer.p)}"></label><label>Tipo<select id="ofk"><option value="cdb" ${ofer.k==='cdb'?'selected':''}>CDB</option><option value="lci" ${ofer.k==='lci'?'selected':''}>LCI/LCA</option></select></label></div>
  <p class="cap">Conta feita com as taxas de hoje, que mudam. Tirando antes de 30 dias, há também o IOF, menos na poupança. A Turbo é 120% do CDI para Ultravioleta, Croma e NuCel; se o seu for assim, digite 120 em Outra oferta. Percentuais do Nubank conferidos em dezembro de 2026: confira no app dele.</p></section>`}
const invs=()=>Object.values(S.inve).sort((a,b)=>(b.val||0)-(a.val||0)||String(a.name).localeCompare(b.name));
const investVazio=()=>xbad('inve')?'<p class="empty">Os investimentos não carregaram. O resto do app funciona normalmente. Recarregue a página para tentar de novo.</p>':!iok()?'<p class="empty">Carregando investimentos…</p>':vaz('up','Anote o que você tem em Tesouro, CDB, ações ou fundos. Fica fora do saldo das contas, das despesas e das previsões, e você atualiza o valor quando quiser.',btn('inve','Cadastrar investimento','btn pri'));
const carteira=(l,full)=>bx([['Total investido',sum(l,x=>x.val||0)],['Aporte mensal',sum(l,x=>x.ap||0),'grn']])+`<div class="g3">${l.map(x=>`<button type="button" class="mc inv" style="${cv(corDe(x))}" data-a="${full?'inve':'view'}" ${full?`data-id="${esc(x.id)}"`:'data-v="invest"'}><span class="h"><span><strong>${esc(x.name)}</strong><small>${esc(x.inst||'Sem instituição')}</small></span></span><span class="va">${fitB(x.val||0)}${x.rend?`<span class="grn">${esc(x.rend)}</span>`:''}</span><small style="margin-top:6px">${x.ap?'Aporte de '+fmt(x.ap)+' por mês':'Sem aporte mensal'}</small>${full&&x.on?`<small>Atualizado em ${dmy(String(x.on))}</small>`:''}</button>`).join('')}</div>`;

/* ---------- conferir saldo com o banco ----------
   Conferir nunca muda o saldo: grava só a data em acc.conf. Baixa, reabertura e ajuste só acontecem quando a
   pessoa toca no botão da sugestão, e podem ser desfeitos. */
let confAcc='',confTxt='',confVal=null,SUG=[];
const ajuste=(o,id)=>o.type==='t'?(o.to===id?o.val:0)-(o.acc===id?o.val:0):sgn(o);
function sugestoes(id,df){ // lançamentos que explicam a diferença: um em aberto, dois em aberto, ou um já baixado
  const td=today(),perto=(a,b)=>Math.abs(days(td,a.date))-Math.abs(days(td,b.date)),v=o=>ajuste(o,id);
  const daqui=o=>o.inv||(o.type==='t'?o.acc===id||o.to===id:o.acc===id);
  const pe=pend(addM(ymOf(td),1)).filter(o=>daqui(o)&&v(o)).sort(perto),A=pe.filter(o=>v(o)===df).slice(0,3).map(o=>({l:[o],on:true}));
  if(!A.length){const N=pe.slice(0,200),m=new Map;for(const o of N){for(const x of m.get(df-v(o))||[])if(A.length<2)A.push({l:[x,o],on:true});const k=v(o);m.set(k,[...(m.get(k)||[]),o])}}
  const feitas=[-3,-2,-1,0,1].flatMap(k=>items(addM(ymOf(td),k))).map(o=>o.inv?{...o,val:invDe(o.id,o.m,id),paid:true}:o).filter(o=>o.paid&&v(o)===-df&&Math.abs(days(o.inv?S.inv[o.id+'_'+o.m]?.on||o.date:o.date,td))<45&&daqui(o)).sort(perto);
  return[...A,...feitas.map(o=>({l:[o],on:false}))].slice(0,4)}
function baixaOps(l,on,acc){ // muda a baixa de várias ocorrências; a mesma série entra uma vez só
  const D={};
  for(const o of l){if(o.inv){const k='inv/'+o.id+'_'+o.m;D[k]=on?invMais(o.id,o.m,{acc,on:today(),val:o.val}):S.inv[o.id+'_'+o.m]?invMenos(S.inv[o.id+'_'+o.m],p=>p.acc!==acc):null;continue}
    const k='tx/'+o.id,t=D[k]||S.tx[o.id];if(t.rep){const ov={...t.ov};if(on)ov[o.key]='p';else delete ov[o.key];D[k]={...comAc(t,o.key),ov}}else D[k]={...comAc(t,o.key),paid:on}}
  return Object.entries(D).map(([k,d])=>[...k.split('/'),d])}
const confOp=id=>['acc',id,{...S.acc[id],conf:today()}];
function confRes(){
  const a=S.acc[confAcc];SUG=[];if(!a)return'';const b=bal(a);
  if(confVal===null)return bx([['No Finvisto agora',b,'',esc(accName(a))+(a.conf?', conferida em '+dmy(a.conf):', ainda não conferida')]])+'<p class="mut">Informe o saldo do banco para comparar. Se houver diferença, o Finvisto procura o motivo nos seus lançamentos. Conferir não muda nada no saldo.</p>';
  const df=confVal-b,top=bx([['No Finvisto',b],['No banco',confVal],['Diferença',df?signed(df):fmt(0),df?'ora':'grn']]);
  if(!df)return top+`<div class="vd" style="--c:var(--grn)">${ic('okc')}<p><strong>Tudo certo.</strong> O Finvisto e o banco mostram o mesmo saldo.</p></div>`;
  SUG=sugestoes(a.id,df);
  return top+(SUG.length?`<h3>Pode ser isto</h3><div class="lst">${SUG.map((s,i)=>{const n=s.l.length>1;return`<div class="ro" style="flex-wrap:wrap">${emo(s.l[0])}<span class="x" style="flex-basis:180px"><strong>${s.l.map(o=>`${ttl(o)}, ${fmt(o.val)}`).join(' + ')}</strong><small>${s.l.map(o=>dmy(o.date)).join(' e ')}. ${s.on?n?'Estão em aberto e, juntos, explicam a diferença.':'Está em aberto. Se já aconteceu no banco, dê baixa.':'Consta como feito aqui. Talvez ainda não tenha passado no banco ou esteja repetido.'}</small></span>${btn('sug',s.on?n?'Dar baixa nos dois':'Dar baixa':'Reabrir','bt p',`data-v="${i}"`)}</div>`}).join('')}</div>`
    :`<p>Nenhum lançamento explica essa diferença sozinho. ${df<0?'Pode haver um gasto que você ainda não lançou.':'Pode haver uma entrada que você ainda não lançou.'}</p>`)
    +`<div class="mt">${btn('ajuste','Lançar ajuste de '+signed(df),'bt')}<p class="hint" style="margin-top:8px">O ajuste entra hoje como ${df<0?'despesa':'receita'} e conta no total do mês. Se souber o que foi, prefira lançar o gasto certo.</p></div>`}
async function conferir(){
  const v=parse(confTxt.replace(/−/g,'-'));if(!S.acc[confAcc])return;if(isNaN(v))return toast('Informe o saldo que aparece no banco.');
  confVal=v;$('cfr').innerHTML=confRes();if(v===bal(S.acc[confAcc]))await commit([confOp(confAcc)],'Saldo conferido.')}
async function aplicar(i){
  const s=SUG[i],id=confAcc;if(!s||confVal===null)return;
  // confere se nada mudou desde que a sugestão foi mostrada
  const ok=s.l.every(o=>o.inv?(s.on?!invPaid(o.id,o.m)&&invTotal(o.id,o.m)-invPago(o.id,o.m)===o.val:invDe(o.id,o.m,id)===o.val):S.tx[o.id]&&occ(S.tx[o.id],o.m)?.paid===!s.on);
  if(!ok){$('cfr').innerHTML=confRes();return toast('Este lançamento mudou. Confira de novo.')}
  await commit([...baixaOps(s.l,s.on,id),confOp(id)],s.on?s.l.length>1?'Duas baixas feitas e saldo conferido.':'Baixa feita e saldo conferido.':'Lançamento reaberto e saldo conferido.')}
async function lancarAjuste(){
  const a=S.acc[confAcc];if(!a||confVal===null)return;const df=confVal-bal(a);if(!df)return;const id=uid(),c=allCats().outrasrec;
  await commit([['tx',id,{id,type:df>0?'r':'d',date:today(),val:Math.abs(df),desc:'Ajuste de saldo',cat:df>0&&c&&!c.off?'outrasrec':'',sub:'',acc:a.id,paid:true}],confOp(a.id)],'Ajuste lançado e saldo conferido.')}

/* ---------- simular compra ----------
   No app o valor digitado é o de cada parcela. Por isso a simulação divide o total, arredonda a parcela em
   centavos e mostra quando a soma das parcelas fica diferente do total. */
let sim={d:'',v:'',n:10,by:''},selDay='';
const simBy=()=>{const id=sim.by.slice(2),x=sim.by[0]==='c'?S.card[id]:S.acc[id];return x&&!x.off?x:null};
// a lista dos meses tirados é montada uma vez por conta, e não uma vez por lançamento: com mil lançamentos, isso travava a abertura
const avulsos=()=>{const x=new Set;for(const t of Object.values(S.tx))if(t.rep==='m')for(const m in t.ov||{})if(t.ov[m]==='x')x.add(m+'|'+plainTxt(t.desc));
  return o=>o.type==='d'&&!o.rep&&!o.lbl&&!(x.size&&x.has(ymOf(o.date)+'|'+plainTxt(o.desc)))};
/* Média dos avulsos nos últimos 3 meses fechados, contando só a partir do primeiro mês com registro. v: tudo; a: o que sai das
   contas; c: por cartão, pelo mês da fatura. ja: o que cada mês já tem lançado, com a mesma divisão ('' é conta). */
let mdC=null;
function mediaVar(){
  const td=today(),k=[td,S.tx,S.card];if(mdC&&k.every((x,i)=>x===mdC.k[i]))return mdC;
  const cur=ymOf(td),ja={};let l='';
  const avulso=avulsos();for(const t of Object.values(S.tx))if(avulso(t)){const m=t.card?t.im:ymOf(t.date),q=S.card[t.card]&&!S.card[t.card].off?t.card:'';if(m<cur&&(!l||m<l))l=m;(ja[m]||={})[q]=(ja[m][q]||0)+valM(t,ymOf(t.date))}
  const ms=[1,2,3].map(k=>addM(cur,-k)).filter(m=>l&&m>=l),me=q=>ms.length?Math.max(0,Math.round(sum(ms,m=>ja[m]?.[q]||0)/ms.length)):0,c={};
  live('card').forEach(x=>c[x.id]=me(x.id));const a=me('');
  return mdC={k,n:ms.length,a,c,ja,v:a+sum(Object.values(c),x=>x)}}
/* O que ainda deve ser gasto além do lançado e sai das contas no mês m, do atual em diante. Conta: o que falta da média, sem passar
   da parte dos dias que restam. Cartão: a mesma regra até o fechamento da fatura; fechada ou paga não cresce mais. */
function porVir(m){
  const td=today(),md=mediaVar(),n=dim(m),de=m===ymOf(td)?+td.slice(8):1,q=n-de+1,falta=(x,k,p)=>Math.max(0,Math.min(x-(md.ja[m]?.[k]||0),x*p)),a=falta(md.a,'',q/n),C=[];
  for(const c of live('card')){const x=md.c[c.id];if(!x||invMonth(td,c)>m||invPaid(c.id,m))continue;const cl=closeDate(c,m),jan=Math.max(1,days(closeDate(c,addM(m,-1)),cl)),v=falta(x,c.id,Math.min(1,Math.max(0,days(td,cl)+1)/jan)),d=dueDate(c,m);if(v>0)C.push({v,d:d<td?td:d})}
  return{a,de,dia:a/q,C,c:sum(C,x=>x.v)}}
// do mês atual até o fim de m; null enquanto não há dois meses fechados de compras
function costume(m){
  const md=mediaVar(),cur=ymOf(today());if(md.n<2||!md.v||m<cur)return null;let a=0,c=0;
  for(let x=cur;x<=m;x=addM(x,1)){const p=porVir(x);a+=p.a;c+=p.c}
  a=Math.round(a);c=Math.round(c);return{a,c,v:a+c,md}}
function sobra(m,med){
  const o=month(m),s=f=>sum(o.filter(f),x=>x.val);
  return{r:sum(o.filter(x=>x.type==='r'&&x.rep==='m'),x=>{const q=S.bud._trab?.sl?.[x.id+'|'+x.key];return q&&q.para===x.val-x.extra?q.de??S.tx[x.id].val:x.val}),f:s(fixo),p:s(x=>x.type==='d'&&x.rep==='p'),v:Math.max(med,s(avulsos()))}}
/* Previsão dia a dia, sem a compra, pelos próximos 25 meses: saldo de hoje sem os cofrinhos, mais o que vai entrar, menos contas,
   faturas e o que costuma ser gasto além do lançado (porVir: na conta, espalhado pelos dias; no cartão, no vencimento). O que devia ter entrado até
   hoje e não entrou fica de fora. Guardada até os dados mudarem, porque o simulador refaz a conta a cada tecla. */
let simB=null;
function simBase(){
  const td=today(),k=[td,S.tx,S.inv,S.acc,S.card,S.goal,S.gmov];if(simB&&k.every((x,i)=>x===simB.k[i]))return simB;
  const cur=ymOf(td),med=mediaVar(),saved=savedAll(),c0=sum(live('acc'),bal)-saved,E={},D=[];let atr=0,c=c0,cul=null;
  for(const o of pend(addM(cur,24))){if(!sgn(o))continue;if(o.type==='r'&&o.date<=td)atr+=o.val;else(E[o.date<td?td:o.date]??=[]).push(o)}
  for(let q=0;q<25;q++){const m=addM(cur,q),n=dim(m),{de,dia,C}=porVir(m);
    for(let i=de;i<=n;i++){const d=dateIn(m,i);for(const o of E[d]||[]){c+=sgn(o);if(sgn(o)<0&&(cul?.d!==d||o.val>cul.o.val))cul={d,o}}c-=dia;for(const x of C)if(x.d===d)c-=x.v;D.push({d,b:Math.round(c),o:cul?.o})}}
  return simB={k,td,med,saved,c0,atr,D,so:{}}}
function simCalc(){
  const v=parse(sim.v);if(!(v>0))return null;const c=simBy();if(!c)return null;const B=simBase(),{td,med}=B,card=sim.by[0]==='c',n=sim.n,p=Math.round(v/n),tot=p*n,cur=ymOf(td),m0=card?invMonth(td,c):cur;
  const pg=[...Array(n).keys()].map(i=>{const m=addM(m0,i),d=card?dueDate(c,m):i?dateIn(m,+td.slice(8)):td;return d<td?td:d}),ate=[addM(cur,5),ymOf(pg.at(-1))].sort()[1];
  let k=0,pior=null,base=null,f0=null,f1=null,cabe=Infinity;const M=[];
  for(const x of B.D){if(ymOf(x.d)>ate)break;while(k<n&&pg[k]<=x.d)k++;const y={...x,a:x.b-k*p};
    if(k){if(!pior||y.a<pior.a)pior=y;cabe=Math.min(cabe,Math.floor(x.b/k))}if(!base||x.b<base.b)base=y;if(x.b<0)f0??=x.d;if(y.a<0)f1??=x.d;
    const m=ymOf(x.d);if(M.at(-1)?.m!==m)M.push({m,a:y.a,b:y.b});else if(y.a<M.at(-1).a)Object.assign(M.at(-1),{a:y.a,b:y.b})}
  // cabe no que sobra todo mês? Só com o que se repete, sem olhar o saldo
  const so=pg.map((_,i)=>{const m=addM(m0,i),q=B.so[m]??=sobra(m,med.v);return{m,r:q.r,b:q.r-q.f-q.p-q.v}}).reduce((a,b)=>b.b<a.b?b:a);
  const renda=Math.max(0,...[1,2,3].map(i=>(B.so[addM(cur,i)]??=sobra(addM(cur,i),med.v)).r));
  return{v,c,card,n,p,tot,dif:tot-v,m0,pg,fim:addM(m0,n-1),med,M,pior,base,f0,f1,so,renda,cabe,B,free:card&&c.limit?c.limit-usedOf(c):null}}
function simRes(){
  const x=simCalc();if(!x)return`<section class="sec">${vaz('calc','Informe o valor da compra para ver se o seu dinheiro aguenta nos próximos meses.')}</section>`;
  const{c,card,n,p,M,free,med,pior,base,so,renda,B}=x,nome=esc(card?cardName(c):accName(c)),lim=free!==null&&x.tot>free,sem=!renda,antes=base.b<0,neg=pior.a<0||antes,ti=pior.a<Math.max(renda*.05,med.v/4),usa=so.b<p&&!sem;
  const q=o=>`Em ${dmy(o.d)}${o.o?', depois de '+esc(o.o.desc)+',':''}`,k=lim?'red':neg?sem?'ora':'red':ti||usa||sem?'ora':'grn',mes=Math.ceil(x.v/6);
  const t1=lim?'Não cabe no limite':neg?sem?'Falta saber quanto entra':antes?'Já falta dinheiro sem esta compra':'Vai faltar dinheiro':ti?'Cabe, mas aperta':usa&&n>1?'Cabe, mas usando seu saldo':'O saldo aguenta';
  const t2=lim?`${nome} tem ${fmt(free)} livres e a compra soma ${fmt(x.tot)}.`:neg?`${antes?`${q(base)} já faltariam ${fmt(-base.b)}, mesmo sem comprar.${x.f1<x.f0?` Com a compra, começa a faltar antes: em ${dmy(x.f1)}.`:''}`:`${q(pior)} faltariam ${fmt(-pior.a)}.`}${sem?' Nenhum recebimento fixo está lançado. Lance seu salário e simule de novo.':''}`:`${q(pior)} você teria ${fmt(pior.a)}, o ponto mais baixo com a compra.`;
  const s2=so.b>=p?`No mês mais justo, ${monthYear(so.m)}, sobram ${fmt(so.b)} e a ${n>1?'parcela':'compra'} leva ${fmt(p)}.`:so.b<=0?`Em ${monthYear(so.m)}, seus gastos já ${so.b?`passam ${fmt(-so.b)} do`:'empatam com o'} que entra. A ${n>1?'parcela':'compra'} sairia toda do saldo.`:`Em ${monthYear(so.m)} sobram ${fmt(so.b)}. Os outros ${fmt(p-so.b)} sairiam do saldo${n>1?', todo mês parecido com esse':''}.`;
  return`<section class="smr" style="--c:var(--${k})"><span>${ic(k==='grn'?'okc':'al')}</span><div><strong>${t1}</strong><p>${t2}</p></div></section>${simGraf(x)}
  ${neg&&!lim&&!antes&&x.cabe>=100?`<p class="cap cab">${n>1?`Em ${n}x, caberiam parcelas de até <strong>${fmt(x.cabe)}</strong>, uma compra de ${fmt(x.cabe*n)}.`:`${card?'Em uma vez':'À vista'}, caberia uma compra de até <strong>${fmt(x.cabe)}</strong>.`}</p>`:''}
  <h2 class="dia">Em quantas vezes</h2><div class="ctx0 smn">${simVezes(x)}</div>
  <section class="sec"><div class="cvl">${linV(n===1?'Valor':'Parcela',(n>1?n+'x de ':'')+fmt(p))}${linV(card?'Primeira fatura':'Primeiro pagamento',card?dmy(dueDate(c,x.m0)):'Hoje')}${n>1?linV('Última parcela',cap1(monthYear(x.fim))):''}${free!==null?linV('Limite livre depois',fmt(free-x.tot),lim?'red':''):''}${sem?'':linV('Cabe na sobra do mês?',so.b>=p?'Sim':'Não',so.b>=p?'grn':'ora')}</div>${sem?'':`<p class="cap">${s2}</p>`}</section>
  ${x.dif?`<p class="cap dif"><strong>${n}x de ${fmt(p)} somam ${fmt(x.tot)}</strong>, ${fmt(Math.abs(x.dif))} a ${x.dif>0?'mais':'menos'} que o total informado, porque todas as parcelas têm o mesmo valor. A loja pode cobrar a diferença na primeira.</p>`:''}
  <div class="smb">${btn('simbuy','Lançar esta compra','btn pri lg1')}${largo('simgoal','Juntar antes e pagar à vista')}</div><p class="cap">Guardando ${fmt(mes)} por mês, você compra em 6 meses, sem parcela.</p>
  <p class="cap med">Parte do saldo de hoje, ${fmt(B.c0)}${B.saved?`, sem os ${fmt(B.saved)} das metas`:''}. Soma o que está lançado para entrar e tira contas, faturas e o dia a dia. ${med.n===3?`O dia a dia é a média dos últimos 3 meses, ${fmt(med.v)}, ou o que já está lançado, se for mais.`:med.n?`Só há ${pl(med.n,'mês fechado','meses fechados')} de gastos, então a média de ${fmt(med.v)} ainda é pouco confiável.`:'Ainda não há histórico para a média do dia a dia; só entra o que já está lançado.'}${B.atr?` ${fmt(B.atr)} a receber até hoje ficaram de fora.`:''}${sem&&!neg?' Nenhum recebimento fixo está lançado.':''}${xbad('goal','gmov')?' As metas não carregaram e não foram descontadas.':''}</p>`}
function simBuy(){const x=simCalc();if(!x)return;open('tx',{},{v:plain(x.p),desc:sim.d.trim(),date:today(),acc:sim.by,paid:!x.card,...(x.n>1?{rep:'p',of:String(x.n),k0:'1'}:{rep:''})})}
function simGoal(){const x=simCalc();if(!x)return;if(!xok())return toast('Os cofrinhos não carregaram. Tente depois de recarregar a página.');open('goal',{},{name:sim.d.trim()||'Compra',v:plain(x.v),due:dateIn(addM(ymOf(today()),6),+today().slice(8))})}

/* ---------- moldura e desenho da página ---------- */
/* Funcionalidades: o que dá para fazer em cada página. A primeira de cada lista é o destaque. Ao mudar uma tela, acertar aqui também. */
const FUN={
inicio:[['Lançar falando ou escrevendo','Toque na barra, no pé da tela, e diga "mercado 80 reais ontem no cartão". O valor, a data e a categoria entram sozinhos.'],['Saldo provável','Soma o que já está lançado com o que você costuma gastar, para mostrar como o mês deve fechar.'],['Limite da semana','Quanto ainda dá para gastar no dia a dia até domingo.'],['Contas, Cartões e Investimentos','As abas do alto trocam os quadros sem sair do Início.'],['Grupos e Categorias','Mostra para onde foi o dinheiro. Casa junta Moradia e Supermercado, por exemplo.'],['Contas de hoje e atrasadas','As vencidas aparecem embaixo do seu nome e logo depois dos quadros, com o botão de pagar. Se faltar saldo, a conta fica pendente e avisa quando der.'],['Resumo da semana e do mês','O que subiu, o que caiu e o que mais pesou.'],['Outro mês ou o ano','Troque o período no alto da página.']],
lanc:[['Escreva do seu jeito','Digite "pix para o João de 50 reais ontem" e o Finvisto preenche o lançamento.'],['Repetir com um toque','Seus lançamentos recentes viram atalhos no formulário.'],['Buscar e filtrar','Por descrição, categoria, entradas, saídas, cartão ou só o que está em aberto.'],['Classificar de uma vez','Junta tudo o que ficou sem categoria em uma lista só.'],['Importar','Traga a fatura em PDF, ou extrato e fatura em CSV ou OFX.'],['Corrigir','Toque em um lançamento para editar ou excluir.']],
fixos:[['Lance uma vez só','A conta aparece em todos os meses seguintes, com ou sem data para acabar.'],['Aviso de aumento','Quando uma conta fica mais cara, o Finvisto mostra quanto subiu.'],['Valor estimado','Para luz, água e outras que variam: no vencimento, ele pede o valor certo.'],['Dar baixa','Toque no círculo ao lado da conta para marcar como paga.'],['Total do mês','Quanto já foi pago, quanto falta e o que venceu.']],
assin:[['Encontra assinaturas sozinho','Procura nos seus gastos o que parece cobrança mensal e pergunta se é assinatura.'],['Quanto custa por ano','Cada uma mostra o valor do mês e do ano.'],['Aviso antes de cobrar','Anote o fim do teste grátis ou a renovação anual e o Finvisto avisa antes.'],['Ainda usa?','Pergunta a cada 3 meses, para você não pagar pelo que esqueceu.'],['Cancelar','Tira a assinatura da previsão dos próximos meses. O cancelamento de verdade é feito com a empresa.']],
var:[['Escreva ou fale','Diga o gasto em uma frase e ele entra com valor, data e categoria.'],['Parcelado fora do cartão','Informe as parcelas e cada uma cai no seu mês.'],['O que falta pagar','Marque como pago tocando no círculo.'],['No cartão, à parte','As compras no cartão ficam em Cartões. Aqui aparece só a soma delas.']],
cartoes:[['Melhor cartão hoje','Mostra em qual cartão a compra feita hoje tem mais dias para pagar.'],['Importar a fatura em PDF','Lê o arquivo do banco e deixa você conferir tudo antes de gravar.'],['Cada compra na fatura certa','O Finvisto usa o dia de fechamento para escolher o mês.'],['Pagar tudo ou uma parte','A fatura guarda cada pagamento e mostra o que falta.'],['Parcelas futuras','Quanto dos próximos 12 meses já está comprometido e quando cada parcelamento acaba.'],['Cartão favorito','Toque na estrela e ele já vem escolhido nos lançamentos.']],
rec:[['Salário no dia útil','Escolha "5º dia útil" e a data certa é calculada todo mês.'],['Recebimento fixo','Lance uma vez e ele aparece nos meses seguintes.'],['A receber','Veja o que já caiu e o que falta entrar.'],['Férias, 13º e PLR','O atalho no alto calcula esses valores e põe na previsão.']],
trab:[['Do bruto ao líquido','Informe o salário bruto e o Finvisto calcula férias, 13º e PLR já com os descontos.'],['Entra na previsão','O valor líquido vai para os recebimentos, marcado como estimado.'],['Acertar depois','Quando sair o holerite, troque pelo valor certo.']],
cofres:[['Quanto guardar por mês','Com objetivo e prazo, o Finvisto calcula o valor de cada mês.'],['O dinheiro fica na sua conta','O cofrinho só separa. No saldo, você vê o que está livre e o que está guardado.'],['Várias metas','Cada uma com seu emoji, sua cor e seu andamento.']],
cofre:[['Depositar e retirar','Registre cada movimento e o andamento muda na hora.'],['Quanto falta','Mostra o valor por mês para chegar no prazo.'],['Histórico','Toque em um movimento para corrigir ou excluir.']],
contas:[['Conferir com o banco','Digite o saldo do app do banco. Se não bater, o Finvisto procura o motivo nos seus lançamentos.'],['Livre de verdade','O total das contas, sem o que está nos cofrinhos.'],['Transferir entre contas','Muda o dinheiro de lugar sem contar como gasto.'],['Várias contas','Banco, conta digital ou dinheiro na carteira.']],
invest:[['Onde rende mais','Compara poupança, caixinhas e outras ofertas, já sem o imposto e pelo prazo que você escolher.'],['Taxas do Banco Central','Selic, CDI e IPCA, atualizados todo dia.'],['Compare a oferta do seu banco','Digite quanto do CDI ela paga e veja em que lugar fica.'],['Sua carteira','Guarde cada investimento e o aporte do mês. O valor é você que atualiza, tocando nele.']],
empr:[['Empréstimo no salário','O consignado já sai do holerite. Aqui ele aparece como desconto da renda, sem contar de novo como gasto do mês.'],['Empréstimo na conta','Cada parcela entra nos gastos fixos e na previsão, até a última.'],['Quanto falta','A soma das parcelas, o mês da última e o peso dos empréstimos na sua renda.'],['Já estava lançado?','O Finvisto acha as contas com fim e pergunta se são empréstimo.']],
orc:[['Limite por categoria','Escolha quanto quer gastar e acompanhe quanto resta.'],['Os dias de cada gasto','Toque no nome da categoria para ver em que dias o dinheiro saiu.'],['Compra conta no dia em que foi feita','Mesmo no cartão, sem esperar a fatura.'],['Subcategorias','Abra para ver, por exemplo, combustível separado de aplicativo.']],
cal:[['Dia mais apertado','Mostra em que dia o saldo fica mais baixo, antes de acontecer.'],['Saldo dia a dia','O que entra, o que sai e quanto sobra em cada data.'],['Mapa de gastos','Na aba Gastos, veja os dias em que você mais gasta.'],['Toque em um dia','Abre o que entrou e saiu nele.'],['Próximos seis meses','O saldo no fim de cada um.']],
sim:[['Seu dinheiro aguenta?','Mostra como ficam os próximos meses antes de você comprar.'],['Teste as parcelas','Arraste de à vista até 24x e compare.'],['Troque o cartão ou a conta','Veja o que muda em cada um.'],['Só simulação','Nada é lançado até você confirmar.']],
avisos:[['Lembretes','Crie os seus e escolha o dia. Eles valem em todos os seus aparelhos.'],['Avisos no celular','Ligue para receber vencimentos e lembretes como notificação.'],['Resumo da semana','Toda segunda, com um toque para abrir.'],['Calendário do celular','Leve os vencimentos para a sua agenda.']],
ajustes:[['Tema','Escuro ou claro, neste aparelho.'],['Categorias do seu jeito','Mude nome, emoji e subcategorias, ou crie novas.'],['Exportar','Baixe o ano inteiro em uma planilha.'],['Cópia de segurança','Baixe seus dados e restaure quando precisar.']],
importar:[['Lê fatura em PDF','Também aceita extrato e fatura em CSV ou OFX.'],['Você confere antes','Nada é gravado sem a sua confirmação.'],['Fica no seu aparelho','O arquivo não é enviado para lugar nenhum.'],['Avisa o que já existe','Compras já lançadas são marcadas, para não entrarem em dobro.']],
lim:[['Limite da semana','Calculado pela sua renda e pelas suas contas, não pelo limite do cartão.'],['Cinco níveis','De fechar no azul até ter uma reserva. Você sobe cumprindo a meta.'],['Um mês ruim não derruba','Só recomeça a contagem.']],
pla:[['E se eu fizer isso?','Quando algum mês fecha no vermelho, ligue as opções e veja o que resolve.'],['Mês a mês','O saldo no fim de cada mês, já com PLR, 13º e férias.'],['Dia a dia incluído','Conta também a média do que você gasta sem perceber.']],
emp:[['Quanto você economiza quitando','Informe o valor que o banco pediu e veja a diferença e quando cabe.'],['Comparar propostas','Coloque lado a lado as ofertas de outros bancos.']],
car:[['Teto dos cartões','Quanto suas faturas podem somar, pela sua renda.'],['Plano juros zero','Mostra se dá para pagar as próximas faturas inteiras.'],['Como cheguei no teto','A conta aparece aberta, linha por linha.']],
von:[['Espere antes de comprar','Anote a vontade. Dias depois, o Finvisto pergunta se você ainda quer.'],['O que você deixou de gastar','Soma as vontades que passaram.'],['Simular','Se ainda quiser, veja antes se cabe no mês.']],
dic:[['Onde economizar','Dicas tiradas dos seus próprios gastos, não genéricas.'],['Quando alivia','Mostra o mês em que as parcelas acabam e quanto sobra.'],['Dá para guardar','Quanto separar por mês, pelo seu costume.']]};
function funcs(){const k=view==='edu'||view==='eco'?view==='eco'?'dic':edt:view==='cofre'&&!S.goal[selGoal]?'cofres':view,l=FUN[k]||FUN.inicio,n=view==='importar'?'Importar':(NAV.find(x=>x[0]===(view==='eco'?'edu':view==='cofre'?'cofres':view))||NAV[0])[1],a={lim:'Limite',pla:'Plano',emp:'Empréstimo',car:'Cartões',von:'Vontades',dic:'Dicas'}[k];
  janela('Funcionalidades',`<p class="mut">${n}${a&&k!==view?', '+a:''}</p><ul class="fnl">${l.map(([t,x],i)=>`<li${i?'':' class="dq"'}>${i?'':'<small>Destaque</small>'}<strong>${t}</strong><span>${x}</span></li>`).join('')}</ul>`)}
const NAV=[['agentes','Agentes','luz','Recados de quem olha por você'],['conversa','Pergunte','mic','Converse com seus números'],['gastos','Gastos','bars','Dia a dia, lojas e categorias'],['fluxo','Fluxo de caixa','up','O que entrou e saiu das contas'],['inicio','Início','casa','Visão geral'],['lanc','Lançamentos','troca','Tudo o que entrou e saiu'],['fixos','Gastos fixos','rep','Custos recorrentes e vencimentos'],['assin','Assinaturas','tv','Mensais, anuais e testes grátis'],['var','Gastos variáveis','bag','Compras e contas do dia a dia'],['cartoes','Cartões','card','Faturas, limite e compras'],['rec','Recebimentos','down','Entradas de dinheiro'],['trab','Férias, 13º e PLR','wal','Previsão do que vai entrar'],['cofres','Cofrinhos','pig','Metas e dinheiro reservado'],['contas','Contas','bank','Saldos e conferência com o banco'],['invest','Investimentos','up','Carteira e aportes'],['empr','Empréstimos','juro','Na conta e no salário'],['eco','Economizar','pig','Metas, planejamento e dicas'],['orc','Orçamento','bars','Limites por categoria'],['edu','Limites','dial','Semana, cartões e vontades'],['prev','Previsão','clock','Seu saldo nos próximos meses'],['semana','Resumo da semana','cal','O que entra, o que vence e como foi a última'],['cal','Calendário','cal','Saldo e gastos de cada dia'],['sim','Simulador','calc','Teste uma compra ou uma mudança'],['avisos','Avisos','clock','Vencimentos e lembretes'],['ajustes','Ajustes','gear','Aparência, categorias e arquivos'],['perfil','Perfil','pen','Seus dados e preferências']];
let loaded=false,col=null;
const root=document.documentElement,escuro=()=>root.dataset.theme!=='light';
const guarda=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
/* ---------- tela cheia no celular ----------
   O navegador só aceita tela cheia depois de um toque, então ela entra no primeiro toque e volta no toque seguinte
   sempre que tiver saído: o atalho costuma retomar a página já aberta. Com janela aberta espera, para não cobri-la.
   Com a barra do Android à vista, a página continua por trás dela: folga é o espaço que sobe o que fica embaixo.
   fs guardado: 1 mantém a barra do Android (padrão), 2 esconde tudo, 0 desligada. */
const podeFs=()=>!!document.fullscreenEnabled&&matchMedia('(pointer:coarse)').matches&&!matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches;
let modoFs='1';try{const v=localStorage.getItem('fs');if(/^[012]$/.test(v))modoFs=v}catch{}
let folga=48;try{const v=+localStorage.getItem('folga');if([24,48,72].includes(v))folga=v}catch{}
const poeFolga=()=>root.style.setProperty('--fsb',(document.fullscreenElement&&modoFs==='1'&&podeFs()?folga:0)+'px');
document.addEventListener('fullscreenchange',poeFolga);
const cheia=aviso=>{if(document.fullscreenElement)return;const nao=()=>{if(aviso)toast('O navegador não liberou a tela cheia aqui.')};try{document.documentElement.requestFullscreen({navigationUI:modoFs==='2'?'hide':'show'}).catch(nao)}catch{nao()}};
document.addEventListener('click',e=>{
  if(modoFs==='0'||document.fullscreenElement||!podeFs()||window.semCheia||e.target.closest('input,select,textarea,label,dialog,[data-a=fs],[data-n]'))return;
  setTimeout(()=>{if(!document.querySelector('dialog[open]'))cheia()})});
try{const t=localStorage.getItem('theme');if(t==='dark'||t==='light')root.dataset.theme=t;const c=localStorage.getItem('menu');if(c)col=c==='1'}catch{}
const recolhido=()=>col??innerWidth<1180;
const imp_fat=()=>!!imp?.fat;
const atual=()=>['cofre','cofres','orc'].includes(view)?'eco':view==='importar'?imp?.fat?'cartoes':'lanc':view==='fatura'?'cartoes':view==='cats'?'gastos':view==='detalhe'||view==='similares'?'lanc':view;
const nav=l=>`<div class="nv">${l.map(([k,t,i])=>`<button type="button" data-a="view" data-v="${k}" title="${t}" ${atual()===k?'aria-current="page"':''}>${ic(i)}<span class="t">${t}</span></button>`).join('')}</div>`;
// o menu por assunto. No celular, o primeiro grupo já está na barra de baixo
const GRU=[['',['inicio','conversa','agentes','lanc','cartoes','contas','invest']],['',['gastos','fluxo','prev','sim','semana','assin','empr','edu','eco','avisos','perfil']]];
const navs=mob=>`<nav aria-label="Seções" class="tabs">${GRU.slice(mob?1:0).map(([n,l],i,a)=>`<div class="mgr${i===a.length-1?' pe':''}" ${n?`role="group" aria-label="${n}"`:''}>${n?`<h3>${n}</h3>`:''}${nav(l.map(k=>NAV.find(x=>x[0]===k)))}</div>`).join('')}</nav>`;
// a marca: uma rubrica, o "visto" dado à mão, com o f e o v num traço só
const MARCA='<path pathLength="100" d="M13 58C36 54 58 38 57 20C56 7 43 9 40 26C36 48 36 64 32 82C29 95 17 92 21 79C25 65 38 56 48 57C56 58 57 68 61 78C67 61 76 47 90 35" fill="none" stroke="currentColor" stroke-width="8.6" stroke-linecap="round" stroke-linejoin="round"/>',logo=()=>`<div class="logo"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="50" fill="#c9ec3c"/><g color="#15180a" transform="translate(17.5 18.5) scale(.63)">${MARCA}</g></svg><span>Finvisto</span></div>`;
// seletor do botão em foco, para devolver o foco depois que a página é redesenhada
const keyOf=e=>e?.dataset?.a?`[data-a="${e.dataset.a}"]`+['v','id','c','m'].filter(k=>e.dataset[k]&&!(e.dataset.a==='ym'&&e.dataset.v&&k==='m')).map(k=>`[data-${k}="${CSS.escape(e.dataset[k])}"]`).join(''):'';
const refocus=k=>{if(k&&document.activeElement===document.body)[...document.querySelectorAll(k)].find(e=>e.offsetParent)?.focus({preventScroll:true})};
const LIVRES='#se_adv,#se_adt,#se_co,#se_re,#q,#simd,#simv,#simn,#simb,#cfa,#cfv,#buy,#mcat,#fq,#cvT'; // campos soltos na página que mantêm o foco
function render(an){
  const act=document.activeElement,fi=act?.matches?.(LIVRES)?act.id:'',sel=fi&&/^(text|search)$/.test(act.type)?act.selectionStart:-1,key=keyOf(act);
  const op=[...document.querySelectorAll('#main details[open]')].map(d=>d.dataset.k),px=document.querySelector('#main .car')?.scrollLeft;
  shell();
  if(loaded){
    undock();const h=V[view]();$('main').innerHTML=`<div class="vw v-${view} ${an?'an':''}">${h}</div>`;dock();marca();pixVivo();
    {const c=document.querySelector('#main .rol'),b=c?.querySelector('[aria-pressed=true]');if(b)c.scrollLeft=b.offsetLeft-c.offsetLeft-(c.clientWidth-b.offsetWidth)/2}
    if(px){const c=document.querySelector('#main .car');if(c)c.scrollLeft=px}
    document.querySelectorAll('#main details').forEach(d=>{if(op.includes(d.dataset.k))d.open=true});
    if(fi&&$(fi)){$(fi).focus({preventScroll:true});if(sel>=0)$(fi).setSelectionRange(sel,sel)}
    draw(an);conta(an)}
  if(loaded){window.avisosMuda?.(avisos);fechaGuarda()}
  if(!fi)refocus(key);trilha()}

/* ---------- formulário fixo na página ----------
   Nas páginas de cadastro, no computador, o formulário fica aberto em #fh; na página do cofrinho, sempre. Nas
   outras telas ele abre em #dlg. Só um dos dois existe por vez; o que foi digitado no fixo fica guardado. */
const wide=matchMedia('(min-width:1180px)');
const fixa=()=>view in PRE&&wide.matches?['tx',PRE[view]?{p:PRE[view]}:{}]:null;
const inline=()=>loaded&&!!fixa();
const host=()=>form?.inl?$('fh'):$('dlg'), lugar=()=>view+(view==='cofre'?selGoal:'');
const parked={};
function undock(){
  const f=$('fh')?.firstElementChild;if(!f)return;const a=document.activeElement,has=f.contains(a);
  if(form?.inl){parked[form.em]=form.dirty||form.a.id&&form.kind==='tx'||has?{form,f,a:has?a:null}:null;form=null}f.remove()}
function dock(){
  if(!inline()||!$('fh')||$('dlg').open||$('fh').firstElementChild)return;const k=lugar(),p=parked[k];
  if(p){form=p.form;$('fh').append(p.f);p.a?.focus({preventScroll:true});parked[k]=null;if(form.kind==='tx')sync('ty')}
  else fill($('fh'),...fixa(),undefined,true)}
function fill(el,kind,a,vals,inl){
  form={kind,a,inl,em:lugar(),dirty:!!vals};el.innerHTML=`<form novalidate class="${a.id&&kind==='tx'?'ed':''}">${F[kind](a)}</form>`;
  if(kind==='tx')sync('type');
  if(vals)for(const pass of[0,1]){for(const i in vals){const e=$(i);if(!e||!el.contains(e))continue;if(typeof vals[i]==='boolean')e.checked=vals[i];else e.value=vals[i]}if(kind==='tx')sync('')}}
let rz,lw=innerWidth;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{
  if(lw!==innerWidth){lw=innerWidth;document.body.classList.toggle('col',recolhido())}
  if(!loaded||!(view in PRE)||$('dlg').open||!!$('fh').firstElementChild===inline())return draw();
  if(!inline()&&form?.dirty){const f=$('fh').firstElementChild;form.inl=false;$('dlg').replaceChildren(f);$('dlg').showModal()}
  render()},80)});
new ResizeObserver(()=>{const e=$('saldo');if(e&&G&&e.clientWidth!==G.W)draw()}).observe($('main'));

/* ---------- formulários ---------- */
const opt=(v,n,s)=>`<option value="${esc(v)}" ${v===s?'selected':''}>${esc(n)}</option>`;
const keep=(col,id)=>{const l=live(col);if(id&&S[col][id]&&!l.some(x=>x.id===id))l.push(S[col][id]);return l};
const head=t=>`<div class="fh"><h2 id="dt" tabindex="-1">${t}</h2><button type="button" class="ico" data-a="close" aria-label="Fechar">${ic('x')}</button></div>`;
const seg=(name,label,l,on)=>`<div class="seg" role="radiogroup" aria-label="${label}">${l.map(([id,v,n])=>`<label><input type="radio" name="${name}" id="${id}" value="${v}" ${v===on?'checked':''}><span>${n}</span></label>`).join('')}</div>`;
const money=(label,val,attrs='inputmode="decimal"')=>`<label>${label}<span class="vi"><em>R$</em><input id="v" ${attrs} autocomplete="off" placeholder="0,00" value="${val}"></span></label>`;
const foot=(del,t='Excluir')=>`<p id="err" role="alert" hidden></p><div class="fa">${del?`<button type="button" class="btn bad" data-a="del">${t}</button>`:''}<button type="button" class="btn" data-a="close">Cancelar</button><button class="btn pri">Salvar</button></div>`;
const accOpts=n=>{const l=live('acc'),p=String(n||'').split(' ')[0].toLowerCase(),b=(p&&l.find(a=>a.name.toLowerCase().startsWith(p)))||l[0];return l.map(a=>opt(a.id,a.name,b?.id)).join('')};
// emojis para escolher: o símbolo e as palavras que a busca reconhece
const EMJ=[["Casa","🏠 casa moradia;🏡 lar jardim;🏢 prédio condomínio apartamento;🏘️ bairro iptu;🔑 chave aluguel;💡 luz energia;💧 água;🔥 gás fogo;🌐 internet;📱 celular telefone;☎️ telefone fixo;📺 tv televisão;🛋️ sofá móveis;🛏️ cama quarto;🚿 banho chuveiro;🧹 limpeza faxina vassoura;🧺 lavanderia roupa;🧽 esponja limpeza;🔧 conserto manutenção ferramenta;🔨 obra reforma martelo;🎨 pintura tinta arte;🪴 planta;🔒 segurança cadeado;📦 caixa entrega compras"],
["Comida","🛒 mercado supermercado carrinho;🍎 fruta feira maçã;🥦 verdura legumes;🥩 carne açougue;🥖 pão padaria;🧀 queijo frios;🍽️ restaurante almoço jantar;🍕 pizza;🍔 hambúrguer lanche;🥪 sanduíche lanche;🍣 sushi japonês;🍰 bolo doce;🍦 sorvete;☕ café;🧃 suco bebida;🍺 cerveja bar;🍷 vinho;🛵 entrega delivery ifood moto"],
["Transporte","🚗 carro;🚙 carro financiamento;🚘 ipva carro;🏍️ moto;🚕 táxi uber aplicativo;🚌 ônibus;🚇 metrô trem;🚲 bicicleta;⛽ gasolina combustível posto;🅿️ estacionamento;🛣️ pedágio estrada;🔩 mecânico oficina peça;🛡️ seguro proteção;✈️ avião viagem;🧳 mala viagem;🏨 hotel hospedagem;🏖️ praia férias;🗺️ mapa passeio"],
["Saúde e cuidado","💊 remédio saúde;🩹 farmácia curativo;🩺 médico consulta plano;🏥 hospital;🦷 dentista dente;👓 óculos;🧠 terapia psicólogo;🏋️ academia musculação;🏃 corrida;🧘 yoga pilates;💇 cabelo salão;💈 barbeiro barbearia;💅 unha manicure beleza;💄 maquiagem;🧴 creme perfume cosmético"],
["Compras e lazer","🛍️ compras sacola;👕 roupa camisa;👗 vestido roupa;👟 tênis sapato;👜 bolsa;💍 joia aliança;⌚ relógio;🎁 presente;🎮 jogo videogame;🎬 cinema filme streaming assinatura;🎵 música;🎤 show karaokê;🎟️ ingresso evento;⚽ futebol esporte;🎾 tênis esporte;🎣 pesca;🏕️ acampamento;📷 foto câmera;🎉 festa;🎂 aniversário;💐 flores"],
["Estudo e trabalho","🎓 faculdade fies formatura;📚 livros educação;✏️ material escolar lápis;🏫 escola;🎒 mochila escola;💼 trabalho salário;💻 computador notebook;🖨️ impressora papelaria;🧑‍💻 freela programação;🏆 prêmio plr;📈 investimento rendimento;🏪 loja negócio"],
["Família","👶 bebê;🧸 brinquedo criança;🧒 criança filho;👵 avó idoso;👨‍👩‍👧 família;🤝 ajuda pensão acordo;❤️ amor doação;🐶 cachorro pet;🐱 gato pet;🐾 pet animal;⛪ igreja dízimo;🙏 oferta fé"],
["Dinheiro","💰 dinheiro renda;💵 dinheiro nota;🪙 moeda;💳 cartão dívida empréstimo;🏦 banco financiamento;🧾 conta recibo imposto;📄 documento contrato;⚖️ advogado justiça;🐷 cofrinho economia;📌 outros;⏳ temporário prazo;⭐ favorito;🏷️ etiqueta"]].map(([g,l])=>[g,l.split(';').map(x=>{const i=x.indexOf(' ');return[x.slice(0,i),x.slice(i+1)]})]);
let emjB=null;
const emBt=(e,id,rot)=>`<button type="button" class="se" data-a="emj" ${id?`id="${id}"`:''} value="${esc(e)}" aria-haspopup="dialog" aria-label="Emoji${rot?' de '+esc(rot):''}: ${e?'trocar '+esc(e):'escolher'}">${e?esc(e):'<span class="vz0">🏷️</span>'}</button>`;
function emojis(b){
  emjB=b;const d=$('emj'),v=b.value;d.innerHTML=`<div class="dh"><h2 id="emt">Escolher emoji</h2>${btn('emjx',ic('x'),'ib','aria-label="Fechar"')}</div><input id="emq" class="cpq" type="search" maxlength="30" autocomplete="off" enterkeyhint="done" placeholder="Pesquisar: casa, luz, pet" aria-label="Pesquisar emoji"><div id="eml">${emjL('',v)}</div>`;d.showModal();d.scrollTop=0}
function emjL(s,v){
  s=plainTxt(s);const ja=new Set,l=EMJ.map(([g,x])=>[g,x.filter(([e,n])=>(!s||plainTxt(n+' '+g).split(' ').some(w=>w.startsWith(s)))&&!ja.has(e)&&ja.add(e))]).filter(x=>x[1].length);
  return(l.map(([g,x])=>`<h3>${g}</h3><div class="eg">${x.map(([e,n])=>btn('emjok',e,'',`data-v="${e}" aria-label="${esc(n)}" aria-pressed="${e===v}"`)).join('')}</div>`).join('')||'<p class="hint">Nenhum emoji com esse nome.</p>')+(s?'':btn('emjok','Sem emoji próprio','lk','data-v=""'))}
function emjOk(e){const b=emjB;$('emj').close();if(!b?.isConnected)return;const t=document.createElement('template');t.innerHTML=emBt(e,b.id,b.closest('.sbl')?.querySelector('.sn')?.value||'');const n=t.content.firstChild;b.replaceWith(n);n.focus({preventScroll:true})}
const subLin=(b='',e='')=>`<div class="sbl">${emBt(e,'',b)}<input class="sn" maxlength="40" autocomplete="off" enterkeyhint="next" placeholder="Ex.: Aluguel" value="${esc(b)}" data-o="${esc(b)}" aria-label="Nome da subcategoria">${btn('subdel',ic('x'),'ib',`aria-label="Remover${b?' '+esc(b):''}"`)}</div>`;
const subAdd=()=>{$('subl').insertAdjacentHTML('beforeend',subLin());$('subl').lastElementChild.querySelector('.sn').focus()};
// atraso: base é o valor original; os dois campos são opcionais
const jurosBox=(base,a,some)=>`<div class="jur" id="jur" data-b="${base}" ${some?'hidden':''}><div class="f2">${[['jj','Juros',a?.j],['jm','Multa',a?.m]].map(([i,n,v])=>`<label>${n} (opcional)<span class="vi"><em>R$</em><input id="${i}" inputmode="decimal" autocomplete="off" placeholder="0,00" value="${v?campo(v):''}"></span></label>`).join('')}</div><p class="jt">Total pago <b id="jt" role="status"></b></p></div>`;
const lerJuros=()=>{const x=['jj','jm'].map(i=>{const s=$(i).value.trim();return s?parse(s):0});return x.every(n=>n>=0)?x[0]+x[1]?{j:x[0],m:x[1]}:null:undefined};
function somaJuros(){const e=$('jur');if(!e)return;const tx=form?.kind==='tx';if($('paid'))e.hidden=!$('paid').checked||tx&&(rad('type')!=='d'||$('acc').value.startsWith('c:')||$('neg').checked);
  const v=$('v')?parse($('v').value):+e.dataset.b,a=lerJuros();$('jt').textContent=v>0&&a!==undefined?fmt(v+(a?a.j+a.m:0)):'–'}
// cartão favorito: já vem escolhido na despesa nova
const favC=()=>live('card').find(c=>c.fav);
const F={
tx({id,k,m,p}){
  const t=S.tx[id],o=t&&occ(t,m),type=o?.type||(p==='r'?'r':'d'),d=o?.date||today();
  const fv=!o&&type==='d'&&p!=='f'&&favC();
  // p: página de onde veio. f gasto fixo, v gasto variável, r recebimento
  const T={f:'Novo gasto fixo',v:'Novo gasto',r:'Novo recebimento'}[p]||(t?'Editar':'Novo')+' lançamento';
  return`${head(T)}${t?'':`<div class="fal"><input id="fala" maxlength="200" autocomplete="off" enterkeyhint="done" aria-label="Fale ou escreva o lançamento" aria-describedby="falaS" placeholder="Fale ou escreva tudo aqui">${btn('falar',ic('mic'),'ib','id="falaB" aria-label="Falar" aria-pressed="false"')}<small id="falaS" class="hint" role="status">Ex.: pix para o João de 50 reais ontem</small></div>`}
  <div ${p?'hidden':''}>${seg('type','Tipo',[['tyd','d',ic('menc')+'Saída'],['tyr','r',ic('mais0')+'Entrada'],['tyt','t',ic('troca')+'Transferir']],type)}</div>
  <div class="vgr">${money('<span id="vl">Valor</span>',o?campo(Math.abs(o.val-o.extra)):'')}</div>
  <label class="li">Descrição<input id="desc" maxlength="120" autocomplete="off" value="${esc(o?.desc)}" placeholder="${{f:'Ex.: Aluguel',v:'Ex.: Mercado',r:'Ex.: Salário'}[p]||'Nome do lançamento'}"></label>
  <label class="li"><span id="dtl">${p==='f'?'1º vencimento':'Data'}</span><input id="date" type="date" value="${esc(d)}" required>${t?'':'<small id="dtH" class="hint" role="status" hidden></small>'}</label>
  <label id="catL" class="li">Categoria<select id="cat" data-s="${esc(o?(o.cat||'')+'|'+(o.sub||''):'')}"></select>${btn('escolhe','','cpk','aria-label="Escolher categoria" aria-haspopup="dialog"')}<small id="catS" class="hint" hidden>Sugerida pelo nome. Se não for, é só trocar.</small></label>
  <label class="li"><span id="al">Conta ou cartão</span><select id="acc"><option value="">Sem conta</option>${keep('acc',o?.acc).map(a=>opt('a:'+a.id,a.name,o?'a:'+o.acc:'')).join('')}<optgroup label="Cartões" id="cg">${keep('card',o?.card).map(c=>opt('c:'+c.id,c.name,o?.card?'c:'+o.card:fv?'c:'+fv.id:'')).join('')}</optgroup></select></label>
  <label id="toL" class="li">Para a conta<select id="to">${keep('acc',o?.to).map(a=>opt(a.id,a.name,o?.to)).join('')}</select></label>
  <label id="cardB" class="li">Cai na fatura de<select id="im" data-s="${o?.card?o.m:''}"></select></label>
  ${t?.rep?`<div id="scB"><p class="hint" id="scH">${t.rep==='p'?'Parcela '+esc(o.lbl):t.cad?'Repete uma vez por ano':'Lançamento fixo mensal'}. Aplicar a:</p>${seg('sc','Aplicar a',[['sc1','1','Só este'],['sc2','2','Este e os próximos']],'1')}</div>`:''}
  <label class="ck" id="paidL"><input type="checkbox" id="paid" ${(o?o.paid:p!=='f'&&d<=today())?'checked':''} data-t="${t||p==='f'?1:''}"><span id="paidT">Já pago</span></label>
  <details id="mop" ${t&&(t.rep||t.note||o.val<0)?'open':''}><summary>Mais opções${ic('d','cv1')}</summary>${t?'':`<label class="li" ${p==='f'?'hidden':''}>Repetição<select id="rep"><option value="">Não repete</option><option value="m" ${p==='f'?'selected':''}>Fixo, todo mês</option><option value="p">Parcelado</option></select></label>
  <div id="pB"><label class="li">Total de parcelas<input id="of" type="number" inputmode="numeric" min="2" max="480" value="2"></label><label class="li">Começa na parcela<input id="k0" type="number" inputmode="numeric" min="1" max="480" value="1"></label></div>`}
  <div id="duL" class="dul" data-n="${t&&!t.rep?1:''}" hidden><label class="li">Dia do recebimento<select id="du"><option value="">Em uma data (escolha abaixo)</option>${[1,2,3,4,5,6,7,8,9,10,-1].map(n=>opt(n,n<0?'Último dia útil, todo mês':n+'º dia útil, todo mês',t?.du||'')).join('')}</select></label>
  <div id="dusL"><label class="ck"><input type="checkbox" id="dus" ${t?.dus?'checked':''}><span>Contar sábado como dia útil<small>Se cair no sábado, vale a sexta.</small></span></label><p class="hint" id="duH" role="status"></p></div></div>
  ${(f=>`<div id="durL" data-ok="${t&&(t.rep!=='m'||t.cad||t.end&&!f)?'':1}" hidden><label class="li">Até quando<select id="dur"><option value="">Sem fim, repete todo mês</option><option value="n" ${f?'selected':''}>Tem fim</option></select></label>
  <div id="durB" hidden><div class="f2"><label>Quantas faltam<input id="dn" type="number" inputmode="numeric" min="1" max="600" autocomplete="off" placeholder="Ex.: 48" value="${f?num(t.end)-num(o.key)+1:''}"><small class="hint">Contando com esta</small></label><label>Valor da última<span class="vi"><em>R$</em><input id="dv" inputmode="decimal" autocomplete="off" placeholder="0,00" value="${f&&t.dec?campo(t.dec.v):''}"></span><small class="hint">Só se a parcela for caindo</small></label></div><p class="hint" id="durH" role="status"></p></div></div>`)(!!t&&temFim(t))}
  <label class="ck" id="estL" data-r="${t?.rep||''}" hidden><input type="checkbox" id="est" ${t?.est?'checked':''}><span>Valor estimado<small>Para conta que varia, como energia. No vencimento, o Finvisto pede o valor certo, e os próximos meses seguem a média dos 3 últimos pagamentos.</small></span></label>
  <label class="li">Observação<input id="note" maxlength="120" autocomplete="off" placeholder="Opcional" value="${esc(o?.note)}"></label>
  <label class="ck" id="negL"><input type="checkbox" id="neg" ${o?.val<0?'checked':''}>É estorno ou abatimento</label>
  </details>${o&&o.type==='d'&&!o.card&&(late(o)||o.extra)?jurosBox(0,o.extra?t.ac[o.key]:null,!o.paid):''}${fixo(t||{})?`<button type="button" class="lk" data-a="hist" data-id="${esc(t.id)}" data-m="${esc(m)}">${ic('bars')}Ver histórico de preço</button>`:''}${t||p==='f'?'':quickBar(p)}${t?foot(true):foot().replace('>Salvar<','>Adicionar lançamento<')}`},
acc({id}){const a=S.acc[id];return`${head((a?'Editar':'Nova')+' conta')}<label>Nome<input id="name" maxlength="60" value="${esc(a?.name)}" placeholder="Banco ou carteira"></label>${money('Saldo atual',a?campo(bal(a)):'0,00','')}<p class="hint">Digite só os números, a vírgula entra sozinha. Use o sinal de menos se estiver negativo.</p>${foot(!!a)}`},
card({id}){const c=S.card[id];return`${head((c?'Editar':'Novo')+' cartão')}<label>Nome<input id="name" maxlength="60" value="${esc(c?.name)}" placeholder="Apelido do cartão"></label><div class="f2"><label>Dia do fechamento<input id="close" type="number" inputmode="numeric" min="1" max="31" value="${esc(c?.close||'')}"></label><label>Dia do vencimento<input id="due" type="number" inputmode="numeric" min="1" max="31" value="${esc(c?.due||'')}"></label></div>${money('Limite (opcional)',c?.limit?campo(c.limit):'')}<label class="ck"><input type="checkbox" id="fav" ${c?.fav?'checked':''}><span>Cartão favorito<small>Aparece primeiro na lista. Só um por vez.</small></span></label>${visuais(c)}${c?'<p class="hint">Mudar o fechamento vale para as próximas compras.</p>':''}${foot(!!c)}`},
cat({id,t}){const c=allCats()[id];return`${head((c?'Editar':'Nova')+' categoria')}${c?'':seg('type','Tipo',[['tyd','d','Despesa'],['tyr','r','Receita']],t==='r'?'r':'d')}<div class="f2" style="grid-template-columns:78px 1fr"><div class="fl">Emoji${emBt(c?emoOf(id):'','emoji','')}</div><label>Nome<input id="name" maxlength="60" value="${esc(c?.name)}"></label></div><div class="fl">Subcategorias<p class="hint">Toque no quadrinho para escolher o emoji. Sem um próprio, vale o da categoria.</p><div id="subl">${(c?.subs||[]).map(b=>subLin(b,subEmo(id,b))).join('')}</div>${btn('subadd',ic('plus')+'Adicionar subcategoria','btn')}</div>${foot(!!c)}`},
bud({id}){const b=budget(id,ym);return`${head('Limite para '+esc(allCats()[id].name))}${money('Valor por mês',b?campo(b):'')}<p class="hint">Vale de ${mLow(ym)} em diante. Use 0 para remover.</p>${foot()}`},
inv({c,m}){const T=invTotal(c,m),pg=invPago(c,m),f=T-pg;return`${head('Pagar fatura de '+mLow(m))}<div><p class="hint">${esc(S.card[c]?.name)}${pg?`. Já pagou ${fmt(pg)} de ${fmt(T)}`:''}</p><div class="big">${big(f)}</div></div>${money('Quanto pagou',campo(Math.max(0,f)))}<p class="hint">Se pagou só uma parte, mude o valor. O resto continua em aberto.</p>${S.card[c]&&dueDate(S.card[c],m)<today()?'<p class="hint">Pagou com atraso? Os juros e a multa costumam vir na próxima fatura. Lance lá quando chegarem.</p>':''}<div class="f2"><label>Dia do pagamento<input id="pon" type="date" max="${today()}" value="${today()}"></label><label>Conta usada<select id="acc"><option value="">Sem conta</option>${accOpts(S.card[c]?.name)}</select></label></div>${foot().replace('>Salvar<','>Confirmar pagamento<')}`},
cv({id,m}){const o=occ(S.tx[id],m),r=o.type==='r',n=days(today(),o.date);return`${head('Valor certo de '+esc(o.desc))}<p class="hint">Estimado em ${fmt(o.val)}${estT(o)&&usaMed(o)&&mediaE(S.tx[id],o.key).n?` (${estT(o).slice(3)})`:''}, ${r?'previsto para':'vence'} ${n===0?'hoje':n===1?'amanhã':dl(o.date)}. ${usaMed(o)?'Os próximos meses seguem a média do que você paga.':`A mudança vale só para ${mLow(o.key)}.`}</p>${money(r?'Quanto entrou':'Quanto veio na conta',campo(o.val))}${o.card?`<p class="hint">Vai na fatura do ${esc(cardName(S.card[o.card]))}.</p>`:`${o.acc?'':`<label>${r?'Caiu em qual conta?':'Saiu de qual conta?'}<select id="acc">${accOpts('')}<option value="">Nenhuma, não mexer no saldo</option></select></label>`}<label class="ck"><input type="checkbox" id="paid" ${n<=0?'checked':''}>${r?'Já recebi':'Já paguei'}</label>${late(o)&&!r?jurosBox(0,null,0):''}`}${foot().replace('>Salvar<','>Confirmar<')}`},
pg({id,m}){const o=occ(S.tx[id],m),r=o.type==='r',at=late(o)&&o.type==='d'&&o.val>0,pede=!o.acc&&live('acc').length;return`${head((r?'Receber ':'Pagar ')+esc(o.desc))}<div class="big">${big(o.val)}</div>${at?`<p class="hint">Venceu em ${dm(o.date)}. Se pagou juros ou multa, informe aqui. Se não, é só confirmar.</p>${jurosBox(o.val,null,0)}`:''}${pede?`<label>${r?'Caiu em qual conta?':'Saiu de qual conta?'}<select id="acc">${accOpts('')}<option value="">Nenhuma, não mexer no saldo</option></select></label>${o.rep?'<p class="hint">Os próximos meses já ficam com essa conta.</p>':''}`:''}${foot().replace('>Salvar<','>Confirmar<')}`}
,dx({id,m}){const t=S.tx[id],o=t&&occ(t,m),p=t?.rep==='p',k=o?.key||m,op=(i,v,n,d)=>`<label class="ck"><input type="radio" name="sc" id="${i}" value="${v}"><span>${n}<small>${d}</small></span></label>`;
  return`${head('Excluir '+esc(t?.desc))}<p class="hint">${fmt(o?.val||0)}, ${p?'parcela '+esc(o?.lbl):t?.cad?'repete uma vez por ano':'repete todo mês'}. O que você quer excluir?</p><div class="dxo" role="radiogroup" aria-label="O que excluir">${op('sc1','1',p?'Só esta parcela':'Só '+mLow(k),p?'As outras continuam.':'Nos outros meses continua igual.')}${op('sc2','2',p?'Esta e as próximas parcelas':'A recorrência, de '+mLow(k)+' em diante',p?'As anteriores ficam no histórico.':'Para de repetir. Os meses anteriores ficam no histórico.')}${o?.i||t?.prev?op('sc3','3',p?'Todas as parcelas':'Tudo, inclusive os meses passados','Apaga o histórico e muda saldos e totais antigos.'):''}</div><p id="err" role="alert" hidden></p><div class="fa"><button type="button" class="btn" data-a="close">Cancelar</button><button type="button" class="btn d" data-a="del">Excluir</button></div>`},
inve({id}){const x=S.inve[id];return`${head((x?'Atualizar':'Novo')+' investimento')}<label>Nome<input id="name" maxlength="60" autocomplete="off" value="${esc(x?.name)}" placeholder="Tesouro Selic, CDB, fundo"></label><label>Instituição (opcional)<input id="inst" maxlength="60" autocomplete="off" value="${esc(x?.inst)}" placeholder="Banco ou corretora"></label>${money('Valor atual',x?campo(x.val||0):'')}
  <div class="f2"><label>Aporte mensal (opcional)<span class="vi"><em>R$</em><input id="ap" inputmode="decimal" autocomplete="off" placeholder="0,00" value="${x?.ap?campo(x.ap):''}"></span></label><label>Rendimento (opcional)<input id="rend" maxlength="40" autocomplete="off" value="${esc(x?.rend)}" placeholder="102% do CDI"></label></div>${cores(x?corDe(x):1)}<p class="hint">Não entra no saldo, nas despesas nem nas previsões. O valor só muda quando você atualiza.</p>${foot(!!x)}`}
};
const CORES=[['Verde-água',3],['Azul',1],['Roxo',7],['Rosa',5],['Laranja',2],['Amarelo',4],['Verde',6],['Vermelho',8]], EMOS=['🎯','🛟','✈️','💻','🚗','🏡','🎓','🎁','🏖️','🚲'];
const cores=on=>`<div class="fl">Cor<div class="eg" role="radiogroup" aria-label="Cor">${CORES.map(([n,c])=>`<label title="${n}"><input type="radio" name="cor" id="cor${c}" value="${c}" ${c===on?'checked':''} aria-label="${n}"><span><i style="${cv(c)}"></i></span></label>`).join('')}</div></div>`;

/* ---------- cofrinhos ----------
   Coleções próprias: goal (uma por meta) e gmov (um documento por depósito ou retirada). O cofrinho é uma
   reserva dentro das contas: não mexe em saldo, despesas nem previsão, só é descontado do valor por dia.
   inve guarda os investimentos, fora de qualquer conta. Se uma destas coleções falhar, o resto segue funcionando. */
const XCOLS=['goal','gmov','inve'];XCOLS.forEach(c=>S[c]={});
const xgot=new Set,xerr=new Set;
const xbad=(...c)=>c.some(k=>xerr.has(k)),xpr=(...c)=>c.every(k=>xgot.has(k)&&!xerr.has(k)),xok=()=>xpr('goal','gmov'),iok=()=>xpr('inve');
const movsOf=id=>Object.values(S.gmov).filter(m=>m.goal===id).sort((a,b)=>a.on<b.on?1:a.on>b.on?-1:a.id<b.id?1:-1);
const savedIn=id=>sum(movsOf(id),m=>m.val||0);
const savedAll=()=>sum(live('goal'),g=>savedIn(g.id));
const monthYear=m=>mLow(m)+' de '+m.slice(0,4);
function goalPlan(g){ // quanto falta e quanto guardar por mês até o prazo
  const saved=savedIn(g.id),left=Math.max(0,(g.target||0)-saved),td=today();
  if(!left)return{saved,left,txt:'Meta alcançada.'};
  if(!g.due)return{saved,left,txt:`Faltam ${fmt(left)}. Sem prazo definido.`};
  if(g.due<td)return{saved,left,late:1,txt:`O prazo passou em ${dm(g.due)}/${g.due.slice(0,4)}. Faltam ${fmt(left)}.`};
  const n=Math.max(1,num(ymOf(g.due))-num(ymOf(td))),per=Math.ceil(left/n);
  return{saved,left,per,n,txt:n===1?`Faltam ${fmt(left)} até ${dm(g.due)}/${g.due.slice(0,4)}.`:`Guarde ${fmt(per)} por mês, durante ${n} meses, até ${monthYear(ymOf(g.due))}.`}}

/* ---------- quanto posso gastar por dia ---------- */
/* Até a véspera do próximo recebimento principal (o maior dos próximos 40 dias); sem nenhum, até o fim do mês. O valor por dia
   é o maior que não deixa a conta negativa em nenhum dia do caminho, nem com o que vence no mês seguinte ao recebimento.
   O que devia ter entrado até hoje e não entrou fica de fora. */
function perDay(){
  const td=today(),saved=savedAll(),pe=pend(addM(ymOf(td),3)).filter(o=>sgn(o)),falta=o=>o.type==='r'&&o.date<=td,atr=sum(pe.filter(falta),o=>o.val),L=pe.filter(o=>!falta(o));
  const R=L.filter(o=>o.type==='r'&&o.date<=addD(td,40)).reduce((a,b)=>!a||b.val>a.val?b:a,null),H=R?addD(R.date,-1):dateIn(ymOf(td),31),days_=days(td,H)+1,fim=R?addD(R.date,30):H;
  const E={};for(const o of L)(E[o.date<td?td:o.date]??=[]).push(o);
  let c=sum(live('acc'),bal)-saved,q=null,pior=null,cul=null;
  for(let d=td,k=1;d<=fim;d=addD(d,1),k++){for(const o of E[d]||[]){c+=sgn(o);if(sgn(o)<0&&(!cul||cul.d!==d||o.val>cul.o.val))cul={d,o}}
    const x={d,c,n:Math.min(k,days_),o:cul?.o};if(!q||c/x.n<q.c/q.n)q=x;if(!pior||c<pior.c)pior=x}
  const b=q.c>0?q:pior;return{days:days_,H,R,saved,atr,b,L:L.filter(o=>o.date<=b.d),free:b.c,v:b.c>0?Math.floor(b.c/b.n):0}}
function porDia(p){ // destaque da Previsão: quanto dá para gastar por dia ou, sem folga, quanto falta, quando e por quê
  if(p.free>0)return`<div class="pvd"><span class="lb">Livre por dia</span>${fitB(p.v,'grn')}<small>${p.R?`Até ${dm(p.H)}, véspera de ${esc(p.R.desc)}`:'Até o fim do mês'}</small></div>`;
  const{b,saved}=p,cofre=saved>0&&b.c+saved>=0,onde=b.o?`Em ${dm(b.d)}, depois de pagar ${esc(b.o.desc)}`:'As contas já estão sem saldo';
  return`<div class="pvd no"><span class="lb">${b.c?'Faltam':'Nada livre para gastar'}</span>${b.c?fitB(-b.c,'red'):''}<small>${cofre?`${b.o?onde:'Hoje'}, para não mexer nos ${fmt(saved)} dos cofrinhos.`:onde+'.'}${p.atr?` ${fmt(p.atr)} a receber até hoje só contam quando você marcar como recebido.`:p.R?'':' Nenhum recebimento lançado para os próximos dias.'}</small>${p.R||p.atr?'':btn('new','Lançar recebimento','btn pri','data-p="r"')}</div>`}
function perDayText(p){ // a conta aberta: saldo, o que entra e o que sai até o dia que limita, do maior para o menor; cada linha abre o lançamento
  const{b,saved}=p,por=k=>p.L.filter(o=>o.type===k).sort((x,y)=>y.val-x.val),R=por('r'),G=por('d'),s=l=>sum(l,o=>o.val),ate=dm(b.d);
  const li=(n,v,c='')=>`<div class="ctl ${c}"><span>${n}</span><b>${v}</b></div>`,it=l=>l.map(o=>`<button type="button" class="ctl it" data-a="${o.inv?'fat':'edit'}" ${dat(o)}><span>${esc(o.desc)}<small>${dm(o.date)}${o.date<today()?', em atraso':''}</small></span><b>${o.est?'≈ ':''}${fmt(o.val)}</b></button>`).join('');
  return`<div class="cta">${li('Saldo hoje',fmt(p.b.c-s(R)+s(G)+saved),'tt')}${saved?li('Guardado nos cofrinhos',fmt(-saved),'tt'):''}
    ${li(`Entra até ${ate}`,'+ '+fmt(s(R)),'tt grn')}${it(R)}${li(`Sai até ${ate}`,'− '+fmt(s(G)),'tt red')}${it(G)}
    ${li(b.c<0?'Faltam':'Sobram',fmt(Math.abs(b.c)),'tt fim')}${b.c>0?li(b.n===1?'Para gastar hoje':`Por dia, até ${dm(b.d<p.H?b.d:p.H)} (${b.n} dias)`,fmt(p.v),'tt'):''}</div>${p.atr?`<p class="cap">${fmt(p.atr)} a receber até hoje só entra na conta quando você marcar como recebido.</p>`:''}${p.R?'':'<p class="cap">Lance seu próximo recebimento para a conta passar do fim do mês.</p>'}${xbad('goal','gmov')?'<p class="cap">Os cofrinhos não carregaram e não foram descontados.</p>':''}`}

/* ---------- parcelas futuras ---------- */
function installments(){
  const cur=ymOf(today()),months=[...Array(12).keys()].map(k=>[addM(cur,k),0]),list=[];let after=0;
  for(const t of Object.values(S.tx)){if(t.rep!=='p'||t.type!=='d')continue;
    const base=t.card?t.im:ymOf(t.date);let left=0,n=0,end='',late=0;
    for(let i=0;i<t.n;i++){const o=occ(t,addM(base,i));if(!o||o.paid)continue;
      left+=o.val;n++;end=o.m;const k=num(o.m)-num(cur);if(k<0)late++;
      if(k<12)months[Math.max(0,k)][1]+=o.val;else after+=o.val}
    if(n)list.push({t,left,n,end,late})}
  list.sort((a,b)=>a.end<b.end?-1:a.end>b.end?1:b.left-a.left);
  return{months,after,list,total:sum(list,x=>x.left)}}

/* ---------- lembretes ----------
   Ficam em bud/_avisos: l ({id: {t texto, r repetição s/m/u, wd dia da semana, dia do mês, d data, imp abre a importação, de início,
   ok último dia feito}}), imp (dia da última importação de fatura) e card (cartão dela). */
const SEMN=['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'],lemD=()=>S.bud._avisos||{id:'_avisos',m:{}},wdOf=d=>new Date(d+'T12:00').getDay();
function lemDatas(x,a,b){ // dias em que o lembrete cai, de a até b
  const L=[];if(a<x.de)a=x.de;if(x.r==='u')return x.d>=a&&x.d<=b?[x.d]:L;
  if(x.r==='s')for(let d=addD(a,(x.wd-wdOf(a)+7)%7);d<=b;d=addD(d,7))L.push(d);
  else for(let m=ymOf(a);m<=ymOf(b);m=addM(m,1)){const d=dateIn(m,x.dia);if(d>=a&&d<=b)L.push(d)}
  return L}
// o de importar também conta como feito se uma fatura entrou no dia, depois ou na véspera
const lemFeito=(x,d)=>x.ok>=d||!!x.imp&&lemD().imp>=addD(d,-1);
const lemHoje=()=>{const td=today();return Object.entries(lemD().l||{}).map(([id,x])=>({id,x,d:lemDatas(x,addD(td,x.r==='u'?-30:-3),td).at(-1)})).filter(o=>o.d&&!lemFeito(o.x,o.d))};
const lemLista=()=>{const td=today();return Object.entries(lemD().l||{}).flatMap(([id,x])=>lemDatas(x,td,addD(td,62)).filter(d=>!lemFeito(x,d)).map(d=>({k:id+'|'+d,d,t:x.t,l:1,v:x.imp?'importar':''})))};
const lemQd=x=>x.r==='s'?(x.wd%6?'Toda ':'Todo ')+SEMN[x.wd].toLowerCase():x.r==='m'?`Todo dia ${x.dia}`:dl(x.d);
const lemCard=()=>{const l=lemHoje(),td=today();return l.length?`<section class="sec alr" id="lem">${hd(l.length>1?'Lembretes':'Lembrete')}<div class="lst">${l.map(({id,x,d})=>`<div class="ro lm"><span class="x"><strong>${esc(x.t)}</strong><small>${d===td?'Hoje':d===addD(td,-1)?'Desde ontem':'Desde '+dl(d)}</small></span>${x.imp?btn('lemimp','Importar','btn pri'):''}${btn('lemok','Feito','btn',`data-id="${esc(id)}" data-v="${d}" aria-label="Marcar como feito: ${esc(x.t)}"`)}</div>`).join('')}</div></section>`:''};
const FATURA={t:'Importar a fatura da semana',r:'s',wd:5,imp:true};
function avisosView(){
  const l=Object.entries(lemD().l||{}),td=today(),on=window.avisosOn?.();
  return`<section class="sec">${hd('Lembretes','Valem em todos os seus aparelhos',l.length?btn('lem',ic('plus')+'Novo','lk'):'')}${l.length?`<div class="lst">${l.map(([id,x])=>{const p=lemDatas(x,td,addD(td,370)).find(d=>!lemFeito(x,d));return`<div class="ro"><button type="button" class="nm x" data-a="lem" data-id="${esc(id)}"><span class="x"><strong>${esc(x.t)}</strong><small>${lemQd(x)}${x.r==='u'?'':p?`, próximo em ${dm(p)}`:''}</small></span>${ic('r')}</button></div>`}).join('')}</div>`:''}
  ${l.some(([,x])=>x.imp)?'':`<div class="ro lm"><span class="x"><strong>Toda sexta, importar a fatura</strong><small>Se você já importou no dia ou na véspera, o aviso não aparece</small></span>${btn('lemfat','Ativar','btn pri')}</div>`}
  <div class="ro lm"><span class="x"><strong>Toda segunda, resumo da semana</strong><small>${lemD().sem!==0?'Avisa de manhã e abre o resumo':'O resumo continua aqui em Avisos'}</small></span>${btn('semav',lemD().sem!==0?'Desativar':'Ativar','btn','aria-label="Aviso do resumo da semana"')}</div>
  ${l.length?'':`<div class="acts top">${btn('lem',ic('plus')+'Criar outro lembrete','btn')}</div>`}<p class="cap">${on?'Chegam no celular pela manhã e ficam no Início até você marcar como feito.':'Os avisos do celular estão desligados neste aparelho. Por enquanto, os lembretes aparecem só no Início.'}</p></section>`+(window.avisosTela?.()||'')}
function lemSync(){if(form?.kind!=='lem')return;const r=$('lrp').value;for(const[i,k]of[['lwd','s'],['ldi','m'],['ldt','u']])$(i).closest('label').hidden=r!==k}
document.addEventListener('change',e=>{if(e.target.id==='lrp')lemSync()});
// preço fixo com valor mudado: a escolha entre este mês e os próximos precisa ser da pessoa
document.addEventListener('input',e=>{if(e.target.id!=='v'||form?.kind!=='tx'||form.sc||!$('scB'))return;const t=S.tx[form.a.id],o=t&&occ(t,form.a.m);if(!o||t.rep!=='m'||$('est').checked)return;
  const mudou=Math.abs(parse($('v').value))!==Math.abs(o.val-o.extra);$('sc1').checked=!mudou;$('sc2').checked=false;$('scH').textContent=mudou?'O valor mudou. Vale para:':t.cad?'Repete uma vez por ano. Aplicar a:':'Lançamento fixo mensal. Aplicar a:'});
document.addEventListener('change',e=>{if(form&&(e.target.name==='sc'||/^(est|dus?|dur|dn|dv)$/.test(e.target.id)))form.sc=1});
// aviso tocado no celular ou atalho do ícone (manifesto, em build.py): a importação abre no último cartão usado. Nada passa por cima de um formulário aberto
let abrir=new URLSearchParams(location.search).get('abre')||'';if(abrir)history.replaceState(history.state,'',location.pathname);
function abreImp(){if($('dlg').open||imp?.busy)return;const c=lemD().card,id=S.card[c]&&!S.card[c].off?c:live('card')[0]?.id;if(id){if(!(imp?.fat&&imp.list&&imp.dest==='c:'+id))imp={dest:'c:'+id,fat:1};imp.ver=invMonth(today(),S.card[id])}view='importar';go()}
const abreJa=()=>{if(abrir&&loaded){const v=abrir;abrir='';if(v==='importar')return abreImp();if($('dlg').open||$('mais').open||imp?.busy)return;if(v==='assin'){view='assin';go()}else if(v==='edu'||v==='von'){edt=v==='von'?'von':'lim';view='edu';go()}else if(v==='semana'){semN=0;view='semana';go()}else if(v==='novo')open('tx');else if(v==='voz')voz()}};
navigator.serviceWorker?.addEventListener('message',e=>{if(e.data?.abre){abrir=e.data.abre;abreJa()}});

/* ---------- férias, 13º e PLR ----------
   Tudo fica em bud/_trab: per (dados de trabalho), pl (planos) e sl (salários que as férias diminuíram, com o valor de antes).
   Cada parcela vira um recebimento estimado, de id fixo. Mudou um plano: tudo é recalculado e regravado junto, menos o que já foi
   recebido, confirmado ou editado à mão. Valores em centavos.
   Tabelas de 2026: INSS da Portaria MPS/MF 13/2026; imposto mensal com a redução da Lei 15.270/2025, que usa o rendimento bruto;
   PLR com a tabela anual da Lei 10.101. Para outro ano, acrescente uma linha em TAB: vale a do ano ou a última anterior. */
const TAB={2026:{inss:[[162100,.075],[290284,.09],[435427,.12],[847555,.14]],ir:[[242880,0,0],[282665,.075,18216],[375105,.15,39416],[466468,.225,67549],[1/0,.275,90873]],dep:18959,simp:60720,red:[500000,735000,97862,.133145],
  plr:[[821440,0,0],[992228,.075,61608],[1316700,.15,136035],[1638038,.225,234785],[1/0,.275,316658]]}};
const tab=y=>TAB[Object.keys(TAB).filter(k=>+k<=+y).pop()]||TAB[2026],faixa=(l,b)=>{const[,a,d]=l.find(x=>b<=x[0]);return Math.max(0,b*a-d)};
function inssDe(b,y){let s=0,de=0;for(const[ate,a]of tab(y).inss){if(b>de)s+=(Math.min(b,ate)-de)*a;de=ate}return Math.round(s)}
// simp: aceita o desconto simplificado no lugar de INSS e dependentes (salário e férias). No 13º fica de fora
function irDe(b,inss,dep,y,simp){
  const T=tab(y),[ate,fim,k,q]=T.red;if(b<=ate)return 0;const i=faixa(T.ir,b-Math.max(inss+dep*T.dep,simp?T.simp:0));return Math.round(Math.max(0,i-(b<=fim?k-q*b:0)))}
const liqSal=(b,dep,y)=>{const i=inssDe(b,y);return b-i-irDe(b,i,dep,y,1)};
// dia útil igual ou anterior
const utilAte=d=>{while([0,6].includes(new Date(d+'T12:00').getDay())||feriados(+d.slice(0,4)).has(d))d=addD(d,-1);return d};
/* Férias: dias de descanso com 1/3 (com INSS e imposto, à parte do salário) e dias vendidos com 1/3 (sem desconto). O salário dos
   dias de descanso já veio nas férias: red diz quanto cai o pagamento de cada mês. Mês de 30 dias, como na folha. */
function calcFerias(p,per){
  const y=p.ini.slice(0,4),g={};for(let i=0;i<p.dias;i++){const m=ymOf(addD(p.ini,i));g[m]=(g[m]||0)+1}
  let F=0,I=0;const red={};
  for(const m in g){const n=g[m]>=dim(m)?30:Math.min(30,g[m]),f=per.sal*g[m]/30*4/3,w=per.sal*(30-n)/30,i=inssDe(f,y),iw=Math.max(0,inssDe(w+f,y)-i);F+=f;I+=i;
    const pm=per.seg?addM(m,1):m;red[pm]=(red[pm]||0)+Math.round(liqSal(per.sal,per.dep,y)-(w-iw-irDe(w,iw,per.dep,y,1)))}
  const ir=irDe(F,I,per.dep,y,1),ven=per.sal*(p.ven||0)/30*4/3,sal=per.sal*p.dias/30,R=Math.round;
  return{red,date:p.pg||utilAte(addD(p.ini,-2)),val:R(F-I-ir+ven),det:[[`${p.dias} dias de férias`,R(sal)],['1/3 a mais',R(F-sal)],...(p.ven?[[`${p.ven} dias vendidos, com 1/3`,R(ven)]]:[]),['INSS',-I],['Imposto de renda',-ir]]}}
function calcTrab(D){ // parcelas (L) e quanto cada salário diminui (red)
  const per=D.per,L=[],red={},P=Object.entries(D.pl||{}),R=Math.round;if(!per?.sal)return{L,red};
  for(const[pid,p]of P)if(p.t==='fer'){const c=calcFerias(p,per);L.push({pid,k:'f',date:c.date,val:c.val,det:c.det,desc:'Férias',cat:'ferias'});for(const m in c.red)red[m]=(red[m]||0)+c.red[m]}
  for(const[pid,p]of P)if(p.t==='dec'){
    const b=R(per.sal*p.meses/12),i=inssDe(b,p.ano),ir=irDe(b,i,per.dep,p.ano),m1=R(b/2),fer=p.modo==='fer'&&L.find(x=>x.pid===p.fer);
    if(p.modo==='uma')L.push({pid,k:'u',date:p.d1,val:b-i-ir,desc:'13º salário',cat:'decimo',det:[['13º bruto',b],['INSS',-i],['Imposto de renda',-ir]]});
    else L.push({pid,k:'1',date:fer?fer.date:p.d1,val:m1,desc:'13º salário, 1ª parcela',cat:'decimo',det:[[fer?'Metade do 13º, junto das férias':'Metade do 13º, sem descontos',m1]]},{pid,k:'2',date:p.d2,val:b-m1-i-ir,desc:'13º salário, 2ª parcela',cat:'decimo',det:[['Outra metade',b-m1],['INSS sobre o 13º inteiro',-i],['Imposto sobre o 13º inteiro',-ir]]})}
  // PLR: o imposto é sobre tudo o que foi recebido no ano, menos o que já foi retido
  const Q=P.filter(([,p])=>p.t==='plr').flatMap(([pid,p])=>{const b=p.un==='s'?R(per.sal*p.qtd):p.val,a=p.n===2?R(b*p.pct/100):b;return[{pid,k:'1',date:p.d1,b:a},...(p.n===2?[{pid,k:'2',date:p.d2,b:b-a}]:[])].map(x=>({...x,n:p.n}))}).sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:0),ac={};
  for(const x of Q){const y=x.date.slice(0,4),c=ac[y]||={b:0,i:0},t=R(faixa(tab(y).plr,c.b+x.b)),i=Math.max(0,t-c.i);L.push({pid:x.pid,k:x.k,date:x.date,val:x.b-i,desc:'PLR'+(x.n===2?`, ${x.k}ª parcela`:''),cat:'plr',det:[['PLR bruta',x.b],[c.b?'Imposto, somando o que já veio no ano':'Imposto de renda',-i]]});c.b+=x.b;c.i+=i}
  return{L,red}}
const trab=()=>S.bud._trab||{id:'_trab',m:{}},cltId=x=>`clt-${x.pid}-${x.k}`,naMao=t=>!!t.paid||!!t.vs||!t.est||t.auto!==t.val;
const salEm=m=>Object.values(S.tx).filter(t=>t.type==='r'&&t.rep==='m'&&t.cat==='salario').map(t=>occ(t,m)).filter(Boolean).sort((a,b)=>b.val-a.val)[0];
function trabOps(D){ // do que está gravado para o que o plano D pede
  const td=today(),{L,red}=calcTrab(D),ops=[],quer=new Set,W={},old=S.bud._trab?.sl||{},sl={};
  for(const x of L){const id=cltId(x),t=S.tx[id];quer.add(id);if(t?naMao(t):x.date<td)continue;const n={id,type:'r',date:x.date,val:Math.max(0,x.val),auto:Math.max(0,x.val),desc:x.desc,cat:x.cat,sub:'',acc:S.acc[D.per.acc]&&!S.acc[D.per.acc].off?D.per.acc:'',paid:false,est:true,clt:x.pid};if(!t||['date','val','acc','desc'].some(k=>t[k]!==n[k]))ops.push(['tx',id,{...t,...n}])}
  for(const t of Object.values(S.tx))if(t.clt&&!quer.has(t.id)&&!naMao(t))ops.push(['tx',t.id,null]);
  const poe=(id,m,v)=>{const t=W[id]||S.tx[id],vs={...t.vs};if(v===null)delete vs[m];else vs[m]=v;W[id]={...t,vs}},foi=new Set;
  for(const m in red){const o=salEm(m);if(!o)continue;const t=S.tx[o.id],k=o.id+'|'+o.key,q=old[k],at=t.vs?.[o.key];
    if(o.paid||o.date<td){if(q){sl[k]=q;foi.add(k)}continue}if(q&&at!==q.para){foi.add(k);continue} // a pessoa mudou o valor: fica o dela
    const g=q||Object.entries(old).find(([z,v])=>z.endsWith('|'+o.key)&&v.para===at)?.[1],de=g?g.de:at??null,para=Math.max(0,(de??t.val)-red[m]);sl[k]={de,para};foi.add(k);if(at!==para)poe(o.id,o.key,para)}
  for(const k in old)if(!foi.has(k)){const[id,m]=k.split('|'),t=S.tx[id];if(t&&t.vs?.[m]===old[k].para&&t.ov?.[m]!=='p')poe(id,m,old[k].de)}
  return[['bud','_trab',{...D,id:'_trab',m:{},sl}],...ops,...Object.entries(W).map(([id,d])=>['tx',id,d])]}
const semTab=y=>+y>Math.max(...Object.keys(TAB));
const MODO={dois:'Duas parcelas',uma:'Uma vez só',fer:'1ª junto das férias'},plNome=p=>p.t==='fer'?`Férias de ${dmy(p.ini)}`:p.t==='dec'?`13º de ${p.ano}`:`PLR de ${p.d1.slice(0,4)}`;
function trabTela(){
  const D=trab(),per=D.per,td=today(),dados=btn('tdad',per?'Mudar':'Informar meus dados',per?'lk':'btn pri');
  if(!per)return`<section class="sec">${vaz('wal','Informe seu salário bruto e o Finvisto calcula o líquido das férias, do 13º e da PLR, e já coloca na previsão.',dados)}</section>`;
  const{L,red}=calcTrab(D),val=x=>{const t=S.tx[cltId(x)];return t?valM(t,ymOf(t.date)):x.val},P=Object.entries(D.pl||{}).sort((a,b)=>(L.find(x=>x.pid===a[0])?.date||'')<(L.find(x=>x.pid===b[0])?.date||'')?-1:1),fut=L.filter(x=>S.tx[cltId(x)]&&!S.tx[cltId(x)].paid);
  const y0=+td.slice(0,4),so=salEm(addM(ymOf(td),1)),q=so&&D.sl?.[so.id+'|'+so.key],no=so&&(q?q.de??S.tx[so.id].val:so.val),li=liqSal(per.sal,per.dep,y0)-(per.desc||0),outros=so?Object.values(S.tx).filter(t=>t.type==='r'&&t.rep==='m'&&t.cat==='salario'&&t.id!==so.id).map(t=>occ(t,addM(ymOf(td),1))).filter(Boolean):[],nt=no+sum(outros,o=>o.val),
    longe=no&&Math.min(Math.abs(no-li),Math.abs(nt-li))>no*.05; // o salário pode vir em dois pagamentos, com adiantamento
  const parc=x=>{const t=S.tx[cltId(x)];return`<div class="ro">${cem(x.cat)}<span class="x"><strong>${esc(x.desc)}</strong><small>${dl(t?.date||x.date)}${t?t.paid?', recebido':naMao(t)?', valor confirmado por você':', estimado':', já passou e não foi lançado'}</small></span><b class="${t?'grn':'mut'}">${fmt(val(x))}</b></div>`};
  return`${fut.length?bx([['Ainda vai entrar',sum(fut,val),'grn',pl(fut.length,'recebimento','recebimentos')]]):''}
  ${P.map(([pid,p])=>{const l=L.filter(x=>x.pid===pid),c=p.t==='fer'?calcFerias(p,per):null;return`<section class="sec tb">${hd(plNome(p),p.t==='fer'?`${p.dias} dias de descanso${p.ven?` e ${p.ven} vendidos`:''}, volta em ${dmy(addD(p.ini,p.dias))}`:p.t==='dec'?MODO[p.modo]+(p.meses<12?`, ${pl(p.meses,'mês','meses')} no ano`:''):p.n===2?'Duas parcelas':'Uma parcela',btn('tpl','Editar','lk',`data-id="${esc(pid)}"`))}<div class="lst">${l.map(parc).join('')}</div>
    ${c?Object.keys(c.red).map(m=>{const o=salEm(m),r=o&&D.sl?.[o.id+'|'+o.key];return r?`<p class="cap tr">O salário de ${dm(o.date)} vem menor: de ${fmt(r.de??S.tx[o.id].val)} para ${fmt(o.val)}, porque esses dias já foram pagos nas férias.</p>`:o?'':`<p class="cap tr">O salário de ${mLow(m)} vem menor, mas não achei um salário fixo lançado para ajustar.</p>`}).join(''):''}
    <details data-k="t-${esc(pid)}"><summary>${ic('d','cv1')}Como calculei</summary>${l.map(x=>`${l.length>1?`<h3>${esc(x.desc)}</h3>`:''}<div class="ac2">${x.det.map(([n,v])=>`<div><span>${esc(n)}</span><b>${v<0?'−'+fmt(-v):fmt(v)}</b></div>`).join('')}<div><span><strong>Líquido</strong></span><b>${fmt(x.val)}</b></div></div>`).join('')}</details></section>`}).join('')}
  <section class="sec">${hd('Adicionar','O líquido entra sozinho nos recebimentos, como valor estimado')}<div class="acts">${btn('tnovo',ic('plus')+'Férias','btn','data-v="fer"')}${btn('tnovo',ic('plus')+'13º salário','btn','data-v="dec"')}${btn('tnovo',ic('plus')+'PLR','btn','data-v="plr"')}</div></section>
  <section class="sec">${hd('Seus dados de trabalho','',dados)}${bx([['Salário bruto',per.sal],['Líquido calculado',li,'grn',per.desc?'com seus descontos fixos':''],['Dependentes',''+per.dep],['Descontos fixos',per.desc||0]])}
  ${!so?`<div class="bd">${ic('al')}<span>Não achei seu salário lançado como fixo. Sem ele, a previsão não desconta o salário menor depois das férias.</span></div>`:longe?`<div class="bd">${ic('al')}<span>No app seu salário está em ${fmt(nt)}${outros.length?`, somando ${pl(outros.length+1,'pagamento','pagamentos')}`:''}, e pela conta seria ${fmt(li)}. Confira o bruto, os dependentes e os descontos.</span></div>`:''}
  <p class="cap">Usa as tabelas de INSS e imposto de renda de 2026${P.some(([,p])=>semTab(p.ano||(p.ini||p.d2||p.d1).slice(0,4)))?', também para o que cai em 2027, porque as novas costumam sair em janeiro':''}. É uma estimativa: horas extras, faltas, pensão e acordos da empresa mudam o valor. O holerite é quem manda.</p></section>`}
// lê o formulário aberto: devolve o plano ou {err,id}
function lerTrab(kind){
  const g=i=>$(i)?.value.trim()??'',dt=i=>/^\d{4}-\d\d-\d\d$/.test(g(i)),E=(err,id)=>({err,id}),per=trab().per;
  if(kind==='tdad'){const sal=parse(g('v')),desc=g('tds')?parse(g('tds')):0,dep=+g('tdp')||0;return!(sal>0)?E('Informe o salário bruto.','v'):!(desc>=0&&desc<sal)?E('Confira os descontos.','tds'):{sal,dep,desc,acc:g('tac'),seg:g('tsg')==='1'}}
  if(kind==='tfer'){const dias=+g('tdi'),ven=+g('tve');if(!dt('tin'))return E('Informe o primeiro dia.','tin');if(!(dias>=5&&dias<=30))return E('Escolha de 5 a 30 dias.','tdi');if(dias+ven>30)return E('Descanso e dias vendidos não podem passar de 30.','tve');
    if(g('tpg')&&(!dt('tpg')||g('tpg')>g('tin')))return E('O pagamento vem antes de começar as férias.','tpg');return{t:'fer',ini:g('tin'),dias,ven,...(g('tpg')?{pg:g('tpg')}:{})}}
  if(kind==='tdec'){const modo=g('tmo'),p={t:'dec',ano:+g('tan'),meses:+g('tme'),modo};if(modo==='fer'){if(!g('tfe'))return E('Cadastre as férias primeiro, para eu saber quando elas são pagas.','tmo');p.fer=g('tfe')}p.d1=dt('td1')?g('td1'):utilAte(p.ano+'-11-30');
    if(modo!=='uma'){if(!dt('td2'))return E('Informe a data da 2ª parcela.','td2');p.d2=g('td2');if(p.d2.slice(0,4)!=p.ano)return E('A 2ª parcela sai no mesmo ano do 13º.','td2');if(modo==='dois'&&p.d1>=p.d2)return E('A 1ª parcela vem antes da 2ª.','td1')}
    return p}
  const un=g('tun'),n=+g('tnp'),pct=+g('tpc'),p={t:'plr',un,n,pct,d1:g('td1')};if(un==='s'){p.qtd=parseFloat(g('tqt').replace(',','.'));if(!(p.qtd>0&&p.qtd<=30))return E('Informe quantos salários, como 1,5.','tqt')}else{p.val=parse(g('v'));if(!(p.val>0))return E('Informe o valor bruto.','v')}
  if(!dt('td1'))return E('Informe a data.','td1');if(n===2){if(!(pct>0&&pct<100))return E('A 1ª parcela vai de 1% a 99%.','tpc');if(!dt('td2'))return E('Informe a data da 2ª parcela.','td2');p.d2=g('td2');if(p.d2<=p.d1)return E('A 2ª parcela vem depois da 1ª.','td2')}
  return p}
const comPlano=(id,p)=>{const D=trab();return{...D,pl:{...D.pl,[id]:p}}};
// campos que dependem de outros e a prévia do resultado
function trabSync(mudou){
  const k=form?.kind;if(!/^t(dad|fer|dec|plr)$/.test(k||''))return;const mo=$('tmo')?.value,h=(i,v)=>{const e=$(i);if(e)e.closest('label').hidden=v};
  if(k==='tdec'){if(mudou==='tan'){$('td1').value=utilAte($('tan').value+'-11-30');$('td2').value=utilAte($('tan').value+'-12-20')}h('td1',mo==='fer');h('td2',mo==='uma');h('tfe',mo!=='fer');$('td1').closest('label').firstChild.textContent=mo==='uma'?'Pagamento em':'1ª parcela em'}
  if(k==='tplr'){const s=$('tun').value==='s',d=$('tnp').value==='2';h('v',s);h('tqt',!s);h('td2',!d);h('tpc',!d)}
  const e=$('tpv');if(!e)return;const p=lerTrab(k),limpa=()=>{$('err').hidden=true;host().querySelector('[aria-invalid]')?.removeAttribute('aria-invalid')};if(p.err){e.innerHTML='';return}
  if(k==='tdad'){limpa();const y=today().slice(0,4),i=inssDe(p.sal,y),r=irDe(p.sal,i,p.dep,y,1);e.innerHTML=`<strong>Líquido por mês: ${fmt(p.sal-i-r-p.desc)}</strong> INSS ${fmt(i)}, imposto ${fmt(r)}${p.desc?`, descontos ${fmt(p.desc)}`:''}. Compare com seu holerite.`;return}
  limpa();const id=form.a.id||'novo',D=comPlano(id,p),L=calcTrab(D).L.filter(x=>x.pid===id),a=p.t==='fer'&&p.ven>10?' Só até 10 dias podem ser vendidos.':p.t==='dec'&&p.modo==='fer'&&/-(01|12)-/.test(L[0].date)?' A lei prevê a 1ª parcela junto das férias de fevereiro a novembro. Confirme com o RH.':'';
  e.innerHTML=`<strong>Líquido: ${fmt(sum(L,x=>x.val))}</strong> ${L.map(x=>`${fmt(x.val)} em ${dmy(x.date)}`).join(' e ')}.${a}`}
document.addEventListener('input',e=>{if(e.target.closest('#dlg'))trabSync()});document.addEventListener('change',e=>{if(e.target.closest('#dlg'))trabSync(e.target.id)});

/* ---------- assinaturas ----------
   Cada assinatura é um gasto fixo comum (rep m; cad 12 na anual), então já entra em faturas, previsão e avisos. O que só existe aqui
   fica em bud/_assin, pelo id da primeira série (as séries ligadas por prev são a mesma assinatura): l ({id: {tst 1ª cobrança depois
   do teste grátis, ok data já decidida, uso último "ainda uso"}}) e c, as canceladas ({id: {n nome, v valor, cad, on dia, p 1ª
   cobrança evitada}}); nao são os nomes que apareceram nos gastos e a pessoa disse que não são assinatura. */
const asD=()=>S.bud._assin||{id:'_assin',m:{}},ASRE=()=>NOMES.find(x=>x[1]==='assinaturas|')[0];
const asEh=o=>o.type==='d'&&o.val>0&&o.rep!=='p'&&(o.cat==='assinaturas'||ASRE().test(plainTxt(o.desc)));
const asRaiz=t=>{const vi=[t.id];while(t.prev&&S.tx[t.prev]&&!vi.includes(t.prev)){t=S.tx[t.prev];vi.push(t.id)}return t};
const asProx=t=>{const td=today(),cur=ymOf(td);for(let k=-1;k<15;k++){const o=occ(t,addM(cur,k),1);if(o&&o.date>=td)return o}return null}; // próxima cobrança, de hoje em diante
function asL(){ // as que continuam, uma por assinatura, da que mais pesa por mês para a menor
  const Q={},D=asD().l||{};for(const t of Object.values(S.tx)){if(t.rep!=='m')continue;const z=asRaiz(t);if(!asEh(t)&&!D[z.id])continue;const o=asProx(t);if(!o||Q[z.id]&&Q[z.id].o.date<=o.date)continue;
    const cad=t.cad||1;Q[z.id]={r:z.id,o,cad,z,x:D[z.id]||{},mes:o.oc?0:Math.round(o.val/cad),ano:o.oc?0:Math.round(o.val*12/cad)}}
  return Object.values(Q).sort((a,b)=>b.mes-a.mes)}
function asSoltas(){ // cobranças avulsas dos últimos 35 dias que parecem assinatura; a mais nova de cada nome
  const td=today(),cur=ymOf(td),Q={};for(const m of[addM(cur,1),cur,addM(cur,-1)])for(const o of month(m)){if(o.rep||o.lbl||parcDe(o.desc)||!asEh(o)||o.date>td||days(o.date,td)>35)continue;const n=soLetra(o.desc);if(!Q[n]||Q[n].date<o.date)Q[n]=o}
  return Object.values(Q)}
const asMesma=(o,n)=>temNome(palC(o.desc),{desc:n});
const asAv=L=>{const c=Object.values(asD().c||{}),nao=asD().nao||{};return asSoltas().filter(o=>!nao[soLetra(o.desc)]&&!L.some(x=>asMesma(o,x.o.desc))&&!c.some(x=>asMesma(o,x.n)))};
// o que pede uma decisão. k: c cobrou depois de cancelada, t teste acabando, a anual renovando, u ainda usa?
function asAl(L=asL()){
  const td=today(),A=[],v=o=>`<b>${fmt(o.val)}</b>`;
  for(const o of asSoltas())for(const x of Object.values(asD().c||{}))if(asMesma(o,x.n)&&o.date>=x.p&&o.date>=x.on&&!L.some(y=>asMesma(o,y.o.desc))){A.push({k:'c',o,t:`${esc(x.n)} cobrou depois de cancelada`,s:`${v(o)} em ${dm(o.date)}. Peça o estorno a quem cobrou e confira se o cancelamento valeu.`});break}
  for(const x of L){const{o,x:q}=x,n=days(td,o.date),qd=n===0?'hoje':n===1?'amanhã':'em '+dm(o.date),de=[q.uso||'',x.z.date].sort().at(-1);
    if(q.tst>=td){if(n<=2&&q.ok!==o.date)A.push({k:'t',x,t:`O teste grátis de ${esc(o.desc)} acaba ${qd}`,s:`Depois cobra ${v(o)} por ${x.cad>1?'ano':'mês'}. Para não pagar, cancele antes.`})}
    else if(x.cad>1){if(n<=15&&q.ok!==o.date)A.push({k:'a',x,t:`${esc(o.desc)} renova ${qd}`,s:`Cobra ${v(o)} de uma vez, pelo ano todo.`})}
    else if(days(de,td)>=90)A.push({k:'u',x,t:`Ainda usa ${esc(o.desc)}?`,s:`${v(o)} por mês, ${fmt(x.ano)} por ano.`})}
  return A.sort((a,b)=>'ctau'.indexOf(a.k)-'ctau'.indexOf(b.k))}
// avisos do celular: 2 dias antes do fim do teste, 15 antes da renovação anual e a cada 3 meses de uso
function asAvisos(td,ate){return asL().flatMap(({r,o,cad,z,x})=>{const de=[x.uso||'',z.date].sort().at(-1),[d,t]=x.tst>=td?[addD(o.date,-2),`O teste grátis de ${o.desc} acaba em ${dm(o.date)}`]:cad>1?[addD(o.date,-15),`${o.desc} renova em ${dm(o.date)}. Vai manter?`]:[addD(de,90),`Ainda usa ${o.desc}?`];
  return d>=td&&d<=ate&&x.ok!==o.date?[{k:'as'+r+'|'+d,d,t,l:1,v:'assin'}]:[]})}
const asLinha=a=>`<div class="ro lm ask"><span class="x"><strong>${a.t}</strong><small>${a.s}</small></span>${a.x?btn('asok',a.k==='u'?'Uso':'Vou manter','btn',`data-id="${esc(a.x.r)}" data-v="${a.k}" aria-label="${a.k==='u'?'Uso':'Vou manter'}: ${esc(a.x.o.desc)}"`)+btn('asx','Cancelar','btn',`data-id="${esc(a.x.r)}" aria-label="Cancelar: ${esc(a.x.o.desc)}"`):btn('edit','Ver','btn',dat(a.o))}</div>`;
function asIni(){const A=asAl(),g=A.filter(a=>a.k!=='u'),u=A.length-g.length;
  return(g.length?`<section class="sec alr" id="asi">${hd(g.length>1?'Assinaturas':'Assinatura')}<div class="lst">${g.map(asLinha).join('')}</div></section>`:'')+(u?`<div class="bd w pc" id="asu"><span>${u===1?A.at(-1).t:`${u} assinaturas para revisar`}</span>${btn('view','Revisar','','data-v="assin"')}</div>`:'')}
// quanto deixou de ser cobrado desde o cancelamento
const asPoupou=c=>{let n=0;for(let m=ymOf(c.p);dateIn(m,+c.p.slice(8))<=today();m=addM(m,c.cad||1))n++;return n*c.v};
function asTela(){
  const L=asL(),A=asAl(L),V=asAv(L),C=Object.entries(asD().c||{}).sort((a,b)=>a[1].on<b[1].on?1:-1),novo=btn('as',ic('plus')+'Nova','lk'),pg=o=>o.card?'Cartão '+onde(o):onde(o),pp=sum(C,c=>asPoupou(c[1]));
  if(!L.length&&!V.length&&!C.length)return`<section class="sec">${vaz('tv','Streaming, música, nuvem, academia: junte aqui o que cobra sozinho. Eu aviso antes de um teste grátis virar cobrança e de uma anual renovar.',btn('as','Adicionar assinatura','btn pri'))}</section>`;
  return duo(`${A.length?`<section class="sec ${A.some(a=>a.k!=='u')?'alr':''}">${hd('Para decidir')}<div class="lst">${A.map(asLinha).join('')}</div></section>`:''}
  <section class="sec big">${hd('Suas assinaturas',L.length?'Da que mais pesa para a menor. Toque para mudar valor, data ou cartão.':'',novo)}${L.length?bx([['Por mês',sum(L,x=>x.mes)],['Por ano',sum(L,x=>x.ano)]])+`<div class="lst asn">${L.map(({r,o,cad,x,mes})=>`<div class="ro"><button type="button" class="nm x" data-a="edit" ${dat(o)}>${emo(o)}<span class="x"><strong>${esc(o.desc)}</strong><small>${x.tst>=today()?`<b class="grn">Grátis até ${dm(addD(o.date,-1))}</b>, depois cobra`:cad>1?'Renova em '+dmy(o.date):'Próxima em '+dm(o.date)} · ${esc(pg(o))}</small></span><span class="y"><b>${fmt(o.val)}</b><small>${cad>1?`por ano, ${fmt(mes)} por mês`:'por mês'}</small></span></button>${btn('asx',ic('bin'),'ib',`data-id="${esc(r)}" aria-label="Cancelar ${esc(o.desc)}"`)}</div>`).join('')}</div>`:`<div class="acts top">${btn('as','Adicionar assinatura','btn pri')}</div>`}</section>
  ${V.length?`<section class="sec">${hd('Apareceram nos seus gastos','Se cobra todo mês, junte à lista para entrar na previsão. Se foi uma vez só, toque em Não é.')}<div class="lst">${V.map(o=>`<div class="ro lm ask"><span class="x"><strong>${esc(o.desc)}</strong><small>${fmt(o.val)} em ${dm(o.date)} · ${esc(pg(o))}</small></span>${btn('as','Juntar à lista','btn',`data-id="${esc(o.id)}" aria-label="Juntar à lista: ${esc(o.desc)}"`)}${btn('asnao','Não é','btn',`data-v="${esc(o.desc)}" aria-label="Não é assinatura: ${esc(o.desc)}"`)}</div>`).join('')}</div></section>`:''}
  ${C.length?`<section class="sec">${hd('Canceladas',pp?`Você já deixou de pagar <b class="grn money">${fmt(pp)}</b>`:'A economia começa a contar na próxima cobrança que não vier')}<div class="lst">${C.map(([id,c])=>`<div class="ro"><span class="x"><strong>${esc(c.n)}</strong><small>Desde ${dmy(c.on)} · ${fmt(c.v*12/(c.cad||1))} por ano</small></span><b class="grn">${fmt(asPoupou(c))}</b>${btn('astira',ic('x'),'ib',`data-id="${esc(id)}" aria-label="Tirar ${esc(c.n)} da lista"`)}</div>`).join('')}</div></section>`:''}`,1)}
function asManter(id,k){const x=asL().find(x=>x.r===id),D=asD();if(!x)return;const td=today(),n={...x.x,...(k==='u'?{uso:td}:{ok:x.o.date})};commit([['bud','_assin',{...D,l:{...D.l,[id]:n}}]],k==='u'?'Certo. Pergunto de novo em 3 meses.':'Certo, vai continuar.')}

/* ---------- onde economizar ----------
   Dicas tiradas só do que está lançado, com as mesmas contas da Previsão e do simulador. Cada uma devolve {k,i,c,t,v,s,l,a,b}: chave,
   ícone, cor, título, valor, explicação, linhas, o que fazer e botões; null quando não há o que dizer. As que dependem de histórico
   ficam na lista de espera até haver 2 meses fechados depois do primeiro mês de uso, que costuma estar pela metade. */
const TAXA=/(^|[^a-z])(juros|encargo|iof|rotativo|tarifa|anuidade|multa (por |de )?(atraso|mora))/;
const ecoLin=(o,v,s)=>`<button type="button" class="ctl it" data-a="${o.inv?'fat':'edit'}" ${dat(o)}><span>${ttl(o)}<small>${s}</small></span><b>${v}</b></button>`;
function ecoJuros(){ // o mês mais recente com cobrança, da próxima fatura até o mês passado
  const cur=ymOf(today()),de=m=>month(m).filter(o=>o.type==='d'&&o.val>0).map(o=>({o,n:plainTxt(o.desc),v:TAXA.test(plainTxt(o.desc))?o.val:o.extra||0})).filter(x=>x.v>0);
  for(const m of[addM(cur,1),cur,addM(cur,-1)]){const L=de(m).sort((a,b)=>b.v-a.v);if(!L.length)continue;
    const v=sum(L,x=>x.v),A=[],tem=re=>L.some(x=>re.test(x.n)),ano=sum([...Array(12).keys()].map(k=>addM(cur,-k)).filter(x=>x!==m),x=>sum(de(x),y=>y.v));
    if(tem(/parc/))A.push('Encargo de compra ou Pix parcelado: veja no app do banco quanto custa quitar antes. Na quitação antecipada, o banco tem que descontar os juros das parcelas que ainda não venceram.');
    if(L.some(x=>!TAXA.test(x.n)))A.push('Juros e multa de conta paga com atraso: os avisos de vencimento evitam repetir.');
    if(tem(/tarifa|anuidade/))A.push('Tarifa ou anuidade: peça ao banco para isentar ou troque pelo pacote de serviços essenciais, que é gratuito.');
    if(!A.length)A.push('Pagar a fatura inteira até o vencimento evita juros novos.');
    return{k:'juros',i:'al',c:'red',t:'Juros, encargos e tarifas',v,s:`É o que pesa em ${mLow(m)}, sem comprar nada em troca.${ano?` Nos outros meses do último ano foram mais ${fmt(ano)}.`:''}`,l:L.map(x=>ecoLin(x.o,fmt(x.v),x.o.card?`Fatura de ${mLow(m)}`:dm(x.o.date))),a:A,b:L.some(x=>!TAXA.test(x.n))?btn('view','Ver avisos','btn','data-v="avisos"'):''}}
  return null}
function ecoAssin(){
  const L=asL(),n=asAv(L).length;if(!L.length)return null; // só as da lista; o que apenas parece assinatura não entra na conta
  return{k:'assin',i:'tv',c:'blu',t:L.length===1?'Sua assinatura':`Suas ${L.length} assinaturas`,v:sum(L,x=>x.mes),un:'por mês',s:`Em um ano são ${fmt(sum(L,x=>x.ano))}.`,l:L.map(x=>ecoLin(x.o,fmt(x.mes),fmt(x.ano)+' por ano')),a:['Vale manter as que você usou no último mês. O resto dá para cancelar e assinar de novo quando fizer falta.',...(n?[`${n===1?'Outra cobrança parece':`Outras ${n} cobranças parecem`} assinatura e não ${n===1?'entrou':'entraram'} nesta conta. Em Assinaturas você diz se ${n===1?'é':'são'}.`]:[])],b:btn('view','Ver assinaturas','btn','data-v="assin"')}}
function ecoPresa(){
  const cur=ymOf(today()),m=addM(cur,1),{r:R,f,p}=sobra(m,0),v=f+p;if(!v)return null;
  const F={};for(const x of installments().list){if(x.end<cur||x.end>addM(cur,12))continue;const o=occ(x.t,x.end);if(o)(F[x.end]||=[]).push(o)}
  for(const t of Object.values(S.tx))if(fixo(t)&&temFim(t)&&t.end>=cur&&t.end<=addM(cur,12)){const o=occ(t,t.end);if(o)(F[t.end]||=[]).push(o)}
  const l=Object.keys(F).sort().slice(0,4).map(e=>`<div class="ctl it"><span>A partir de ${monthYear(addM(e,1))}<small>${esc(F[e].slice(0,2).map(o=>o.desc).join(', '))}${F[e].length>2?` e mais ${F[e].length-2}`:''}: última em ${mLow(e)}</small></span><b class="grn">+ ${fmt(sum(F[e],o=>o.val))}</b></div>`),pc=R?Math.round(v/R*100):0;
  return{k:'presa',i:'wal',c:pc>=100?'red':'acc',t:'Já comprometido em '+mLow(m),v,s:`${f?`${fmt(f)} de contas fixas`:''}${f&&p?' e ':''}${p?`${fmt(p)} de parcelas`:''}.${R?hidden?'':pc>100?` É mais do que os ${fmt(R)} de renda fixa lançados para o mês.`:` De cada R$ 100 que entram, R$ ${pc} já têm destino.`:' Falta sua renda para eu dizer quanto isso pesa.'}`,
    h:l.length?'Quando alivia, por mês':'',l,a:[R?p?'Antes de parcelar algo novo, veja no simulador como ficam os próximos meses.':'':'Lance o salário como recebimento que se repete todo mês.'].filter(Boolean),b:R?btn('view','Simular compra','btn','data-v="sim"')+btn('view','Ver gastos fixos','btn','data-v="fixos"'):btn('new','Lançar recebimento','btn pri','data-p="r"')}}
/* Aperto: o pior dia da Previsão. Se uma conta que se repete, ou uma fatura, vencesse logo depois do recebimento seguinte, o saldo
   ficaria positivo? Refaz o dia a dia mudando a conta em todos os meses e sugere a menor que resolve. */
function ecoAperto(){
  const D=perDay(),b=D.b,td=today();if(!live('acc').length||b.c>=0)return null;
  const T=pend(addM(ymOf(b.d),3)).filter(o=>sgn(o)&&!(o.type==='r'&&o.date<=td)),N=T.find(o=>o.type==='r'&&o.date>b.d&&o.val>=(D.R?.val||0)/2);let q=null;
  if(N){const ate=addD(N.date,27),alvo=addD(N.date,1),pior=(x,n)=>{const E={};let c=sum(live('acc'),bal)-D.saved,p=c;for(const o of T){let d=o.date<td?td:o.date;if(x&&!!o.inv===!!x.inv&&o.id===x.id&&o.date>=x.date)d=addD(d,n);(E[d]||=[]).push(sgn(o))}
      for(let d=td;d<=ate;d=addD(d,1)){c+=sum(E[d]||[],y=>y);p=Math.min(p,c)}return p};
    const Q={};for(const o of T)if(o.type==='d'&&(o.inv||o.rep==='m')&&o.date>td&&o.date<=b.d)Q[(o.inv?'i':'t')+o.id]??=o;
    const x=Object.values(Q).filter(o=>o.val>=-b.c).sort((a,c)=>a.val-c.val).find(o=>pior(o,days(o.date,alvo))>=0);if(x)q={x,dia:+alvo.slice(8)}}
  return{k:'aperto',i:'clock',c:'red',t:'O saldo aperta em '+dm(b.d),v:-b.c,un:'faltando',s:`${b.o?`Depois de pagar ${esc(b.o.desc)}`:'As contas já estão sem saldo'}${D.saved>0?', sem contar o dinheiro dos cofrinhos':''}.${D.atr?` ${fmt(D.atr)} a receber até hoje só contam quando você marcar como recebido.`:''}`,
    l:q?[ecoLin(q.x,fmt(q.x.val),`Vence em ${dm(q.x.date)}`)]:[],h:q?'Conta que vale tentar mudar':'',
    a:[q?`Se passar do dia ${+q.x.date.slice(8)} para o dia ${q.dia}, depois de ${esc(N.desc)}, o saldo não fica negativo. Antes, confirme com ${q.x.inv?'o banco':'quem cobra'} se dá para mudar e se tem custo.`:N?'Mudar uma só conta de data não resolve: neste período sai mais do que entra. O caminho é cortar, adiar uma compra ou ter uma entrada extra.':'Não há recebimento lançado depois dessa data. Lance o próximo para eu procurar uma conta que valha mudar de dia.'],
    b:btn('view','Ver a previsão','btn','data-v="inicio"')+(N?'':btn('new','Lançar recebimento','btn pri','data-p="r"'))}}
// meses fechados que já servem de comparação: até 3, sem o primeiro mês de uso
function ecoHist(){const cur=ymOf(today()),l=Object.keys(mediaVar().ja).sort()[0];return l&&l<cur?[1,2,3].map(k=>addM(cur,-k)).filter(m=>m>l):[]}
function ecoCat(ms){
  const td=today(),cur=ymOf(td),por=m=>{const q={};for(const o of gastosDe(m))if(!o.fora&&o.dc<=td){const k=allCats()[o.cat]?o.cat:'';if(k)q[k]=(q[k]||0)+o.val}return q},A=por(cur),B=ms.map(por);
  return Object.keys(A).map(k=>({k,v:A[k],me:Math.round(sum(B,x=>x[k]||0)/ms.length)})).filter(x=>x.me>0&&x.v-x.me>=3000&&x.v>=x.me*1.15).sort((a,b)=>b.v-b.me-a.v+a.me).slice(0,2)
    .map(x=>{const n=esc(allCats()[x.k].name),lim=budget(x.k,cur);return{k:'cat',i:'up',c:'ora',t:n+' saiu do normal',v:x.v-x.me,un:'acima da média',s:`Já foram ${fmt(x.v)} em ${mLow(cur)}. A média dos últimos ${ms.length} meses fechados é ${fmt(x.me)} no mês inteiro.`,l:[],a:[lim?`O limite que você definiu é ${fmt(lim)}.`:'Um limite no Orçamento mostra no meio do mês quanto ainda cabe.'],b:btn('bud',lim?'Mudar limite':'Definir limite','btn',`data-id="${esc(x.k)}"`)}})}
function ecoGuarda(ap){
  const m=addM(ymOf(today()),1),md=mediaVar(),{r:R,f,p,v}=sobra(m,md.v),s=R-f-p-v;if(!R||!md.v)return null;
  const conta=`Renda fixa de ${fmt(R)}, menos ${fmt(f+p)} de contas e parcelas e ${fmt(v)} do dia a dia.`;
  if(s<0)return{k:'guarda',i:'dn',c:'red',t:'O mês não está fechando',v:-s,un:'por mês',s:conta,l:[],a:['No ritmo atual sai mais do que entra. Comece pelas dicas acima, que têm os valores maiores.'],b:''};
  const D=perDay(),x=ap?0:Math.floor(Math.min(s,Math.max(0,D.free))/1000)*1000;if(x<1000)return null;
  return{k:'guarda',i:'pig',c:'grn',t:'Dá para guardar',v:x,un:'por mês',s:conta+(x<s-1000?' O valor já respeita o dia mais apertado da Previsão.':''),l:[],a:['Separar assim que receber funciona melhor do que esperar sobrar.'],b:btn('view','Ver cofrinhos','btn','data-v="cofres"')}}
function ecoDicas(){
  const ap=ecoAperto(),ju=ecoJuros(),as=ecoAssin(),pr=ecoPresa(),ms=ecoHist(),h=ms.length>1,ok=[];
  if(!ap&&live('acc').length){const D=perDay();ok.push(`Pelo que está lançado, o saldo não fica negativo até ${dm(D.R?addD(D.R.date,30):D.H)}.`)}
  if(!ju)ok.push('Nenhum juro, encargo ou tarifa nos lançamentos deste mês.');
  const cs=h?ecoCat(ms):[],g=h?ecoGuarda(ap):null;if(h&&!cs.length)ok.push('Nenhuma categoria passou da média dos últimos meses.');
  return{L:[...[ap,ju,as,...cs].filter(Boolean).sort((a,b)=>b.v-a.v),pr,g].filter(Boolean),ok,falta:h?0:2-ms.length}}
const ecoCard=x=>`<section class="sec eco" data-k="${x.k}" style="--c:var(--${x.c})"><div class="et"><span class="em">${ic(x.i)}</span><h2>${x.t}</h2></div><p class="ev">${fitB(x.v,x.c==='acc'||x.c==='blu'?'':x.c)}${x.un?`<span>${x.un}</span>`:''}</p><p class="es">${x.s}</p>${x.l.length?`${x.h?`<h3>${x.h}</h3>`:''}<div class="cta">${x.l.slice(0,5).join('')}${x.l.length>5?`<details data-k="eco-${x.k}"><summary>${ic('d','cv1')}Ver mais ${x.l.length-5}</summary>${x.l.slice(5).join('')}</details>`:''}</div>`:''}${x.a.length?`<div class="ea">${x.a.map(a=>`<p>${a}</p>`).join('')}</div>`:''}${x.b?`<div class="acts">${x.b}</div>`:''}</section>`;
function ecoTela(){
  if(!Object.keys(S.tx).length)return`<section class="sec">${vaz('luz','As dicas saem do que você lança. Comece pelo salário, pelas contas fixas e pela fatura do cartão.',btn('new','Lançar','btn pri'))}</section>`;
  const E=ecoDicas();
  return`<div class="ecs">${E.L.map(ecoCard).join('')}</div>${E.ok.length?`<section class="sec">${hd('Tudo certo por aqui')}<ul class="fcl sl">${E.ok.map(x=>`<li>${ic('okc','grn')}<span>${x}</span></li>`).join('')}</ul></section>`:''}
  ${E.falta?`<section class="sec">${hd('Ainda aprendendo')}<ul class="fcl sl"><li>${ic('clock')}<span>${E.falta===1?'Falta 1 mês completo':`Faltam ${E.falta} meses completos`} de lançamentos para eu dizer quais categorias saíram do seu normal e quanto dá para guardar. O primeiro mês de uso não conta, porque costuma ficar incompleto.</span></li></ul></section>`:''}
  <p class="cap">Contas feitas neste aparelho, só com o que você lançou. São sugestões: confira antes de decidir.</p>`}

/* ---------- educação financeira ----------
   O limite do dia a dia sai da renda fixa: menos contas fixas e assinaturas, parcelas e a meta do nível. Fica dividido pelos dias do
   mês e somado de segunda a domingo. Tudo é recalculado do que está lançado; em bud/_edu ficam só ini (primeiro mês que conta para
   os níveis), on (dia em que começou), dd (gasto do dia a dia por mês, digitado; sem ele vale a média), px ({passo: dia em que foi adiado}), ant ({série: {j: juros ao mês em %, q, em}}), prop (propostas para trocar o empréstimo: {s série, t banco, p parcela, n quantas, e dinheiro a mais}), tt ({todos: teto dos cartões definido à mão}) e v (vontades: {t, v, de, d dias de espera, r q|d, em}). */
const efD=()=>S.bud._edu||{id:'_edu',m:{}},efPoe=(x,t)=>commit([['bud','_edu',{...efD(),...x}]],t);
const NIV=[['Fechar no azul','Gastar menos do que entra no mês.',0],['Juros zero','Pagar as faturas inteiras e em dia, sem juros no mês.',.05],['Primeira reserva','Juntar nos cofrinhos ou investimentos 1 mês das suas contas fixas.',.05],['Guardar 10%','Pôr nos cofrinhos ou investir 10% da renda fixa do mês.',.1],['Tranquilidade','Guardar 20% por mês e ter 6 meses de contas fixas em reserva.',.2]];
const efParc=o=>o.type==='d'&&(o.rep==='p'||!o.rep&&+(o.lbl||parcDe(o.desc)||'1').split('/')[0]>1);
const efMov=(a,b)=>sum(Object.values(S.gmov).filter(m=>S.goal[m.goal]&&!S.goal[m.goal].off&&(m.on||'')>=a&&(m.on||'')<=b),m=>m.val||0),efInv=()=>sum(Object.values(S.inve),x=>x.val||0);
const efRes=m=>efMov('',dateIn(m,31))+efInv(); // reserva no fim do mês; do investimento só se conhece o valor de hoje
function efCumpre(n,m){
  const t=totals(m),q={...sobra(m,0),r:efRenda(m).R};if(!t.r)return false;if(n===1)return t.r>=t.d;if(n===3)return q.f>0&&efRes(m)>=q.f;
  if(n===2)return!month(m).some(o=>o.type==='d'&&o.val>0&&(TAXA.test(plainTxt(o.desc))||o.extra>0))&&Object.values(S.card).every(c=>{const i=invItem(c,m);if(!i||i.val<=0)return true;let d=i.date;while([0,6].includes(wdOf(d)))d=addD(d,1);return i.paid&&i.pago>=i.val&&invPgs(S.inv[c.id+'_'+m]||{card:c.id,m}).every(p=>!p.on||p.on<=d)});
  const g=efMov(m+'-01',dateIn(m,31))+sum(Object.values(S.inve),x=>x.ap||0);return q.r>0&&g>=q.r*NIV[n-1][2]&&(n===4||q.f>0&&efRes(m)>=q.f*6)}
/* Renda do mês: o que se repete todo mês. Sem nada marcado assim, valem os recebimentos avulsos já lançados, menos PLR, 13º e férias.
   Mês sem recebimento (o salário começa depois, por exemplo) usa o próximo que tem, até 3 adiante. */
function efRenda(m){
  for(let i=0;i<4;i++){const x=addM(m,i),R=sobra(x,0).r-sum(month(x).filter(o=>o.type==='r'&&o.rep==='m'&&o.cad),o=>o.val);if(R>0)return{R,de:x}}
  for(let i=0;i<4;i++){const x=addM(m,i),R=sum(month(x).filter(o=>o.type==='r'&&!['decimo','ferias','plr'].includes(o.cat)),o=>o.val);if(R>0)return{R,de:x,av:1}}
  return{R:0,de:m}}
const efIniD=()=>{const td=today(),c=ymOf(td);return+td.slice(8)>10?addM(c,1):c}; // mês pela metade não conta
let efC=null;
function efCalc(){ // limite de cada mês desde o começo e o nível de hoje
  const td=today(),D=efD(),k=[td,S.tx,S.inv,S.card,S.goal,S.gmov,S.inve,S.bud];if(efC&&k.every((x,i)=>x===efC.k[i]))return efC;
  const cur=ymOf(td),ini=D.ini||efIniD(),M={};let n=1,s=0,fim=false,prev=null;
  for(let m=ini,a=ini>cur?ini:cur;m<=addM(a,2);m=addM(m,1)){
    const{R,de:rm,av}=efRenda(m),{f}=sobra(m,0),p=sum(month(m).filter(efParc),o=>o.val),L=R-f-p,alvo=L-Math.round(R*NIV[n-1][2]);
    // a meta do nível tira no máximo 10% de um mês para o outro; renda menor ou conta nova valem na hora
    const lim=!R||L<=0?0:prev===null||alvo>=prev?Math.max(0,alvo):Math.min(L,Math.max(alvo,Math.round(prev*.9)));
    M[m]={m,R,rm,av,f,p,L,meta:L>0?L-lim:0,lim,n};if(lim)prev=lim;
    if(m<cur){if(n===3){if(efCumpre(3,m)){n=4;s=0}}else if(efCumpre(n,m)){if(++s===2){if(n===5)fim=true;else n++;s=0}}else s=0}}
  return efC={k,ini,M,n,s,fim,de:m=>M[m]||M[ini]}}
const efGastos=(a,z)=>[...new Set([ymOf(a),ymOf(z)])].flatMap(gastosDe).filter(o=>!o.fora&&!efParc({...o,rep:o.rep==='p'?'':o.rep})&&(o.card||o.paid)&&o.dc>=a&&o.dc<=z&&!TAXA.test(plainTxt(o.desc))&&!/fatura|saldo anterior/.test(plainTxt(o.desc)));
function efSem(){ // a semana de hoje: limite, gasto e o que passou da anterior
  const td=today(),a=segDe(td),z=addD(a,6),C=efCalc(),base=x=>Math.floor(sum([0,1,2,3,4,5,6],i=>{const m=ymOf(addD(x,i));return C.de(m).lim/dim(m)})/100)*100,on=efD().on,p=addD(a,-7);
  const b=base(a),G=efGastos(a,z).filter(o=>o.dc<=td),g=sum(G,o=>o.val),pas=on&&p>=segDe(on)?Math.max(0,sum(efGastos(p,addD(a,-1)),o=>o.val)-base(p)):0,cut=Math.min(pas,Math.floor(b*.3)),lim=b-cut;
  return{a,z,b,cut,pas,lim,G,g,resta:lim-g,pc:lim?g/lim*100:0,n:days(td,z)+1}}
const efL=(a,b,s='',c='')=>`<div class="efl ${c}"><span>${a}${s?`<small>${s}</small>`:''}</span><b>${b}</b></div>`;
// o número da semana, no Início e na tela
function efNum(x){
  const c=x.resta<0?'red':x.pc>=80?'ora':'grn',D=perDay(),cx=live('acc').length&&x.resta>0&&D.free<x.resta?Math.max(0,D.free):null;
  return`<div class="efn">${fitB(Math.abs(x.resta),c)}</div><p class="efs">${x.resta<0?`acima do limite. ${x.resta<0?`A próxima semana começa com ${fmt(Math.min(-x.resta,Math.floor(x.b*.3)))} a menos para compensar.`:''}`:`ainda podem ser gastos até domingo${x.n>1?`, cerca de ${fmt(Math.floor(x.resta/x.n/100)*100)} por dia`:''}.`}</p>
  <div class="efb">${bar(x.g,x.lim,`var(--${c})`)}</div><div class="eft"><span>Gastou <b>${fmt(x.g)}</b></span><span>Limite <b>${fmt(x.lim)}</b></span></div>${x.cut?`<p class="cap">Já com ${fmt(x.cut)} a menos, porque a semana passada passou do limite.</p>`:''}${cx===null?'':`<div class="bd">${ic('al')}<span>Nas contas há só ${fmt(cx)} livres até ${dm(D.b.d)}. Até lá, vale esse valor.</span></div>`}`}
const efLigado=()=>!!efD().ini&&efCalc().de(ymOf(today())).lim>0;
const efIni=()=>efLigado()?`<section class="sec" id="efi">${hd('Limite da semana','',lk('edu','Ver'))}${efNum(efSem())}</section>`:'';
const efVonHoje=()=>{const l=efVon().filter(x=>!x.r&&x.falta<=0);return l.length?`<div class="bd w pc" id="efv"><span>${l.length===1?`${esc(l[0].t)}: a espera acabou. Ainda quer?`:`${l.length} vontades para decidir`}</span>${btn('edt','Decidir','','data-v="von"')}</div>`:''};
function efAvisos(td,ate){ // passou de 80% ou do limite: avisa na manhã seguinte, uma vez por semana; e quando a espera de uma vontade acaba
  const L=[];if(efLigado()){const x=efSem();if(x.lim>0&&x.pc>=80){const est=x.g>x.lim,al=est?x.lim:x.lim*.8;let s=0,d='';for(const o of x.G.slice().sort((a,b)=>a.dc<b.dc?-1:1)){s+=o.val;if(!d&&(est?s>al:s>=al))d=o.dc}
    for(let q=addD(d||td,1);q<=x.z;q=addD(q,1))if(q>=td)L.push({k:(est?'efx|':'ef8|')+x.a,d:q,n:est?'Você passou do limite da semana':'Você passou de 80% do limite da semana',t:est?'Toque para ver como compensar.':'Toque para ver quanto resta até domingo.',l:1,v:'edu'})}}
  for(const v of efVon())if(!v.r){const d=addD(v.de,v.d);if(d>=td&&d<=ate)L.push({k:'efv|'+v.id,d,n:'Ainda quer comprar?',t:`${v.t}: a espera de ${pl(v.d,'dia','dias')} acabou.`,l:1,v:'von'})}
  return L}
/* Contas acima da renda: o primeiro mês em que voltam a caber sem parcelar nada novo. Parcela importada sozinha, sem a série, conta até a última. */
function efAlivio(m0){
  const so=month(m0).filter(o=>!o.rep&&efParc(o)).map(o=>{const[a,b]=(o.lbl||parcDe(o.desc)).split('/').map(Number);return[o.val,b-a]});
  for(let k=1;k<=24;k++){const m=addM(m0,k),L=efRenda(m).R-sobra(m,0).f-sum(month(m).filter(o=>o.rep==='p'&&efParc(o)),o=>o.val)-sum(so,x=>x[1]>=k?x[0]:0);if(L>0)return{m,L}}return null}
/* Mês a mês: saldo de hoje mais tudo o que está lançado, inclusive PLR, 13º, férias e avulsos, e menos contas e faturas, dia a dia.
   dia: quanto dá para gastar por dia, além do lançado, sem o saldo ficar negativo em nenhum momento. Vai até as contas voltarem a
   caber na renda, com no mínimo 6 e no máximo 12 meses. */
const efDia=()=>{const v=efD().dd,md=mediaVar();return v?{v}:md.n>1&&md.v?{v:md.v,auto:md.n}:{v:0,n:md.n}};
/* aj, do "E se": tira e poe são parcelas {d,v} que deixam de sair ou passam a sair; ent são entradas; corte é por mês, a partir de amanhã. */
function efPlanoMes(meses,aj){
  if(!live('acc').length)return null;
  const td=today(),cur=ymOf(td),q=efCalc().de(cur),al=q.L>0?null:efAlivio(q.m),DI=efDia(),dd=DI.v,n=meses||Math.min(12,Math.max(6,al?num(al.m)-num(cur)+1:6)),fim=addM(cur,n-1);
  const E={};for(const o of pend(fim))if(sgn(o)&&o.date<=dateIn(fim,31)&&!(o.type==='r'&&o.date<=td))(E[o.date<td?td:o.date]||=[]).push(o);
  if(aj){const p=(d,v,o)=>{if(d<=dateIn(fim,31))(E[d]||=[]).push({type:'d',val:v,aj:1,...o})};for(const o of aj.tira)p(o.d,-o.v);for(const o of aj.poe)p(o.d,o.v);for(const o of aj.ent)p(o.d,o.v,{type:'r',rep:'m'})}
  const M={};for(let i=0;i<n;i++)M[addM(cur,i)]={m:addM(cur,i),ent:0,ex:0,sai:0};const C=[];
  const c0=sum(live('acc'),bal)-savedAll();let mov=0,g=0,pior=null,dia=null;
  for(let d=td,k=1;d<=dateIn(fim,31);d=addD(d,1),k++){const x=M[ymOf(d)];for(const o of E[d]||[]){const v=sgn(o);mov+=v;if(v>0&&!o.aj||o.aj&&o.type==='r'){x.ent+=v;if(o.rep!=='m')x.ex+=v}else x.sai-=v}
    g+=(dd-(aj&&d>td?aj.corte:0))/dim(x.m);const c=c0+mov-Math.round(g);x.c=c;C.push({d,c});if(!pior||c<pior.c)pior={d,c};if(dia===null||c/k<dia)dia=c/k}
  return{L:Object.values(M),C,dd,auto:DI.auto,hist:DI.n,c0,pior,dia:Math.max(0,Math.floor(dia/100)*100),al,fim}}
// seis meses à vista; o resto abre a pedido
const seis=(k,l)=>l.slice(0,6).join('')+(l.length>6?`<details class="mm" data-k="${k}"><summary>${ic('d','cv1')}Ver mais ${pl(l.length-6,'mês','meses')}</summary>${l.slice(6).join('')}</details>`:'');
function efMesTela(){
  const P=efPlanoMes();if(!P)return'';const w=Math.floor(P.dia*7/100)*100,neg=P.pior.c<0;
  return`<section class="sec" id="efm">${hd('Mês a mês, com os extras','PLR, 13º, férias e avulsos já lançados entram aqui')}
  ${neg?`<div class="efn">${fitB(-P.pior.c,'red')}</div><p class="efs">é quanto falta no pior dia, ${dm(P.pior.d)} de ${P.pior.d.slice(0,4)}, mesmo com os extras e ${P.dd?`contando ${fmt(P.dd)} por mês de dia a dia`:'sem gasto novo no dia a dia'}.</p>`:`<div class="efn">${fitB(w,w?'grn':'ora')}</div><p class="efs">por semana ${P.dd?`além dos ${fmt(P.dd)} por mês de dia a dia`:'no dia a dia'}, sem o saldo ficar negativo até ${monthYear(P.fim)}.</p>`}
  <h3 class="efh">Saldo no fim de cada mês</h3>${seis('efm',P.L.map(x=>efL(cap1(monthYear(x.m)),`<span class="${x.c<0?'red':''}">${x.c<0?'− ':''}${fmt(Math.abs(x.c))}</span>`,`Entra ${fmt(x.ent)}${x.ex?`, sendo ${fmt(x.ex)} de extras`:''}. Sai ${fmt(x.sai)}.`)))}
  <div class="efd">${neg?'Para cobrir, veja se algum extra pode vir antes, se uma conta pode mudar de data ou o que dá para cortar até esse dia.':w?'Esse valor já conta com os extras. Se algum atrasar ou vier menor, o limite diminui.':'Dá para pagar tudo, mas não sobra para gastos do dia a dia. Qualquer corte aqui já ajuda.'}</div><div class="efj"><span>${P.dd?`Conta ${fmt(P.dd)} por mês de mercado, gasolina e outros gastos do dia a dia${P.auto?`, a média dos seus últimos ${P.auto} meses`:''}.`:`Ainda não conta mercado, gasolina e outros gastos do dia a dia. Com 2 meses fechados de lançamentos, calculo sozinho${P.hist?'. Já tenho 1':''}.`}</span>${btn('ddm',P.dd?'Mudar':'Informar','lk','aria-label="Informar o gasto do dia a dia"')}</div><p class="cap">Começa com o saldo de hoje, sem os cofrinhos.</p></section>`}
/* ---------- empréstimos ----------
   Na conta: gasto fixo com fim, ou parcelado fora do cartão, que já conta no mês. No salário (consignado): não é lançamento, porque o
   salário lançado já é o que cai na conta; fica em bud/_empr: c ({id: {t nome, v parcela, m mês do próximo desconto, n quantos a partir
   de m, q valor para quitar, em dia em que o banco informou}}), ok e nao ({1ª série: 1}: a pessoa disse que é ou não é empréstimo). */
const emD=()=>S.bud._empr||{id:'_empr',m:{}},emDia=m=>salEm(m)?.date||dateIn(m,5),emProx=()=>{const c=ymOf(today());return emDia(c)>today()?c:addM(c,1)};
const emFol=(x,de)=>Array.from({length:x.n},(_,i)=>({d:emDia(addM(x.m,i)),v:x.v})).filter(o=>o.d>de);
function emContas(){ // {l: empréstimos pagos pela conta, p: contas com fim que podem ser}
  const D=emD(),l=[],p=[];
  for(const t of Object.values(S.tx)){if(t.type!=='d'||t.card||!(t.val>0)||!t.rep||t.cad||t.rep==='m'&&depois(t.id).length)continue;
    const r=asRaiz(t).id,fim=t.rep==='p'||!!t.end,eh=D.ok?.[r]||!D.nao?.[r]&&/emprest|financiam|consigna|\bfies\b/.test(plainTxt(t.desc+' '+(t.sub||'')));
    if(!eh&&(!fim||D.nao?.[r]))continue;const F=fim?antF(t):null;if(F&&!F.length)continue;(eh?l:p).push({t,r,F,o:F?null:month(ymOf(today())).find(o=>o.id===t.id)})}
  const v=x=>x.F?x.F[0].v:x.t.val;return{l:l.sort((a,b)=>v(b)-v(a)),p:p.filter(x=>x.F.length>1).sort((a,b)=>v(b)-v(a)),v}}
async function emSal(id){ // as parcelas em aberto saem dos gastos e viram desconto no salário
  const t=S.tx[id],F=t?antF(t):[],D=emD();if(!F.length)return;let i=0;for(;i<600;i++){const o=occ(t,addM(ymOf(t.date),i));if(o&&!o.paid)break}
  const g=antR(t),x={t:t.desc,v:F[0].v,m:emProx(),n:F.length};if(g?.q&&g.q<sum(F,o=>o.v)){x.q=g.q;x.em=g.em}
  await commit([['tx',id,split(t,i)],['bud','_empr',{...D,c:{...D.c,[uid()]:x}}]],'Agora é desconto no salário.')}
function emTela(){
  const td=today(),cur=ymOf(td),D=emD(),{l,p,v}=emContas(),C=Object.entries(D.c||{}).map(([id,x])=>({id,x,F:emFol(x,td)})),A=C.filter(c=>c.F.length),Z=C.filter(c=>!c.F.length),novo=btn('emp',ic('plus')+'Novo','lk','aria-label="Novo empréstimo"');
  const tot=F=>sum(F,o=>o.v),mc=sum(l,v),mf=sum(A,c=>c.x.v),falta=sum(l,x=>x.F?tot(x.F):0)+sum(A,c=>tot(c.F)),R=efCalc().de(cur).R,ate=F=>`${F.length===1?'Falta 1 parcela':`Faltam ${F.length}`}, até ${monthYear(ymOf(F.at(-1).d))}`;
  const pg=p.length?`<section class="sec">${hd('É empréstimo?','Contas com fim que já estão lançadas')}<div class="lst">${p.map(x=>`<div class="ro lm ask"><span class="x"><strong>${esc(x.t.desc)}</strong><small>${fmt(v(x))} por mês · ${ate(x.F)}</small></span>${btn('empok','É','btn',`data-id="${esc(x.r)}" aria-label="É empréstimo: ${esc(x.t.desc)}"`)}${btn('empnao','Não é','btn',`data-id="${esc(x.r)}" aria-label="Não é empréstimo: ${esc(x.t.desc)}"`)}</div>`).join('')}</div></section>`:'';
  if(!l.length&&!C.length)return duo(`<section class="sec">${vaz('juro','Junte aqui seus empréstimos: os que saem da conta e os que já vêm descontados no salário, como o consignado.',btn('emp','Adicionar empréstimo','btn pri'))}</section>${pg}`);
  const m0=A.map(c=>ymOf(c.F[0].d)).sort()[0]||emProx(),s=salEm(m0),ds=sum(A,c=>c.F.some(o=>ymOf(o.d)===m0)?c.x.v:0);
  return`${bx([['Falta pagar',falta,'',l.some(x=>!x.F)?'Sem os que não têm fim':'Soma das parcelas'],['Sai da conta',mc,mc?'red':'','Por mês'],['Desconta no salário',mf,mf?'ora':'','Por mês'],...(R?[['Peso na renda',pctOf(mc+mf,R+mf),'','Todos, por mês']]:[])])}`
  +duo(`<section class="sec">${hd('Saem da conta','Contam como parcela do mês',novo)}${l.length?`<div class="lst">${l.map(x=>{const o=x.F?occ(x.t,toYm(num(ymOf(x.F[0].d)))):x.o,y=o||{id:x.t.id,key:cur,m:cur};return`<div class="ro"><button type="button" class="nm x" data-a="edit" ${dat(y)}>${cem(x.t.cat,x.t.sub)}<span class="x"><strong>${esc(x.t.desc)}</strong><small>${x.F?ate(x.F):'Sem data para acabar. Toque e informe quantas faltam'}${x.t.acc&&S.acc[x.t.acc]?' · '+esc(accName(S.acc[x.t.acc])):' · Sem conta'}</small></span><span class="y"><b>${fmt(v(x))}</b><small>${x.F?`de ${fmt(tot(x.F))}`:'por mês'}</small></span></button></div>`}).join('')}</div>
   <details data-k="emp"><summary>${ic('d','cv1')}Corrigir a lista</summary><p class="cap">Se um deles já vem descontado no holerite, passe para o salário. As próximas parcelas deixam de contar como gasto.</p>${l.map(x=>`<div class="ro lm ask"><span class="x"><strong>${esc(x.t.desc)}</strong></span>${x.F?btn('empsal','Vem no salário','btn',`data-id="${esc(x.t.id)}" aria-label="Vem descontado no salário: ${esc(x.t.desc)}"`):''}${btn('empnao','Não é empréstimo','btn',`data-id="${esc(x.r)}" aria-label="Não é empréstimo: ${esc(x.t.desc)}"`)}</div>`).join('')}</details>
   ${antL().length?`<div class="acts top">${btn('empant','Ver se vale antecipar ou trocar','btn')}</div>`:''}`:'<p class="empty">Nenhum empréstimo saindo da conta.</p>'}</section>
  <section class="sec big">${hd('Descontados no salário','Consignado: não conta como gasto do mês',btn('emp',ic('plus')+'Novo','lk','data-v="f" aria-label="Novo empréstimo no salário"'))}${C.length?`<div class="lst">${A.map(({id,x,F})=>{const T=tot(F),b=x.q&&emFol(x,x.em),hj=b?.length&&x.q<tot(b)?x.em===td?x.q:antV(F,td,antJ(b,x.em,x.q)):0;return`<div class="ro"><button type="button" class="nm x" data-a="emp" data-id="${esc(id)}">${chip('juro','--ora')}<span class="x"><strong>${esc(x.t)}</strong><small>${ate(F)}${hj?`. Quitar hoje custa ${x.em===td?'':'cerca de '}${fmt(hj)} e economiza ${fmt(T-hj)}`:''}</small></span><span class="y"><b>${fmt(x.v)}</b><small>de ${fmt(T)}</small></span></button></div>`}).join('')}${Z.map(({id,x})=>`<div class="ro lm ask"><span class="x"><strong>${esc(x.t)} acabou</strong><small>Seu salário deve subir ${fmt(x.v)}. Confira o valor em Recebimentos.</small></span>${btn('emptira','Tirar da lista','btn',`data-id="${esc(id)}"`)}</div>`).join('')}</div>
   ${s?`<h3 class="efh">Na sua renda</h3>${efL('Salário sem os empréstimos',fmt(s.val+ds))}${efL('Desconto no holerite','− '+fmt(ds))}${efL('Cai na conta',fmt(s.val),`Valor lançado para ${dm(s.date)}`,'fim')}<div class="efj"><span>O salário lançado deve ser o que cai na conta, já com o desconto.</span><button type="button" class="lk" data-a="edit" ${dat(s)}>Mudar</button></div>`:`<p class="cap">Lance seu salário em Recebimentos pelo valor que cai na conta, já com o desconto.</p>`}`:'<p class="empty">Nenhum. Se você tem consignado, adicione aqui para ver quanto falta e quando o salário volta ao normal.</p>'}</section>${pg}`)}
/* Antecipar empréstimo: valor de quitação = parcelas que faltam trazidas para a data pela taxa do contrato, com mês de 30 dias.
   A taxa vem digitada ou é tirada do valor de quitação que o banco informou. Só entra o que não está no cartão. */
const antL=()=>Object.values(S.tx).filter(t=>t.type==='d'&&!t.card&&t.val>0&&(temFim(t)||t.rep==='p')).map(t=>({t,F:antF(t)})).filter(x=>x.F.length>1).sort((a,b)=>a.F.length-b.F.length);
function antF(t){const L=[],a=num(ymOf(t.date)),z=t.rep==='p'?a+t.n-1:num(t.end);for(let n=a;n<=z;n++){const o=occ(t,toYm(n));if(o&&!o.paid)L.push({d:o.date,v:o.val})}return L}
const antV=(F,d,j)=>Math.round(sum(F,o=>o.v/Math.pow(1+j/100,Math.max(0,days(d,o.d))/30)));
function antJ(F,d,q){let a=0,b=100;for(let i=0;i<60;i++){const m=(a+b)/2;if(antV(F,d,m)>q)a=m;else b=m}return(a+b)/2}
function antR(t){const A=efD().ant||{},vi=new Set;for(let x=t;x&&!vi.has(x.id);x=x.prev?S.tx[x.prev]:null){vi.add(x.id);if(A[x.id])return A[x.id]}return null}
/* Para cada dia dos próximos 12 meses: o menor saldo dali em diante se quitar naquele dia, já sem as parcelas seguintes. */
function antPlano(F,j){
  const P=efPlanoMes(12);if(!P)return null;const C=P.C,N=C.length,paga={},out={};for(const o of F){const d=o.d<C[0].d?C[0].d:o.d;paga[d]=(paga[d]||0)+o.v}
  // S1[i]: parcelas pagas até o dia i; T[i]: menor saldo do dia i em diante, somando de volta as parcelas
  const S1=[],T=[];let s=0;C.forEach((x,i)=>S1[i]=s+=paga[x.d]||0);for(let i=N-1;i>=0;i--)T[i]=Math.min(C[i].c+S1[i],i<N-1?T[i+1]:Infinity);
  const A=[];for(let i=N-1,m=Infinity;i>=0;i--)A[i]=m=Math.min(m,C[i].c); // folga sem contar o alívio das parcelas
  for(let i=0;i<N-60;i++){const d=C[i].d,R=F.filter(o=>o.d>d);if(!R.length)break;const v=antV(R,d,j),x={d,v,n:R.length,eco:sum(R,o=>o.v)-v,f:T[i]-S1[i]-v,a:A[i],R},m=ymOf(d);if(!out[m]||x.f>out[m].f)out[m]=x;if(x.f>=0&&!out.ok)out.ok=x}
  return{ok:out.ok,L:Object.entries(out).filter(([k])=>k!=='ok').map(([,x])=>x),P}}
// com o valor a, quantas das últimas parcelas saem no dia d
function antFim(x,j){let n=0,v=0,c=0;for(const o of x.R.slice().reverse()){const p=antV([o],x.d,j);if(v+p>x.a)break;v+=p;c+=o.v;n++}return{n,v,eco:c-v}}
/* Trocar o empréstimo: o valor de quitação de hoje vira a dívida nova. O juro sai da parcela, então já traz tarifa e seguro embutidos nela.
   Conta a primeira parcela em 30 dias. ok: paga menos no total e com juro menor. */
function antSer(t){const vi=new Set;for(let x=t;x&&!vi.has(x.id);x=x.prev?S.tx[x.prev]:null)vi.add(x.id);return vi}
function propC(x,F,hj,j){const td=today(),N=Array.from({length:x.n},(_,i)=>({d:addD(td,30*(i+1)),v:x.p})),tot=x.p*x.n,e=x.e||0,J=antJ(N,td,hj+e),eco=sum(F,o=>o.v)-tot+e;return{...x,tot,J,eco,mes:F[0].v-x.p,mais:x.n-F.length,ok:eco>0&&J<j}}
const propL=(t,F,hj,j)=>{const s=antSer(t);return Object.entries(efD().prop||{}).filter(([,x])=>s.has(x.s)).map(([id,x])=>propC({...x,id},F,hj,j)).sort((a,b)=>b.ok-a.ok||a.J-b.J)};
const pct=j=>j.toLocaleString('pt-BR',{maximumFractionDigits:2})+'%';
function propTela(t,F,hj,j){
  const L=propL(t,F,hj,j),bons=L.filter(x=>x.ok).length,add=c=>btn('prp',L.length?ic('plus')+'Nova':'Adicionar proposta',c,`data-s="${esc(t.id)}" aria-label="Adicionar proposta para ${esc(t.desc)}"`);
  return`<div class="prs"><div class="efj"><h3 class="efh">Trocar por um mais barato</h3>${L.length?add('lk'):''}</div>${L.length?L.map((x,i)=>`<button type="button" class="efl" data-a="prp" data-id="${esc(x.id)}" data-s="${esc(t.id)}"><span>${esc(x.t)}<small>${x.n} de ${fmt(x.p)}. Juros de cerca de ${pct(x.J)} ao mês</small></span><b class="${x.ok?'grn':'red'}">${x.ok?(bons>1&&!i?'Melhor juro':'Vale a pena'):'Não compensa'}</b></button><p class="efs">${[
      x.eco>0?`Economiza ${fmt(x.eco)} no total${x.J>=j?', mas só porque o prazo é menor: o juro não é mais baixo que o atual':''}.`:x.eco<0?`Você pagaria ${fmt(-x.eco)} a mais no total.`:'No total, dá na mesma.',
      x.mes>0?`A parcela cai ${fmt(x.mes)} por mês.`:x.mes<0?`A parcela sobe ${fmt(-x.mes)} por mês.`:'',
      x.mais>0?`Dura ${pl(x.mais,'mês','meses')} a mais.`:x.mais<0?`Acaba ${pl(-x.mais,'mês','meses')} antes.`:'',
      x.e?`Inclui ${fmt(x.e)} de dinheiro a mais, que também paga juros.`:''].filter(Boolean).join(' ')}</p>`).join('')+'<p class="cap">Confirme se a parcela já inclui seguro, tarifas e imposto, e compare também o CET. Não pague nada adiantado para liberar crédito.</p>'
    :`<p class="efs">Outro banco pode quitar este empréstimo e cobrar menos juros. Anote a parcela e o prazo de cada proposta para comparar.</p><div class="acts">${add('btn')}</div>`}</div>`}
function antTela(L=antL()){
  if(!L.length)return'';
  return`<section class="sec" id="ant">${hd('Antecipar empréstimo','Quitando antes, você não paga os juros das parcelas que ainda não venceram')}${L.map(({t,F})=>{const g=antR(t),tot=sum(F,o=>o.v),td=today(),cab=efL(esc(t.desc),fmt(tot),`${pl(F.length,'parcela','parcelas')} até ${monthYear(ymOf(F.at(-1).d))}`),b=n=>btn('antq',n,g?'lk':'btn',`data-id="${esc(t.id)}" aria-label="${n}: ${esc(t.desc)}"`);
    if(!g)return`<div class="eff">${cab}<div class="efs">Peça ao banco o valor para quitar hoje. Com ele, mostro quanto você economiza e quando cabe.</div><div class="acts">${b('Informar valor')}</div></div>`;
    const R=antPlano(F,g.j),hj=g.q&&g.em===td?g.q:antV(F,td,g.j);if(!R)return`<div class="eff">${cab}<p class="efs">Cadastre sua conta com o saldo para eu ver quando cabe.</p></div>`;
    const k=R.ok,neg=k&&R.P.C.find(x=>x.d<k.d&&x.c<0),pa=k?null:R.L.map(x=>({x,p:antFim(x,g.j)})).filter(x=>x.p.n).sort((a,b)=>b.p.eco-a.p.eco)[0];
    return`<div class="eff">${cab}${efL('Quitar hoje custaria',fmt(hj),`Juros de cerca de ${g.j.toLocaleString('pt-BR',{maximumFractionDigits:2})}% ao mês`)}${efL('Economia hoje',`<span class="grn">${fmt(tot-hj)}</span>`)}
    <div class="efd">${k?`<b>Cabe em ${dm(k.d)} de ${k.d.slice(0,4)}.</b> Você pagaria ${fmt(k.v)}, economizaria ${fmt(k.eco)} e deixaria de pagar ${pl(k.n,'parcela','parcelas')} de ${fmt(k.R[0].v)}.${neg?` Antes disso o saldo fica negativo a partir de ${dm(neg.d)}. Se você pegar crédito para cobrir, quite esse crédito primeiro.`:''}`
      :pa?`<b>Inteiro não cabe nos próximos meses.</b> Mas em ${dm(pa.x.d)} dá para antecipar ${pl(pa.p.n,'última parcela','últimas parcelas')}: paga ${fmt(pa.p.v)} e economiza ${fmt(pa.p.eco)}.`:'<b>Ainda não cabe nos próximos meses.</b> O saldo previsto não deixa folga para antecipar sem faltar para as contas.'}${R.P.dd?'':' Este cálculo ainda não conta mercado e gasolina. Informe o gasto do dia a dia na aba Plano.'}</div>
    <details data-k="ant-${esc(t.id)}"><summary>${ic('d','cv1')}Ver mês a mês</summary>${R.L.slice(0,10).map(x=>efL(cap1(monthYear(ymOf(x.d))),x.f>=0?'<span class="grn">Cabe</span>':`<span class="red">Faltam ${fmt(-x.f)}</span>`,`Quitar em ${dm(x.d)} custa ${fmt(x.v)} e economiza ${fmt(x.eco)}`)).join('')}</details>
    <div class="efj"><span>${g.q?`Pelo valor de ${fmt(g.q)} informado em ${dm(g.em)}.`:'Pela taxa que você informou.'} O banco dá o número exato.</span>${b('Mudar')}</div>${propTela(t,F,hj,g.j)}</div>`}).join('')}</section>`}
/* E se eu fizer isso: o mesmo plano, com e sem as opções ligadas. Fica só na memória; nada é lançado.
   Troca: vale da primeira parcela daqui a 30 dias ou mais, porque a mudança leva tempo. Pausa: adia as próximas parcelas da conta. */
const se={tr:0,trp:'',pa:0,pas:'',pn:'1',co:'',re:'',ad:0,adv:'',adt:'',add:''};
// adiantamento de salário: entra no dia e sai, com a taxa, do próximo salário
function seAd(){
  const v=se.ad?seN(se.adv):0,d=se.add,td=today();if(!v||!/^\d{4}-\d\d-\d\d$/.test(d)||d<=td)return null;let s=null;
  for(let i=0;i<3&&!s;i++)s=month(addM(ymOf(d),i)).filter(o=>o.type==='r'&&o.rep==='m'&&o.date>d).sort((a,b)=>b.val-a.val)[0]; // o maior do mês é o pagamento principal
  if(!s)return null;const tx=seN(se.adt),n=days(d,s.date);return{v,d,tx,s:s.date,j:(Math.pow(1+tx/v,30/n)-1)*100,n}}
const seN=s=>{const v=s?parse(s):0;return v>0?v:0};
function seProp(){const td=today();return antL().flatMap(({t,F})=>{const g=antR(t);return g?propL(t,F,g.q&&g.em===td?g.q:antV(F,td,g.j),g.j).map(x=>({x,t,F})):[]})}
function seAj(fim){
  const td=today(),A={tira:[],poe:[],ent:[],corte:seN(se.co)},P=seProp(),p=se.tr&&(P.find(q=>q.x.id===se.trp)||P[0]),L=antL();
  if(p){const ini=p.F.filter(o=>o.d>=addD(td,30));A.tira.push(...ini);if(ini.length){const d0=ini[0].d;for(let i=0;i<p.x.n;i++)A.poe.push({d:dateIn(addM(ymOf(d0),i),+d0.slice(8)),v:p.x.p});if(p.x.e)A.ent.push({d:d0,v:p.x.e})}}
  const q=se.pa&&(L.find(x=>x.t.id===se.pas)||L.at(-1));if(q)A.tira.push(...q.F.filter(o=>o.d>td&&!A.tira.includes(o)&&!(p&&p.t.id===q.t.id&&A.tira.some(x=>x.d===o.d))).slice(0,+se.pn));
  const ad=seAd();if(ad){A.ent.push({d:ad.d,v:ad.v});A.poe.push({d:ad.s,v:ad.v+ad.tx})}
  const re=seN(se.re),fx=Object.values(S.tx).some(t=>t.type==='r'&&t.rep==='m');if(re)for(let m=ymOf(td);m<=fim;m=addM(m,1)){const s=month(m).filter(o=>o.type==='r'&&o.rep==='m').sort((a,b)=>b.val-a.val)[0],d=s?s.date:fx?'':dateIn(m,31);if(d>td)A.ent.push({d,v:re})}
  return A}
const seOn=()=>!!(se.tr&&seProp().length||se.pa&&antL().length||seN(se.co)||seN(se.re)||seAd());
function seRes(){
  const B=efPlanoMes(),ad=seAd();if(!seOn())return`<p class="efs">${se.ad?'Informe o valor e o dia do adiantamento, de amanhã em diante.':'Ligue uma opção para ver o que muda.'}</p>`;
  const A=seAj(B.fim),N=efPlanoMes(B.L.length,A),ini=[...A.tira,...A.poe,...A.ent].map(o=>o.d).concat(A.corte?addD(today(),1):[]).sort()[0],me=ini&&N.C.filter(x=>x.d>=ini).reduce((a,x)=>!a||x.c<a.c?x:a,null),df=N.L.at(-1).c-B.L.at(-1).c,v=x=>(x<0?'− ':'')+fmt(Math.abs(x)),sai=B.L.filter((x,i)=>x.c<0&&N.L[i].c>=0).map(x=>mLow(x.m)),ent=B.L.filter((x,i)=>x.c>=0&&N.L[i].c<0).map(x=>mLow(x.m)),b=B.pior.c,n=N.pior.c,e=a=>a.length>1?a.slice(0,-1).join(', ')+' e '+a.at(-1):a[0];
  return`<div class="efd"><b>${n>=0?b<0?'Assim fecha sem faltar em nenhum dia.':'Continua sem faltar em nenhum dia.':`Ainda faltam ${fmt(-n)} no pior dia, ${dm(N.pior.d)}.`}</b> ${n<0&&b<0?`Sem isso, seriam ${fmt(-b)}.`:b<0?`Sem isso, faltariam ${fmt(-b)}.`:''}${sai.length?` ${sai.length>1?'Saem':'Sai'} do vermelho: ${e(sai)}.`:''}${ent.length?` ${ent.length>1?'Entram':'Entra'} no vermelho: ${e(ent)}.`:''}${me&&n<0&&N.pior.d<ini?` O dia ${dm(N.pior.d)} vem antes do que você ligou, que só começa a valer em ${dm(ini)}.`:''}</div>
  ${me?efL(`Menor saldo de ${dm(ini)} em diante`,`<span class="${me.c<0?'red':'grn'}">${v(me.c)}</span>`,`No dia ${dm(me.d)}`)+efL(`Diferença até o fim de ${mLow(B.fim)}`,`<span class="${df<0?'red':'grn'}">${df>0?'+ ':''}${v(df)}</span>`,se.pa?'As parcelas pausadas ainda terão que ser pagas':''):''}
  ${ad?`<p class="efs">O adiantamento sai do salário de ${dm(ad.s)}: ${fmt(ad.v+ad.tx)} a menos.${ad.tx?` A taxa equivale a juros de cerca de ${pct(ad.j)} ao mês.`:''}</p>`:''}<details class="mm" data-k="ser"><summary>${ic('d','cv1')}Comparar mês a mês</summary>${B.L.map((x,i)=>efL(cap1(monthYear(x.m)),`<span class="${N.L[i].c<0?'red':'grn'}">${v(N.L[i].c)}</span>`,`Sem mudar nada: ${v(x.c)}`)).join('')}</details>`}
const rese=()=>{const o=document.querySelector('#ser details')?.open;$('ser').innerHTML=seRes();if(o)document.querySelector('#ser details')?.setAttribute('open','')};
function seTela(){
  if(!live('acc').length)return'';const P=seProp(),L=antL(),c=(k,l,s)=>`<label class="ck"><input type="checkbox" id="se_${k}" ${se[k]?'checked':''}><span>${l}<small>${s}</small></span></label>`,m=(k,l,s)=>`<label>${l}<span class="vi"><em>R$</em><input id="se_${k}" inputmode="decimal" autocomplete="off" placeholder="0,00" value="${esc(se[k])}"></span><small class="cap">${s}</small></label>`;
  return`<section class="sec big" id="ese">${hd('E se eu fizer isso?','Ligue as opções e veja quais meses saem do vermelho. Nada é lançado')}
  ${P.length?c('tr','Trocar o empréstimo','Conta a parcela nova daqui a 30 dias ou mais, porque a troca leva tempo.')+(se.tr?`<select id="se_trp" aria-label="Proposta">${P.map(q=>opt(q.x.id,`${q.x.t}: ${q.x.n} de ${fmt(q.x.p)}`,se.trp)).join('')}</select>`:''):L.length?`<div class="efj"><span>Para simular a troca do empréstimo, anote uma proposta.</span>${btn('edt','Anotar','lk','data-v="emp" aria-label="Anotar proposta de empréstimo"')}</div>`:''}
  ${L.length?c('pa','Pausar parcelas','O valor não some: volta depois, com juros. Combine com o banco antes.')+(se.pa?`<div class="f2"><select id="se_pas" aria-label="Qual conta">${L.slice().reverse().map(x=>opt(x.t.id,x.t.desc,se.pas||L.at(-1).t.id)).join('')}</select><select id="se_pn" aria-label="Quantas parcelas">${[1,2,3].map(n=>opt(''+n,pl(n,'parcela','parcelas'),se.pn)).join('')}</select></div>`:''):''}
  ${c('ad','Adiantar salário','Uma vez. Não é renda a mais: sai do salário seguinte, com a taxa.')}${se.ad?`<div class="f2 set">${m('adv','Valor','Além do que já está lançado')}${m('adt','Taxa','Se a empresa cobrar')}</div><label>Dia em que cai<input id="se_add" type="date" min="${addD(today(),1)}" value="${esc(se.add)}"></label>`:''}
  <div class="f2 set">${m('co','Cortar por mês','Nas contas ou no dia a dia')}${m('re','Renda a mais','Por mês, já líquida')}</div>
  <div id="ser" role="status">${seRes()}</div></section>`}
const efPlaTela=()=>live('acc').length?efMesTela()+seTela():`<section class="sec">${vaz('home','Cadastre sua conta com o saldo para eu montar o plano mês a mês.',btn('acc','Cadastrar conta','btn pri'))}</section>`;
const efEmpTela=()=>antTela()||`<section class="sec">${vaz('ok','Nenhum empréstimo com fim definido. Lance como gasto fixo e, em “Até quando”, escolha “Tem fim”.',btn('view','Ver gastos fixos','btn','data-v="fixos"'))}</section>`;
/* Próximo passo, no Início: uma ação por vez, a que mais ajuda agora. "Depois" esconde aquela por 7 dias e mostra a seguinte. */
function passos(){
  const td=today(),L=[],P=efPlanoMes();if(!P||!Object.keys(S.tx).length)return L;const neg=P.pior.c<0,q=`Faltam ${fmt(-P.pior.c)} até ${dm(P.pior.d)}.`,A=antL().map(x=>({...x,g:antR(x.t)})),com=A.filter(x=>x.g),e=(k,t,s,b)=>L.push({k,t,s,b}),ir=(v,n)=>btn('edt',n,'btn pri',`data-v="${v}"`);
  if(!efRenda(ymOf(td)).R)e('renda','Lance seu salário','Sem a renda, não dá para prever se o mês fecha.',btn('new','Lançar recebimento','btn pri','data-p="r"'));
  if(neg){const pr=seProp(),bom=pr.find(x=>x.x.ok&&x.x.mes>0),caro=com.find(x=>x.g.j>=2&&!pr.some(p=>p.t.id===x.t.id));
    if(bom)e('troca|'+bom.x.id,`Veja a proposta ${esc(bom.x.t)} no plano`,`${q} Ela tira ${fmt(bom.x.mes)} por mês da parcela.`,ir('pla','Simular'));
    else if(caro)e('prop','Peça uma proposta para trocar o empréstimo',`${q} ${esc(caro.t.desc)} cobra cerca de ${pct(caro.g.j)} ao mês. Um juro menor diminui a parcela.`,ir('emp','Comparar propostas'));
    else if(A.length&&!com.length)e('quita','Descubra o juro do seu empréstimo',`${q} Com o valor de quitação, vejo se vale trocar por um mais barato.`,ir('emp','Informar valor'));
    e('plano','Teste o que fecha a conta',`${q} Simule um corte, uma pausa ou uma renda a mais.`,ir('pla','Ver o plano'))}
  if(!P.dd)e('dia','Informe quanto gasta no dia a dia','Mercado e gasolina ainda não entram na previsão, então ela está otimista.',btn('ddm','Informar','btn pri'));
  if(!neg)for(const x of com){const k=antPlano(x.F,x.g.j)?.ok;if(k&&k.d<=addD(td,7)&&k.eco>0){e('ant|'+x.t.id,`Já dá para quitar ${esc(x.t.desc)}`,`Você economizaria ${fmt(k.eco)} em juros.`,ir('emp','Ver a conta'));break}}
  const px=efD().px||{};return L.filter(x=>!(px[x.k]&&days(px[x.k],td)<7))}
const passoTela=()=>{const x=passos()[0];return x?`<section class="sec" id="passo">${hd('Seu próximo passo')}<strong class="pst">${x.t}</strong><p class="efs">${x.s}</p><div class="acts">${x.b}${btn('pxd','Depois','btn',`data-k="${esc(x.k)}" aria-label="Deixar este passo para depois"`)}</div></section>`:''};
const efConta=(q,mes)=>`<section class="sec">${hd('Como cheguei nesse valor','Com o que está lançado em '+mes)}${efL(q.av?'Recebimentos lançados':'Renda fixa',fmt(q.R),`${q.rm===q.m?'':`Recebimentos de ${mLow(q.rm)}. `}PLR, 13º e férias ficam fora`)}${efL('Contas fixas e assinaturas','− '+fmt(q.f))}${efL('Parcelas','− '+fmt(q.p))}${q.L>0?efL(`Meta do nível ${q.n}`,q.meta?'− '+fmt(q.meta):fmt(0),q.meta?NIV[q.n-1][0]:'No nível 1, basta caber no que entra'):''}${q.L>0?efL('Sobra para o dia a dia',fmt(q.lim),`Cerca de ${fmt(Math.floor(q.lim*7/dim(q.m)/100)*100)} por semana`,'fim'):efL('Faltam',fmt(-q.L),'','fim')}<p class="cap">Falta alguma conta que se repete todo mês? Lance em <button type="button" class="lk" data-a="view" data-v="fixos">Gastos fixos</button>, senão o limite sai alto demais.${q.av?' Nenhum recebimento está marcado para repetir todo mês. Marque o salário assim para o limite não mudar com entradas avulsas.':''}</p></section>`;
function efLimTela(){
  const td=today(),cur=ymOf(td),C=efCalc(),q=C.de(cur),D=efD(),on=!!D.ini,mes=mLow(q.m);
  if(!q.R)return`<section class="sec">${vaz('down','O limite sai da sua renda fixa. Não achei nenhum recebimento nos próximos meses.',btn('new','Lançar recebimento','btn pri','data-p="r"'))}</section>${efNivTela(C,on)}`;
  const conta=(q.L>0?'':`<section class="sec">${hd('As contas já passam da renda')}<div class="efn">${fitB(-q.L,'red')}</div><p class="efs">faltam em ${mes}, antes de qualquer gasto do dia a dia. Por isso não há um limite para sugerir ainda.</p><div class="efd"><b>Sua meta agora:</b> tirar pelo menos ${fmt(-q.L)} por mês das contas e não parcelar nada novo.${(a=>a?` Sem parcelas novas, as contas voltam a caber em ${monthYear(a.m)}, com ${fmt(a.L)} para o dia a dia.`:' Só o fim das parcelas não resolve: é preciso diminuir alguma conta fixa ou aumentar a renda.')(efAlivio(q.m))}</div><div class="acts">${on?'':btn('edon','Começar no nível 1','btn pri')}${btn('edt','Ver o plano',on?'btn pri':'btn','data-v="pla"')}${btn('edt','Ver por onde começar','btn','data-v="dic"')}</div></section>`)+efConta(q,mes);
  if(!on)return(q.L>0?`<section class="sec">${hd('Seu limite por semana','Para mercado, restaurante, compras e o resto do dia a dia')}<div class="efn">${fitB(Math.floor(q.lim*7/dim(q.m)/100)*100,'grn')}</div><p class="efs">O Finvisto acompanha seus gastos, avisa quando passar de 80% e ajusta o limite conforme você sobe de nível.</p><div class="acts">${btn('edon','Começar com este limite','btn pri')}</div></section>`:'')+(q.L>0?efNivTela(C,0)+conta:conta+efNivTela(C,0));
  return(q.L>0?`<section class="sec">${hd('Limite desta semana',(x=>`De ${dm(x)} a ${dm(addD(x,6))}, só o dia a dia`)(segDe(td)))}${efNum(efSem())}</section>`:'')+(q.L>0?efNivTela(C,1)+conta:conta+efNivTela(C,1))+`<p class="cap">Entram no limite as compras do dia a dia, em qualquer conta ou cartão, pela data da compra. Contas fixas, parcelas em andamento e juros ficam fora. ${btn('edoff','Desligar o limite','lk')}</p>`}
function efNivTela(C,on){
  const cur=ymOf(today()),f=C.de(cur).f,res=efRes(cur),pr=C.n===3?`${bar(res,f,'var(--grn)')}<small>${fmt(res)} de ${fmt(f)}</small>`:C.ini>cur?`<small>Começa a contar em ${mLow(C.ini)}, o primeiro mês completo.</small>`:`${bar(C.s,2,'var(--grn)')}<small>${C.s} de 2 meses cumpridos</small>`,t=totals(cur);
  const mes=C.n===1&&C.ini<=cur?`<small>Em ${mLow(cur)}: entram ${fmt(t.r)} e saem ${fmt(t.d)}.</small>`:C.n>3?`<small>Guardado em ${mLow(cur)}: ${fmt(efMov(cur+'-01',dateIn(cur,31))+sum(Object.values(S.inve),x=>x.ap||0))}.</small>`:'';
  return`<section class="sec big">${hd(on?C.fim?'Você completou os 5 níveis':`Você está no nível ${C.n} de 5`:'Sua evolução, em 5 níveis','Sobe com 2 meses seguidos cumpridos. A reserva, assim que juntar')}<ol class="efv">${NIV.map(([a,b],i)=>{const k=i+1,ok=on&&(k<C.n||C.fim),at=on&&k===C.n&&!C.fim;return`<li class="${ok?'ok':at?'at':''}" ${at?'aria-current="step"':''}><i>${ok?ic('okc'):k}</i><div><strong>${a}</strong><small>${b}</small>${at?pr+mes:''}</div></li>`}).join('')}</ol><p class="cap">Um mês que não fecha não derruba seu nível, só recomeça a contagem. Ao subir, a meta tira no máximo 10% do limite de um mês para o outro.</p></section>`}
/* Plano juros zero: todas as faturas em aberto (a primeira de cada cartão e as vencidas) contra o que deve haver nas contas até o
   último vencimento, sem contar gastos novos. pior: o dia de menor saldo no caminho, porque pode faltar antes de o salário entrar. */
function efFaturas(){
  const td=today(),ja=new Set,F=pend(addM(ymOf(td),1)).filter(o=>o.inv&&o.val>0&&(o.date<td||!ja.has(o.id)&&ja.add(o.id)));if(!F.length||!live('acc').length)return{F};
  const fim=F[F.length-1].date<td?td:F[F.length-1].date,e=o=>F.some(x=>x.id===o.id&&x.m===o.m&&o.inv),L=pend(ymOf(fim)).filter(o=>sgn(o)&&o.date<=fim&&!(o.type==='r'&&o.date<=td)),c0=sum(live('acc'),bal)-savedAll(),T=sum(F,o=>o.val);
  let c=c0,pior=null;for(const d of[...new Set(L.map(o=>o.date<td?td:o.date))].sort()){c+=sum(L.filter(o=>(o.date<td?td:o.date)===d),sgn);if(!pior||c<pior.c)pior={d,c}}
  // depois das faturas ainda há contas no mês: o que sobra só está livre se elas também couberem
  const fm=dateIn(ymOf(fim),31),D=pend(ymOf(fim)).filter(o=>sgn(o)&&o.date>fim),dE=sum(D.filter(o=>sgn(o)>0),sgn),dS=-sum(D.filter(o=>sgn(o)<0),sgn);let x=c,mn={d:fim,c};for(const o of D){x+=sgn(o);if(x<mn.c)mn={d:o.date,c:x}}
  return{F,fim,c0,T,pior,fm,dE,dS,mn,rf:x,ent:sum(L.filter(o=>sgn(o)>0),sgn),sai:-sum(L.filter(o=>sgn(o)<0&&!e(o)),sgn),r:c}}
function efPlano(){
  const td=today(),{F,fim,c0,T,pior,ent,sai,r,fm,dE,dS,mn,rf}=efFaturas(),ju=ecoJuros(),jl=ju?`<div class="efj"><span>Juros, encargos e tarifas nos lançamentos: ${fmt(ju.v)}</span>${btn('edt','Ver','lk','data-v="dic" aria-label="Ver o detalhe dos juros"')}</div>`:'';if(r===undefined)return`<section class="sec big">${hd('Plano juros zero')}<p class="efs">${F.length?'Cadastre sua conta com o saldo para eu dizer se as faturas cabem.':'Nenhuma fatura em aberto agora.'}</p>${jl}</section>`;
  const sv=savedAll(),liv=mn.c,ate=dE||dS?fm:fim,n=Math.max(1,days(td,ate)),um=F.length===1,vz=F.some(o=>o.date<td),as=um?'a fatura':'as faturas';
  const dica=(vz?'Há fatura vencida: pague primeiro, porque cada dia a mais soma juros. Se já pagou, marque como paga em Cartões. ':'')+(r<0?sv>=-r?`Os cofrinhos têm ${fmt(sv)}. Usar ${fmt(-r)} deles costuma sair mais barato do que pagar juros do cartão.`:`Mesmo sem gastar mais nada, faltam ${fmt(-r)} para pagar ${as} por inteiro. Veja uma conta que possa mudar de data ou um dinheiro que possa entrar antes. Se não der, compare o parcelamento no app do banco antes de pagar só o mínimo.`
    :pior.c<0?`No fim cabe, mas em ${dm(pior.d)} faltam ${fmt(-pior.c)}, antes de o próximo dinheiro entrar. Veja se alguma conta desse período pode mudar de data.`:liv<0?`${um?'A fatura cabe':'As faturas cabem'}, mas o resto do mês não: em ${dm(mn.d)} faltam ${fmt(-liv)}. Não conte com a sobra de ${fmt(r)} para gastar. Veja quais contas depois de ${dm(fim)} podem mudar de data ou diminuir.`:fim<=td&&!dS?`O saldo cobre ${as}.`:`Dá para pagar ${um?'inteira':'todas por inteiro'}${dS?' e ainda as contas do resto do mês':''}. Até ${dm(ate)}, sobram ${fmt(liv)} para o dia a dia, cerca de ${fmt(Math.floor(liv/n/100)*100)} por dia.`);
  return`<section class="sec big" id="efp">${hd('Plano juros zero',`${um?'Sua próxima fatura':`Suas ${F.length} próximas faturas`}, até ${dm(fim)}`)}${F.map(o=>efL('Fatura '+esc(cardName(S.card[o.id])),fmt(o.val),`${o.date<td?'Venceu':'Vence'} em ${dm(o.date)}`)).join('')}${um?'':efL('Total das faturas',fmt(T),'','fim')}<h3 class="efh">Dá para pagar?</h3>${efL('Saldo de hoje nas contas',fmt(c0),sv?'Sem os cofrinhos':'')}${efL('Entra até '+dm(fim),'+ '+fmt(ent))}${efL('Outras contas até '+dm(fim),'− '+fmt(sai))}${efL(um?'Fatura':'Faturas','− '+fmt(T))}${efL(r>=0?'Sobram':'Faltam',fmt(Math.abs(r)),'','fim '+(r>=0?liv<0?'':'grn':'red'))}${dE||dS?`<h3 class="efh">E o resto de ${mLow(ymOf(fim))}?</h3>${efL('Entra depois de '+dm(fim),'+ '+fmt(dE))}${efL('Contas depois de '+dm(fim),'− '+fmt(dS))}${efL(rf>=0?'Sobram no fim do mês':'Faltam no fim do mês',fmt(Math.abs(rf)),'','fim '+(rf>=0?'grn':'red'))}`:''}<div class="efd">${dica}</div>${jl}</section>`}
/* Teto dos cartões: um só para todas as faturas do mês, tirado da renda. Renda − contas fora do cartão − meta do nível − o que costuma
   ser gasto direto na conta (parte do dia a dia dos últimos 60 dias). m: o primeiro mês em que ainda há fatura aberta. */
function efTeto(){
  const td=today(),cs=live('card'),m=cs.map(c=>invMonth(td,c)).sort()[0],v=sum(cs,c=>invTotal(c.id,m)),mao=efD().tt?.todos,q=efCalc().de(m),x={m,v,q,mao};
  if(q.R){const G=efGastos(addD(td,-60),td).filter(o=>o.val>0),T=sum(G,o=>o.val),pc=T?sum(G.filter(o=>!o.card),o=>o.val)/T:0;
    x.fora=q.f+q.p-sum(month(q.m).filter(o=>o.card&&(fixo(o)||efParc(o))),o=>o.val);x.conta=Math.ceil(q.lim*pc/100)*100;x.auto=Math.max(0,q.R-x.fora-q.meta-x.conta)}
  return{...x,t:mao||x.auto}}
function efCarTela(){
  const td=today(),cs=live('card');if(!cs.length)return efPlano()+`<section class="sec">${vaz('card','Cadastre um cartão para acompanhar a fatura.',btn('card','Cadastrar cartão','btn pri'))}</section>`;
  const x=efTeto(),{m,v,t,q}=x,r=t-v,k=r<0?'red':v>=t*.8?'ora':'grn',ab=cs.filter(c=>invMonth(td,c)===m),um=cs.length===1;
  return`<section class="sec" id="eft">${hd('Teto dos cartões',`${um?'Fatura':'Todas as faturas'} de ${mLow(m)}`)}${t===undefined?`<p class="efs">O teto sai da sua renda, e não achei nenhum recebimento nos próximos meses.</p><div class="acts">${btn('new','Lançar recebimento','btn pri','data-p="r"')}${btn('teto','Definir teto','btn')}</div>`
    :`<div class="efn">${fitB(Math.abs(r),k)}</div><p class="efs">${r<0?`acima do teto. Evite compras novas no cartão até ${ab.length?dm(ab.map(c=>closeDate(c,m)).sort().pop()):'fechar'}.`:'ainda cabem, somando todos os cartões.'}</p><div class="efb">${bar(v,t,`var(--${k})`)}</div><div class="eft"><span>Já tem <b>${fmt(v)}</b></span><span>Teto <b>${fmt(t)}</b></span></div>`}
  <h3 class="efh">Onde está</h3>${cs.map(c=>{const n=invMonth(td,c);return efL(esc(cardName(c)),fmt(invTotal(c.id,m)),n===m?'Fecha em '+dm(closeDate(c,m)):`Já fechou. Compra nova cai em ${mLow(n)}`)}).join('')}
  ${q.R?`<h3 class="efh">Como cheguei no teto</h3>${efL(q.av?'Recebimentos lançados':'Renda fixa',fmt(q.R))}${efL('Contas fora do cartão','− '+fmt(x.fora))}${q.meta?efL(`Meta do nível ${q.n}`,'− '+fmt(q.meta)):''}${x.conta?efL('Dia a dia pago na conta','− '+fmt(x.conta),'Pix, débito e dinheiro, pelo seu costume'):''}${efL(x.auto?'Teto dos cartões':'Não sobra para o cartão',fmt(x.auto),'','fim')}`:''}
  ${t===undefined?'':`<div class="efj"><span>${x.mao?`Você definiu ${fmt(x.mao)} no lugar do calculado.`:'Muda com a sua renda, suas contas e o seu nível.'}</span>${btn('teto','Mudar','lk','aria-label="Mudar o teto dos cartões"')}</div>`}</section>`+efPlano()}
const efVon=()=>Object.entries(efD().v||{}).map(([id,x])=>({...x,id,falta:x.d-days(x.de,today())})).sort((a,b)=>a.falta-b.falta);
function efVonTela(){
  const V=efVon(),A=V.filter(x=>!x.r),Q=V.filter(x=>x.r==='q'),N=V.filter(x=>x.r==='d'),s=efLigado()?efSem():null,cabe=x=>s?s.resta>=x.v?' Cabe no que resta desta semana.':` Passa ${fmt(x.v-Math.max(0,s.resta))} do que resta desta semana.`:'',b=(a,t,x,c='btn')=>btn(a,t,c,`data-id="${esc(x.id)}" aria-label="${t}: ${esc(x.t)}"`);
  if(!V.length)return`<section class="sec">${vaz('bag','Bateu vontade de comprar? Anote aqui e espere alguns dias. Depois eu pergunto se você ainda quer, já com o seu limite na conta.',btn('von','Anotar vontade','btn pri'))}</section>`;
  return`<section class="sec big">${hd('Lista de vontades','Espere antes de comprar',btn('von',ic('plus')+'Nova','lk'))}${A.map(x=>`<div class="eff"><button type="button" class="efl" data-a="von" data-id="${esc(x.id)}"><span>${esc(x.t)}<small>${x.falta>0?`${x.falta===1?'Falta 1 dia':`Faltam ${x.falta} dias`} de espera`:'A espera acabou.'+cabe(x)}</small></span><b>${fmt(x.v)}</b></button>${x.falta>0?'':`<div class="ef2">${b('vonq','Ainda quero',x)}${b('vond','Desisti',x)}</div>`}</div>`).join('')||'<p class="efs">Nada esperando agora.</p>'}</section>
  ${Q.length?`<section class="sec">${hd('Você ainda quer','Simule antes de comprar')}${Q.map(x=>`<div class="eff">${efL(esc(x.t),fmt(x.v),cabe(x).trim())}<div class="ef2">${b('vons','Simular',x)}${b('vonc','Comprei',x)}</div>${b('vond','Desisti',x,'lk')}</div>`).join('')}</section>`:''}
  ${N.length?`<section class="sec">${hd('Você deixou de gastar')}<div class="efn">${fitB(sum(N,x=>x.v),'grn')}</div><p class="efs">Desistindo de ${pl(N.length,'compra','compras')}: ${esc(N.map(x=>x.t).join(', '))}.</p></section>`:''}`}
let edt='lim';
const efTela=()=>`<div class="per"><div class="pl rol" role="group" aria-label="Partes de Educação financeira">${[['lim','Limite'],['pla','Plano'],['emp','Empréstimo'],['car','Cartões'],['von','Vontades'],['dic','Dicas']].map(([k,n])=>btn('edt',n,'',`data-v="${k}" aria-pressed="${edt===k}"`)).join('')}</div></div>${edt==='dic'?ecoTela():duo({lim:efLimTela,pla:efPlaTela,emp:efEmpTela,car:efCarTela,von:efVonTela}[edt](),edt==='von')}`;

/* ---------- fechamento do mês ----------
   Do dia 1 ao 10, o Início mostra como o mês anterior terminou, até a pessoa tocar em Entendi. A previsão com que ele é comparado
   é guardada nos primeiros 7 dias do mês, porque depois ela muda junto com os lançamentos. Mês sem previsão guardada não a menciona.
   Fica em bud/_fecha: p ({mês: gastos previstos}) e ok (último fechamento visto). */
const fechaD=()=>S.bud._fecha||{id:'_fecha',m:{}};let fechaIndo='';
function fechaGuarda(){
  const td=today(),m=ymOf(td);if(+td.slice(8)>7||fechaIndo===m||!db||!ready||fechaD().p?.[m]!==undefined)return;
  const C=costume(m);if(!C)return;fechaIndo=m;
  const D=fechaD(),v=totals(m).d+C.v,p=Object.fromEntries([...Object.entries(D.p||{}).slice(-12),[m,v]]);many([['bud','_fecha',{...D,p}]],null,true)}
function fechaCard(){
  const td=today(),pm=addM(ymOf(td),-1);if(+td.slice(8)>10||fechaD().ok===pm)return'';
  const g=digest(pm);if(!g.has)return'';
  const mes=mLow(pm),{t}=g,s=t.r-t.d,u=g.up[0],w=g.down[0],prev=fechaD().p?.[pm],L=[],li=(i,c,x)=>L.push(`<li>${ic(i,c)}<span>${x}</span></li>`);
  if(prev>0){const d=t.d-prev;li(d>0?'al':'okc',d>0?'ora':'grn',Math.abs(d)<prev*.02?`Os gastos ficaram dentro do previsto no começo do mês, ${fmt(prev)}.`:`Você gastou <b>${fmt(Math.abs(d))} a ${d>0?'mais':'menos'}</b> que o previsto no começo do mês, ${fmt(prev)}.`)}
  if(u)li('up','red',`O que mais subiu foi <b>${esc(u.name)}</b>: ${fmt(u.was)} em ${mLow(g.pm)}, ${fmt(u.now)} em ${mes}.`);
  if(w)li('dn','grn',`O que mais caiu foi <b>${esc(w.name)}</b>: ${fmt(w.was)} em ${mLow(g.pm)}, ${fmt(w.now)} em ${mes}.`);
  const gm=byCatM(pm),lim=cats('d').map(c=>({c,b:budget(c.id,pm),s:gm[c.id]||0})).filter(x=>x.b),est=lim.filter(x=>x.s>x.b);
  if(lim.length)li(est.length?'al':'okc',est.length?'ora':'grn',est.length?`${est.length===1?'Passou do limite':'Passaram do limite'}: ${est.map(x=>`<b>${esc(x.c.name)}</b>, ${fmt(x.s-x.b)} acima`).join('; ')}.`:`${lim.length===1?'O limite do orçamento foi respeitado':`Todos os ${lim.length} limites do orçamento foram respeitados`}.`);
  const ab=items(pm).filter(o=>!o.paid&&o.type!=='t'),q=k=>ab.filter(o=>o.type===k),sm=l=>fmt(sum(l,o=>o.val-(o.pago||0))),ad=q('d'),ar=q('r');
  if(ab.length)li('clock','ora',`Ainda em aberto: ${[ad.length?`${pl(ad.length,'conta','contas')} (${sm(ad)})`:'',ar.length?`${pl(ar.length,'recebimento','recebimentos')} (${sm(ar)})`:''].filter(Boolean).join(' e ')}. Já estão nos totais acima.`);
  return`<section class="sec fch" id="fecha">${hd('Fechamento de '+mes,s>0?`Entrou mais do que saiu: sobraram <span class="money">${fmt(s)}</span>`:s<0?`Saiu mais do que entrou: faltaram <span class="money">${fmt(-s)}</span>`:'Entrou o mesmo que saiu')}${bx([['Entrou',t.r,'grn'],['Saiu',t.d,'red'],[s<0?'Faltou':'Sobrou',Math.abs(s),s<0?'red':'']],'tot')}${L.length?`<ul class="fcl">${L.join('')}</ul>`:''}<div class="acts top">${btn('fechaok','Entendi','btn pri')}${btn('goto',`Ver ${mes}`,'btn',`data-m="${pm}"`)}</div></section>`}
const byCatM=m=>{const r={};for(const o of gastosDe(m))if(o.type==='d'){const k=allCats()[o.cat]?o.cat:'';r[k]=(r[k]||0)+o.val}return r};

/* ---------- resumo do mês ---------- */
/* Mês em andamento contra o anterior: as compras do dia a dia vão até o mesmo dia, pela data da compra. Contas fixas e parcelas
   de compras antigas mudam de dia, então comparam o mês inteiro. */
function mesmoDia(){
  const td=today(),nd=+td.slice(8),X=gastosDe(ymOf(td)).filter(gasto1),Y=gastosDe(addM(ymOf(td),-1)).filter(gasto1),A=X.filter(o=>!o.fora&&o.dc<=td),B=Y.filter(o=>!o.fora&&+o.dc.slice(8)<=nd),s=l=>sum(l,o=>o.val);
  return{nd,A,B,a:s(A),b:s(B),fa:s(X.filter(o=>o.fora)),fb:s(Y.filter(o=>o.fora))}}
const difP=(a,b)=>{const p=Math.round(Math.abs(a-b)/b*100);if(p>=300&&!hidden)return`${fmt(a-b)} a mais que`;return a===b?'igual a':`${p&&!hidden?p+'% ':''}${a>b?'a mais que':'a menos que'}`};
function digest(m){
  const cur=ymOf(today()),pm=addM(m,-1),spent=x=>month(x).filter(o=>o.type==='d'),md=m===cur?mesmoDia():null,A=spent(m),B=spent(pm),t=totals(m),p=totals(pm);
  const by=l=>{const r={};l.forEach(o=>{const k=allCats()[o.cat]?o.cat:'';r[k]=(r[k]||0)+o.val});return r},a=by(md?md.A:A),b=by(md?md.B:B);
  const diff=[...new Set([...Object.keys(a),...Object.keys(b)])].map(k=>({k,name:allCats()[k]?.name||'Sem categoria',now:a[k]||0,was:b[k]||0,d:(a[k]||0)-(b[k]||0)}));
  const hasPrev=items(pm).some(o=>o.type!=='t'),has=items(m).some(o=>o.type!=='t');
  return{m,pm,t,p,md,has,hasPrev,open:m===cur,future:m>cur,
    up:hasPrev?diff.filter(x=>x.d>0).sort((x,y)=>y.d-x.d):[],down:hasPrev?diff.filter(x=>x.d<0).sort((x,y)=>x.d-y.d):[],
    top:A.filter(o=>o.val>0).sort((x,y)=>y.val-x.val).slice(0,5)}}
function digestText(g){
  const mes=mLow(g.m),ant=mLow(g.pm);
  if(!g.has)return[`Ainda não há receitas nem despesas em ${mes}.`];
  const s=[],d=g.t.d-g.p.d,pct=g.p.d>0&&!hidden?` (${Math.round(Math.abs(d)/g.p.d*100)}%)`:'';
  const start=g.future?`O que já está lançado para ${mes} soma`:g.open?`Contando o que ainda falta pagar, ${mes} soma`:`${mName(g.m)} somou`;
  if(g.open&&g.hasPrev){
    const{nd,A,B,a,b,fa,fb}=g.md,x=a>=b?g.up[0]:g.down[0];s.push(`${start} ${fmt(g.t.d)} em despesas.`);
    s.push(b>0?`Nas compras do dia a dia, até o dia ${nd}, foram ${fmt(a)}, ${difP(a,b)} em ${ant} até o mesmo dia (${fmt(b)}).`:`Nas compras do dia a dia, até o dia ${nd}, foram ${fmt(a)}. Em ${ant}, até o mesmo dia, não havia nenhuma.`);
    if(b>0&&x){const q=l=>l.filter(o=>o.val>0&&(allCats()[o.cat]?o.cat:'')===x.k).length,n=q(A),o=q(B);
      s.push(`O que mais ${x.d>0?'subiu':'caiu'} foi ${x.name}, com ${fmt(Math.abs(x.d))} a ${x.d>0?'mais':'menos'}: ${n===o?`${n===1?'uma compra nos dois meses, mais':`${n} compras nos dois meses, em média mais`} ${x.d>0?'cara':'barata'}${n===1?'':'s'}`:`${n?pl(n,'compra','compras'):'nenhuma compra'}, contra ${o||'nenhuma'} em ${ant}`}.`)}
    if(fa||fb)s.push(`Contas fixas e parcelas antigas somam ${fmt(fa)} no mês inteiro, ${fa===fb?`o mesmo que em ${ant}`:`${fmt(Math.abs(fa-fb))} a ${fa>fb?'mais':'menos'} que em ${ant}`}.`);
    return s}
  if(!g.hasPrev)s.push(`${start} ${fmt(g.t.d)} em despesas. Não há lançamentos em ${ant} para comparar.`);
  else{
    s.push(`${start} ${fmt(g.t.d)} em despesas, ${d?`${fmt(Math.abs(d))}${pct} ${d>0?'a mais':'a menos'} que ${ant}`:`o mesmo que ${ant}`}.`);
    const u=g.up[0],w=g.down[0];
    if(u&&w)s.push(`O que mais subiu foi ${u.name}, com ${fmt(u.d)} a mais, e o que mais caiu foi ${w.name}, com ${fmt(-w.d)} a menos.`);
    else if(u)s.push(`O que mais subiu foi ${u.name}, com ${fmt(u.d)} a mais.`);else if(w)s.push(`O que mais caiu foi ${w.name}, com ${fmt(-w.d)} a menos.`)}
  if(g.open)s.push(`O mês ainda não terminou, então estes números podem mudar.`);
  return s}

V.trab=trabTela;V.avisos=avisosView;V.eco=()=>{edt='dic';return efTela()};V.edu=efTela;V.assin=asTela;
const sel=(l,i,o,v,d='')=>`<label>${l}<select id="${i}">${o.map(([k,n])=>opt(''+k,n,''+v)).join('')}</select>${d?`<small class="cap">${d}</small>`:''}</label>`,dtc=(l,i,v)=>`<label>${l}<input id="${i}" type="date" value="${esc(v||'')}"></label>`,cen=(l,i,v,d='')=>`<label>${l}<span class="vi"><em>R$</em><input id="${i}" inputmode="decimal" autocomplete="off" placeholder="0,00" value="${v}"></span>${d?`<small class="cap">${d}</small>`:''}</label>`,prev_='<p class="cap tpv" id="tpv" role="status"></p>',seq=(a,b)=>[...Array(b-a+1).keys()].map(i=>[a+i,''+(a+i)]);
Object.assign(F,{
ddm(){const v=efD().dd,md=mediaVar(),au=md.n>1&&md.v;return`${head('Gasto do dia a dia')}${money('Quanto gasta por mês',v?campo(v):'')}<p class="hint">Mercado, gasolina, restaurante e outras compras que não são contas fixas nem parcelas. ${md.n?`Sua média recente é ${fmt(md.v)}. `:''}${au?'Deixe em branco para usar a média, que se atualiza sozinha.':'Deixe em branco para tirar.'}</p>${foot()}`},
antq({id}){const t=S.tx[id],g=antR(t),F=antF(t);return`${head('Antecipar '+esc(t.desc))}${money('Valor para quitar hoje',g?.q&&g.em===today()?campo(g.q):'')}<p class="hint">O banco informa no app ou no atendimento, como “liquidação antecipada”. As ${F.length} parcelas que faltam somam ${fmt(sum(F,o=>o.v))}.</p><label>Ou os juros ao mês, em %<input id="aj" inputmode="text" autocomplete="off" placeholder="Ex.: 2,5" value="${g&&!g.q?String(g.j).replace('.',','):''}"></label><p class="hint">Está no contrato como taxa de juros mensal. Preencha só um dos dois.</p>${foot()}`},
prp({id,s}){const x=efD().prop?.[id],t=S.tx[s],n=antF(t).length;return`${head(x?'Editar proposta':'Nova proposta')}<label>Banco<input id="name" maxlength="40" autocomplete="off" placeholder="Ex.: Banco Azul" value="${esc(x?.t||'')}"></label><div class="f2">${money('Valor da parcela',x?campo(x.p):'')}<label>Quantas parcelas<input id="pn" type="number" inputmode="numeric" min="1" max="600" autocomplete="off" value="${x?x.n:n}"></label></div><p class="hint">Hoje faltam ${n}. Peça o mesmo prazo ou menor.</p><label>Dinheiro a mais na conta (opcional)<span class="vi"><em>R$</em><input id="pe" inputmode="decimal" autocomplete="off" placeholder="0,00" value="${x?.e?campo(x.e):''}"></span></label><p class="hint">Só se o banco emprestar mais do que o necessário para quitar. Às vezes chamam de “troco”.</p>${foot(!!x)}`},
teto(){const x=efTeto();return`${head('Teto dos cartões')}${money('Quanto quer pagar no máximo, somando as faturas',x.t?campo(x.t):'')}<p class="hint">${x.auto===undefined?'':`Pela sua renda, o teto é ${fmt(x.auto)}. `}${x.mao?'Deixe em branco para voltar ao teto calculado pelo app.':'Se mudar, vale o seu valor no lugar do calculado.'}</p>${foot()}`},
emp({id,v}){const x=emD().c?.[id],f=x||v==='f',cur=ymOf(today()),px=emProx(),L=x?emFol(x,today()):[],m=L.length?ymOf(L[0].d):px,ms=[0,1,2,3].map(i=>addM(px,i));if(!ms.includes(m))ms.unshift(m);
  return`${head(x?'Editar empréstimo':'Novo empréstimo')}<div ${x?'hidden':''}>${seg('emt','Como você paga',[['emtc','c','Sai da conta'],['emtf','f','Desconta no salário']],f?'f':'c')}</div><label>Nome<input id="name" maxlength="60" autocomplete="off" placeholder="Ex.: Empréstimo do banco" value="${esc(x?.t||'')}"></label>${money('Valor da parcela',x?campo(x.v):'')}
  <label>Quantas faltam<input id="en" type="number" inputmode="numeric" min="1" max="600" autocomplete="off" placeholder="Ex.: 48" value="${x?L.length||'':''}"><small class="hint">Contando com a próxima</small></label>
  <div id="emC" class="f2" ${f?'hidden':''}><label>Próxima parcela<input id="ed" type="date" value="${today()}"></label><label>Sai de qual conta<select id="ea">${live('acc').map((a,i)=>opt(a.id,a.name,i?'':a.id)).join('')}<option value="">Sem conta</option></select></label></div>
  <div id="emF" ${f?'':'hidden'}>${sel('Próximo desconto','em',ms.map(k=>[k,cap1(monthYear(k))]),m)}<label>Valor para quitar hoje (opcional)<span class="vi"><em>R$</em><input id="eq" inputmode="decimal" autocomplete="off" placeholder="0,00" value="${x?.q?campo(x.q):''}"></span><small class="hint">Peça ao banco. Mostra quanto você economiza.</small></label><p class="hint">Não entra nos gastos do mês. O salário em Recebimentos deve ser o que cai na conta.</p></div>${foot(!!x)}`},
von({id}){const x=efD().v?.[id];return`${head(x?'Editar vontade':'Nova vontade')}<label>O que quer comprar<input id="name" maxlength="60" autocomplete="off" placeholder="Ex.: Tênis" value="${esc(x?.t||'')}"></label>${money('Quanto custa',x?campo(x.v):'')}${sel('Esperar','edd',[[3,'3 dias'],[7,'7 dias'],[15,'15 dias'],[30,'30 dias']],x?.d||7,'Quando acabar, eu pergunto se você ainda quer.')}${foot(!!x)}`},
as({id}){const o=S.tx[id],td=today();let d='';if(o)for(let m=ymOf(o.date);!d||d<=td;m=addM(m,1))d=dateIn(addM(m,1),+o.date.slice(8));const fv=favC();
  return`${head('Nova assinatura')}<label>Nome<input id="name" maxlength="60" autocomplete="off" placeholder="Ex.: Netflix" value="${esc(o?.desc||'')}"></label>${money('Valor',o?campo(o.val):'')}
  <div class="f2">${sel('Cobra','aci',[['1','Todo mês'],['12','Uma vez por ano']],'1')}${dtc('Próxima cobrança','ada',d)}</div><label class="ck"><input type="checkbox" id="ate"><span>Está em teste grátis<small>Em “Próxima cobrança”, ponha o dia em que começa a cobrar. Eu aviso 2 dias antes.</small></span></label>
  <label>Conta ou cartão<select id="aco"><option value="">Sem conta</option>${live('acc').map(a=>opt('a:'+a.id,accName(a),o?.acc?'a:'+o.acc:'')).join('')}<optgroup label="Cartões">${live('card').map(c=>opt('c:'+c.id,c.name,o?o.card?'c:'+o.card:'':fv?'c:'+fv.id:'')).join('')}</optgroup></select></label>${foot(false)}`},
asx({id}){const x=asL().find(x=>x.r===id);if(!x)return head('Assinatura')+'<p class="hint">Esta assinatura não está mais na lista.</p>'+foot(false).replace('<button class="btn pri">Salvar</button>','');
  return`${head('Cancelar '+esc(x.o.desc))}<p class="hint">O Finvisto não cancela por você. Cancele primeiro no site ou no aplicativo da assinatura e depois confirme aqui.</p><p>As cobranças a partir de ${dmy(x.o.date)} saem da previsão. Em um ano, são <b>${fmt(x.ano)}</b> a menos.</p>${foot(false).replace('>Cancelar<','>Voltar<').replace('>Salvar<','>Já cancelei<')}`},
lem({id}){const x=lemD().l?.[id],td=today();return`${head(x?'Editar lembrete':'Novo lembrete')}<label>Lembrar de<input id="name" maxlength="60" autocomplete="off" placeholder="Ex.: Conferir o saldo do banco" value="${esc(x?.t||'')}"></label>${sel('Repete','lrp',[['s','Toda semana'],['m','Todo mês'],['u','Uma vez só']],x?.r||'s')}
  ${sel('Dia da semana','lwd',SEMN.map((n,i)=>[i,n]),x?.wd??wdOf(td))}${sel('Dia do mês','ldi',seq(1,31),x?.dia||+td.slice(8),'Nos meses mais curtos, vale o último dia.')}${dtc('Dia','ldt',x?.d||td)}${sel('Ao tocar no aviso','lab',[['0','Abrir o Início'],['1','Abrir a importação de fatura']],x?.imp?'1':'0')}${foot(!!x)}`},
tdad(){const p=trab().per,dia=salEm(addM(ymOf(today()),1));return`${head('Seus dados de trabalho')}${money('Salário bruto por mês',p?campo(p.sal):'')}${sel('Dependentes no imposto de renda','tdp',seq(0,10),p?.dep||0)}${cen('Descontos fixos em folha (opcional)','tds',p?.desc?campo(p.desc):'','Plano de saúde, vale-transporte, previdência. INSS e imposto eu calculo.')}
  ${sel('O salário de um mês é pago','tsg',[['1','No mês seguinte'],['0','No próprio mês']],p?p.seg?'1':'0':!dia||+dia.date.slice(8)<=10?'1':'0','Quem recebe até o dia 10 costuma receber o mês anterior.')}${sel('Conta em que cai','tac',[['','Escolher depois'],...live('acc').map(a=>[a.id,accName(a)])],p?.acc??dia?.acc??'')}${prev_}${foot(false)}`},
tfer({id}){const p=trab().pl?.[id];return`${head(p?'Editar férias':'Novas férias')}${dtc('Primeiro dia','tin',p?.ini)}<div class="f2">${sel('Dias de descanso','tdi',seq(5,30),p?.dias||30)}${sel('Dias vendidos','tve',seq(0,10),p?.ven||0)}</div><label>Pagamento em (opcional)<input id="tpg" type="date" value="${esc(p?.pg||'')}"><small class="cap">Sem preencher, uso o prazo da lei: dois dias antes de começar.</small></label>${prev_}${foot(!!p)}`},
tdec({id}){const D=trab(),p=D.pl?.[id],td=today(),y=p?.ano||+td.slice(0,4)+(td.slice(5)>'12-15'?1:0),fs=Object.entries(D.pl||{}).filter(([,x])=>x.t==='fer');return`${head(p?'Editar 13º salário':'Novo 13º salário')}<div class="f2">${sel('Ano','tan',seq(Math.min(y,+td.slice(0,4)),+td.slice(0,4)+2),y)}${sel('Meses trabalhados no ano','tme',seq(1,12),p?.meses||12)}</div>${sel('Como vai receber','tmo',Object.entries(MODO),p?.modo||'dois')}${sel('Quais férias','tfe',fs.length?fs.map(([k,x])=>[k,plNome(x)]):[['','Nenhuma cadastrada']],p?.fer||fs[0]?.[0]||'')}
  ${dtc('1ª parcela em','td1',p?.d1||utilAte(y+'-11-30'))}${dtc('2ª parcela em','td2',p?.d2||utilAte(y+'-12-20'))}${prev_}${foot(!!p)}`},
tplr({id}){const p=trab().pl?.[id];return`${head(p?'Editar PLR':'Nova PLR')}${sel('Informar em','tun',[['v','Valor em reais'],['s','Número de salários']],p?.un||'v')}${cen('Total bruto no ano','v',p?.val?campo(p.val):'')}<label>Quantos salários<input id="tqt" inputmode="decimal" autocomplete="off" placeholder="1,5" value="${p?.qtd?String(p.qtd).replace('.',','):''}"></label>${sel('Parcelas','tnp',[['2','Duas'],['1','Uma']],p?.n||2)}
  <label>Quanto vem na 1ª (%)<input id="tpc" type="number" inputmode="numeric" min="1" max="99" value="${p?.pct||50}"></label>${dtc('1ª parcela em','td1',p?.d1)}${dtc('2ª parcela em','td2',p?.d2)}${prev_}${foot(!!p)}`},
goal({id}){const g=S.goal[id];return`${head((g?'Editar':'Novo')+' cofrinho')}<label>Nome<input id="name" maxlength="60" autocomplete="off" value="${esc(g?.name)}" placeholder="Viagem, reserva, compra"></label>${money('Quanto quer juntar',g?campo(g.target):'')}<label>Prazo (opcional)<input id="due" type="date" value="${esc(g?.due||'')}"></label><div class="fl">Símbolo<div class="eg" role="radiogroup" aria-label="Símbolo">${[...new Set([g?.emoji||'🎯',...EMOS])].map((e,i)=>`<label><input type="radio" name="emoji" id="emo${i}" value="${esc(e)}" ${i?'':'checked'} aria-label="${esc(e)}"><span>${esc(e)}</span></label>`).join('')}</div></div>${cores(g?corDe(g):3)}<p class="hint">O dinheiro continua nas suas contas. O cofrinho só marca quanto está reservado.</p>${foot(!!g)}`},
gmov({id,k,v}){const g=S.goal[id],m=S.gmov[k],out=m?m.val<0:v==='out';return`${head(m?'Editar movimento':view==='cofre'?'Adicionar movimento':out?'Retirar do cofrinho':'Guardar no cofrinho')}<p class="hint">${esc(g?.name)}, com ${fmt(savedIn(id))} guardados</p>
  ${seg('dir','Tipo',[['din','in','Depósito'],['dout','out','Retirada']],out?'out':'in')}${money('Valor',m?campo(Math.abs(m.val)):'')}<label>Data<input id="date" type="date" value="${esc(m?.on||today())}"></label><label>Observação (opcional)<input id="note" maxlength="80" autocomplete="off" value="${esc(m?.note)}"></label>${foot(!!m)}`}
});
// gravação dos formulários de cofrinho: devolve [ops, texto] ou uma mensagem de erro
function saveGoal(kind,a,id,v,g){
  if(kind==='goal'){if(!(v>0))return'Informe quanto quer juntar.';const due=g('due');if(due&&!/^\d{4}-\d\d-\d\d$/.test(due))return'Confira o prazo.';
    return[[['goal',id,{...S.goal[id],id,name:g('name'),target:v,due,on:S.goal[id]?.on||today(),emoji:rad('emoji')||'🎯',cor:+rad('cor')||3}]],'Cofrinho salvo.']}
  if(!S.goal[a.id])return'Este cofrinho mudou. Feche e abra de novo.';
  if(!(v>0))return'Informe um valor maior que zero.';if(!/^\d{4}-\d\d-\d\d$/.test(g('date')))return'Informe a data.';
  const out=rad('dir')==='out',old=S.gmov[a.k],rest=savedIn(a.id)-(old?.val||0);
  if(rest+(out?-v:v)<0)return out?`Só há ${fmt(rest)} para retirar.`:'Com esse valor, o cofrinho ficaria negativo.';
  const mid=old?.id||uid();return[[['gmov',mid,{...old,id:mid,goal:a.id,val:out?-v:v,on:g('date'),note:g('note')}]],old?'Movimento atualizado.':out?'Retirada registrada.':'Valor guardado.']}

/* ---------- lançamento rápido: atalhos tirados dos avulsos mais repetidos ---------- */
const plainTxt=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim();
function shortcuts(){
  const g={};
  for(const t of Object.values(S.tx)){if(t.rep||t.lbl||t.val<=0||t.desc==='Sem descrição')continue;
    if(t.card?!S.card[t.card]||S.card[t.card].off:t.acc&&(!S.acc[t.acc]||S.acc[t.acc].off))continue;
    if(t.type==='t'&&(!S.acc[t.to]||S.acc[t.to].off))continue;
    const k=[plainTxt(t.desc),t.type,t.cat,t.sub,t.card||'',t.acc||'',t.to||''].join('|'),x=g[k]||=({n:0,t});x.n++;if(t.date>=x.t.date)x.t=t}
  return Object.values(g).filter(x=>x.n>1).sort((a,b)=>b.n-a.n||(a.t.date<b.t.date?1:-1)).slice(0,6).map(x=>x.t)}
const quickBar=p=>{const l=shortcuts().filter(t=>!p||t.type===(p==='r'?'r':'d')&&(p!=='v'||!t.card));return l.length?`<div class="qk" role="group" aria-label="Atalhos dos lançamentos mais repetidos">${l.map(t=>`<button type="button" data-a="quick" data-id="${esc(t.id)}"><strong>${esc(t.desc)}</strong><small>${fmt(t.val)}, ${esc(S.card[t.card]?cardName(S.card[t.card]):S.acc[t.acc]?accName(S.acc[t.acc]):'sem conta')}</small></button>`).join('')}</div>`:''};
function quick(id){
  const t=S.tx[id];if(!t||form?.kind!=='tx'||form.a.id)return;form.dirty=true;
  $('ty'+t.type).checked=true;sync('type');$('rep').value='';$('neg').checked=false;$('date').value=today();
  $('desc').value=t.desc;$('acc').value=t.card?'c:'+t.card:t.acc?'a:'+t.acc:'';if(t.type==='t')$('to').value=t.to;
  $('cat').value=(t.cat||'')+'|'+(t.sub||'');if(!$('cat').value)$('cat').value='|';
  sync('acc');sync('date');$('v').value=campo(t.val);$('v').focus();$('v').select()}

/* ---------- importar extrato ou fatura ----------
   O arquivo é lido só no navegador. Nada é gravado antes de confirmar. Valores na lista usam o sinal do
   dinheiro: negativo saiu (despesa ou compra), positivo entrou (receita ou estorno). */
let imp=null,quiet=false;
const MAXROWS=2000;
function decode(buf){
  const b=new Uint8Array(buf);
  if(b[0]===0xff&&b[1]===0xfe)return new TextDecoder('utf-16le').decode(buf);
  try{return new TextDecoder('utf-8',{fatal:true}).decode(buf)}catch{return new TextDecoder('windows-1252').decode(buf)}}
function parseCSV(s,sep){
  const out=[];let row=[],c='',inQ=false;
  for(let i=0;i<s.length;i++){const x=s[i];
    if(inQ){if(x==='"'){if(s[i+1]==='"'){c+='"';i++}else inQ=false}else c+=x}
    else if(x==='"'&&!c.trim()){inQ=true;c=''}
    else if(x===sep){row.push(c.trim());c=''}
    else if(x==='\n'||x==='\r'){if(x==='\r'&&s[i+1]==='\n')i++;row.push(c.trim());c='';if(row.some(Boolean))out.push(row);row=[]}
    else c+=x}
  row.push(c.trim());if(row.some(Boolean))out.push(row);return out}
function splitFile(s){ // escolhe o separador que dá colunas mais regulares
  s=s.replace(/^\ufeff/,'');const m=s.match(/^sep=(.)\r?\n/i);if(m)return parseCSV(s.slice(m[0].length),m[1]);
  let best=null,top=0;
  for(const sep of[';',',','\t','|']){const l=parseCSV(s.slice(0,20000),sep).slice(0,60),n={};l.forEach(r=>r.length>1&&(n[r.length]=(n[r.length]||0)+1));
    const good=l.filter(r=>r.some(x=>readDate(x))&&r.length>1).length,score=Math.max(0,...Object.values(n))+good*3;if(score>top){top=score;best=sep}}
  return best?parseCSV(s,best):[]}
function readDate(s){
  s=String(s).trim();let m,y,o,d;
  if(m=s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?:$|[T\s])/))[,y,o,d]=m;
  else if(m=s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4}|\d{2})(?:$|[T\s])/)){[,d,o,y]=m;if(y.length===2)y='20'+y}
  else return'';
  if(+y<1990||+y>2100||+o<1||+o>12||+d<1||+d>new Date(+y,+o,0).getDate())return'';
  return y+'-'+p2(+o)+'-'+p2(+d)}
// dec: ',' ou '.' quando se sabe qual é o separador decimal do arquivo
function readVal(s,dec){
  s=String(s).replace(/−/g,'-').replace(/R\$|BRL/gi,'').replace(/[\s\u00a0]/g,'');let neg=false,m;
  if(m=s.match(/^\((.+)\)$/)){neg=true;s=m[1]}
  if(m=s.match(/^(.+?)([DC])$/i)){if(/d/i.test(m[2]))neg=!neg;s=m[1]}
  if(/^-/.test(s)){neg=!neg;s=s.slice(1)}else if(/-$/.test(s)){neg=!neg;s=s.slice(0,-1)}s=s.replace(/^\+/,'');
  if(!/^\d[\d.,]*$/.test(s))return NaN;
  const c=s.lastIndexOf(','),p=s.lastIndexOf('.');if(c>=0&&p>=0)dec=c>p?',':'.';
  else if(!dec)dec=/[.,]\d{3}$/.test(s)&&!/^0/.test(s)?(c>=0?'.':','):c>=0?',':'.';
  const th=dec===','?'.':',',parts=s.split(dec);if(parts.length>2)return NaN;
  if(parts[0].includes(th)&&!new RegExp('^\\d{1,3}(\\'+th+'\\d{3})+$').test(parts[0])||(parts[1]||'').includes(th))return NaN;
  const v=Math.round(parseFloat(parts[0].split(th).join('')+'.'+(parts[1]||'0'))*100);return neg?-v:v}
const DC=/^(d|c|d[eé]bito|cr[eé]dito|entrada|sa[ií]da)$/i;
function detect(rows){ // adivinha as colunas pelo cabeçalho e pelo conteúdo
  const W=Math.max(0,...rows.slice(0,200).map(r=>r.length)),first=rows.findIndex(r=>r.length>1&&r.some(readDate)),map={date:-1,desc:-1,val:-1,cin:-1,cout:-1,dc:-1,dec:''};
  if(first<0)return{map,head:rows[0]||[],W,ok:false};
  const hd=rows.slice(0,first).reverse().find(r=>r.filter(Boolean).length>1)||[],data=rows.slice(first,first+200).filter(r=>r.some(readDate)),nz=(i,f)=>{const v=data.map(r=>r[i]||'').filter(Boolean);return v.length?v.filter(f).length/v.length:0};
  const h=hd.map(plainTxt),cols=[...Array(W).keys()],find=(re,ok)=>cols.find(i=>re.test(h[i]||'')&&!/saldo|balance/.test(h[i])&&ok(i))??-1;
  const isD=i=>nz(i,readDate)>.7,isN=i=>nz(i,x=>!isNaN(readVal(x)))>.7&&!isD(i),isT=i=>!isD(i)&&!isN(i)&&nz(i,x=>/[a-z]/i.test(x))>.5;
  map.date=find(/^data|^date|^dt/,isD);if(map.date<0)map.date=cols.find(isD)??-1;
  map.dc=cols.find(i=>nz(i,x=>DC.test(x))===1)??-1;
  map.val=find(/valor|amount|quantia|value/,isN);
  const ci=find(/entrada|credito|credit/,isN),co=find(/saida|debito|debit/,isN);
  if(map.val<0&&ci>=0&&co>=0){map.cin=ci;map.cout=co}
  if(map.val<0&&map.cin<0){const l=cols.filter(i=>isN(i)&&!/saldo|balance|documento|^id|numero|parcela/.test(h[i]||''));map.val=l.find(i=>nz(i,x=>/[.,]\d{2}\D*$/.test(x))>.5)??l[0]??-1}
  map.desc=find(/descri|histor|lancamento|title|titulo|estabelecimento|memo|detalhe/,isT);
  if(map.desc<0){const len=i=>sum(data,r=>(r[i]||'').length);map.desc=cols.filter(i=>isT(i)&&i!==map.dc).sort((a,b)=>len(b)-len(a))[0]??-1}
  map.dec=decimal(data,map);
  return{map,head:hd,W,ok:map.date>=0&&(map.val>=0||map.cin>=0)}}
function decimal(rows,m){let c=0,p=0;rows.forEach(r=>[m.val,m.cin,m.cout].forEach(i=>{const s=(r[i]||'').replace(/[^\d.,]/g,'');if(/,\d{1,2}$/.test(s))c++;else if(/\.\d{1,2}$/.test(s))p++}));return c&&p?'':c?',':p?'.':','}
function parseOFX(s){
  const un=x=>x.replace(/&(amp|lt|gt|quot|apos|#39|nbsp);/gi,(_,k)=>({amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",'#39':"'",nbsp:' '})[k.toLowerCase()]);
  return s.split(/<STMTTRN>/i).slice(1).map(b=>{const g=k=>un((b.match(new RegExp('<'+k+'>([^<\\r\\n]*)','i'))||[])[1]||'').trim(),d=g('DTPOSTED');
    return[d.slice(0,4)+'-'+d.slice(4,6)+'-'+d.slice(6,8),g('MEMO')||g('NAME'),g('TRNAMT')]})}

/* ---------- fatura em PDF ----------
   Lida no próprio aparelho, pela posição das palavras: cada compra começa numa data e termina no valor alinhado à coluna de R$.
   Não depende de um banco só. A soma das compras é comparada com o total impresso, para um erro de leitura não passar em silêncio. */
let pdfLib=null;
const pdfAbre=()=>pdfLib||=import('./pdf.min.mjs').then(m=>{m.GlobalWorkerOptions.workerSrc=new URL('pdf.worker.min.mjs',document.baseURI).href;return m}).catch(()=>{pdfLib=null;throw'Não consegui carregar o leitor de PDF. Confira a internet e tente de novo.'});
/* Alguns bancos salvam a fatura como foto, sem texto. Aí o texto é reconhecido na imagem, também só neste aparelho. O leitor tem
   uns 5 MB e só é baixado nesse caso. */
async function pdfImagem(doc,diz){
  diz('Esta fatura é uma imagem. Preparando a leitura…');const base=new URL('ocr/',document.baseURI).href;let w;
  try{const m=await import('./ocr/tesseract.esm.min.js');w=await(m.createWorker||m.default.createWorker)('por',1,{workerPath:base+'worker.min.js',corePath:base+'tesseract-core-simd-lstm.wasm.js',langPath:base.slice(0,-1),workerBlobURL:false,gzip:true})}
  catch{w?.terminate();throw'Esta fatura é uma imagem, e não consegui carregar o leitor de imagem. Confira a internet e tente de novo.'}
  // [como procurar o texto, largura da imagem]: se a soma não bater com o total, tenta de outro jeito e fica com a melhor leitura
  try{let bom=null;const N=Math.min(doc.numPages,15);
    for(const[k,[modo,larg]]of[['11',1650],['11',2050],['6',2050],['4',1650]].entries()){const P=[];await w.setParameters({tessedit_pageseg_mode:modo});
      for(let i=1;i<=N;i++){diz(`${k?'A soma não bateu, lendo de outro jeito':'Lendo a imagem'}, página ${i} de ${N}…`);const pg=await doc.getPage(i),v=pg.getViewport({scale:larg/pg.getViewport({scale:1}).width}),c=document.createElement('canvas');c.width=Math.round(v.width);c.height=Math.round(v.height);
        await pg.render({canvas:c,viewport:v,background:'#fff'}).promise;const d=(await w.recognize(c,{},{blocks:true})).data,H=c.height;c.width=c.height=0;pg.cleanup();
        P.push((d.blocks||[]).flatMap(b=>b.paragraphs.flatMap(p=>p.lines)).flatMap(l=>{const y=H-(l.bbox.y0+l.bbox.y1)/2,h=Math.min(l.bbox.y1-l.bbox.y0,40);
          return l.words.filter(x=>/[\p{L}\d]/u.test(x.text)).map(x=>({k:1,s:x.text.replace(/(\d)\.(\d{2})$/,'$1,$2').replace(/^\W*(\d\d\/\d\d)[.,;:']+$/,'$1'),x:x.bbox.x0,y,w:x.bbox.x1-x.bbox.x0,h}))}))}
      const x=pdfLer(P);if(!bom||x.ok||x.linhas.length&&(!bom.n||x.erro<bom.erro))bom={P,n:x.linhas.length,erro:x.erro};
      if(x.ok||!P.some(p=>p.length)||k&&x.total===null&&x.linhas.length)break}
    return bom.P}
  finally{w.terminate()}}
async function pdfPaginas(buf,senha,diz=()=>{}){
  const m=await pdfAbre();let doc;
  try{doc=await m.getDocument({data:new Uint8Array(buf),password:senha||undefined,useWasm:false,verbosity:0}).promise}
  catch(e){if(e?.name==='PasswordException')throw{senha:1,errada:!!senha};throw'Não consegui abrir este PDF. Baixe o arquivo de novo e tente outra vez.'}
  try{const P=[];for(let i=1;i<=Math.min(doc.numPages,60);i++){const c=await(await doc.getPage(i)).getTextContent();P.push(c.items.filter(x=>x.str?.trim()&&Math.abs(x.transform[1])<.01).map(x=>({s:x.str,x:x.transform[4],y:x.transform[5],w:x.width,h:Math.abs(x.transform[3])||8})))}
    return P.some(p=>p.length)?P:await pdfImagem(doc,diz)}
  finally{doc.destroy?.();doc.loadingTask?.destroy?.()}}
const PDIN=/^[-+]?(?:R\$)?-?(?:\d{1,3}(?:\.\d{3})+|\d+),\d{2}(?:-|[CD])?$/i,PDATA=/^(0?[1-9]|[12]\d|3[01])\/(0?[1-9]|1[0-2])(?:\/(\d{4}|\d{2}))?$/,PMES='jan fev mar abr mai jun jul ago set out nov dez'.split(' ');
function pdfLinhas(items){ // junta em linhas; cada palavra guarda onde começa (x) e termina (z)
  const W=[];for(const i of items)for(const m of i.s.matchAll(/\S+/g)){const u=i.w/i.s.length;W.push({s:m[0],x:i.x+u*m.index,z:i.x+u*(m.index+m[0].length),y:i.y,h:i.h,k:i.k})}
  const L=[];for(const w of W.sort((a,b)=>b.y-a.y)){const l=L.at(-1);if(l&&l.y-w.y<=Math.max(2,w.h*.35))l.w.push(w);else L.push({y:w.y,w:[w]})}
  for(const l of L){const o=[];for(const w of l.w.sort((a,b)=>a.x-b.x)){const p=o.at(-1),g=p?w.x-p.z:99;
    if(p&&(!w.k&&g<w.h*.1||/^[-+](R\$)?$/.test(p.s)&&PDIN.test(w.s)&&g<w.h||/^[-+CD]$/.test(w.s)&&/^(R\$)?[\d.]+,\d{2}$/.test(p.s)&&g<w.h)){p.s+=w.s;p.z=w.z}else o.push({...w})}
    l.w=o;l.t=plainTxt(o.map(w=>w.s).join(' '))}
  return L}
function pdfPerto(P,re,tipo){ // o valor ou a data à direita do rótulo, ou logo abaixo dele
  for(const L of P)for(const[i,l]of L.entries()){const m=l.t.match(re);if(!m)continue;
    const a=l.w[l.t.slice(0,m.index).split(' ').length-1]||l.w[0],d=l.w.find(w=>w.x>a.x&&tipo.test(w.s));let q=null;
    for(const n of L.slice(i+1)){if(l.y-n.y>48)break;for(const w of n.w)if(tipo.test(w.s)){const k=l.y-n.y+Math.abs(w.x-a.x)/2;if(!q||k<q.k)q={k,s:w.s}}}
    const lado=d&&(!q||(d.x-a.x)/2<=q.k+40)?d.s:q?.s;if(lado)return lado}
  return''}
function pdfLer(paginas){
  const P=paginas.map(pdfLinhas),T=[],cheia=/^\d{1,2}\/\d{1,2}\/\d{4}$/,val=s=>readVal(s.replace(/C$/i,'-').replace(/D$/i,''),',');
  const datas=P.flat().flatMap(l=>l.w.filter(w=>cheia.test(w.s)).map(w=>readDate(w.s))).filter(Boolean).sort(),venc=readDate(pdfPerto(P,/vencimento/,cheia)),ref=venc||datas.at(-1)||today();
  const total=[/total (da|desta|de sua) fatura/,/total a pagar|valor total/,/valor da fatura/].map(re=>pdfPerto(P,re,PDIN)).filter(Boolean).map(val)[0]??null,totais=P.flat().filter(l=>/total/.test(l.t)).flatMap(l=>l.w.filter(w=>PDIN.test(w.s)).map(w=>val(w.s)));
  let cid=0;
  for(const[pg,L]of P.entries()){let fut=false;
    for(const l of L){
      if(!l.w.some(w=>PDIN.test(w.s))){if(/proxim[ao]s? faturas?|lancamentos futuros|parcelas futuras/.test(l.t))fut=true;else if(/lancamentos|historico/.test(l.t))fut=false;
        if(/historico|descricao|lancamentos/.test(l.t)){const c=l.w.find(w=>/^cidade$/i.test(w.s));if(c)cid=c.x}}
      let t=null;const fecha=()=>{if(t?.v.length&&/[a-z]{2}/i.test(t.d.map(w=>w.s).join('')))T.push(t);t=null};
      for(let i=0;i<l.w.length;i++){const w=l.w[i],n=l.w[i+1],mm=n&&PMES.indexOf(plainTxt(n.s).replace(/\W/g,'').slice(0,3)),ext=/^\d{1,2}$/.test(w.s)&&+w.s<32&&+w.s&&mm>=0&&/^[a-z]{3}\W?$/i.test(n.s);
        const m=w.s.match(PDATA);if((m||ext)&&(!t||t.v.length)){fecha();t={pg,fut,x:w.x,dd:m?+m[1]:+w.s,mm:m?+m[2]:mm+1,aa:m?.[3]||'',d:[],v:[]};if(ext)i++;continue}
        if(!t||t.fim)continue;if(/^(R\$|US\$|USD|\$)$/i.test(w.s))continue;
        if(PDIN.test(w.s))t.v.push({z:w.z,v:val(w.s)});else if(/^[\d.,%]+$/.test(w.s)&&t.v.length)continue;else if(t.v.length)t.fim=1;else t.d.push(w)}
      fecha()}}
  // a coluna do valor é a borda direita que mais se repete entre as linhas que começam no mesmo lugar
  const R=[];let ant=0,ult=null;for(const t of T){const q={};T.filter(o=>Math.abs(o.x-t.x)<12).forEach(o=>{const k=Math.round(o.v.at(-1).z/4);q[k]=(q[k]||0)+1});
    const z=4*+Object.entries(q).sort((a,b)=>b[1]-a[1])[0][0],v=(t.v.findLast(o=>Math.abs(o.z-z)<=8)||t.v.at(-1)).v;
    const vz=t.v[0].z,D=cid>t.x+30&&cid<vz&&t.d.some(w=>w.x<cid-3)?t.d.filter(w=>w.x<cid-3):t.d,desc=D.map(w=>w.s).join(' ').replace(/^[-–—•·|\s]+/,'').trim();
    if(/^(saldo|fatura) anterior/.test(plainTxt(desc)))ant=v;
    if(!v||/^(saldo|total|vencimento|limite)/.test(plainTxt(desc)))continue;
    const p=parcDe(desc),a=p?+p.split('/')[0]:1;let y=t.aa?+(t.aa.length===2?'20'+t.aa:t.aa):+ref.slice(0,4);const dt=()=>y+'-'+p2(t.mm)+'-'+p2(Math.min(t.dd,new Date(y,t.mm,0).getDate()));
    if(!t.aa){if(dt()>addD(ref,5))y--;const longe=()=>Math.abs(num(ymOf(ref))-num(ymOf(dt()))-a);while(a>1){const x=longe();y--;if(longe()>=x){y++;break}}} // parcela traz a data da compra: vale o ano que combina com o número dela
    // imagem cortada na virada da página repete a última linha no topo da seguinte
    const x={date:dt(),desc,v,fut:t.fut,pg:t.pg};x.rep=!!ult&&ult.pg===t.pg-1&&ult.v===v;R.push(x);ult=x}
  // compras das próximas faturas e linhas repetidas pelo corte ficam de fora quando o total prova; sem prova, só as próximas faturas
  if(!ant)ant=val(pdfPerto(P,/saldo anterior|fatura anterior/,PDIN)||'0,00')||0;
  const pag=r=>r.v<0&&PAGF.test(plainTxt(r.desc)),soma=l=>sum(l.filter(r=>!pag(r)),r=>r.v),A=R.filter(r=>!r.fut),semR=l=>l.filter(r=>!r.rep),tot=total??(totais.length===1?totais[0]:null),alvo=total===null?totais:[total,...totais];
  const resto=l=>ant+sum(l.filter(pag),r=>r.v),bate=l=>l.length&&alvo.some(t=>t===soma(l)||ant&&t===soma(l)+resto(l)),dif=l=>tot===null?1e12:Math.min(Math.abs(soma(l)-tot),ant?Math.abs(soma(l)+resto(l)-tot):1/0);
  const linhas=[A,semR(A),R,semR(R)].find(bate)||(A.length&&dif(A)<=dif(R)?A:R),s=soma(linhas),so=alvo.includes(s);
  return{linhas,venc,ref,total:tot,soma:s,erro:dif(linhas),ok:!!bate(linhas),resto:!so&&ant?resto(linhas):0}}
// o desenho do arquivo sem o conteúdo: letras viram "a", números viram "0"; só palavras de cabeçalho ficam legíveis
const pdfModelo=P=>P.map((p,i)=>`-- ${i+1}\n`+pdfLinhas(p).map(l=>Math.round(l.y)+' '+l.w.map(w=>Math.round(w.x)+'-'+Math.round(w.z)+':'+(/^(data|historico|descricao|cidade|lancamentos?|cotacao|dolar|us\$|r\$|total|totais|para|da|de|do|em|fatura|faturas|vencimento|pagamento|saldo|anterior|proximas?|parcelas?|parceladas?|compras?|creditos?|debitos?|cartao|numero|limite|resumo|despesas|valor)$/.test(plainTxt(w.s))?w.s:w.s.replace(/\p{Lu}/gu,'A').replace(/\p{Ll}/gu,'a').replace(/\d/g,'0'))).join(' ')).join('\n')).join('\n').slice(0,60000);
async function lerPdf(job,vez,f,buf,senha){
  if(job.dest[0]!=='c')throw{semCartao:1};
  const diz=s=>{if(imp===job&&job.vez===vez){job.lendo=s;render()}};diz('Abrindo o PDF…');
  const P=await pdfPaginas(buf,senha,diz);if(imp!==job||job.vez!==vez)return false;
  if(!P.some(p=>p.length))throw'Não encontrei texto neste PDF, nem reconhecendo a imagem.';
  imp.modelo=pdfModelo(P);const x=pdfLer(P);if(!x.linhas.length)throw'Abri o PDF, mas não reconheci as compras. O desenho desta fatura é novo para mim.';
  imp.pdf={venc:x.venc,ref:x.ref,total:x.total,soma:x.soma,ok:x.ok,resto:x.resto};imp.ofx=1;imp.raw=x.linhas.map(r=>[r.date,r.desc,(-r.v/100).toFixed(2)]);imp.map={date:0,desc:1,val:2,cin:-1,cout:-1,dc:-1,dec:'.'};imp.head=['Data','Descrição','Valor'];imp.W=3;imp.sure=true;return true}
const pdfInfo=()=>{const p=imp.pdf;if(!p)return'';const cp=btn('ipmod','Copiar modelo sem dados','lk');
  return p.ok?`<p class="pdfi ok">${ic('okc')}<span>As compras somam <b>${fmt(p.soma)}</b>${p.resto?`. ${p.resto>0?`Com <b>${fmt(p.resto)}</b> que ficaram da fatura anterior`:`Descontando <b>${fmt(-p.resto)}</b> da fatura anterior`}, batem com o total de <b>${fmt(p.soma+p.resto)}</b>.`:' e batem com a fatura.'}</span></p>`
  :`<div class="pdfi">${ic('al')}<span>${p.total===null?`As compras lidas somam <b>${fmt(p.soma)}</b>, mas não achei o total da fatura no arquivo. Compare com o do banco antes de importar.`:`As compras lidas somam <b>${fmt(p.soma)}</b> e a fatura diz <b>${fmt(p.total)}</b>. ${p.resto?`Contando ${fmt(p.resto)} da fatura anterior, a diferença é`:'Diferença'} de ${fmt(Math.abs(p.soma+p.resto-p.total))}: confira se falta alguma linha antes de importar.`} ${cp}</span></div>`};

/* ---------- categoria automática ----------
   Aprende com o que já foi classificado, tudo neste aparelho. Tenta, nesta ordem: a mesma descrição, o mesmo nome sem números
   e enfeites de fatura, palavras em comum e, só quando não há histórico, uma lista de nomes conhecidos. Na dúvida, não chuta.
   As classificações mais novas pesam mais, então duas correções seguidas mudam o que ele aprendeu. */
const COMMON=new Set('compra compras pagamento pagto pgto pag cartao credito debito transferencia transf enviado enviada recebido recebida pix ted doc ltda eireli mei loja lojas para por via com www das dos uma conta banco parcela parc fatura brasil bra sao paulo rio janeiro belo horizonte mercadopago pagseguro picpay sumup stone cielo getnet'.split(' '));
const words=s=>[...new Set(plainTxt(s).replace(/\bifd\b/g,'ifood').replace(PARC,' ').split(/[^a-z0-9]+/).map(w=>w==='99'?w:w.replace(/\d+/g,'')).filter(w=>w==='99'||w.length>2&&!COMMON.has(w)))];
const NOMES=[['ifood','extras|iFood'],['uber ?eats|rappi|ze delivery|aiqfome|padaria|lanchonete|cafeteria|confeitaria|sorveteria','extras|Alimentação/Bebida'],
['restaurante|pizzaria|churrascaria|hamburgueria|mc ?donald s?|burger king|outback|subway','extras|Restaurante'],['uber|99|99 ?(app|pop|taxi)|cabify|indrive','transporte|Aplicativo'],
['posto|auto posto|shell|ipiranga|combustivel|gasolina|etanol','transporte|Combustível'],['estacionamento|pedagio|sem parar|conectcar|veloe|estapar','transporte|Pedágio/Estacionamento'],['seguro auto|seguro carro|porto seguro','transporte|Seguro'],
['netflix|spotify|disney|hbo|prime video|amazon prime|amazonprime|youtube|deezer|globoplay|icloud|apple com bill|google one|crunchyroll|chatgpt|openai','assinaturas|'],
['drogaria|drogasil|droga ?raia|farmacia|pague menos|panvel|ultrafarma|drogarias','saude|Farmácia'],['smart ?fit|academia|gympass|wellhub|totalpass|bluefit','saude|Academia'],['unimed|hapvida|amil|plano de saude','saude|Plano de saúde'],
['mercado ?livre|amazon|shopee|aliexpress|magalu|magazine luiza|americanas|casas bahia','extras|Compras variadas'],['supermercados?|mercado|mercadinho|carrefour|assai|atacadao|atacadista|pao de acucar|hortifruti|sacolao','mercado|'],
['energia|enel|cemig|cpfl|copel|equatorial|neoenergia','moradia|Energia'],['sabesp|copasa|sanepar|embasa|saneago','moradia|Água'],['internet|vivo fibra','moradia|Internet'],['vivo|claro|tim','moradia|Telefone/Celular'],
['cinema|cinemark|ingresso|steam|playstation|xbox','extras|Lazer'],['renner|riachuelo|zara|nike|adidas|centauro|shein','pessoais|Roupas/Sapatos'],['barbearia|barbeiro|cabeleireiro|manicure|boticario|natura|sephora','pessoais|Estética/Beleza'],
['decolar|latam|airbnb|booking|hotel|pousada','extras|Viagens'],['fies','educacao|FIES'],['papelaria|livraria','educacao|Material escolar'],['iptu','temporarios|IPTU'],['ipva','temporarios|IPVA'],['emprestimo','temporarios|Empréstimo/Dívidas'],
['salario','salario|','r'],['13 ?salario|decimo terceiro','decimo|','r'],['ferias','ferias|','r'],['plr','plr|','r']].map(([re,c,t])=>[new RegExp('(^|[^a-z0-9])('+re+')(?![a-z0-9])'),c,t||'d']);
let LRN=null;
function learner(mao=[]){ // mao: o que a pessoa acabou de escolher na tela, [tipo, descrição, categoria]
  if(!mao.length&&LRN?.tx===S.tx&&LRN.cat===S.cat)return LRN.f;
  const full={},chave={},tok={},ok=allCats(),vote=(o,k,c,q)=>{const x=o[k]||=({n:0,v:{}});x.v[c]=(x.v[c]||0)+q**x.n++};
  const vale=(c,sb)=>{const x=ok[c];return x&&!x.off&&(!x.subs.length||x.subs.includes(sb))?c+'|'+(x.subs.length?sb:''):''};
  const poe=(ty,desc,c)=>{const w=words(desc);vote(full,ty+plainTxt(desc),c,.6);if(w.length)vote(chave,ty+[...w].sort().join(' '),c,.6);w.forEach(x=>vote(tok,ty+x,c,.9))};
  for(const[ty,d,c]of mao)for(let i=0;i<3;i++)poe(ty,d,c);
  for(const t of Object.values(S.tx).sort((a,b)=>a.date<b.date?1:-1)){const c=t.type==='t'?'':vale(t.cat,t.sub);if(c)poe(t.type,t.desc,c)}
  const best=o=>Object.entries(o?.v||o||{}).sort((a,b)=>b[1]-a[1])[0];
  const f=(ty,desc)=>{
    const w=words(desc),h=best(full[ty+plainTxt(desc)])||w.length&&best(chave[ty+[...w].sort().join(' ')]);if(h)return h[0];
    // a primeira palavra costuma ser o nome da loja, por isso pesa mais; palavra desconhecida derruba a certeza
    const s={};let max=0;w.forEach((x,i)=>{const p=i?1:1.5,o=tok[ty+x];max+=p;if(!o)return;const T=sum(Object.values(o.v),v=>v);for(const c in o.v)s[c]=(s[c]||0)+p*(o.v[c]/T)**2*(T/(T+.5))});
    const b=best(s);if(b&&b[1]>=max*.4)return b[0];
    const t=plainTxt(desc).replace(/\bifd\b/g,'ifood').replace(/[^a-z0-9]+/g,' '),n=NOMES.find(([re,,k])=>k===ty&&re.test(t));
    return n&&vale(...n[1].split('|'))||'|'};
  if(!mao.length)LRN={tx:S.tx,cat:S.cat,f};return f}
const parecido=(a,b)=>{const w=words(a);return w.length?words(b).some(x=>w.includes(x)):plainTxt(a)===plainTxt(b)};
// uma escolha feita à mão vale na hora para os parecidos da mesma lista. L: [{ty,desc,cat,hand}]; devolve os índices que mudaram
function espalha(L,i){
  const g=learner(L.filter(x=>x.hand&&x.cat!=='|').map(x=>[x.ty,x.desc,x.cat])),m=[];if(L[i].cat==='|')return m;
  L.forEach((x,k)=>{if(k===i||x.hand||x.ty!==L[i].ty||!parecido(L[i].desc,x.desc))return;const c=g(x.ty,x.desc);if(c!=='|'&&c!==x.cat){x.cat=c;m.push(k)}});return m}

/* sem categoria: junta os parecidos, sugere e grava de uma vez */
const semCat=()=>{const ok=allCats();return Object.values(S.tx).filter(t=>t.type!=='t'&&!ok[t.cat])};
let CLS=[];
function classificar(){
  const G={},f=learner();semCat().forEach(t=>{const k=t.type+(words(t.desc).sort().join(' ')||plainTxt(t.desc)),x=G[k]||=({ty:t.type,desc:t.desc,ids:[],v:0});x.ids.push(t.id);x.v+=t.val});
  CLS=Object.values(G).sort((a,b)=>b.ids.length-a.ids.length||b.v-a.v).slice(0,80);CLS.forEach(x=>x.cat=f(x.ty,x.desc));
  if(!CLS.length)return toast('Tudo já tem categoria.');
  janela('Classificar',`<p class="hint">Confira as sugestões. Ao escolher uma categoria, os parecidos da lista mudam junto. O que ficar sem categoria não é gravado.</p><div class="cls">${CLS.map((x,i)=>`<label><span><strong>${esc(x.desc)}</strong><small>${x.ids.length>1?x.ids.length+' lançamentos, ':''}${fmt(x.v)}</small></span><select data-g="${i}">${catOpts(x.ty,x.cat)}</select></label>`).join('')}</div>`,`<div class="fa">${btn('clsok','','btn pri','id="clsb"')}</div>`);clsBar()}
function clsBar(){const n=sum(CLS.filter(x=>x.cat!=='|'),x=>x.ids.length),b=$('clsb');b.disabled=!n;b.textContent=n?`Salvar ${n} ${n===1?'lançamento':'lançamentos'}`:'Escolha uma categoria'}
async function clsOk(){
  if(!db||!ready)return toast('Ainda sem conexão com seus dados. Nada foi salvo.');const b=$('clsb');b.disabled=true;
  const ops=[],antes=[];CLS.filter(x=>x.cat!=='|').forEach(x=>{const[cat,sub]=x.cat.split('|');x.ids.forEach(id=>{const t=S.tx[id];if(t){ops.push(['tx',id,{...t,cat,sub}]);antes.push(['tx',id,t,{...t,cat,sub}])}})});
  const{done,err}=await many(ops),ids=new Set(done.map(o=>o[1]));undo=antes.filter(o=>ids.has(o[1]));$('mais').close();render();
  toast(err?`Salvei ${done.length} de ${ops.length}. Confira a conexão e tente de novo.`:`${done.length} ${done.length===1?'lançamento classificado':'lançamentos classificados'}.`,undo.length>0)}
const btCls=l=>l.length?btn('cls',ic('tag')+`Classificar ${l.length} sem categoria`,'btn'):'';

// tela de escolha: busca, as mais usadas e as categorias fechadas. Quem tem subcategorias só abre; o que se escolhe é a subcategoria.
const catOk=(id,b)=>{const c=allCats()[id];return!!c&&(b?c.subs.includes(b):!c.subs.length)};
const cpB=(id,b,cl='',dica='')=>btn('catset',`<span aria-hidden="true">${esc(emoOf(id,b))}</span> <span>${esc(b||allCats()[id].name)}${dica?`<small>${esc(dica)}</small>`:''}</span>`,cl,`data-v="${esc(id+'|'+b)}" aria-pressed="${$('cat').value===id+'|'+b}"`);
function maisUsadas(ty){
  const n={},ini=addM(ymOf(today()),-4);for(const t of Object.values(S.tx))if(t.type===ty&&t.date>=ini&&catOk(t.cat,t.sub)&&!allCats()[t.cat].off){const k=t.cat+'|'+(t.sub||'');n[k]=(n[k]||0)+1}
  return Object.entries(n).sort((a,b)=>b[1]-a[1]).slice(0,5).map(x=>x[0].split('|'))}
function escolhe(){
  const ty=rad('type'),v=$('cat').value,[vc,vs]=v.split('|'),mu=maisUsadas(ty);
  janela('Escolher categoria',`<input id="cpq" class="cpq" type="search" maxlength="40" autocomplete="off" enterkeyhint="done" placeholder="Pesquisar pelo nome" aria-label="Pesquisar categoria pelo nome"><div class="cpl" id="cpr" role="status" hidden></div>
  <div class="cpl" id="cpa">${mu.length?`<section><h3>Mais usadas</h3><div>${mu.map(([c,b])=>cpB(c,b)).join('')}</div></section>`:''}<div class="cpt">${cats(ty).map(x=>x.subs.length?`<details ${x.id===vc?'open':''}><summary><span aria-hidden="true">${esc(emoOf(x.id))}</span><span>${esc(x.name)}${x.id===vc&&vs?`<small>${esc(vs)}</small>`:''}</span>${ic('d','cv1')}</summary><div>${x.subs.map(b=>cpB(x.id,b)).join('')}${btn('subnova',ic('plus')+'Nova','nv2',`data-id="${esc(x.id)}" aria-label="Nova subcategoria em ${esc(x.name)}"`)}</div></details>`:cpB(x.id,'','cpu')).join('')}${btn('catset','Deixar sem categoria','cpu mut',`data-v="|" aria-pressed="${v==='|'}"`)}</div></div>`);
  $('cpa').querySelector('details[open]')?.scrollIntoView({block:'nearest'})}
// procura no nome da subcategoria e no da categoria; o que começa com o texto vem antes
function cpBusca(){
  const s=plainTxt($('cpq').value),r=$('cpr');$('cpa').hidden=!!s;r.hidden=!s;if(!s)return r.innerHTML='';
  const l=cats(rad('type')).flatMap(x=>(x.subs.length?x.subs:['']).map(b=>{const n=plainTxt(b||x.name),c=plainTxt(x.name);return{x,b,p:n.startsWith(s)?0:n.split(/[^a-z0-9]+/).some(w=>w.startsWith(s))?1:n.includes(s)?2:c.includes(s)?3:9}})).filter(o=>o.p<9).sort((a,b)=>a.p-b.p);
  r.innerHTML=l.length?`<div class="cpt">${l.map(o=>cpB(o.x.id,o.b,'cpu',o.b?o.x.name:'')).join('')}</div>`:'<p class="hint">Nada com esse nome. Para criar, apague a busca, abra uma categoria e toque em Nova.</p>'}
function poeCat(v){$('cat').value=v;$('mais').close();$('cat').dispatchEvent(new Event('change',{bubbles:true}))}
const limpaSub=t=>t.replace(/\|/g,'/').replace(/\s+/g,' ').trim();
async function subOk(id){
  const c=allCats()[id],n=limpaSub($('nsn').value),e=um($('nse').value.trim());if(!n)return $('nsn').focus();
  const ja=c.subs.find(b=>plainTxt(b)===plainTxt(n));if(ja)return poeCat(id+'|'+ja);
  const x={...S.cat[id],id,t:c.t,name:c.name,subs:[...c.subs,n]};if(e)x.subEmo={...x.subEmo,[n]:e};
  if(!await commit([['cat',id,x]],'Subcategoria criada.')||!$('cat'))return;$('cat').innerHTML=catOpts(rad('type'),id+'|'+n);poeCat(id+'|'+n)}

// no formulário: sugere enquanto a pessoa escreve, sem nunca trocar o que ela escolheu
function sugere(){
  const c=$('cat'),d=$('desc'),ty=rad('type');if(!c||!d||ty==='t')return;if(c.value!==(c.dataset.auto||'|'))return;
  const g=d.value.trim().length>1?learner()(ty,d.value):'|';c.value=g;if(c.value!==g)c.value='|';c.dataset.auto=c.value;$('catS').hidden=c.value==='|'}

/* ---------- lançar por voz ou por frase ----------
   entende() lê uma frase em português e devolve o que achou; o resto da frase vira a descrição. Nada é gravado sem conferir. */
const NW={um:1,uma:1,dois:2,duas:2,tres:3,quatro:4,cinco:5,seis:6,sete:7,oito:8,nove:9,dez:10,onze:11,doze:12,treze:13,quatorze:14,catorze:14,quinze:15,dezesseis:16,dezessete:17,dezoito:18,dezenove:19,vinte:20,trinta:30,quarenta:40,cinquenta:50,sessenta:60,setenta:70,oitenta:80,noventa:90,cem:100,cento:100,duzentos:200,trezentos:300,quatrocentos:400,quinhentos:500,seiscentos:600,setecentos:700,oitocentos:800,novecentos:900,mil:1000};
const NP='(?:\\d[\\d.]*(?:,\\d+)?|'+Object.keys(NW).sort((a,b)=>b.length-a.length).join('|')+')(?![a-z\\d])',NX=NP+'(?: (?:e )?'+NP+')*';
function numero(s){ // "2 mil e 500", "cento e vinte", "dez e cinquenta" (10,50)
  let t=0,u=0,ult=Infinity;for(const w of s.split(' ')){if(w==='e')continue;if(w==='mil'){t+=(u||1)*1000;u=0;ult=1000;continue}
    const v=/^\d/.test(w)?parse(w)/100:NW[w];
    if(ult<100&&!(ult>=20&&ult%10===0&&v<10)||ult>=100&&v>=ult){if(v<100)return t+u+v/100;return v}u+=v;ult=v}return t+u}
const DSEM=['domingo','segunda','terca','quarta','quinta','sexta','sabado'],MESN=MES.map(m=>m.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase());
function entende(frase){
  let o=String(frase).normalize('NFC').replace(/[!?;"“”]|[.,](?!\d)/g,' ').replace(/\s+/g,' ').trim();
  const lim=x=>[...x].map(c=>c.normalize('NFD')[0].toLowerCase()).join('');let n=lim(o);if(n.length!==o.length)o=n;
  const x={},H=today(),tem=re=>re.test(n),tira=re=>{const m=n.match(re);if(!m)return null;const a=m.index,b=a+m[0].length,j=t=>(t.slice(0,a).trimEnd()+' '+t.slice(b).trimStart()).trim();
    o=j(o);n=j(n);return m};
  const dia=(y,m,d)=>{if(m<1||m>12||d<1||d>31)return'';return dateIn(y+'-'+p2(m),d)},menos=k=>{const d=new Date(H+'T12:00');d.setDate(d.getDate()-k);return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())};
  // pergunta não é lançamento
  if(tem(/^(?:(?:e|eu|entao|sera que|me (?:diz|fala)) )*(?:posso|podemos|da (?:para|pra)|daria|consigo|quanto|quantos|quantas|qual|quais|quando|onde|como|cabe|se eu|sera|vale a pena|devo)\b/)||/\?\s*$/.test(frase))x.perg=true;
  const fut=tem(/\b(vence|vencimento|vai|vou|pagar|agendad[oa]|proximo|amanha)\b/),Y=+H.slice(0,4),M=+H.slice(5,7),passado=d=>d>H&&!fut?(+d.slice(0,4)-1)+d.slice(4):d;let m;
  // tipo
  x.type=tem(/\b(recebi|recebido|recebimento|receber|caiu|entrou|ganhei|vendi|salario|reembolso|recebeu|recebemos|depositaram|depositou|creditaram|creditad[oa]|me (?:pagou|pagaram|mandou|mandaram|enviou))\b/)?'r':'d';
  if(tem(/\bestorn[oa]\w*\b/)){x.type='d';x.neg=true}
  if(tem(/\b(pix|debito|dinheiro|boleto|ted|doc)\b/))x.conta=true; // não é compra no cartão
  // repetição e parcelas
  if(tira(/\b(?:todo mes|todos os meses|mensalmente|por mes)\b/))x.rep='m';
  if(m=tira(new RegExp('(?:\\b(?:parcelad[oa]|dividid[oa]) )?(?:\\bem )?(?<![a-z\\d,])('+NP.replace('(?![a-z\\d])','')+') ?(?:x|vezes|parcelas)\\b( de(?= (?:r\\$ ?)?(?:'+NP+')))?'))){const q=numero(m[1]);if(q>=2&&q<=480&&q%1===0){x.rep='p';x.of=q;x.cada=!!m[2]}}
  // data
  if(tira(/\b(?:antes de ontem|anteontem)\b/))x.date=menos(2);else if(tira(/\bontem\b/))x.date=menos(1);else if(tira(/\bhoje\b/))x.date=H;else if(tira(/\b(?:para )?amanha\b/))x.date=menos(-1);
  else if(m=tira(/\b(?:(?:no|em) )?(?:dia )?(\d{1,2})\/(\d{1,2})(?:\/(\d{4}|\d{2}))?(?!\d)/))x.date=m[3]?dia(m[3].length===2?'20'+m[3]:m[3],+m[2],+m[1]):passado(dia(Y,+m[2],+m[1]));
  else if(m=tira(new RegExp('\\b(?:(?:no|em) )?(?:dia )?(\\d{1,2}|primeiro) de ('+MESN.join('|')+')(?: de (20\\d\\d))?\\b'))){const k=MESN.indexOf(m[2])+1,d=m[1]==='primeiro'?1:+m[1];x.date=m[3]?dia(m[3],k,d):passado(dia(Y,k,d))}
  else if(m=tira(/\b(?:(?:no|em|todo) )?dia (\d{1,2}|primeiro)\b[ºo°]?/)){const d=m[1]==='primeiro'?1:+m[1];x.date=dia(Y,M,d);if(x.date>H&&!fut&&x.rep!=='m'){const q=addM(ymOf(H),-1);x.date=d>0&&d<32?dateIn(q,d):''}}
  else if(m=tira(/\b(?:n[ao] )?(?:ultim[ao] )?(domingo|segunda|terca|quarta|quinta|sexta|sabado)(?:[- ]feira)?(?: passad[ao])?\b(?! (?:parcela|via|vez))/)){const k=(new Date(H+'T12:00').getDay()-DSEM.indexOf(m[1])+7)%7||7;x.date=menos(k)}
  if(!x.date)delete x.date;
  // valor
  const A='(?:\\b(?:no valor(?: total)? de|valor(?: total)? de|valor|de|por|foi|custou|deu) )?';
  const cent=t=>t?Math.round(numero(t)):0;let v=0;
  if(m=tira(new RegExp(A+'r\\$ ?(\\d[\\d.]*(?:,\\d{1,2})?)( mil)?(?![\\d])(?: (?:reais )?e ('+NX+') centavos)?(?: reais)?')))v=Math.round(parse(m[1])*(m[2]?1000:1))+cent(m[3]);
  else if(m=tira(new RegExp(A+'(?<![a-z\\d,.])('+NX+') (?:reais|real|contos?|pilas?)\\b(?: e ('+NX+')(?: centavos)?)?')))v=Math.round(numero(m[1])*100)+cent(m[2]);
  else if(m=tira(new RegExp(A+'(?<![a-z\\d,.])('+NX+') centavos\\b')))v=cent(m[1]);
  else if(m=tira(new RegExp(A+'(?<![\\d,.])(\\d[\\d.]*,\\d{2})(?!\\d)')))v=parse(m[1]);
  else if(m=tira(new RegExp('\\b(?:no valor de|valor de|valor|de|por|foi|custou|deu|gastei|paguei|recebi) (\\d[\\d.]*(?: mil)?)(?![\\d,a-z])'))||tira(/(?:^| )(\d[\d.]*)$/))v=Math.round(numero(m[1])*100);
  if(v>0&&v<=99999999999)x.val=x.rep==='p'&&!x.cada?Math.round(v/x.of):v;
  // conta ou cartão, pelo nome cadastrado
  const achar=l=>l.flatMap(c=>{const w=lim(c.name).split(/[^a-z0-9]+/).filter(w=>w.length>2&&!/^(cartao|conta|banco|corrente|credito|digital)$/.test(w))[0];if(!w)return[];const q=n.match(new RegExp('\\b(?:(?:para|pra|pro|n[oa]|d[oa]|de|pel[oa]|com|usando) )?(?:[oa] )?(?:(?:cartao|conta|banco|credito|debito)(?: de credito)? (?:d[oa] )?)*'+w+'\\b'));return q?[{c,q,p:q.index+q[0].length}]:[]}).sort((a,b)=>a.p-b.p);
  const corta=e=>{const re=new RegExp(e.q[0].replace(/[.*+?^${}()|[\]\\]/g,'\\$&'));tira(re)},ac=achar(live('acc')),cr=achar(live('card'));
  if(tem(/\b(transferi|transferir|transferencia|passei|movi)\b/)&&ac.length>1&&!/\bpix\b/.test(n)){let[a,b]=ac;if(/^(para|pra|pro)\b/.test(a.q[0]))[a,b]=[b,a];x.type='t';x.acc='a:'+a.c.id;x.to=b.c.id;x.desc='';return x}
  const usa=e=>e.length&&/^(n[oa]|pel[oa]|com|usando|cartao|conta|banco|credito|debito|d[oa] (cartao|conta))\b/.test(e[0].q[0])?e[0]:null,nc=tem(/\b(cartao|credito)\b/),C=x.type==='d'&&usa(cr),B=usa(ac);
  if(C&&(nc||!B)&&!tem(/\b(pix|debito)\b/)){x.acc='c:'+C.c.id;corta(C)}else if(B){x.acc='a:'+B.c.id;corta(B)}
  else if(x.type==='d'&&nc&&live('card').length===1&&!tem(/\bfatura\b/)){x.acc='c:'+live('card')[0].id;tira(/\b(?:n[oa]|com o|pelo) (?:cartao(?: de credito)?|credito)\b/)}
  tira(/\b(?:n[oa]|com o|pelo) (?:cartao(?: de credito)?|credito|debito)\b/);
  // descrição: tira o que é comando e as pontas soltas
  const ini=/^(?:e|eu|voce|vc|recebeu|recebemos|depositaram|depositou|quitei|lanca|lancar|lance|anota|anotar|anote|registra|registrar|registre|adiciona|adicionar|adicione|coloca|colocar|coloque|gastei|gasto|gastos|despesa|receita|paguei|pagar|pago|pagamento|comprei|compra|recebi|recebimento|recebido|caiu|entrou|ganhei|fiz|vou|vai|de|do|da|dos|das|no|na|em|com|um|uma|o|a|os|as|por|para|pra|pro|que|foi|valor|reais)(?= |$)/,fim=/(?:^| )(?:e|de|do|da|no|na|em|com|um|uma|o|a|por|para|pra|pro|pelo|pela|foi|que|valor|vence|reais|parcelado|dividido|-|:)$/;
  while(tira(ini));while(tira(fim));
  const d=o.replace(/\s+/g,' ').trim().slice(0,120);x.desc=d&&d[0].toUpperCase()+d.slice(1);return x}
/* "Paguei a energia": procura a conta que já está em aberto, para dar baixa nela em vez de criar outro gasto. Nunca decide
   sozinho: devolve as candidatas, da mais perto de hoje para a mais longe, e a pessoa escolhe. */
const SINO={luz:'energia',net:'internet',wifi:'internet',celular:'telefone'};
const palC=s=>plainTxt(s).split(/[^a-z0-9]+/).filter(w=>w.length>2&&!/^(conta|contas|pagamento|parcela|mes|das|dos|com|para|pra|dia|boleto|pix|cartao)$/.test(w)).map(w=>SINO[w]||w);
function contasDe(x,frase){
  const f=plainTxt(frase),fat=/\bfatura\b/.test(f);if(x.perg||x.type==='t'||x.rep||x.neg||x.acc?.[0]==='c'&&!fat)return[];
  const P=palC(x.desc),td=today(),verbo=/\b(paguei|pago|paga|pagamento|quitei|recebi|recebeu|recebido|caiu|entrou)\b/.test(f),visto=new Set;if(!P.length)return[];
  return pend(addM(ymOf(td),1)).filter(o=>{if(o.type!==x.type||days(td,o.date)>31||fat!==!!o.inv)return false;if(o.inv&&x.acc?.[0]==='c')return x.acc==='c:'+o.id;
    const B=palC(o.desc),C=[...B,...palC(o.sub||'')];return verbo?P.every(w=>C.includes(w))||B.length>0&&B.every(w=>P.includes(w)):B.length===P.length&&P.every(w=>B.includes(w))})
    .sort((a,b)=>Math.abs(days(td,a.date))-Math.abs(days(td,b.date))).filter(o=>!visto.has(o.id)&&visto.add(o.id)).slice(0,3)}
let casos=null; // {x, l}: a frase e as contas que podem ser ela
const casosBt=(x,l)=>{casos={x,l};return l.map((o,i)=>{const n=days(today(),o.date);return btn('casa',`<strong>${o.type==='r'?'Receber':'Dar baixa em'} ${esc(o.desc)}</strong><small>${n<0?'venceu':n?'vence':'é de hoje,'} ${dl(o.date)} · ${fmt(x.val||o.val)}${o.inv?'':' · '+esc(S.acc[casaAcc(o,x)]?accName(S.acc[casaAcc(o,x)]):'sem conta')}</small>`,'btn casa',`data-v="${i}"`)}).join('')};
const casaAcc=(o,x)=>S.tx[o.id]?.acc||(x.acc?.[0]==='a'?x.acc.slice(2):live('acc')[0]?.id||'');
async function casar(i){
  const c=casos,o=c?.l[i];if(!o||gravando)return;const fecha=()=>{casos=null;if($('mais').open)$('mais').close();if(form&&!form.inl)close();else if(form){form.dirty=false;close()}};
  if(o.inv){fecha();open('inv',{c:o.id,m:o.m});if(c.x.val)$('v').value=campo(c.x.val);return}
  let t=S.tx[o.id];const a=t&&occ(t,o.m);if(!a||a.paid){toast('Esta conta mudou. Confira em Lançamentos.');return}
  if(c.x.val&&c.x.val!==a.val)t=t.rep?{...t,vs:{...t.vs,[a.key]:c.x.val}}:{...t,val:c.x.val};
  gravando=true;try{if(await commit(pagaOps(t,a,casaAcc(o,c.x)),`${o.desc}: ${o.type==='r'?'recebido':'pago'}, ${fmt(c.x.val||a.val)}.`))fecha()}finally{gravando=false}}
function preenche(){
  const e=$('fala');if(!e||form?.kind!=='tx'||form.a.id||e.value.trim().length<3)return;const x=entende(e.value),p=form.a.p;casos=null;
  if(x.perg){$('falaS').textContent='Isso parece uma pergunta, então não preenchi nada.';return}
  if(p)x.type=p==='r'?'r':'d';if(p&&/^c:/.test(x.acc)&&p==='r')delete x.acc;
  const ty=$('ty'+x.type);if(!ty.checked){ty.checked=true;sync('ty'+x.type)}
  if(x.val)$('v').value=campo(x.val);if(x.date){$('date').value=x.date;sync('date')}
  if(x.acc&&[...$('acc').options].some(o=>o.value===x.acc)){$('acc').value=x.acc;sync('acc')}else if(x.conta&&$('acc').value.startsWith('c:')){$('acc').value='';sync('acc')}if(x.to){$('to').value=x.to}
  if(x.rep&&p!=='f'){$('rep').value=x.rep;if(x.of){$('of').value=x.of;$('k0').value=1}sync('rep')}
  $('neg').checked=!!x.neg;if(x.neg)$('mop').open=true;if(x.desc)$('desc').value=x.desc;sugere();if(form.inl)form.dirty=true;
  const l=contasDe(x,e.value);if(l.length){$('falaS').innerHTML=`<span>Já existe em aberto. É esta?</span>${casosBt(x,l)}<span>Se for outro gasto, continue abaixo.</span>`;return}
  $('falaS').textContent=x.val?'Preenchi abaixo. Confira antes de salvar.':'Não entendi o valor. Complete abaixo.'}
let VOZ=null,falaT;
// ouve uma frase. h: vivo() a tela ainda está aberta, txt() mostra o estado, liga() muda o botão, foco() vai ao campo, ok() recebe a frase
function ouvir(h){
  const R=window.SpeechRecognition||window.webkitSpeechRecognition,teclado=x=>{h.txt(x+' Toque no campo e use o microfone do teclado.');h.foco()};
  if(VOZ)return VOZ.stop();if(!R)return teclado('Este navegador não ouve direto.');
  let r;try{r=new R}catch{return teclado('Não consegui ouvir.')}
  let ouviu=false,erro='';const fim=()=>{clearTimeout(prazo);if(VOZ===r)VOZ=null;if(h.vivo())h.liga(false)};
  const prazo=setTimeout(()=>{erro||='mudo';fim();try{r.abort()}catch{}if(!ouviu&&h.vivo())teclado('Não ouvi nada.')},15000);
  r.lang='pt-BR';r.interimResults=false;r.continuous=false;r.maxAlternatives=1;
  r.onresult=e=>{const x=[...e.results].map(q=>q[0].transcript).join(' ').trim();if(!x||ouviu||!h.vivo())return;ouviu=true;h.ok(x)};
  r.onerror=e=>{erro=e.error;if(ouviu||!h.vivo()||erro==='aborted')return;
    erro==='no-speech'?h.txt('Não ouvi nada. Toque no microfone e fale de novo.'):/not-allowed/.test(erro)?teclado('O microfone está bloqueado para o Finvisto.'):erro==='network'?teclado('A voz precisa de internet.'):teclado('Não consegui ouvir.')};
  r.onend=()=>{fim();if(!ouviu&&!erro&&h.vivo())h.txt('Não ouvi nada. Toque no microfone e fale de novo.')};
  try{r.start();VOZ=r;h.liga(true);h.txt('Ouvindo… diga o que foi, o valor e o dia.')}catch{fim();teclado('Não consegui ouvir.')}}
const botao=(b,on)=>{b.setAttribute('aria-pressed',on);b.setAttribute('aria-label',on?'Parar de ouvir':'Falar')};
function falar(){const b=$('falaB');ouvir({vivo:()=>b.isConnected,txt:x=>$('falaS').textContent=x,liga:on=>botao(b,on),foco:()=>$('fala').focus(),ok:x=>{$('fala').value=x;preenche()}})}

/* Microfone do Início: grava direto, sem abrir o lançamento. Sem valor, não grava. Sem categoria, grava e fica no alerta. */
let ditos=[],gravando=false; // o que entrou por voz agora há pouco, para conferir, corrigir ou desfazer
function voz(){
  if(!loaded)return;janela('Lançar por voz',`<div class="vz">${btn('vozfala',ic('mic'),'ib','id="vzB" aria-label="Falar" aria-pressed="false"')}<p id="vzS" role="status">Toque no microfone e fale.</p><label>Ou escreva<input id="vzT" maxlength="200" autocomplete="off" enterkeyhint="done" placeholder="Ex.: uber de 23,50 ontem"></label>${btn('vozok','Lançar','btn pri')}<div id="vzC" class="vzc" hidden></div></div>`);casos=null;$('vzB').focus({preventScroll:true});vozFala()}
function vozFala(){const b=$('vzB');ouvir({vivo:()=>b.isConnected&&$('mais').open,txt:x=>$('vzS').textContent=x,liga:on=>botao(b,on),foco:()=>$('vzT').focus(),ok:x=>{$('vzT').value=x;vozGrava()}})}
function txDaFrase(x){ // mesmo formato que o formulário grava
  const date=x.date||today(),[cat,sub]=x.type==='t'?['','']:learner()(x.type,x.desc).split('|'),t={id:uid(),type:x.type,date,val:x.neg?-x.val:x.val,desc:x.desc||(x.type==='t'?'Transferência':'Sem descrição')},A=x.acc||(x.type==='d'&&!x.conta&&x.rep!=='m'&&favC()?'c:'+favC().id:x.type==='t'&&live('acc')[0]?'a:'+live('acc')[0].id:'');
  if(x.type==='t'){t.acc=A.slice(2);t.to=x.to}else{t.cat=cat;t.sub=sub;if(A[0]==='c'){t.card=A.slice(2);t.im=invMonth(date,S.card[t.card])}else t.acc=A.slice(2)}
  const paid=!t.card&&date<=today();if(x.rep){t.rep=x.rep;t.ov=paid?{[ymOf(date)]:'p'}:{};if(x.rep==='p')Object.assign(t,{of:x.of,k0:1,n:x.of})}else t.paid=paid;return t}
async function vozGrava(outro){
  const f=$('vzT').value.trim();if(gravando)return;if(!f)return $('vzT').focus();const x=entende(f),C=$('vzC');C.hidden=true;C.innerHTML='';casos=null;
  if(x.perg){$('vzS').textContent='Isso parece uma pergunta, então não lancei nada.';return}
  const l=outro===true?[]:contasDe(x,f);
  if(l.length){$('vzS').textContent='Já existe em aberto. É esta?';C.innerHTML=casosBt(x,l)+btn('vozoutro','Não, é outro '+(x.type==='r'?'recebimento':'gasto'),'btn');C.hidden=false;C.scrollIntoView({block:'nearest'});return}
  if(!x.val){$('vzS').textContent='Não entendi o valor, então não lancei. Fale de novo ou complete a frase abaixo.';return}
  gravando=true;try{const t=txDaFrase(x);$('vzS').textContent='Lançando…';if(!await commit([['tx',t.id,t]],'Lançado.')){if($('vzS'))$('vzS').textContent=semSal?'Não lancei: falta saldo na conta.':'Não foi salvo. Confira a conexão e toque em Lançar.';return}
    $('toast').hidden=true;ditos=[{id:t.id,f}];if($('mais').open)$('mais').close();view='inicio';go()}finally{gravando=false}}
// saudação do Início, pela hora do aparelho
const oi=()=>{const h=new Date().getHours();return h>=5&&h<12?['Bom dia','🌞']:h>=12&&h<18?['Boa tarde','🌤️']:['Boa noite','🌙']};
const sauda=()=>{const[t]=oi(),n=window.meuNome?.();return`<div class="oi" id="oi"><p>${t}${n?', '+esc(n.trim().split(/\s+/)[0]):''}</p>${window.meuNome&&!n?btn('nome','Colocar meu nome','lk'):''}</div>`};
const reSauda=()=>{if($('oi'))$('oi').outerHTML=sauda()};window.nomeMudou=()=>{if(loaded&&!imp)render()};
// app aberto de um dia para o outro: refaz a tela e, se estava no mês atual, passa para o novo
let hojeEra=today();
function virou(){
  const d=today();if(d===hojeEra)return false;const m=ymOf(hojeEra);hojeEra=d;if(ym===m)ym=ymOf(d);if(antesFat?.[0]===m)antesFat[0]=ymOf(d);selDay='';if(loaded&&!imp?.busy&&!gravando)render();return true}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&!virou())reSauda()});setInterval(virou,60000);
addEventListener('planner:tela',()=>{if(loaded&&!imp?.busy&&!gravando)render()});
function pedeNome(){
  const[n,...s]=(window.meuNome?.()||'').split(' ');
  janela('Seu nome',`<div class="nmf"><label>Nome<input id="nmN" maxlength="40" autocomplete="given-name" autocapitalize="words" enterkeyhint="next" value="${esc(n)}"></label><label>Sobrenome<input id="nmS" maxlength="40" autocomplete="family-name" autocapitalize="words" enterkeyhint="done" value="${esc(s.join(' '))}"></label><p id="nmE" class="err" role="alert"></p></div>`,`<div class="fa">${btn('nomeok','Salvar','btn pri','id="nmB"')}</div>`);$('nmN').focus()}
async function nomeOk(){
  const n=$('nmN').value.trim(),s=$('nmS').value.trim(),b=$('nmB');if(!n||!s)return $('nmE').textContent='Preencha seu nome e sobrenome.';
  b.disabled=true;$('nmE').textContent='';const ok=await window.salvaNome(n,s);if(!$('nmB'))return ok&&window.nomeMudou();
  if(!ok){b.disabled=false;return $('nmE').textContent='Não foi salvo. Confira a internet e tente de novo.'}$('mais').close();render();toast('Nome salvo.')}
function vozFeito(){
  ditos=ditos.filter(d=>S.tx[d.id]);return ditos.map(({id,f})=>{const t=S.tx[id],ok=allCats()[t.cat],m=t.card?t.im:ymOf(t.date);
    return`<div class="feito" role="status">${emo(t)}<p><strong>${esc(t.desc)}, ${fmt(t.val)}${t.rep==='p'?` em ${t.of} parcelas`:t.rep==='m'?' todo mês':''}</strong><br><small>${t.type==='r'?'Receita':t.type==='t'?'Transferência':t.val<0?'Estorno':'Despesa'} · ${t.date===today()?'hoje':dmy(t.date)} · ${esc(t.card?'fatura de '+mLow(t.im)+', '+cardName(S.card[t.card]):S.acc[t.acc]?accName(S.acc[t.acc])+(t.to&&S.acc[t.to]?' para '+accName(S.acc[t.to]):''):'sem conta')}${t.type==='t'?'':` · <span class="${ok?'':'bad'}">${esc(catShow(t))}</span>`}</small><br><small>Ouvi: “${esc(f)}”</small></p>${btn('ditox',ic('x'),'ib',`data-id="${esc(id)}" aria-label="Está certo, fechar"`)}<div class="acts">${btn('edit','Corrigir','btn',`data-id="${esc(id)}" data-k="${ymOf(t.date)}" data-m="${m}"`)}${btn('ditou','Desfazer','btn',`data-id="${esc(id)}"`)}</div></div>`}).join('')}
/* Pago ou recebido sem dizer a conta: soma nos gastos, mas não mexe no saldo. Olha este mês, o passado e o que foi lançado nos
   últimos 15 dias com data mais antiga. sco: até que mês a pessoa pediu para deixar sem conta. */
function semAcc(){
  if(!live('acc').length)return[];const cur=ymOf(today()),de=addM(cur,-1),novo=t=>{const d=Date.now()-parseInt(t.id.slice(0,8),36);return d>=0&&d<1296e6},L=[...month(de),...month(cur)];
  for(const t of Object.values(S.tx))if(!t.rep&&ymOf(t.date)<de&&novo(t)){const o=occ(t,ymOf(t.date));if(o)L.push(o)}
  return L.filter(o=>!o.card&&o.paid&&o.type!=='t'&&o.val&&!S.acc[o.acc]&&!(o.sco>=o.key)).sort(novos)}
const semAccCard=()=>{const l=semAcc();return l.length?`<section class="sec alr" id="sac">${hd('De qual conta?',l.length>1?'Contam nos gastos e nas entradas, mas não mexeram no saldo':'Ficou sem conta, então não mexeu no saldo')}<div class="lst">${l.slice(0,5).map(o=>`<div class="ro">${emo(o)}<span class="x"><strong>${esc(o.desc)}</strong><small>${o.type==='r'?'Recebido':'Pago'}, ${dl(o.date)} · ${fmt(o.val)}</small></span>${o.rep?btn('edit','Abrir','btn',`${dat(o)} aria-label="Abrir ${esc(o.desc)}"`):`<select data-sct="${esc(o.id)}" aria-label="Conta de ${esc(o.desc)}" style="width:auto;max-width:150px;flex:none"><option value="">Escolher</option>${live('acc').map(a=>`<option value="${esc(a.id)}">${esc(accName(a))}</option>`).join('')}</select>`}</div>`).join('')}</div><p class="cap">${l.length>5?`E mais ${l.length-5}. `:''}Se o saldo já está igual ao do banco, não precisa escolher.</p>${btn('scok','Deixar sem conta','lk')}</section>`:''};
// estimativas que já venceram e ainda estão sem o valor certo
function semValor(){const td=today(),out=[];for(const t of Object.values(S.tx)){if(!t.est)continue;for(let n=num(t.card?t.im:ymOf(t.date));n<=num(ymOf(td))+2;n++){const o=occ(t,toYm(n));if(o?.est&&o.date<=td)out.push(o)}}return out.sort((a,b)=>a.date<b.date?-1:1)}
const pendVal=()=>{const l=semValor();return l.length?`<section class="sec cvs alr">${hd(l.length>1?'Confirme os valores':'Confirme o valor','A estimativa vale até você informar o certo')}<div class="lst">${l.slice(0,5).map(o=>{const n=days(today(),o.date);return`<div class="ro">${emo(o)}<span class="x"><strong>${esc(o.desc)}</strong><small>${o.card?dl(o.date):n===0?(o.type==='r'?'Previsto hoje':'Vence hoje'):(o.type==='r'?'Era para ':'Venceu ')+dl(o.date)} · ≈ ${fmt(o.val)}</small></span>${btn('cv','Confirmar','btn pri',`${dat(o)} aria-label="Confirmar o valor de ${esc(o.desc)}"`)}</div>`}).join('')}</div>${l.length>5?`<p class="cap">E mais ${l.length-5}. Aparecem conforme você confirma.</p>`:''}</section>`:''};
// contas para os avisos do celular: só nome e dia, sem valor, porque o aviso aparece na tela bloqueada
const avisos=()=>{const td=today(),de=addD(td,-3),ate=addD(td,62);return pend(ymOf(ate)).filter(o=>o.type==='d'&&o.val>0&&o.date>=de&&o.date<=ate).map(o=>({k:o.id+'|'+o.m,d:o.date,t:o.desc,e:!!o.est})).concat(lemLista(),asAvisos(td,ate),semAvisos(td,ate),efAvisos(td,ate))};
/* Vencimentos para o calendário do celular (.ics): um evento por conta, às 9h, que se repete. Só o nome, sem o valor.
   A hora vai em UTC, que todo calendário entende igual. */
window.agendaEventos=(td=today())=>{
  const cur=ymOf(td),L=[],ev=(id,nome,d,regra='',fora=[],est)=>L.push({id,nome,d,regra,fora,est:!!est});
  // dia 29, 30 ou 31: a regra mensal pula os meses curtos, então fevereiro entra como evento avulso
  const mensal=(id,nome,dia,ini,fim,fora,est)=>{ev(id,nome,ini,'FREQ=MONTHLY;BYMONTHDAY='+(dia===31?-1:dia)+(fim?';UNTIL='+agZ(fim):''),fora,est);
    if(dia===29||dia===30)for(let k=1;k<=24;k++){const m=addM(ymOf(ini),k),d=dateIn(m,dia);if(+d.slice(8)<dia&&(!fim||d<=fim)&&!fora.includes(d))ev(id+'-'+m,nome,d,'',[],est)}};
  for(const t of Object.values(S.tx)){if(t.type!=='d'||t.card||!(t.val>0))continue;
    if(!t.rep){if(!t.paid&&t.date>=td)ev(t.id,t.desc,t.date);continue}
    const a=ymOf(t.date),dia=t.dd||+t.date.slice(8),ult=t.rep==='p'?addM(a,t.n-1):t.end||'';let ini=null;
    for(let m=a>cur?a:cur,k=0;k<13;k++,m=addM(m,1)){const o=occ(t,m);if(o&&!o.paid&&o.date>=td){ini=o.date;break}}
    if(!ini)continue;
    if(t.cad){ev(t.id,t.desc,ini,'FREQ=YEARLY'+(ult?';UNTIL='+agZ(dateIn(ult,dia)):''),Object.keys(t.ov||{}).filter(k=>k>ymOf(ini)).sort().map(k=>dateIn(k,dia)),t.est);continue}
    mensal(t.id,t.desc,dia,ini,ult&&dateIn(ult,dia),Object.keys(t.ov||{}).filter(k=>k>ymOf(ini)).sort().map(k=>dateIn(k,dia)),t.est)}
  for(const c of live('card')){let m=cur;if(dueDate(c,m)<td||invPaid(c.id,m))m=addM(m,1);mensal('fatura-'+c.id,'fatura '+cardName(c),+c.due,dueDate(c,m),'',[],0)}
  return L};
const agZ=d=>{const[y,m,g]=d.split('-').map(Number);return new Date(y,m-1,g,9).toISOString().replace(/[-:]|\.\d+/g,'')};
window.agZ=agZ;
window.agendaIcs=()=>{
  const L=window.agendaEventos(),E=[],z=agZ,esc=t=>String(t).replace(/[\\;,]/g,'\\$&').replace(/\s+/g,' ').trim();
  for(const{id,nome,d,regra,fora,est}of L)E.push('BEGIN:VEVENT','UID:'+id.replace(/[^\w-]/g,'')+'@planner','DTSTAMP:'+z(today()),'DTSTART:'+z(d),'DURATION:PT15M',...(regra?['RRULE:'+regra]:[]),...(fora.length?['EXDATE:'+fora.map(z).join(',')]:[]),'SUMMARY:'+esc('Pagar '+nome),'DESCRIPTION:'+(est?'Confirme o valor no Finvisto.':'Confira no Finvisto.'),'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+esc('Pagar '+nome),'TRIGGER:PT0M','END:VALARM','BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+esc('Amanhã vence: '+nome),'TRIGGER:-P1D','END:VALARM','END:VEVENT');
  const dobra=l=>{let o='',n=0;for(const ch of l){const b=new TextEncoder().encode(ch).length;if(n+b>73){o+='\r\n ';n=1}o+=ch;n+=b}return o}; // linhas de até 75 bytes
  return{n:new Set(L.map(e=>e.nome)).size,t:['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Planner//PT','CALSCALE:GREGORIAN','METHOD:PUBLISH',...E,'END:VCALENDAR'].map(dobra).join('\r\n')+'\r\n'}};
/* Conta de preço fixo que veio com outro valor, por importação, voz ou baixa: pergunta se o novo preço continua.
   okv guarda o último mês em que a pessoa já respondeu. */
const precoDif=()=>{const c=addM(ymOf(today()),-1);return Object.values(S.tx).filter(t=>fixo(t)&&!t.est&&!t.dec&&t.vs).map(t=>({t,k:[...new Set([...Object.keys(t.vs),...Object.keys(t.ov||{})])].filter(k=>t.card?t.ov?.[k]!=='x'&&t.vs[k]!==undefined:t.ov?.[k]==='p').sort().at(-1)})).filter(({t,k})=>k>=c&&!(t.end<=k)&&t.vs[k]>0&&t.vs[k]!==t.val&&!(t.okv>=k))};
const pendPre=()=>precoDif().map(({t,k})=>`<section class="sec pre alr"><p class="say"><strong>${esc(t.desc)}</strong> veio ${fmt(t.vs[k])} em ${mLow(k)}, e o preço fixo é ${fmt(t.val)}. O valor novo vale para os próximos meses?</p><div class="acts top">${btn('presim','Este e os próximos','btn pri',`data-id="${esc(t.id)}" data-k="${k}"`)}${btn('prenao','Só este mês','btn',`data-id="${esc(t.id)}" data-k="${k}"`)}</div></section>`).join('');
function precoNovo(t,k){ // a série acaba no mês anterior e outra começa em k, com o preço novo
  const i=num(k)-num(ymOf(t.date)),dia=t.dd||+t.date.slice(8),so=(o,f)=>Object.fromEntries(Object.entries(o||{}).filter(([m])=>f(m))),{okv,vs,ac,...b}=t,old=split(t,i);
  const n={...b,id:old?uid():t.id,date:dataM(t,k),val:t.vs[k],ov:so(t.ov,m=>m>=k)},v=so(vs,m=>m>k),a=so(ac,m=>m>=k);if(Object.keys(v).length)n.vs=v;if(Object.keys(a).length)n.ac=a;
  if(t.card)n.im=addM(t.im,i);if(!t.du&&+n.date.slice(8)!==dia)n.dd=dia;if(old)n.prev=t.id;return old?[['tx',n.id,n],['tx',t.id,old]]:[['tx',n.id,n]]}
const pendCat=()=>{const n=semCat().length;return n?`<div class="bd pc alr">${ic('al')}<span>${n} ${n===1?'lançamento':'lançamentos'} sem categoria</span>${btn('cls','Classificar')}</div>`:''};

/* Em qual fatura o arquivo entra. O CSV do Nubank traz o vencimento no nome; nos outros vale a compra mais recente,
   porque as parcelas podem vir com a data da compra original. Arquivo com várias faturas fica na escolha por data. */
const PAGF=/pagamento|pagto|pgto|^pag (boleto|bol|pix|fatura|deb)/; // pagamento da fatura anterior, dentro da própria fatura
const PARC=/(?:^|\D)(\d{1,2})\s*(?:\/|de)\s*(\d{1,2})(?!\d)/i;
const parcDe=s=>{const m=String(s).match(PARC);return m&&+m[2]>1&&+m[1]>0&&+m[1]<=+m[2]?+m[1]+'/'+ +m[2]:''};
function faturaDoArquivo(){
  if(imp.pdf)return imp.pdf.venc?ymOf(imp.pdf.venc):invMonth(imp.pdf.ref,S.card[imp.dest.slice(2)]); // sem vencimento, é a fatura aberta no dia do extrato
  const c=S.card[imp.dest.slice(2)],n=String(imp.name||'').match(/(20\d\d)[-_.]?(\d\d)[-_.]?(\d\d)(?!\d)/),L=imp.list.filter(r=>r.date&&r.val<0);if(!c||!L.length)return'';
  if(n&&+n[2]>0&&+n[2]<13&&Math.abs(n[3]-c.due)<=3)return n[1]+'-'+n[2];
  const av=L.filter(r=>!parcDe(r.desc)),q={};L.forEach(r=>{const m=invMonth(r.date,c);q[m]=(q[m]||0)+1});
  if(Object.values(q).filter(x=>x>=L.length*.2).length>2&&av.length>L.length/2)return'';
  const m=invMonth(L.map(r=>r.date).sort().at(-1),c);
  return imp.ver>m&&av.length<=L.length/2?imp.ver:m} // só parcelas, com datas antigas: vale a fatura que estava aberta na tela

/* possíveis repetidos: mesma data, valor e conta ou cartão, contando ocorrências de fixos e parcelas */
function existing(dest,a,b){
  const id=dest.slice(2),card=dest[0]==='c',out=[];
  const ate=Math.max(num(b)+(card?2:1),card&&imp.im?num(imp.im):0);
  for(const t of Object.values(S.tx)){if(card?t.card!==id:t.card||t.acc!==id&&t.to!==id)continue;
    for(let n=num(a)-1;n<=ate;n++){const o=occ(t,toYm(n));if(!o)continue;
      const v=card?-o.val:t.type==='t'?(t.to===id?o.val:-o.val):t.type==='r'?o.val:-o.val,e={date:o.date,v,m:o.m,desc:o.desc+(o.lbl?' '+o.lbl:''),o};if(!card&&!o.paid)continue;out.push(e); // conta em aberto não é repetida: vira baixa
     
      if(card&&t.rep==='p'&&o.i)out.push({...e,date:t.date,same:e})}}
  return out}
/* Conta já lançada e em aberto que pode ser a linha do extrato: nome parecido, ou o mesmo valor com data próxima. Também a
   fatura do cartão. nota: 0 nome e valor iguais, 1 nome igual e valor perto, 2 só o valor, 9 só aparece na lista. */
const temNome=(P,o)=>{const B=palC(o.desc),s=palC(o.sub||'');return B.length>0&&B.every(w=>P.includes(w))||s.length>0&&s.every(w=>P.includes(w))||P.length>0&&P.every(w=>B.includes(w))};
function candidatas(L){
  const id=imp.dest.slice(2),ult=L.map(r=>r.date).sort().at(-1)||today(),ate=addM([ymOf(ult),ymOf(today())].sort()[1],1),out=[];
  const A=pend(ate).map(o=>({o,k:o.inv?`f:${o.id}:${o.m}`:`b:${o.id}:${o.m}`,v:o.inv?-o.val:o.type==='t'?(o.to===id?o.val:o.acc===id?-o.val:0):o.type==='r'?o.val:-o.val})).filter(({o,v})=>v&&(o.inv||o.type==='t'||!o.acc||o.acc===id));
  L.forEach((r,i)=>{r.cands=[];if(!r.date||!r.val||r.dup&&!r.fatu)return;const P=palC(r.desc);
    for(const{o,k,v}of A){if(v<0!==r.val<0)continue;const n=Math.abs(days(r.date,o.date)),nome=o.inv?!!r.fatu:temNome(P,o),x=Math.abs(r.val)/Math.abs(v),ig=v===r.val;if(n>(o.inv?20:12)||!nome&&!(ig&&n<=4))continue;
      const nota=nome&&ig?0:nome&&!o.inv&&(o.est?x>.4&&x<2.5:x>.7&&x<1.4)?1:ig?2:9;out.push({r,k,nota,n});r.cands.push({k,nota,n,t:`${o.inv?'Pagar a '+o.desc.replace(/^F/,'f'):(o.type==='t'?'Fazer a transferência ':'Dar baixa em ')+o.desc}, ${dm(o.date)}, ${fmt(Math.abs(v))}`})}});
  const ja=new Set(L.filter(r=>r.maoC&&r.como).map(r=>r.como)),fim=new Set;
  L.forEach(r=>{r.cands.sort((a,b)=>a.nota-b.nota||a.n-b.n);r.cands=r.cands.slice(0,5);if(r.maoC&&/^[bf]:/.test(r.como)&&!r.cands.some(c=>c.k===r.como)){r.maoC=0;ja.delete(r.como)}if(!r.maoC)r.como=''});
  for(const x of out.sort((a,b)=>a.nota-b.nota||a.n-b.n)){if(x.nota>2||x.r.maoC||fim.has(x.r)||ja.has(x.k)||!x.r.cands.some(c=>c.k===x.k))continue;x.r.como=x.k;fim.add(x.r);ja.add(x.k);x.r.dup=false}}
// nome da compra sem o número da parcela, para juntar as parcelas da mesma compra
const nomeParc=s=>String(s).replace(PARC,' ').replace(/\b(parcela|parc)\b\.?/gi,' ').replace(/[\s\-–(),.*]+$/,'').replace(/\s+/g,' ').trim();
const perto=(a,b)=>Math.abs(a-b)<=Math.max(100,Math.abs(b)*.02);
const soLetra=s=>plainTxt(s).replace(/[^a-z0-9]/g,''); // a leitura de imagem às vezes junta ou separa palavras
// parcelas que a linha cria: da que veio até a última, parando antes da primeira que já existe na fatura
function parcFalta(r){
  const k=imp.dest[0]==='c'&&imp.im&&(imp.parc!==false||r.pmao)&&!r.fix&&r.val<0&&parcDe(r.desc);if(!k)return null;
  const[a,of]=k.split('/').map(Number),nm=plainTxt(nomeParc(r.desc)),c=imp.dest.slice(2);let n=1;
  for(;a+n<=of;n++){const m=addM(imp.im,n),q=(a+n)+'/'+of;if(Object.values(S.tx).some(t=>{if(t.card!==c)return false;const o=occ(t,m,1);return o&&parcDe(o.desc+' '+(o.lbl||''))===q&&plainTxt(nomeParc(o.desc))===nm&&perto(-r.val,o.val)}))break}
  return n>1?{a,of,n}:null}
const fixaDe=(e,r)=>e.o.rep==='m'&&e.m===imp.im&&!(e.same||e).used&&Math.abs(days(e.date,r.date))<=5&&temNome(palC(r.desc),e.o);
function mark(first){ // etiqueta cada linha; na primeira leitura também desmarca o que não deve entrar por padrão
  const L=imp.list,card=imp.dest[0]==='c';if(!L.length)return;
  const ds=L.map(r=>r.date).filter(Boolean).sort(),by={},EX=ds.length?existing(imp.dest,ymOf(ds[0]),ymOf(ds.at(-1))):[];EX.forEach(e=>(by[e.v]||=[]).push(e));
  // a conta foi paga por aqui e o banco lançou uns dias depois
  const paga=(r,l)=>{const P=palC(r.desc);return l.find(e=>{const n=Math.abs(days(e.date,r.date));return!e.used&&(e.o.type==='t'?n<=3:e.o.rep&&n<=4||n<=12&&temNome(P,e.o)&&(e.o.rep||n<=4))})};
  for(const r of L){r.tag='';r.dup=false;r.fatu=false;const l=by[r.val]||[],pc=card&&parcDe(r.desc),outra=e=>{if(card&&!pc&&imp.im&&e.o.rep==='p'&&e.m!==imp.im)return true;const k=pc&&parcDe(e.desc);return k&&k!==pc}, // parcelas da mesma compra têm data e valor iguais: só o número diferencia
      e=l.find(e=>e.date===r.date&&!(e.same||e).used&&!outra(e))||pc&&imp.im&&l.find(e=>e.m===imp.im&&parcDe(e.desc)===pc&&!(e.same||e).used),nm=e=>`“${e.desc}” de ${dm(e.date)}`,j=!e&&!card&&r.date&&paga(r,l),
      // o banco pode não dizer o número da parcela: a compra original, com a mesma data, nome e valor, já trouxe a deste mês
      z=!e&&card&&imp.im&&(pc?EX.find(e=>e.m===imp.im&&!(e.same||e).used&&parcDe(e.desc)===pc&&plainTxt(nomeParc(e.desc))===plainTxt(nomeParc(r.desc))&&perto(r.val,e.v)):EX.find(e=>e.m===imp.im&&!(e.same||e).used&&e.o.rep==='p'&&S.tx[e.o.id]?.date===r.date&&soLetra(nomeParc(S.tx[e.o.id].desc))===soLetra(nomeParc(r.desc))&&perto(r.val,e.v))||EX.find(e=>fixaDe(e,r)&&perto(r.val,e.v)));
    if(j||z){(z?.same||z||j).used=1;r.dup=true;r.tag=z?`${z.o.rep==='m'?'Já está na fatura, como gasto fixo':'Esta parcela já está na fatura'}: “${z.desc}”`:`Já ${j.o.type==='t'?'entrou como transferência':j.v>0?'foi recebida':'está paga'}: ${nm(j)}`}
    else if(e){(e.same||e).used=1;r.dup=true;r.tag='Possível repetido: já existe '+nm(e)}
    else if(/^saldo\b/i.test(plainTxt(r.desc))){r.dup=true;r.tag='Parece linha de saldo, não um lançamento'}
    else if(card&&r.val>0&&PAGF.test(plainTxt(r.desc))){r.dup=true;r.tag='Parece pagamento da fatura, que se registra em Cartões'}
    else if(!card&&r.val<0&&/fatura|(pagamento|pagto|pgto).*(cartao)/.test(plainTxt(r.desc))){r.dup=true;r.fatu=true;r.tag='Parece pagamento de fatura, que se registra em Cartões'}
    else{const n=r.date&&l.find(e=>Math.abs(dayN(e.date)-dayN(r.date))<=4&&!outra(e));if(n)r.tag='Parecido com '+nm(n);else{const g=card&&imp.im&&EX.find(e=>fixaDe(e,r));if(g)r.tag=`Pode ser “${g.desc}”, já lançado como gasto fixo por ${fmt(-g.v)}`}}
    if(!card&&!r.dup&&!r.tag){const a=live('acc').find(a=>'a:'+a.id!==imp.dest&&palC(accName(a)).length&&palC(accName(a)).every(w=>palC(r.desc).includes(w)));if(a)r.tag=`Se foi entre as suas contas, escolha transferência ${r.val<0?'para':'de'} ${accName(a)}`}}
  if(!card){candidatas(L);L.forEach(r=>{if(/^[bf]:/.test(r.como||''))r.tag=''})}else L.forEach(r=>{r.como='';r.cands=[]});if(first)L.forEach(r=>r.on=!r.dup);
  // fatura que já entrou com o sinal trocado: só vale se for a maior parte do arquivo, para não confundir com um estorno
  L.forEach(r=>r.fix='');if(card){const ja=new Set,F=L.map(r=>{const t=r.dup?null:Object.values(S.tx).find(t=>t.card===imp.dest.slice(2)&&!t.rep&&t.date===r.date&&t.val===r.val&&t.desc===(r.desc.trim()||'Sem descrição')&&!ja.has(t.id));if(t)ja.add(t.id);return t});
    if(ja.size>1&&ja.size>L.length/2)L.forEach((r,i)=>{if(F[i]){r.fix=F[i].id;r.tag='Já entrou com o sinal trocado. Importar corrige, sem duplicar'}})}}
function readRows(){ // transforma o arquivo em lista, conforme as colunas escolhidas
  const{raw,map}=imp,L=[];let bad=0;
  for(const r of raw){const date=readDate(r[map.date]??'');let v;
    if(map.cin>=0||map.cout>=0){const i=readVal(r[map.cin]||'0',map.dec),o=readVal(r[map.cout]||'0',map.dec);v=(i?Math.abs(i):0)-(o?Math.abs(o):0);if(isNaN(i)||isNaN(o))v=NaN}
    else v=readVal(r[map.val]??'',map.dec);
    if(map.dc>=0&&map.val>=0&&v)v=/^(d|s)/i.test(r[map.dc]||'')?-Math.abs(v):Math.abs(v);
    if(!date||!v){if(date||L.length)bad++;continue}
    L.push({id:uid(),on:true,date,desc:String(r[map.desc]??'').replace(/\s+/g,' ').trim().slice(0,120)||'Sem descrição',val:v})}
  imp.bad=bad;imp.over=Math.max(0,L.length-MAXROWS);imp.list=L.slice(0,MAXROWS);imp.show=40;return imp.list}
function build(autoSign){
  const L=readRows(),card=imp.dest[0]==='c',guess=learner();
  // OFX: negativo é sempre gasto. Só inverte se o arquivo não tiver nenhum negativo. CSV varia por banco: vale a maioria.
  const pos=L.filter(r=>r.val>0).length;if(autoSign)imp.flip=card&&pos>(imp.ofx?L.length-1:L.length/2);
  L.forEach(r=>{if(imp.flip)r.val=-r.val;r.cat=guess(card||r.val<0?'d':'r',r.desc)});imp.im=!card?'':imp.imu?imp.im:faturaDoArquivo();mark(true)}
async function readFile(f,senha){
  imp.err='';imp.pdf=imp.senha=imp.espera=null;imp.modelo=imp.lendo='';imp.raw=imp.list=null;imp.msg=imp.im='';imp.imu=0;imp.name=f.name;const job=imp,vez=job.vez=(job.vez||0)+1; // dois arquivos seguidos: vale o último escolhido
  try{
    const eh=/%PDF-/.test(new TextDecoder('latin1').decode(await f.slice(0,1024).arrayBuffer()));if(f.size>(eh?6e7:8e6))throw`O arquivo passa de ${eh?60:8} MB. Exporte um período menor.`;
    const buf=await f.arrayBuffer();if(imp!==job||job.vez!==vez)return;const s=eh?'':decode(buf);
    if(eh){if(!await lerPdf(job,vez,f,buf,senha))return}
    else if(/\0/.test(s.slice(0,2000))||/^PK/.test(s))throw'Este arquivo não é PDF, CSV nem OFX. Exporte em um desses formatos.';
    else if(/<STMTTRN>/i.test(s)){imp.ofx=1;imp.raw=parseOFX(s);imp.map={date:0,desc:1,val:2,cin:-1,cout:-1,dc:-1,dec:decimal(imp.raw,{val:2})};imp.head=['Data','Descrição','Valor'];imp.W=3;imp.sure=true}
    else{imp.ofx=0;const raw=splitFile(s),d=detect(raw);if(!raw.length||d.W<2)throw'Não encontrei colunas neste arquivo. Confira se é o CSV ou OFX do banco.';Object.assign(imp,{raw,map:d.map,head:d.head,W:d.W,sure:d.ok})}
    imp.lendo='';build(true);if(!imp.list.length)imp.sure=false}
  catch(e){if(imp!==job||job.vez!==vez)return;imp.raw=imp.list=null;imp.lendo='';if(e?.senha){imp.senha={f,errada:e.errada};render();$('ipw')?.focus();return}if(e?.semCartao)imp.espera=f;imp.err=typeof e==='string'?e:e?.semCartao?'PDF funciona para fatura de cartão. Escolha o cartão em “Conta ou cartão” que eu abro este arquivo.':'Não consegui ler este arquivo. Confira se é o CSV ou OFX do banco.'}
  render()}

const impTx=r=>{const card=imp.dest[0]==='c',id=imp.dest.slice(2),[cat,sub]=r.cat.split('|'),x={id:r.id,type:card||r.val<0?'d':'r',date:r.date,val:card?-r.val:Math.abs(r.val),desc:r.desc.trim()||'Sem descrição',cat,sub:sub||''};
  if(r.como?.[0]==='t'){const o=r.como.slice(2);return{id:r.id,type:'t',date:r.date,val:x.val,desc:x.desc,acc:r.val<0?id:o,to:r.val<0?o:id,paid:r.date<=today()}}
  const p=parcFalta(r);if(p)return{...x,desc:nomeParc(r.desc)||x.desc,card:id,im:imp.im,rep:'p',of:p.of,k0:p.a,n:p.n,ov:{}};
  if(card)return{...x,card:id,im:imp.im||invMonth(r.date,S.card[id]),paid:false};return{...x,acc:id,paid:r.date<=today()}};
/* Grava em lotes de até 500, o limite da nuvem: cada lote entra inteiro ou não entra. Para no primeiro erro e devolve o que
   entrou. Só uma gravação com mais de 500 registros pode ficar em partes. */
async function many(ops,tell,vivo){ // vivo: a tela muda na hora, sem esperar a nuvem
  const done=[];let err=null;quiet=!vivo;
  for(let i=0;i<ops.length&&!err;i+=500){const l=ops.slice(i,i+500);try{// o 4º item é o registro como estava: a nuvem recebe só os campos que mudaram dele para cá, e o outro aparelho não perde nada
    await db.lote(JSON.parse(JSON.stringify(l.map(([c,id,d,de])=>[c,id,d,de===undefined?S[c][id]||null:de]))));done.push(...l);tell?.(done.length)}catch(e){err=e}}
  quiet=false;return{done,err}}
// saldo inicial das contas corrigido em by ({conta: centavos}), para ir no mesmo lote dos lançamentos; de: contas antes da importação
const mexeIni=(de,by,s=1)=>Object.entries(by||{}).filter(([id,v])=>v&&de[id]).map(([id,v])=>['acc',id,{...de[id],ini:(de[id].ini||0)+s*v}]);
/* Linhas que dão baixa em contas já lançadas ou pagam faturas. Duas linhas podem mexer na mesma série (energia de novembro e de
   dezembro), então cada uma parte do que a anterior deixou, e cada registro é gravado uma vez só. null: algo mudou no caminho. */
function baixasImp(L,conta){
  const W={},I={},mv={},q=r=>r.como.split(':');
  for(const r of L.slice().sort((a,b)=>q(a)[2]<q(b)[2]?-1:1)){const[k,id,m]=q(r),v=Math.abs(r.val);
    if(k==='f'){const x=id+'_'+m,a=I[x]??S.inv[x],p={acc:conta,on:r.date>today()?today():r.date,val:v};if(!S.card[id]||!a&&!invTotal(id,m))return null;I[x]=a?{...a,val:a.val??invTotal(id,m),mais:[...(a.mais||[]),p]}:{card:id,m,...p};r.docs=[x];continue}
    const de=mv[id]||id;let t=W[de]??S.tx[de];const o=t&&occ(t,m);if(!o||o.paid)return null;
    if(v!==o.val||t.est)t=t.rep?{...t,vs:{...t.vs,[o.key]:v-(o.extra||0)}}:{...t,val:v-(o.extra||0)};
    const ops=pagaOps(t,occ(t,m),t.acc||conta);ops.forEach(([,i,d])=>W[i]=d);if(ops.length>1)mv[id]=ops[0][1];r.docs=ops.map(o=>o[1])}
  return{tx:Object.entries(W).map(([id,d])=>['tx',id,d]),inv:Object.entries(I).map(([id,d])=>['inv',id,d])}}
async function runImport(){
  if(imp.busy)return;if(!db||!ready)return toast('Ainda sem conexão com seus dados. Nada foi salvo.');
  const L=imp.list.filter(r=>r.on&&!S.tx[r.id]),bad=L.find(r=>!/^\d{4}-\d\d-\d\d$/.test(r.date)||!r.val);
  if(bad){imp.msg='Há uma linha marcada sem data ou sem valor. Corrija ou desmarque antes de importar.';return render()}
  if(!L.length)return;const job=imp;job.busy=true;job.msg='';
  const tell=n=>{const e=$('igo');if(e)e.textContent=`Gravando ${n} de ${L.length}…`};if($('igo'))$('igo').disabled=true;tell(0);
  const conta=job.dest[0]==='a'?job.dest.slice(2):'',BX=L.filter(r=>/^[bf]:/.test(r.como||'')),NV=L.filter(r=>!BX.includes(r)),bx=baixasImp(BX,conta);
  if(!bx){job.busy=false;mark();job.msg='Uma das contas mudou enquanto você conferia. Refiz as sugestões: confira e importe de novo.';return render()}
  const TX=NV.map(r=>{const x=impTx(r),o=S.tx[r.fix];r.docs=[o?o.id:r.id];return o?['tx',o.id,{...x,id:o.id,cat:o.cat||x.cat,sub:o.cat?o.sub:x.sub}]:['tx',r.id,x]}),fp=faturas(TX),de=S.acc,antes=S.tx,anInv=S.inv;
  // baixas, lançamentos, faturas e saldo da conta vão juntos em cada lote
  const D=lemD(),marca=job.dest[0]==='c'?[['bud','_avisos',{...D,imp:today(),card:job.dest.slice(2)}]]:[];if(marca.length)job.impAntes??=D.imp||'';
  const em=S.bud._imp;if(job.emAntes===undefined)job.emAntes=em||null;marca.push(['bud','_imp',{id:'_imp',m:{},em:{...em?.em,[job.dest]:Date.now()}}]);
  const done=[],by={},soma=r=>{if(!job.keep)return;const t=r.como?.[0]==='t';if(BX.includes(r)||r.date<=today()){by[conta]=(by[conta]||0)-r.val;if(t){const o=r.como.slice(2);by[o]=(by[o]||0)+r.val}}};let err=null,certo={};
  for(let i=0;(!i||i<NV.length)&&!err;i+=400){const R=[...(i?[]:BX),...NV.slice(i,i+400)],ops=[...(i?[]:bx.tx),...TX.slice(i,i+400)],inv=i?[]:[...fp.mais,...bx.inv];if(conta)R.forEach(soma);
    err=(await many([...inv,...ops,...(i?[]:marca),...mexeIni(de,by)])).err;if(err)break;done.push(...R);certo={...by};tell(done.length);
    for(const[,id,d]of ops){if(antes[id])(job.antes||={})[id]??=antes[id];(job.fez||={})[id]=d}job.inv=[...(job.inv||[]),...inv.map(([c,id,d])=>[c,id,anInv[id]||null,d])];
    job.undo=[...(job.undo||[]),...ops.map(o=>o[1])]}
  for(const k in certo)(job.by||={})[k]=(job.by[k]||0)+certo[k];
  const PC=TX.filter(o=>o[2].rep==='p'&&done.some(r=>r.docs[0]===o[1])),np=sum(PC,o=>o[2].n-1),nb=done.filter(r=>BX.includes(r)).length;
  const note=(np?` ${np===1?'Também criei 1 parcela que falta':`Também criei as ${np} parcelas que faltam`}, ${fmt(sum(PC,o=>o[2].val*(o[2].n-1)))} nas próximas faturas.`:'')+(nb?` ${nb===1?'1 deu baixa em conta que já estava lançada':nb+' deram baixa em contas que já estavam lançadas'}.`:'')+(fp.av?' '+fp.av:'');
  job.entered=[...(job.entered||[]),...done];job.busy=false;undo=null;
  if(err){job.list=job.list.filter(r=>!done.includes(r));job.msg=`${done.length?`Entraram ${done.length} de ${L.length} lançamentos.`:'Nenhum lançamento entrou.'} ${/quota_exceeded|resource-exhausted/.test(err?.code)?'O espaço de dados está cheio.':'A gravação parou por uma falha de conexão.'} ${L.length-done.length} não ${L.length-done.length===1?'entrou e continua':'entraram e continuam'} na lista abaixo.${note}`}
  else{job.done=true;job.raw=job.list=null;job.msg=note.trim()}
  if(!err&&!(job.dest[0]==='c'&&view==='importar'))toast(`${done.length} ${done.length===1?'lançamento importado':'lançamentos importados'}.${falta()}`);
  if(!err&&job.dest[0]==='c'&&imp===job){const q={};TX.forEach(o=>q[o[2].im]=(q[o[2].im]||0)+1);job.fats=Object.keys(q).sort();
    if(view==='importar'){antesFat??=[ym,mode];selCard=job.dest.slice(2);ym=Object.entries(q).sort((a,b)=>b[1]-a[1])[0][0];mode='m';view='fatura';return go()}}
  render();if(view==='importar')scrollTo(0,0)}
// na tela de cartões, logo depois de importar
function impFeito(c){
  if(!imp?.done||imp.dest!=='c:'+c.id)return'';const n=imp.entered.length,f=imp.fats||[];
  return`<div class="feito" role="status">${ic('ok')}<p><strong>${n} ${n===1?'lançamento entrou':'lançamentos entraram'} ${f.length>1?`em ${f.length} faturas, de ${monthYear(f[0])} a ${monthYear(f.at(-1))}`:'na fatura de '+monthYear(f[0]||ym)}.</strong>${imp.msg?`<br>${esc(imp.msg)}`:''}</p>${btn('iok',ic('x'),'ib','aria-label="Fechar aviso"')}<div class="acts">${btn('impf','Importar outra','btn',`data-id="${esc(c.id)}"`)}${imp.undo?.length?btn('iundo','Desfazer','btn'):''}</div></div>`}
async function undoImport(){
  if(imp.busy)return;if(!db||!ready)return toast('Ainda sem conexão com seus dados. Nada foi desfeito.');const job=imp;job.busy=true;
  const volta=job.undo.map(id=>['tx',id,job.antes?.[id]||null,job.fez?.[id]||undefined]),done=[];let ok=true;
  for(let i=0;(i<volta.length||!i)&&ok;i+=400){const l=volta.slice(i,i+400),fim=i+400>=volta.length;ok=!(await many([...l,...(fim?[...(job.emAntes!==undefined?[['bud','_imp',job.emAntes]]:[]),...(job.impAntes!==undefined&&S.bud._avisos?[['bud','_avisos',{...S.bud._avisos,imp:job.impAntes}]]:[]),...(job.inv||[]),...mexeIni(S.acc,job.by,-1)]:[])])).err;if(ok)done.push(...l)}
  const gone=new Set(done.map(o=>o[1]));job.undo=job.undo.filter(i=>!gone.has(i));if(ok){job.inv=null;job.by=null}
  job.busy=false;if(ok){imp=null;toast('Importação desfeita.')}else{job.entered=job.entered.filter(r=>!r.docs.some(d=>gone.has(d)));job.msg=`${done.length?`Retirei ${done.length}, mas ${job.undo.length} ainda estão gravados.`:'Nada foi desfeito.'} Confira a conexão e tente de novo.`}
  render()}

/* tela de importação */
const catOpts=(ty,s)=>'<option value="|">Sem categoria</option>'+cats(ty).map(x=>{return x.subs.length?`<optgroup label="${esc(x.name)}">${x.subs.map(b=>opt(x.id+'|'+b,emoOf(x.id,b)+' '+b,s)).join('')}</optgroup>`:opt(x.id+'|',emoOf(x.id)+' '+x.name,s)}).join('');
function comoSel(r){
  if(imp.dest[0]==='c')return'';const as=live('acc').filter(a=>'a:'+a.id!==imp.dest);if(!as.length&&!r.cands?.length)return'';
  return`<select class="cm ${r.como?'tem':''}" data-f="como" aria-label="Como importar">${opt('','Lançamento novo',r.como||'')}${(r.cands||[]).map(c=>opt(c.k,c.t,r.como)).join('')}${as.map(a=>opt('t:'+a.id,`Transferência ${r.val<0?'para':'de'} ${accName(a)}`,r.como)).join('')}</select>`}
/* Compra parcelada marcada à mão, para quando o arquivo não diz o número da parcela. O número entra no fim do nome, como nos
   bancos que informam, e o resto da importação segue igual. r.pe guarda o que está sendo digitado. */
function parcMao(r){const a=+r.pe.a,of=+r.pe.of;return a>0&&of>1&&a<=of&&of<100?{a,of}:null}
function parcTxt(r){const q=parcMao(r);if(!q)return+r.pe.a>+r.pe.of&&r.pe.of?'O total precisa ser maior ou igual à parcela.':'Preencha o total ou quantas faltam.';const n=q.of-q.a;
  return!n?'É a última parcela.':!imp.im?'Para criar as próximas, escolha acima em qual fatura colocar.':`${n===1?'Cria mais 1 parcela':`Cria mais ${n} parcelas`} de ${fmt(-r.val)}, até a fatura de ${monthYear(addM(imp.im,n))}.`}
function parcAbre(i){const r=imp.list[i],k=parcDe(r.desc),c=S.card[imp.dest.slice(2)];if(k){const[a,of]=k.split('/');r.pe={a,of}}
  else r.pe={a:String(imp.im&&r.date?Math.min(99,Math.max(1,num(imp.im)-num(invMonth(r.date,c))+1)):1),of:''};parcLinha(i);document.querySelector(`.ir[data-r="${i}"] [data-f=pt]`)?.focus()}
const parcLinha=i=>{document.querySelector(`.ir[data-r="${i}"]`).outerHTML=impRow(imp.list[i],i)};
function parcDig(r,row,f,t){if(!r.pe)return;const v=t.value=t.value.replace(/\D/g,'').slice(0,2),p=r.pe,por=(k,x)=>row.querySelector(`[data-f=${k}]`).value=x;
  row.querySelectorAll('[aria-invalid]').forEach(e=>e.removeAttribute('aria-invalid'));
  if(f==='pf')p.of=v&&p.a?String(+p.a+ +v):'';else p[f==='pa'?'a':'of']=v;
  if(f==='pf')por('pt',p.of);else por('pf',p.a&&p.of&&+p.of>=+p.a?String(p.of-p.a):'');row.querySelector('.pct').textContent=parcTxt(r)}
function parcFim(i,sim){const r=imp.list[i],q=sim&&parcMao(r),k=parcDe(r.desc),lim=s=>s.replace(PARC,' ').replace(/[\s\-–(),.*]+$/,'').replace(/\s+/g,' ').trim();
  if(sim&&!q){const e=document.querySelector(`.ir[data-r="${i}"] [data-f=${+r.pe.a?'pt':'pa'}]`);e.setAttribute('aria-invalid','true');return e.focus()}
  if(q)r.desc=(k?lim(r.desc):r.desc.trim()).slice(0,112)+` ${q.a}/${q.of}`;else if(k)r.desc=lim(r.desc)||'Sem descrição';
  r.pmao=q?1:0;r.pe=null;const era=r.dup;mark();if(r.dup!==era)r.on=!r.dup;render();document.querySelector(`.ir[data-r="${i}"] [data-a=ipab]`)?.focus({preventScroll:true})}
function parcRow(r,i){if(imp.dest[0]!=='c'||r.val>=0||r.fix)return'';const k=parcDe(r.desc),at=`data-r="${i}"`;
  if(!r.pe)return r.dup?'':`<button type="button" class="lk pcb" data-a="ipab" ${at} aria-label="${k?`Mudar a parcela ${k.replace('/',' de ')}`:'É parcelado'}: ${esc(r.desc)}">${ic('card')}${k?'Parcela '+k.replace('/',' de '):'É parcelado?'}</button>`;
  const c=(f,t,v)=>`<label>${t}<input data-f="${f}" inputmode="numeric" autocomplete="off" maxlength="2" value="${esc(v)}"></label>`,p=r.pe;
  return`<div class="pce">${c('pa','Parcela',p.a)}${c('pt','De',p.of)}${c('pf','Faltam',p.a&&p.of&&+p.of>=+p.a?String(p.of-p.a):'')}<p class="cap pct" role="status">${esc(parcTxt(r))}</p><div class="acts">${btn('ipok','Pronto','btn pri',at)}${btn('ipno',k?'Não é parcelado':'Cancelar','btn',at)}</div></div>`}
function impRow(r,i){const ty=imp.dest[0]==='c'||r.val<0?'d':'r',what=imp.dest[0]==='c'?r.val>0?'Estorno':'Compra':r.val>0?'Receita':'Despesa';
  return`<div class="ir ${r.on?'':'off'}" data-r="${i}"><label class="tk"><input type="checkbox" data-f="on" ${r.on?'checked':''} aria-label="Importar ${esc(r.desc)}"></label>
  <input type="date" data-f="date" value="${esc(r.date)}" aria-label="Data"><input class="iv" data-f="val" autocomplete="off" value="${r.val?campo(imp.dest[0]==='c'?-r.val:r.val):''}" aria-label="Valor"><input class="de" data-f="desc" maxlength="120" autocomplete="off" value="${esc(r.desc)}" aria-label="Descrição">
  ${r.como?'':`<select class="ca" data-f="cat" aria-label="Categoria">${catOpts(ty,r.cat)}</select>`}${comoSel(r)}<small>${r.como?(r.como[0]==='t'?`Transferência ${r.val<0?'para':'de'} ${esc(accName(S.acc[r.como.slice(2)]||{name:''}))}`:esc((r.cands||[]).find(c=>c.k===r.como)?.t||'')):what}${(p=>p?`. Cria também ${p.n===2?'a parcela':'as parcelas'} ${p.a+1}/${p.of}${p.n>2?` ${p.n>3?'a':'e'} ${p.a+p.n-1}/${p.of}`:''}`:'')(r.dup?null:parcFalta(r))}${r.tag&&!(r.como&&!r.dup)?`. <span class="${r.dup?'bad':''}">${esc(r.tag)}</span>`:''}</small>${parcRow(r,i)}</div>`}
function impBar(){
  const l=imp.list.filter(r=>r.on),i=sum(l,r=>r.val>0?r.val:0),o=sum(l,r=>r.val<0?-r.val:0),card=imp.dest[0]==='c',a=S.acc[imp.dest.slice(2)],d=sum(l.filter(r=>r.date<=today()),r=>r.val);
  return`<p>${card?`Compras ${fmt(o)}${i?`, estornos ${fmt(i)}`:''}`:`Entradas ${fmt(i)}, saídas ${fmt(o)}`}${!card&&a?`. ${imp.keep?`O saldo de ${esc(accName(a))} continua ${fmt(bal(a))}`:`O saldo de ${esc(accName(a))} vai de ${fmt(bal(a))} para ${fmt(bal(a)+d)}`}`:''}.</p>
  <button type="button" class="btn pri" id="igo" data-a="irun" ${l.length?'':'disabled'}>${l.length?`Importar ${l.length} ${l.length===1?'lançamento':'lançamentos'}`:'Nada marcado'}</button>`}
V.importar=()=>{
  const accs=live('acc'),cs=live('card');if(!imp)imp={dest:accs[0]?'a:'+accs[0].id:cs[0]?'c:'+cs[0].id:''};
  const card=imp.dest[0]==='c',l=imp.list,h='',warn=imp.msg?`<p class="warn" role="alert">${esc(imp.msg)}</p>`:'';
  const ent=imp.entered?.length?`<details class="ent" data-k="ent"><summary>${ic('r')}Ver o que entrou (${imp.entered.length})</summary><div class="ac2">${imp.entered.map(r=>`<div><span>${esc(r.desc)}<small>${dm(r.date)}</small></span><b>${card?fmt(-r.val):signed(r.val)}</b></div>`).join('')}</div></details>`:'';
  const und=imp.undo?.length||imp.by?`<button type="button" class="btn" data-a="iundo">Desfazer importação</button>`:'';
  if(!imp.dest)return h+`<section class="sec">${vaz('file','Cadastre uma conta ou um cartão antes de importar.',btn('acc','Cadastrar conta','btn pri'))}</section>`;
  if(imp.done){const n=imp.entered.length;return h+`<section class="sec"><p class="say">${n} ${n===1?'lançamento entrou':'lançamentos entraram'} em ${esc(card?S.card[imp.dest.slice(2)]?.name:S.acc[imp.dest.slice(2)]?.name)}.</p>${warn}<div class="acts" style="margin:20px 0">${und}<button class="btn" data-a="inew">Importar outro arquivo</button><button class="btn" data-a="view" data-v="lanc">Ver lançamentos</button></div>${ent}</section>`}
  const m=imp.map,colName=i=>(imp.head[i]||'Coluna '+(i+1)).slice(0,40),sel=(k,t,none)=>`<label>${t}<select data-m="${k}">${none?opt('-1',none,String(m[k])):m[k]<0?opt('-1','Escolha a coluna','-1'):''}${[...Array(imp.W).keys()].map(i=>opt(String(i),colName(i),String(m[k]))).join('')}</select></label>`;
  const sample=imp.raw?.find(r=>readDate(r[m.date]??''))||imp.raw?.[0];
  const cd=card&&S.card[imp.dest.slice(2)],ref=l?.length&&cd?[...l].map(r=>r.date).sort().at(-1):'',i0=ref?num(invMonth(ref,cd)):0,i1=imp.im?num(imp.im):i0,ia=Math.min(i0,i1)-2,ib=Math.max(i0,i1,num(ymOf(today())))+6,ims=ref?[...Array(ib-ia+1).keys()].map(k=>toYm(ia+k)):[],fora=imp.im&&l?l.filter(r=>r.on&&r.date&&invMonth(r.date,cd)!==imp.im).length:0;
  return h+`<form class="im sec ${hidden?'hid':''}" novalidate><p class="cap" style="margin:0">Aceita fatura em PDF, e extrato ou fatura em CSV e OFX. O arquivo é lido só neste aparelho e nada é gravado antes de você confirmar.</p>
  <div class="i2"><label>Conta ou cartão<select id="idest"><optgroup label="Contas">${accs.map(a=>opt('a:'+a.id,a.name,imp.dest)).join('')}</optgroup><optgroup label="Cartões">${cs.map(c=>opt('c:'+c.id,c.name,imp.dest)).join('')}</optgroup></select></label>
  <div class="fi"><span>Arquivo</span><label class="btn ${l?'':'pri'}">${l||imp.err?'Trocar arquivo':'Escolher arquivo'}<input type="file" id="ifile" ${matchMedia('(pointer:coarse)').matches?'':'accept=".pdf,.csv,.ofx,.txt,application/pdf,text/csv,application/x-ofx"'}></label><em>${esc(imp.name||'')}</em></div></div>
  ${imp.err?`<p class="warn" role="alert">${esc(imp.err)}</p>${imp.modelo?btn('ipmod','Copiar modelo sem dados','btn'):''}`:''}
  ${imp.senha?`<div class="ipw"><label>Senha do PDF<input type="password" id="ipw" autocomplete="off" autocapitalize="off" ${imp.senha.errada?'aria-invalid="true"':''}></label>${btn('ipdf','Abrir','btn pri')}<p class="cap">${imp.senha.errada?'<strong class="bad">Essa senha não abriu.</strong> ':''}É a senha do arquivo, explicada no e-mail do banco. Ela não é guardada nem enviada.</p></div>`:''}${imp.lendo?`<p class="pdfi ok ler1" role="status"><span>${esc(imp.lendo)}</span></p>`:pdfInfo()}
  ${l?`${imp.raw&&!imp.pdf?`<details class="ler" data-k="ler" ${imp.sure?'':'open'}><summary>${ic('r')}Como ler o arquivo</summary><div class="i4">${sel('date','Data')}${sel('desc','Descrição','Nenhuma')}${sel('val','Valor','Usar entrada e saída')}${m.val<0?sel('cin','Entrada','Nenhuma')+sel('cout','Saída','Nenhuma'):sel('dc','Coluna de débito ou crédito','Nenhuma')}
    <label>Casas decimais<select data-m="dec">${opt('','Detectar em cada valor',m.dec)}${opt(',','Vírgula: 1.234,56',m.dec)}${opt('.','Ponto: 1,234.56',m.dec)}</select></label></div>${sample?`<p class="cap">Exemplo de linha: ${sample.slice(0,8).map(x=>esc(String(x).slice(0,40))||'vazio').join(' | ')}. Mudar a leitura refaz a lista abaixo.</p>`:''}</details>`:''}
  <div class="i2">${imp.raw&&!imp.pdf?`<label>${card?'No arquivo, os gastos vêm como':'Valor positivo é'}<select id="iflip">${card?opt('0','Negativo (-50,00)',imp.flip?'1':'0')+opt('1','Positivo (50,00)',imp.flip?'1':'0'):opt('0','Dinheiro que entrou',imp.flip?'1':'0')+opt('1','Dinheiro que saiu',imp.flip?'1':'0')}</select></label>`:''}
  ${card?`<label>Colocar na fatura de<select id="iim">${opt('','Separar pela data de cada compra',imp.im||'')}${ims.map(x=>opt(x,mName(x)+' de '+x.slice(0,4),imp.im||'')).join('')}</select><small class="cap">${fora?`${fora} ${fora===1?'linha tem data':'linhas têm data'} de outra fatura. É normal em parcelas. Se o arquivo junta várias faturas, escolha separar pela data.`:imp.im?'Confira se é o mês do vencimento.':'O arquivo parece juntar várias faturas.'}</small></label>${l.some(r=>r.val<0&&!r.pmao&&parcDe(r.desc))?`<label class="ck"><input type="checkbox" id="iparc" ${imp.im&&imp.parc!==false?'checked':''} ${imp.im?'':'disabled'}><span>Criar as parcelas que faltam<small>${imp.im?'Compra na 4/6 cria também a 5/6 e a 6/6 nas próximas faturas.':'Escolha o mês da fatura para poder criar.'}</small></span></label>`:''}`:`<label class="ck"><input type="checkbox" id="ikeep" ${imp.keep?'checked':''}><span>Manter o saldo de hoje<small>Marque se o saldo da conta já está certo e o extrato é só histórico.</small></span></label>`}</div>
  ${warn}${imp.entered?.length?`<div class="acts" style="margin-top:12px">${und}</div>${ent}`:''}
  <div class="rh" style="margin-top:28px"><h2>Conferir ${l.length} ${l.length===1?'linha':'linhas'}</h2>${l.length?`<button type="button" class="lk" data-a="iall">${l.every(r=>r.on)?'Desmarcar todas':'Marcar todas'}</button>`:''}</div>
  ${l.length?`<p class="cap">${l.some(r=>r.dup)?`${l.filter(r=>r.dup).length} ${l.filter(r=>r.dup).length===1?'linha começou desmarcada, por parecer repetida ou não ser um lançamento':'linhas começaram desmarcadas, por parecerem repetidas ou não serem lançamentos'}. `:''}${imp.bad?`${imp.bad} ${imp.bad===1?'linha do arquivo foi ignorada':'linhas do arquivo foram ignoradas'} por não ter data ou valor. `:''}${imp.over?`O arquivo tem mais ${imp.over} linhas além das ${MAXROWS} primeiras, que ficaram de fora. `:''}${card?'Gasto aparece sem sinal. Estorno aparece com menos, porque diminui a fatura.':'Valor negativo é despesa, positivo é receita.'}</p>
  <div id="irows">${l.slice(0,imp.show||40).map(impRow).join('')}</div>${l.length>(imp.show||40)?`<button type="button" class="lk" data-a="ishow">Mostrar mais ${Math.min(40,l.length-imp.show)} de ${l.length-imp.show}</button>`:''}<div class="ibar" id="ibar">${impBar()}</div>`
  :`<p class="empty">Nenhuma linha com data e valor. Ajuste as colunas em “Como ler o arquivo”.</p>`}`:''}</form>`};
function impChange(e){ // mudanças nos campos da tela
  const t=e.target,row=t.closest('.ir');if(!imp||view!=='importar')return;
  if(t.id==='ifile'){if(t.files[0])readFile(t.files[0]);return}
  if(row){const i=+row.dataset.r,r=imp.list[i],f=t.dataset.f;if(f==='pa'||f==='pt'||f==='pf')return parcDig(r,row,f,t);
    if(f==='on')r.on=t.checked;else if(f==='val'){const v=parse(t.value.replace(/−/g,'-'));const was=r.val<0;r.val=isNaN(v)?0:imp.dest[0]==='c'?-v:v;if(imp.dest[0]!=='c'&&was!==r.val<0)r.cat=learner()(r.val<0?'d':'r',r.desc)}else if(f==='como'){r.como=t.value;r.maoC=1;if(r.como){r.on=true;imp.list.forEach((x,j)=>{if(x!==r&&/^[bf]:/.test(r.como)&&x.como===r.como){x.como='';x.maoC=1;const e=document.querySelector(`.ir[data-r="${j}"]`);if(e)e.outerHTML=impRow(x,j)}})}}else r[f]=t.value;
    if(f==='cat'&&e.type==='change'){r.hand=1;const L=imp.list.map(x=>({ty:imp.dest[0]==='c'||x.val<0?'d':'r',desc:x.desc,cat:x.cat,hand:x.hand})),m=espalha(L,i);
      m.forEach(k=>{imp.list[k].cat=L[k].cat;const s=document.querySelector(`.ir[data-r="${k}"] [data-f=cat]`);if(s)s.value=L[k].cat});if(m.length)toast(`Apliquei em mais ${m.length} ${m.length===1?'parecido':'parecidos'}.`)}
    if(f==='val'||f==='date')mark();
    if(e.type==='change'&&f!=='desc'&&f!=='cat'){const key=f;row.outerHTML=impRow(r,i);document.querySelector(`.ir[data-r="${i}"] [data-f=${key}]`)?.focus({preventScroll:true})}
    $('ibar').innerHTML=impBar();return}
  if(t.dataset.m){imp.map[t.dataset.m]=t.dataset.m==='dec'?t.value:+t.value;if(t.dataset.m==='val'&&imp.map.val>=0)imp.map.cin=imp.map.cout=-1;build(true);return render()}
  if(t.id==='idest'){const was=imp.dest[0];imp.dest=t.value;imp.im='';imp.imu=0;if(imp.espera&&imp.dest[0]==='c')return readFile(imp.espera);if(imp.raw)build(was!==imp.dest[0]);else if(imp.list){if(imp.dest[0]==='c')imp.im=faturaDoArquivo();mark(true)}return render()}
  if(t.id==='iflip'){imp.flip=t.value==='1';build(false);return render()}
  if(t.id==='iim'){imp.im=t.value;imp.imu=1;const was=imp.list.map(r=>r.dup);mark();imp.list.forEach((r,i)=>{if(r.dup!==was[i])r.on=!r.dup});return render()}
  if(t.id==='iparc'){imp.parc=t.checked;return render()}
  if(t.id==='ikeep'){imp.keep=t.checked;$('ibar').innerHTML=impBar()}}
// estado guardado entre versões da página; o conteúdo bruto fica de fora quando é grande
function impState(){
  if(!imp||!(imp.list||imp.done||imp.undo?.length))return null;const{raw,busy,...s}=imp,k=x=>JSON.stringify(x).length;
  if(raw&&k(raw)<6e4)return{...s,raw};return k(s)<4e5?s:{dest:s.dest,undo:s.undo,by:s.by,entered:[],err:'O arquivo é grande e precisa ser escolhido de novo.'}}

/* ---------- abrir formulário ---------- */
let from='';
/* No computador, a edição de um lançamento fica ao lado da lista: no formulário fixo ou, nas telas sem ele, em #dlg como painel (.lat),
   do lado que não cobre a lista. A linha em edição fica marcada; tocar em outra troca de lançamento se nada foi mudado. */
function marca(){
  document.querySelectorAll('.edn').forEach(e=>e.classList.remove('edn'));if(form?.kind!=='tx'||!form.a.id)return{};
  const q=b=>b?.dataset?.a==='edit'&&b.dataset.id===form.a.id&&(!b.dataset.m||b.dataset.m===form.a.m)&&b.closest('#main'),b=[document.activeElement,...document.querySelectorAll('#main [data-a=edit]')].find(q),l=b&&(b.closest('.row,.ro,li')||b);l?.classList.add('edn');return l||{}}
$('dlg').addEventListener('click',e=>{
  const d=$('dlg');if(e.target!==d||!d.classList.contains('lat')||!e.clientX)return;const r=d.getBoundingClientRect(),x=e.clientX,y=e.clientY;if(x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom)return;
  if(form?.mex)return d.querySelector('.pri')?.focus();close();document.elementFromPoint(x,y)?.closest('#main [data-a=edit]')?.click()});
for(const n of['input','change'])$('dlg').addEventListener(n,()=>{if(form)form.mex=true});
function open(kind,a={},vals){
  from=keyOf(document.activeElement)||from;
  // com algo digitado no formulário fixo, a edição de outro lançamento abre na janela
  const f=inline()&&fixa(),inl=!!f&&kind===f[0]&&!$('dlg').open&&(kind==='gmov'?!a.k:a.id||(a.p||'')===(f[1].p||''))&&!(a.id&&form?.inl&&form.dirty&&kind==='tx');
  if(inl&&!a.id&&!vals&&form?.inl&&!form.a.id&&form.dirty&&kind==='tx')return $('v').focus();
  if(!inl)undock();
  fill(inl?$('fh'):$('dlg'),kind,a,vals,inl);
  const L=marca(),ld=!inl&&!!L.closest&&wide.matches,cl=$('dlg').classList;cl.toggle('lat',!!ld);
  if(ld){const q=(L.closest?.('.sec,.dob')||L).getBoundingClientRect?.();cl.toggle('esq',!!q&&q.left>innerWidth*.45)}
  if(!inl){if(!$('dlg').open)$('dlg').showModal();$('dlg').scrollTop=0}
  if(kind==='cv')setTimeout(()=>$('v')?.select());somaJuros();
  const e=!vals&&!(kind==='tx'&&a.id)&&kind!=='dx'&&$(/^(tx|bud|gmov|cv)$/.test(kind)||kind==='inve'&&a.id?'v':'name');(e||$('dt')).focus();trabSync();lemSync()}
const rad=n=>host().querySelector(`[name=${n}]:checked`)?.value;
// duração da conta fixa: undefined quando o campo não se aplica, null sem fim, false com erro
function durLe(ini){
  if(!$('durL')||$('durL').hidden)return undefined;if(!$('dur').value)return null;
  const n=+$('dn').value,s=$('dv').value.trim(),u=s?parse(s):0;if(!(Number.isInteger(n)&&n>=1&&n<=600)||!(u>=0))return false;return{n,end:addM(ini,n-1),v:n>1?u:0}}
function durSync(){
  if(!$('durL'))return;$('durB').hidden=!$('dur').value;const m=$('date').value.slice(0,7),h=$('durH'),D=/^\d{4}-\d\d$/.test(m)?durLe(m):null,v=parse($('v').value);h.textContent='';if(!D)return;
  const p=D.v&&v>0&&D.v!==v?(v-D.v)/(D.n-1):0;h.textContent=`A última é em ${monthYear(D.end)}.${p?` O valor ${p>0?'cai':'sobe'} cerca de ${fmt(Math.round(Math.abs(p)))} por mês${D.n>2?`: ${fmt(Math.round(v-p))} no próximo`:''}.${$('est').checked?' Os próximos meses seguem essa conta, não a média dos pagamentos.':''}`:''}`}
document.addEventListener('input',e=>{if(form?.kind==='tx'&&/^(dn|dv|v)$/.test(e.target.id)){if(e.target.id!=='v'&&$('sc2')){$('sc2').checked=true;form.sc=1}durSync()}});
function sync(id){ // campos dependentes do lançamento
  const ty=rad('type'),first=id==='type',tr=ty==='t',c=$('cat');
  if(first||/^ty/.test(id)){const s=first?c.dataset.s:c.value;c.innerHTML=tr?'<option value="|">Sem categoria</option>':catOpts(ty,s);
    if(s&&s!=='|'&&c.value!==s&&first){c.insertAdjacentHTML('beforeend',opt(s,s.replace(/^.*\|/,'')||(k=>k&&k.name+(k.subs.length?': escolha a subcategoria':''))(allCats()[s.slice(0,-1)])||'Categoria removida',s));c.value=s}}
  $('cg').hidden=$('cg').disabled=ty!=='d';if(ty!=='d'&&$('acc').value.startsWith('c:'))$('acc').value='';
  // lançamento novo vem sem conta; só a transferência, que precisa de duas, já traz a primeira
  if(!form.a.id&&!$('acc').dataset.t){const a1=live('acc')[0];if(ty==='t'){if(!$('acc').value&&a1){$('acc').value='a:'+a1.id;$('acc').dataset.p=1}}else if($('acc').dataset.p){$('acc').value='';delete $('acc').dataset.p}}
  if(id==='acc')$('acc').dataset.t=1;else if(id==='tyd'&&!form.a.id&&!$('acc').dataset.t&&form.a.p!=='f'&&favC())$('acc').value='c:'+favC().id; // voltou para despesa sem ter escolhido
  // dia útil só existe no que repete todo mês: escolher um liga a repetição, e tirar a repetição volta para data
  if($('rep')){if(id==='du'&&$('du').value)$('rep').value='m';else if(id==='rep'&&$('rep').value!=='m')$('du').value=''}
  const card=$('acc').value.startsWith('c:')?S.card[$('acc').value.slice(2)]:null,rep=$('rep')?.value;
  $('catL').hidden=tr;$('toL').hidden=!tr;$('negL').hidden=ty!=='d';$('al').textContent=tr?'Da conta':'Conta ou cartão';$('cardB').hidden=!card;$('paidL').hidden=!!card;$('estL').hidden=tr||(rep??$('estL').dataset.r)!=='m';if(/^(est|dus?|dur|dn|dv)$/.test(id)&&$('sc2'))$('sc2').checked=true;$('durL').hidden=tr||!$('durL').dataset.ok||(rep??$('estL').dataset.r)!=='m';durSync();
  $('paidT').textContent=ty==='r'?'Já recebido':tr?'Já feita':'Já pago';if($('pB'))$('pB').hidden=rep!=='p';$('vl').textContent=rep==='p'?'Valor de cada parcela':'Valor';
  if(card&&$('date').value){const im=$('im'),auto=invMonth($('date').value,card),s=first&&im.dataset.s?im.dataset.s:/^(acc|date|type)$/.test(id)||!im.value?auto:im.value;
    const l=[...new Set([addM(auto,-1),auto,addM(auto,1),s])].sort();im.innerHTML=l.map(m=>opt(m,mName(m)+' '+m.slice(0,4)+(m===auto?' (automático)':''),s)).join('')}
  const fixR=ty==='r'&&(!!$('rep')||!!$('duL').dataset.n||$('estL').dataset.r==='m'),du=fixR?+$('du').value:0,sab=$('dus').checked;$('duL').hidden=!fixR;$('dusL').hidden=!du;if(ty==='r')$('dtl').textContent=du&&!$('sc2')?'Primeiro recebimento':'Data';else if($('dtl').textContent==='Primeiro recebimento')$('dtl').textContent='Data';
  if(du&&$('date').value){let m=ymOf($('date').value);const novo=!$('sc2');
    // ao escolher, se o dia já passou neste mês, começa no próximo; mudar a data escolhe outro mês
    if($('rep')&&/^(du|rep)$/.test(id)&&m===ymOf(today())&&diaUtil(m,du,sab)<today())m=addM(m,1);
    if(novo||/^dus?$/.test(id))$('date').value=diaUtil(m,du,sab);
    $('duH').textContent='Cai em '+[0,1,2].map(k=>dl(diaUtil(addM(m,k),du,sab))).join(', ').replace(/, ([^,]*)$/,' e $1')+' Os feriados nacionais já estão descontados.';
    if(novo&&!$('paid').dataset.t&&/^(du|dus|rep)$/.test(id))$('paid').checked=$('date').value<=today()}
  if($('dtH')){const m=$('date').value.slice(0,7),x=/^\d{4}-\d\d$/.test(m)&&m!==ymOf(today());$('dtH').hidden=!x;$('dtH').textContent=x?'Esta data é de '+monthYear(m)+'.':''}
  if($('mop')&&($('rep')?.value||$('neg').checked))$('mop').open=true;
  if(id==='date'&&!$('paid').dataset.t)$('paid').checked=$('date').value<=today()}
function fail(t,id){ // id: campo com problema; a mensagem aparece logo abaixo dele
  const e=$('err'),c=id&&$(id),D=c&&c.closest('details');if(D)D.open=true;host().querySelector('[aria-invalid]')?.removeAttribute('aria-invalid');e.textContent=t;e.hidden=false;
  if(c){(c.closest('.f2')||c.closest('label')||c).after(e);c.setAttribute('aria-invalid','true');if(c.offsetParent&&id!=='cat')c.focus({preventScroll:true})}else host().querySelector('.fa').before(e);
  e.scrollIntoView({block:'center'})}
const um=s=>{if(!s)return'';try{return[...new Intl.Segmenter('pt-BR',{granularity:'grapheme'}).segment(s)][0].segment}catch{return[...s].slice(0,2).join('')}}; // um emoji só
function split(t,i){ // encerra a série antes da ocorrência i
  if(i===0)return null;const key=addM(ymOf(t.date),i),ov={};for(const k in t.ov||{})if(k<key)ov[k]=t.ov[k];
  return t.rep==='p'?{...t,n:i,ov}:{...t,end:addM(key,-1),ov}}
// baixa de uma ocorrência o de t; acc: conta usada quando o lançamento ainda não tem uma
function pagaOps(t,o,acc){
  if(t.acc&&t.rep)return[['tx',t.id,{...t,ov:{...t.ov,[o.key]:'p'}}]];
    else if(!t.rep)return[['tx',t.id,{...t,acc,paid:true}]];
    else if(acc&&Object.values(t.ov||{}).includes('p')){const n={...t,id:uid(),acc,ov:{[o.key]:'p'},date:o.date};for(const k in t.ov)if(k>o.key)n.ov[k]=t.ov[k];if(t.rep==='p')Object.assign(n,{k0:t.k0+o.i,n:t.n-o.i});const old=split(t,o.i);if(old&&t.rep==='m'){n.prev=t.id;delete n.mb}if(old)return[['tx',n.id,n],['tx',t.id,old]];else return[['tx',t.id,{...n,id:t.id}]]}
    else return[['tx',t.id,{...t,acc,ov:{...t.ov,[o.key]:'p'}}]]}
async function save(){
  const{kind,a}=form,g=i=>$(i)?.value.trim()??'',troca={};let ops=[],txt='Salvo.';
  const v=$('v')?parse(g('v')):0,id=a.id||uid(),jur=$('jur')&&!$('jur').hidden?lerJuros():null;
  if(jur===undefined)return fail('Confira os juros e a multa.');
  if(kind==='dx')return del();
  if($('name')&&!g('name'))return fail('Dê um nome.','name');
  if(kind==='tx'){
    const type=rad('type'),A=g('acc'),date=g('date');
    if(!(v>0))return fail('Informe um valor maior que zero.','v');if(!/^\d{4}-\d\d-\d\d$/.test(date))return fail('Informe a data.','date');
    const[cat,sub]=g('cat').split('|'),x={id,type,date,val:v,desc:g('desc')||(type==='t'?'Transferência':allCats()[cat]?(sub||allCats()[cat].name):'Sem descrição')};
    if(type!=='t'&&!sub&&allCats()[cat]?.subs.length)return fail(`Escolha uma subcategoria de ${allCats()[cat].name}.`,'cat');
    if(type==='t'){if(!A||!g('to')||A.slice(2)===g('to'))return fail('Escolha duas contas diferentes.','to');x.acc=A.slice(2);x.to=g('to')}
    else{x.cat=cat;x.sub=sub||'';if(A.startsWith('c:')){x.card=A.slice(2);x.im=g('im')}else x.acc=A.slice(2);if(type==='d'&&$('neg').checked)x.val=-v}
    if(g('note'))x.note=g('note');
    const D=durLe(ymOf(date));if(D===false)return fail('Informe quantas parcelas faltam, contando com esta.','dn');
    const poeFim=z=>{if(D===undefined)return;delete z.end;delete z.dec;if(D){z.end=D.end;if(D.v&&D.v!==z.val&&type==='d'&&z.val>0)z.dec={v:D.v,a:ymOf(date),z:D.end}}};
    const paid=!x.card&&$('paid').checked,t=S.tx[a.id],est=!$('estL').hidden&&$('est').checked,du=$('duL').hidden?0:+$('du').value,dus=!!du&&$('dus').checked,util=z=>{if(du){z.du=du;if(dus)z.dus=true;z.date=diaUtil(ymOf(date),du,dus)}};
    if(!t){const rep=g('rep');if(rep){x.rep=rep;x.ov=paid?{[ymOf(date)]:'p'}:{};if(est)x.est=true;if(rep==='m'){util(x);poeFim(x)}
        if(rep==='p'){const of=+g('of'),k0=+g('k0');if(!(of>=2&&of<=480&&k0>=1&&k0<=of&&Number.isInteger(of)&&Number.isInteger(k0)))return fail('Confira o número de parcelas.','of');x.of=of;x.k0=k0;x.n=of-k0+1}}else x.paid=paid;
      ops=[['tx',id,x]]}
    else if(!t.rep&&du){x.rep='m';util(x);x.ov=paid?{[ymOf(x.date)]:'p'}:{};ops=[['tx',id,x]]} // avulso que passa a repetir
    else if(!t.rep)ops=[['tx',id,{...x,paid,...(t.lbl?{lbl:t.lbl}:{}),...(jur?{ac:{[ymOf(date)]:jur}}:{})}]];
    else{const o=occ(t,a.m);if(!o)return fail('Este lançamento mudou. Feche e abra de novo.');
      if(rad('sc')==='1'&&t.rep==='m'&&est!==!!t.est)return fail('A estimativa vale para a série. Escolha “Este e os próximos”.');
      if(rad('sc')==='1'&&t.rep==='m'&&type==='r'&&(du!==(t.du||0)||dus!==!!t.dus))return fail('O dia útil vale para a série. Escolha “Este e os próximos”.');
      if(rad('sc')==='1'&&D!==undefined&&((D?addM(o.key,D.n-1):'')!==(t.end||'')||(D?.v||0)!==(t.dec?.v||0)))return fail('A duração vale para a série. Escolha “Este e os próximos”.');
      if(!rad('sc'))return fail('Escolha se o valor novo vale só para este mês ou para os próximos também.','scB');
      // só o valor, a baixa ou os juros mudaram: o mês continua na série
      if(rad('sc')==='1'&&t.rep==='m'&&['type','date','desc','cat','sub','acc','card','to','note'].every(k=>(x[k]||'')===(o[k]||''))&&(!x.card||x.im===o.m)){
        const n=comAc(t,o.key,jur),vs={...t.vs},ov={...t.ov},mudou=x.val!==o.val-o.extra;if(paid)ov[o.key]='p';else delete ov[o.key];
        if(x.val===planV(t,o.key)&&!t.est)delete vs[o.key];else if(mudou||t.est&&paid)vs[o.key]=x.val;
        if(Object.keys(vs).length)n.vs=vs;else delete n.vs;n.ov=ov;if(mudou&&!t.est&&!t.dec&&!(t.okv>o.key))n.okv=o.key;ops=[['tx',t.id,n]]}
      else if(rad('sc')==='1'){x.id=uid();x.paid=paid;if(jur)x.ac={[ymOf(date)]:jur};if(o.lbl)x.lbl=o.lbl;ops=[['tx',x.id,x],['tx',t.id,{...t,ov:{...t.ov,[o.key]:'x'}}]]}
      else{const sh=num(ymOf(date))-num(o.key),ov={};for(const k in t.ov||{})if(k>o.key)ov[addM(k,sh)]=t.ov[k];if(paid)ov[ymOf(date)]='p';
        const nx={...x,rep:t.rep,ov};if(t.cad)nx.cad=t.cad;if(t.rep==='p')Object.assign(nx,{of:t.of,k0:t.k0+o.i,n:t.n-o.i});if(t.end)nx.end=addM(t.end,sh);if(est)nx.est=true;if(t.rep==='m')util(nx);
        // meses já confirmados seguem com o valor deles; sem mexer no valor, a estimativa também não muda
        const vs={};for(const k in t.vs||{})if(k>o.key)vs[addM(k,sh)]=t.vs[k];if(t.vs?.[o.key]!==undefined){vs[ymOf(date)]=x.val;if(x.val===o.val-o.extra)nx.val=planV(t,o.key)}
        if(est&&t.est&&x.val===o.val-o.extra)nx.val=planV(t,o.key);else if(est&&x.val!==o.val-o.extra)nx.mb=true;if(est&&paid)vs[ymOf(date)]??=x.val;if(Object.keys(vs).length)nx.vs=vs;if(t.rep==='m'){if(D===undefined&&t.dec)nx.dec={v:t.dec.v,a:ymOf(date),z:addM(t.dec.z,sh)};poeFim(nx)}
        const ac={};for(const k in t.ac||{})if(k>o.key)ac[addM(k,sh)]=t.ac[k];if(jur)ac[ymOf(date)]=jur;if(Object.keys(ac).length)nx.ac=ac;
        const old=split(t,o.i);nx.id=old?uid():t.id;if(!old&&est&&t.mb)nx.mb=true;if(t.dd&&!du&&date===o.date)nx.dd=t.dd;if(t.rep==='m'){if(old)nx.prev=t.id;else if(t.prev)nx.prev=t.prev}ops=old?[['tx',nx.id,nx],['tx',t.id,old]]:[['tx',nx.id,nx]]}}
    if(t?.oc&&type!=='t')ops=ops.map(([k,i,z])=>[k,i,z&&{...z,oc:1}]); // continua fora do somatório
    txt=paid&&!x.card&&!x.acc&&type!=='t'?'Salvo, mas sem conta.':t?'Lançamento atualizado.':'Lançamento salvo.'}
  if(kind==='acc'){if(isNaN(v))return fail('Informe o saldo.','v');ops=[['acc',id,{...S.acc[id],id,name:g('name'),ini:v-moves(id)}]]}
  if(kind==='card'){const cl=+g('close'),du=+g('due');if(!(cl>=1&&cl<=31&&du>=1&&du<=31))return fail('Dias de 1 a 31.','close');const o=S.card[id],sk=rad('skin'),x={...o,id,name:g('name'),close:cl,due:du,limit:v>0?v:0};if(sk&&(!o||o.skin||sk!==(skinOf(o)||'liso')))x.skin=sk;if($('fav').checked)x.fav=true;else delete x.fav;ops=[['card',id,x],...(x.fav?semFav(id):[])]}
  if(kind==='cat'){const c=allCats()[a.id],e=um(g('emoji')),x={...S.cat[id],id,t:c?.t||rad('type'),name:g('name'),subs:[]},SE={};
    for(const l of $('subl').children){const n=limpaSub(l.querySelector('.sn').value),o=l.querySelector('.sn').dataset.o,E=um(l.querySelector('.se').value.trim());if(!n||x.subs.some(b=>plainTxt(b)===plainTxt(n)))continue;x.subs.push(n);if(E!==(pega(SUBE,n)??''))SE[n]=E;if(o&&o!==n)troca[o]=n}
    if(Object.keys(SE).length)x.subEmo=SE;else delete x.subEmo;for(const o in troca)if(x.subs.includes(o))delete troca[o];
    if(e&&e!==(EMO[id]?.[0]||'🏷️'))x.emoji=e;else delete x.emoji;ops=[['cat',id,x]]}
  if(kind==='inve'){const ap=g('ap')?parse(g('ap')):0,old=S.inve[a.id];if(!(v>=0))return fail('Informe o valor atual.','v');if(!(ap>=0))return fail('Confira o aporte mensal.','ap');
    ops=[['inve',id,{...old,id,name:g('name'),inst:g('inst'),val:v,ap,rend:g('rend'),cor:+rad('cor')||1,on:old&&old.val===v&&old.on?old.on:today()}]];txt=old?'Investimento atualizado.':'Investimento cadastrado.'}
  if(kind==='bud'){if(!(v>=0))return fail('Informe um valor.','v');ops=[['bud',id,{id,m:{...S.bud[id]?.m,[ym]:v}}]]}
  if(kind==='inv'){const f=invTotal(a.c,a.m)-invPago(a.c,a.m),on=g('pon');if(!(v>=0)||!v&&f>0)return fail('Informe quanto você pagou.','v');if(!/^\d{4}-\d\d-\d\d$/.test(on)||on>today())return fail('Informe o dia em que pagou, até hoje.','pon');
    ops=[['inv',a.c+'_'+a.m,invMais(a.c,a.m,{acc:g('acc'),on,val:v})]];txt=v<f?`Pagamento registrado. Faltam ${fmt(f-v)}.`:'Fatura paga.'}
  if(kind==='pg'||kind==='cv'){let t=S.tx[a.id];const o=t&&occ(t,a.m);if(!o)return fail('Este lançamento mudou. Feche e abra de novo.');const cv=kind==='cv',pago=!cv||!!$('paid')?.checked,acc=$('acc')?g('acc'):t.acc||'';txt=t.type==='r'?'Marcado como recebido.':'Marcado como pago.';
    if(cv){if(!(v>0))return fail('Informe um valor maior que zero.','v');t={...t,vs:{...t.vs,[o.key]:v}};txt=pago?`Valor confirmado e ${t.type==='r'?'recebido':'pago'}.`:'Valor confirmado.'}
    t=comAc(t,o.key,pago&&jur);if(pago&&jur)txt=`Pago com ${fmt(jur.j+jur.m)} de juros e multa.`;
    ops=pago?pagaOps(t,o,acc):[['tx',t.id,t]];
    if(cv&&usaMed(t)&&(pago||t.card))txt+=` Próximos meses: cerca de ${fmt(mediaE(ops[0][2],addM(o.key,1)).v)}.`}
  if(kind==='ddm'){const v=g('v')?parse(g('v')):0;if(!(v>=0))return fail('Informe um valor.','v');const{dd,...D}=efD();ops=[['bud','_edu',v?{...D,dd:v}:D]];txt=v?'Dia a dia incluído no plano.':mediaVar().n>1?'Agora vale a sua média.':'Dia a dia tirado do plano.'}
  if(kind==='antq'){const F=antF(S.tx[a.id]),tot=sum(F,o=>o.v),td=today(),q=g('v')?parse(g('v')):0,js=g('aj').replace('%','').trim(),j=js?+js.replace(',','.'):0;let y;
    if(q){if(!(q>0&&q<tot))return fail(`O valor para quitar precisa ser menor que a soma das parcelas, ${fmt(tot)}.`,'v');if(q<antV(F,td,100))return fail('Esse valor está baixo demais para as parcelas que faltam. Confira com o banco.','v');y={j:Math.round(antJ(F,td,q)*1e4)/1e4,q,em:td}}
    else{if(!(j>0&&j<=30))return fail('Informe o valor para quitar ou os juros ao mês, até 30%.','aj');y={j}}
    const D=efD();ops=[['bud','_edu',{...D,ant:{...D.ant,[a.id]:y}}]];txt='Calculado.'}
  if(kind==='prp'){const F=S.tx[a.s]?antF(S.tx[a.s]):[],y=S.tx[a.s]&&antR(S.tx[a.s]),n=+g('pn'),e=g('pe')?parse(g('pe')):0;if(!F.length||!y)return close();if(!(v>0))return fail('Informe o valor da parcela.','v');if(!(Number.isInteger(n)&&n>=1&&n<=600))return fail('Informe quantas parcelas, de 1 a 600.','pn');if(!(e>=0))return fail('Confira o dinheiro a mais.','pe');
    const td=today(),hj=y.q&&y.em===td?y.q:antV(F,td,y.j);if(v*n<hj+e)return fail(`As parcelas somam ${fmt(v*n)}, menos que os ${fmt(hj+e)} emprestados. Confira o valor e o prazo.`,'v');
    const D=efD(),x={s:D.prop?.[a.id]?.s||a.s,t:g('name'),p:v,n};if(e)x.e=e;ops=[['bud','_edu',{...D,prop:{...D.prop,[id]:x}}]];txt='Proposta salva.'}
  if(kind==='teto'){const v=g('v')?parse(g('v')):0;if(!(v>=0))return fail('Informe um valor.','v');const D=efD(),tt=v?{todos:v}:{};ops=[['bud','_edu',{...D,tt}]];txt=v?'Teto salvo.':'Voltou ao teto calculado.'}
  if(kind==='emp'){const n=+g('en'),D=emD(),f=rad('emt')==='f',old=D.c?.[a.id];if(!(v>0))return fail('Informe o valor da parcela.','v');if(!(Number.isInteger(n)&&n>=1&&n<=600))return fail('Informe quantas parcelas faltam, de 1 a 600.','en');
    if(f){const q=g('eq')?parse(g('eq')):0,x={t:g('name'),v,m:g('em'),n};if(!(q>=0)||q&&q>=v*n)return fail('O valor para quitar deve ser menor que a soma das parcelas.','eq');const L=old?emFol(old,today()):[];if(old&&old.v===v&&L.length===n&&ymOf(L[0].d)===x.m){x.m=old.m;x.n=old.n;if(q&&q===old.q){x.q=q;x.em=old.em}} // nada mudou no prazo: guarda a data em que o banco informou
      if(q&&!x.q){x.q=q;x.em=today();x.m=g('em');x.n=n}ops=[['bud','_empr',{...D,c:{...D.c,[id]:x}}]];txt='Salvo como desconto no salário.'}
    else{const d=g('ed');if(!/^\d{4}-\d\d-\d\d$/.test(d))return fail('Informe a data da próxima parcela.','ed');const c=allCats().temporarios,sb=c&&!c.off&&c.subs.find(s=>/^empr[ée]stimo/i.test(s))||'';
      ops=[['tx',id,{id,type:'d',date:d,val:v,desc:g('name'),cat:sb?'temporarios':'',sub:sb,acc:g('ea'),rep:'m',end:addM(ymOf(d),n-1),ov:{}}],['bud','_empr',{...D,ok:{...D.ok,[id]:1}}]];txt='Empréstimo lançado nos gastos fixos.'}}
  if(kind==='von'){if(!(v>0))return fail('Informe quanto custa.','v');const D=efD();ops=[['bud','_edu',{...D,v:{...D.v,[id]:{de:today(),...D.v?.[id],t:g('name'),v,d:+g('edd')}}}]];txt='Anotado.'}
  if(kind==='as'){const td=today(),d=g('ada'),A=g('aco'),cad=+g('aci'),nome=g('name');if(!(v>0))return fail('Informe o valor.','v');if(!/^\d{4}-\d\d-\d\d$/.test(d)||d<td)return fail('Informe a próxima cobrança, de hoje em diante.','ada');
    if(asL().some(x=>soLetra(x.o.desc)===soLetra(nome)))return fail(`${nome} já está nas suas assinaturas.`,'name');const D=asD(),nid=uid(),c=S.card[A.slice(2)],x={id:nid,type:'d',date:d,val:v,desc:nome,cat:'assinaturas',sub:'',rep:'m',ov:{},...(cad>1?{cad}:{}),...(A[0]==='c'&&c?{card:c.id,im:invMonth(d,c)}:{acc:A.slice(2)})};
    ops=[['tx',nid,x],['bud','_assin',{...D,l:{...D.l,[nid]:$('ate').checked?{tst:d}:{uso:td}}}]];txt='Assinatura adicionada.'}
  if(kind==='asx'){const x=asL().find(x=>x.r===a.id);if(!x)return fail('Esta assinatura mudou. Feche e abra de novo.');const D=asD(),l={...D.l};delete l[a.id];
    for(const t of Object.values(S.tx))if(t.rep==='m'&&asRaiz(t).id===a.id){const o=asProx(t);if(o)ops.push(['tx',t.id,split(t,o.i)])}
    ops.push(['bud','_assin',{...D,l,c:{...D.c,[a.id]:{n:x.o.desc,v:x.o.val,cad:x.cad,on:today(),p:x.o.date}}}]);txt=`${x.o.desc} saiu da previsão.`}
  if(kind==='lem'){const D=lemD(),o=D.l?.[id],r=g('lrp'),x={t:g('name'),r,...(r==='s'?{wd:+g('lwd')}:r==='m'?{dia:+g('ldi')}:{d:g('ldt')}),...(g('lab')==='1'?{imp:true}:{})};
    if(r==='u'&&!/^\d{4}-\d\d-\d\d$/.test(x.d))return fail('Informe o dia.','ldt');if(r==='u'&&x.d<today()&&x.d!==o?.d)return fail('Escolha hoje ou um dia que ainda vem.','ldt');
    const igual=o&&['r','wd','dia','d'].every(k=>o[k]===x[k]);x.de=igual?o.de:today();if(igual&&o.ok)x.ok=o.ok;ops=[['bud','_avisos',{...D,l:{...D.l,[id]:x}}]];txt='Lembrete salvo.'}
  if(/^t(dad|fer|dec|plr)$/.test(kind)){const p=lerTrab(kind),D=trab();if(p.err)return fail(p.err,p.id);if(kind!=='tdad'&&!D.per)return fail('Informe antes seus dados de trabalho.');
    if(p.t==='dec'&&Object.entries(D.pl||{}).some(([k,x])=>k!==id&&x.t==='dec'&&x.ano===p.ano))return fail(`O 13º de ${p.ano} já está cadastrado.`,'tan');
    ops=trabOps(kind==='tdad'?{...D,per:p}:comPlano(id,p));txt=kind==='tdad'?'Dados salvos.':'Previsão salva. Os valores já estão nos recebimentos.'}
  if(kind==='goal'||kind==='gmov'){const r=saveGoal(kind,a,id,v,g);if(typeof r==='string')return fail(r);[ops,txt]=r}
  const b=host().querySelector('.pri');b.disabled=true;
  // subcategoria renomeada: os lançamentos antigos acompanham, no mesmo lote
  if(Object.keys(troca).length)for(const t of Object.values(S.tx))if(t.cat===id&&pega(troca,t.sub))ops.push(['tx',t.id,{...t,sub:troca[t.sub]}]);
  if(await commit(ops,txt)){
    close()}else{b.disabled=false;fail(semSal?'Não salvei: falta saldo na conta.':'Não foi salvo. Tente de novo.')}}
function close(){
  form=null;if($('dlg').open){$('dlg').close();$('dlg').innerHTML='';dock();return void marca()}
  const fh=$('fh'),had=fh?.contains(document.activeElement);parked[lugar()]=null;fh?.replaceChildren();dock();marca();if(had)$('v').focus({preventScroll:true})}
// séries ligadas: mudar "este e os próximos" cria outra série, que guarda em prev a anterior
function depois(id){const out=[];let l=[id];while(l.length){l=Object.values(S.tx).filter(t=>t.rep==='m'&&l.includes(t.prev)&&t.id!==id&&!out.includes(t.id)).map(t=>t.id);out.push(...l)}return out}
function antes(t){const out=[];let x=t.prev&&S.tx[t.prev];while(x&&x.id!==t.id&&!out.includes(x.id)){out.push(x.id);x=x.prev&&S.tx[x.prev]}return out}
async function del(){
  const{kind,a}=form;let ops,txt='Excluído.';
  if(kind==='tx'&&S.tx[a.id]?.rep){const t=S.tx[a.id];if(!occ(t,a.m))return close();close();return open('dx',{id:t.id,m:a.m})} // o que se repete sempre pergunta
  if(kind==='tx'||kind==='dx'){const t=S.tx[a.id];if(!t)return close();if(!t.rep)ops=[['tx',t.id,null]];else{const o=occ(t,a.m);if(!o)return close();const sc=rad('sc'),m=t.rep==='m',fora=l=>l.map(id=>['tx',id,null]);if(!sc)return fail('Escolha o que excluir.');
    if(sc==='1'){ops=[['tx',t.id,{...t,ov:{...t.ov,[o.key]:'x'}}]];txt=m?`Excluído só de ${mLow(o.key)}.`:'Parcela excluída.'}
    else if(sc==='2'){ops=[['tx',t.id,split(t,o.i)],...fora(m?depois(t.id):[])];txt=m?`Não repete mais a partir de ${mLow(o.key)}.`:'Parcelas excluídas.'}
    else ops=fora([t.id,...m?[...antes(t),...depois(t.id)]:[]])}}
  else if(kind==='gmov'){const m=S.gmov[a.k];if(!m)return close();if(savedIn(a.id)<m.val)return fail('Sem este depósito, o cofrinho ficaria negativo.');ops=[['gmov',a.k,null]]}
  else if(kind==='prp'){const D=efD(),l={...D.prop};delete l[a.id];ops=[['bud','_edu',{...D,prop:l}]];txt='Proposta excluída.'}
  else if(kind==='emp'){const D=emD(),c={...D.c};delete c[a.id];ops=[['bud','_empr',{...D,c}]]}
  else if(kind==='von'){const D=efD(),l={...D.v};delete l[a.id];ops=[['bud','_edu',{...D,v:l}]];txt='Tirada da lista.'}
  else if(kind==='lem'){const D=lemD(),l={...D.l};delete l[a.id];ops=[['bud','_avisos',{...D,l}]];txt='Lembrete excluído.'}
  else if(/^t(fer|dec|plr)$/.test(kind)){const D=trab(),pl={...D.pl};delete pl[a.id];for(const k in pl)if(pl[k].fer===a.id){const{fer,...x}=pl[k];pl[k]={...x,modo:'dois'}}ops=trabOps({...D,pl});txt='Excluído. O que já foi recebido ou confirmado fica.'}
  else if(kind==='inve')ops=[['inve',a.id,null]];
  else{const c=kind==='cat'?allCats()[a.id]:S[kind][a.id];ops=[[kind,a.id,{...c,off:true}]];txt='Excluído. O histórico foi mantido.'}
  if(await commit(ops,txt))close()}
async function csv(){
  const dl=await window.claude?.use?.('downloads');if(!dl)return toast('O download não está disponível aqui.');
  const c=s=>{s=String(s??'');if(/^[=+@-]/.test(s))s="'"+s;return'"'+s.replace(/"/g,'""')+'"'},y=ym.slice(0,4),L=['Mês;Data;Tipo;Descrição;Categoria;Subcategoria;Conta ou cartão;Valor;Situação'];
  for(let i=1;i<13;i++){const m=y+'-'+p2(i);for(const o of month(m).sort((a,b)=>a.date<b.date?-1:1))L.push([m,o.date,c({r:'Receita',d:'Despesa',t:'Transferência'}[o.type]),c(o.desc+(o.lbl?' '+o.lbl:'')),c(allCats()[o.cat]?.name),c(o.sub),c(S.card[o.card]?.name||S.acc[o.acc]?.name),plain(o.val),o.paid?'Pago':'Pendente'].join(';'))}
  try{await dl.save({filename:'lancamentos-'+y+'.csv',data:'\ufeff'+L.join('\r\n')})}catch(e){if(e?.code!=='declined')toast('O arquivo não foi baixado.')}}

const semFav=id=>Object.values(S.card).filter(c=>c.fav&&c.id!==id).map(({fav,...c})=>['card',c.id,c]);
async function favorita(id){
  const{fav,...c}=S.card[id]||{};if(!c.id||busy.has('fav'))return;busy.add('fav');
  try{if(await commit(fav?[['card',id,c]]:[['card',id,{...c,fav:true}],...semFav(id)],fav?'Tirado dos favoritos.':`${cardName(c)} agora aparece primeiro.`)&&!fav)document.querySelector('#main .car')?.scrollTo({left:0})}finally{busy.delete('fav')}}

/* ---------- eventos ---------- */
const busy=new Set;
async function pay(d){
  const k=JSON.stringify(d);if(busy.has(k))return;busy.add(k);
  try{if(d.c){const id=d.c+'_'+d.m;const v=S.inv[id];if(v&&d.v==='tot')await commit([['inv',id,{...v,val:invTotal(d.c,d.m)-sum(v.mais||[],p=>p.val)}]],'Pagamento acertado.');else if(v&&(d.v==='x'||invPaid(d.c,d.m)))await commit([['inv',id,v.mais?.length?{...v,mais:v.mais.slice(0,-1)}:null]],v.mais?.length?'Último pagamento desfeito.':'Pagamento desfeito.');else open('inv',{c:d.c,m:d.m})}
  else{const t=S.tx[d.id],o=t&&occ(t,d.m);if(o?.est)open('cv',{id:t.id,m:d.m});else if(o&&!o.paid&&(!t.acc&&t.type!=='t'&&live('acc').length||late(o)&&t.type==='d'&&o.val>0))open('pg',{id:t.id,m:d.m});else if(o){const n=!o.paid;let x=comAc(t,o.key);if(t.rep){x.ov={...t.ov};if(n)x.ov[o.key]='p';else delete x.ov[o.key]}else x.paid=n;
    await commit([['tx',t.id,x]],n?(t.type==='r'?'Marcado como recebido.':'Marcado como pago.'):'Voltou para pendente.')}}}finally{busy.delete(k)}}
/* Botão voltar do Android. O histórico tem três degraus: 0 pergunta se quer sair, 1 é o Início, 2 é qualquer outra tela.
   Os degraus só são criados depois de um toque, senão o navegador os pula. Aqui a pergunta não é um <dialog>, porque o
   voltar fecharia a janela em vez de sair. */
let nivel=history.state?.n||0,volto=false;
const sobe=n=>{while(nivel<n)history.pushState({n:++nivel},'')};
function trilha(){
  if(!loaded||volto||!$('sai').hidden||!nivel&&navigator.userActivation?.hasBeenActive===false)return;
  const q=view!=='inicio'||pop?2:1;if(nivel>q){volto=true;history.go(q-nivel)}else sobe(q)}
const fica=()=>{if($('sai').hidden)return;$('sai').hidden=true;trilha()};
addEventListener('popstate',e=>{
  const de=nivel;nivel=e.state?.n||0;if(volto){volto=false;return trilha()}if(!loaded)return;
  // navegadores antigos não fecham a janela no voltar: fecha aqui e continua na mesma tela
  const j=['bkp','wmn','cmp','smd','emj','mais','dlg'].map($).find(x=>x.open);if(j&&nivel<de){j.close();return sobe(de)}
  if(wEd){modoW(false);return sobe(de)}
  if(pop){pop=false;return render()}if(view!=='inicio')return voltaTela()
  if(!nivel){$('saip').textContent='Se tocar em voltar de novo, o app fecha.';$('sai').hidden=false;$('sai').querySelector('.pri').focus({preventScroll:true})}});
$('sai').addEventListener('click',e=>{const v=e.target.closest('button')?.dataset.v;
  if(v==='sair'){window.close();setTimeout(()=>{$('saip').textContent='Agora toque em voltar mais uma vez para fechar.'},250)}else if(v||e.target===$('sai'))fica()});
$('sai').addEventListener('keydown',e=>{if(e.key==='Escape')fica()});
document.addEventListener('click',()=>trilha());
// o mês escolhido em Cartões não muda o das outras telas: antesFat guarda o que estava antes
let antesFat=null;
// Cartões abre na fatura que está recebendo compras hoje, que muda de um cartão para outro conforme o dia de fechamento
function fatAtual(){const c=S.card[selCard]&&!S.card[selCard].off?S.card[selCard]:live('card')[0];if(c){selCard=c.id;ym=invMonth(today(),c);mode='m';pop=false}}
// a última fatura já fechada que ainda tem o que pagar
function fatDeve(c){const o=invMonth(today(),c);for(let i=1;i<=12;i++){const m=addM(o,-i),v=invTotal(c.id,m)-invPago(c.id,m);if(v>0&&!invPaid(c.id,m))return{m,v,d:dueDate(c,m)}}return null}
const NACART=()=>view==='cartoes'||view==='fatura';
const go=()=>{if(antesFat&&!NACART()){[ym,mode]=antesFat;antesFat=null}bk='';more=false;pop=false;render(true);scrollTo(0,0)};
const vai=m=>{ym=m;mode='m';pop=false;render(true)};
document.addEventListener('click',e=>{
  if(e.target===$('mais')||e.target===$('emj'))return e.target.close();
  const b=e.target.closest('[data-a]');if(!b){if(pop&&!e.target.closest('.pop')){pop=false;render()}return}const d=b.dataset;({
  ym(){ym=d.m;pop=false;render(true)},now(){vai(ymOf(today()))},ano(){mode='y';pop=false;render(true)},pop(){pop=!pop;popY=+ym.slice(0,4);render()},popy(){popY+=+d.v;render()},mon(){vai(d.m)},mcal(){modoCal=d.v;selDay='';render()},mapa(){modoCal='g';catMapa=d.id;selDay='';view='cal';go()},goto(){antesFat=null;ym=d.m;mode='m';go()},
  folga(){folga=+d.v;guarda('folga',d.v);poeFolga();render()},
  async fs(){modoFs=d.v;guarda('fs',d.v);render();if(document.fullscreenElement)await document.exitFullscreen().catch(()=>{});if(modoFs!=='0')cheia(true)},
  async scok(){const cur=ymOf(today()),v=new Map(semAcc().map(o=>[o.id,['tx',o.id,{...S.tx[o.id],sco:cur}]]));if(v.size&&await commit([...v.values()],'Ficou sem conta. O saldo não muda.'))render()},rpz(){rendP=+d.v;rendeRe();document.querySelector('#rende [aria-pressed=true]')?.focus({preventScroll:true})},hide(){hidden=!hidden;guarda('hide',hidden?'1':'0');render()},abai(){abaI=d.v;render()},gseg(){gpS=d.v;guarda('grupos',gpS);render()},theme(){root.dataset.theme=d.v||(escuro()?'light':'dark');guarda('theme',root.dataset.theme);render()},col(){col=!recolhido();guarda('menu',col?'1':'0');shell();refocus(keyOf(b))},
  view(){$('mais').close();if(d.v==='cartoes'){if(!NACART())antesFat=[ym,mode];fatAtual();abaC=d.t||'f'}view=d.v;if(view==='importar'&&imp?.fat&&!imp.busy)imp=null;if(d.f)flt=d.f;go()},flt(){flt=d.v;bk='';more=false;render()},pt(){pt=d.v;bk='';more=false;render()},bk(){bk=bk===d.v?'':d.v;more=false;render()},more(){more=!more;render()},allfix(){allFix=!allFix;render()},
  sel(){const a=S.card[selCard],c=S.card[d.id];if(a&&c&&ym===invMonth(today(),a))ym=invMonth(today(),c);selCard=d.id;render()},fat(){if(!NACART())antesFat=[ym,mode];selCard=d.c;ym=d.m;mode='m';abaF='t';qF='';view='fatura';go()},cofre(){selGoal=d.id;view='cofre';go()},day(){selDay=d.v;render();if(innerWidth<760)$('dia').scrollIntoView({block:'nearest'})},
  func(){funcs()},mais(){const m=$('mais');m.className='mn';m.innerHTML=`<div class="dh"><h2 id="mst" class="sr">Menu</h2>${logo()}${btn('xmais',ic('x'),'ib','aria-label="Fechar"')}</div>${navs(1)}`;m.showModal()},xmais(){$('mais').close()},
  new(){if(d.p)return open('tx',{p:d.p});open('tx');if(d.v==='t'){$('tyt').checked=true;return sync('type')}if(d.v){const e=$('ty'+(d.v==='c'?'d':d.v));e.checked=true;if(d.v!=='c'){$('rep').value='m';$('paid').checked=false}sync('type');if(d.v==='c'){const c=[...$('acc').options].find(o=>o.value.startsWith('c:'));if(c){$('acc').value=c.value;$('rep').value='p'}sync('acc')}}},
  edit(){open('tx',{id:d.id,k:d.k,m:d.m})},acc(){d.id?open('acc',{id:d.id}):bancos('acc')},card(){d.id?open('card',{id:d.id}):bancos('card')},cat(){open('cat',{id:d.id,t:d.v})},bud(){open('bud',{id:d.id})},inve(){open('inve',{id:d.id})},lem(){open('lem',{id:d.id})},as(){open('as',{id:d.id})},asx(){open('asx',{id:d.id})},asok(){asManter(d.id,d.v)},edt(){if(d.v==='dic'||d.v==='pla'){ecT=d.v==='pla'?'p':'d';view='eco'}else if(d.v==='emp'){emT='a';view='empr'}else{edt=d.v;view='edu'}go()},edon(){efPoe({ini:efIniD(),on:today()},efCalc().de(efIniD()).lim>0?'Limite ligado. Ele aparece no Início.':'Começou! Seu nível fica em Limites.')},edoff(){const{ini,on,...D}=efD();commit([['bud','_edu',D]],'Limite desligado.')},teto(){open('teto',{})},ddm(){open('ddm',{})},pxd(){efPoe({px:{...efD().px,[d.k]:today()}},'Deixado para depois.')},antq(){open('antq',{id:d.id})},prp(){open('prp',{id:d.id,s:d.s})},von(){open('von',{id:d.id})},vonq(){const v=efD().v;efPoe({v:{...v,[d.id]:{...v[d.id],r:'q',em:today()}}},'Certo. Simule antes de comprar.')},vond(){const v=efD().v;efPoe({v:{...v,[d.id]:{...v[d.id],r:'d',em:today()}}},'Boa! Esse valor entrou no que você deixou de gastar.')},vonc(){const v={...efD().v};delete v[d.id];efPoe({v},'Tirada da lista. Lance a compra quando pagar.')},vons(){const x=efD().v?.[d.id];if(!x)return;sim={...sim,d:x.t,v:campo(x.v)};smT='c';abreTela('sim')},
  semav(){const D=lemD(),v=D.sem===0?1:0;commit([['bud','_avisos',{...D,sem:v}]],v?'Aviso de segunda ligado.':'Aviso de segunda desligado.')},emp(){open('emp',{id:d.id,v:d.v})},empant(){emT='a';view='empr';go()},empok(){const D=emD(),{[d.id]:_,...nao}=D.nao||{};commit([['bud','_empr',{...D,nao,ok:{...D.ok,[d.id]:1}}]],'Entrou nos empréstimos.')},empnao(){const D=emD(),{[d.id]:_,...ok}=D.ok||{};commit([['bud','_empr',{...D,ok,nao:{...D.nao,[d.id]:1}}]],'Certo, não é empréstimo.')},emptira(){const D=emD(),c={...D.c};delete c[d.id];commit([['bud','_empr',{...D,c}]],'Tirado da lista.')},empsal(){emSal(d.id)},
  asnao(){const D=asD();commit([['bud','_assin',{...D,nao:{...D.nao,[soLetra(d.v)]:1}}]],'Certo, não sugiro mais.')},astira(){const D=asD(),c={...D.c};delete c[d.id];commit([['bud','_assin',{...D,c}]],'Tirada da lista.')},ipab(){parcAbre(+d.r)},ipok(){parcFim(+d.r,1)},ipno(){const r=imp.list[+d.r];if(parcDe(r.desc))parcFim(+d.r);else{r.pe=null;parcLinha(+d.r)}},ipdf(){const v=$('ipw')?.value.trim();if(!v)return $('ipw')?.focus();if(imp?.senha)readFile(imp.senha.f,v)},async ipmod(){try{await navigator.clipboard.writeText(imp.modelo);toast('Copiado. Só o desenho da fatura, sem nomes nem valores.')}catch{toast('Não consegui copiar.')}},fechaok(){commit([['bud','_fecha',{...fechaD(),ok:addM(ymOf(today()),-1)}]],'Fechamento visto.')},lemimp(){abreImp()},presim(){const t=S.tx[d.id];if(t?.vs?.[d.k])commit(precoNovo(t,d.k),`${t.desc}: ${fmt(t.vs[d.k])} de ${mLow(d.k)} em diante.`)},prenao(){const t=S.tx[d.id];if(t)commit([['tx',t.id,{...t,okv:d.k}]],'Certo, vale só para este mês.')},lemfat(){const D=lemD();commit([['bud','_avisos',{...D,l:{...D.l,[uid()]:{...FATURA,de:today()}}}]],'Pronto. Toda sexta eu lembro da fatura.')},lemok(){const D=lemD(),x=D.l?.[d.id];if(x)commit([['bud','_avisos',{...D,l:{...D.l,[d.id]:{...x,ok:d.v}}}]],'Feito.')},tdad(){open('tdad')},tnovo(){open('t'+d.v)},tpl(){const p=trab().pl?.[d.id];if(p)open('t'+p.t,{id:d.id})},
  goal(){open('goal',{id:d.id})},gmov(){open('gmov',{id:d.id,k:d.k,v:d.v})},quick(){quick(d.id)},hist(){hist(d.id,d.m||ym)},
  dx(){const t=S.tx[d.id];if(!t)return;if(t.rep)open('dx',{id:d.id,k:d.k,m:d.m});else commit([['tx',t.id,null]],'Excluído.')},
  conf(){confAcc=d.id;confTxt='';confVal=null;render();$('cf').scrollIntoView({block:'start'});$('cfv').focus({preventScroll:true})},sug(){aplicar(+d.v)},ajuste(){lancarAjuste()},
  sim(){sim.by=d.by||sim.by;view='sim';go()},simbuy:simBuy,simgoal:simGoal,
  cv(){open('cv',{id:d.id,m:d.m})},fav(){favorita(d.id)},falar,escolhe,emj(){emojis(b)},emjok(){emjOk(d.v)},emjx(){$('emj').close()},nome:pedeNome,nomeok:nomeOk,catset(){poeCat(d.v)},subnova(){const w=b.parentElement;$('nsn')?.closest('.sbl').remove();document.querySelectorAll('.nv2').forEach(e=>e.hidden=false);b.hidden=true;w.insertAdjacentHTML('beforeend',`<div class="sbl">${emBt('','nse','')}<input class="sn" id="nsn" maxlength="40" autocomplete="off" enterkeyhint="done" placeholder="Nome" aria-label="Nome da subcategoria">${btn('subok','Criar','btn pri',`data-id="${esc(d.id)}"`)}</div>`);$('nsn').focus()},subok(){subOk(d.id)},subadd:subAdd,subdel(){b.closest('.sbl').remove()},voz,vozfala:vozFala,vozok(){vozGrava()},vozoutro(){vozGrava(true)},casa(){casar(+d.v)},ditox(){ditos=ditos.filter(x=>x.id!==d.id);render()},ditou(){commit([['tx',d.id,null]],'Lançamento desfeito.')},irun:runImport,cls:classificar,clsok:clsOk,iok(){imp=null;render()},impf(){if(imp?.busy)return toast('Ainda estou gravando a importação anterior.');if(!(imp?.fat&&imp.list&&imp.dest==='c:'+d.id))imp={dest:'c:'+d.id,fat:1};imp.ver=ym;view='importar';go()},iundo:undoImport,inew(){imp=null;render()},ishow(){imp.show+=40;render()},iall(){const on=!imp.list.every(r=>r.on);imp.list.forEach(r=>r.on=on);render()},
  pay(){pay({...d})},del,close,csv,undo(){const u=undo;if(u){undo=null;commit(u,'Desfeito.',true)}}
})[d.a]?.();NOVOS[d.a]?.(d)});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&pop){pop=false;render()}
  if(G&&e.target.closest?.('#saldo')&&/^Arrow(Left|Right)$/.test(e.key)){e.preventDefault();tip(G.i<0?Math.max(0,G.ti):Math.max(0,G.i+(e.key==='ArrowRight'?1:-1)))}});
for(const t of['pointermove','pointerdown'])document.addEventListener(t,e=>{const c=e.target.closest?.('#saldo');if(!c||!G)return G&&G.i>=0&&tip(-1);tip(Math.max(0,Math.round((e.clientX-c.getBoundingClientRect().left-G.L)/(G.W-G.L-G.R)*(G.D.length-1))))});
document.addEventListener('focusout',e=>{if(e.target.closest?.('#saldo'))tip(-1)});
const reSim=()=>{$('sn').textContent=sim.n===1?'À vista':sim.n+'x';$('sr').innerHTML=simRes()};
/* Campos de valor como em app de banco: só os números contam e os dois últimos são os centavos. O sinal de menos vale em qualquer posição.
   Roda antes dos outros ouvintes (captura), que já leem o valor pronto. */
const deValor=t=>t.matches?.('.vi input,[data-f=val]');
const poeValor=(t,c,neg)=>{t.value=c?campo(neg?-c:c):neg?'-':''};
document.addEventListener('input',e=>{const t=e.target;if(!deValor(t))return;
  const v=t.value,fim=v.length-(t.selectionStart??v.length),dep=v.slice(v.length-fim).replace(/\D/g,'').length;
  poeValor(t,+v.replace(/\D/g,'').replace(/^0+/,'').slice(0,11),/[-−]/.test(v));
  // mantém o cursor no lugar, contando os números que estavam depois dele
  let k=t.value.length;for(let n=dep;n>0&&k>0;)if(/\d/.test(t.value[--k]))n--;
  if(/[.,]/.test(t.value[k-1]||''))k--;   // antes do ponto, para o apagar não travar nele
  if(document.activeElement===t)t.setSelectionRange(k,k)},true);
// colar traz o valor inteiro: "1500", "1.729,45" e "1729.45" entram certos
document.addEventListener('paste',e=>{const t=e.target;if(!deValor(t))return;e.preventDefault();
  const v=parse((e.clipboardData?.getData('text')||'').replace(/−/g,'-'));if(isNaN(v)||Math.abs(v)>99999999999)return toast('Não encontrei um valor no texto copiado.');
  poeValor(t,Math.abs(v),v<0);t.dispatchEvent(new Event('input',{bubbles:true}))});
for(const n of['input','change'])document.addEventListener(n,()=>somaJuros());
document.addEventListener('input',e=>{const t=e.target,i=t.id;
  if(i==='ofp'||i==='ofk'){if(i==='ofp')t.value=t.value.replace(/[^\d,.]/g,'');ofer={p:$('ofp').value,k:$('ofk').value};guarda('oferta',JSON.stringify(ofer));$('rendA').innerHTML=rendeA();return}
  if(i==='q'){q=t.value;$('list').innerHTML=lista()}else if(i==='simd'){sim.d=t.value;reSim()}else if(i==='simv'){sim.v=t.value;reSim()}else if(/^se_(co|re|adv|adt)$/.test(i)){se[i.slice(3)]=t.value;rese()}else if(i==='simn'){sim.n=+t.value;reSim()}
  else if(i==='cfv'){confTxt=t.value;if(confVal!==null){confVal=null;$('cfr').innerHTML=confRes()}}
  else if(t.dataset.f)impChange(e);else if(t.closest('#fh')&&form)form.dirty=true;
  if(i==='cpq')return cpBusca();if(i==='emq')return void($('eml').innerHTML=emjL(t.value,emjB?.value));
  if(i==='fala'){clearTimeout(falaT);falaT=setTimeout(preenche,500);return}
  if(i==='desc'&&form?.kind==='tx'&&t.closest('#dlg,#fh'))sugere()});
document.addEventListener('change',async e=>{const s=e.target,t=S.tx[s.dataset?.sct],a=t&&S.acc[s.value];if(!a)return;s.disabled=true;
  if(await commit([['tx',t.id,{...t,acc:a.id}]],`${t.type==='r'?'Entrou em':'Saiu de'} ${accName(a)}. Saldo: ${fmt(bal(a)+(t.type==='r'?1:-1)*t.val)}.`))render();else{s.disabled=false;s.value=''}});
document.addEventListener('change',e=>{const t=e.target;if(t.closest('.im'))return impChange(e);
  if(t.dataset.g){const i=+t.dataset.g;CLS[i].cat=t.value;CLS[i].hand=1;espalha(CLS,i).forEach(k=>document.querySelector(`[data-g="${k}"]`).value=CLS[k].cat);return clsBar()}
  if(/^se_(tr|pa|ad)$/.test(t.id)){se[t.id.slice(3)]=t.checked?1:0;render();return $(t.id)?.focus({preventScroll:true})}if(/^se_(trp|pas|pn|add)$/.test(t.id)){se[t.id.slice(3)]=t.value;return rese()}if(t.id==='simb'){sim.by=t.value;return reSim()}if(t.id==='cfa'){confAcc=t.value;confTxt='';confVal=null;return render()}if(t.id==='mcat'){catMapa=t.value;selDay='';return render()}if(t.id==='buy'){if(t.value){buy=t.value;render()}return}
  if(t.name==='emt'){const f=rad('emt')==='f';$('emC').hidden=f;$('emF').hidden=!f}
  if(!t.closest('#dlg,#fh'))return;if(form?.inl)form.dirty=true;if(form?.kind==='tx'){sync(t.id);if(t.id==='cat')$('catS').hidden=true;else if(/^ty/.test(t.id))sugere()}});
document.addEventListener('submit',e=>{e.preventDefault();if(e.target.closest('#dlg,#fh'))save();else if(e.target.dataset.f==='conf')conferir()});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches?.('.sbl input')){e.preventDefault();const l=e.target.closest('.sbl');if(l.querySelector('#nsn'))return l.querySelector('[data-a=subok]').click();const p=l.nextElementSibling;p?p.querySelector('.sn').focus():e.target.value.trim()&&subAdd();return}
  if(e.key==='Enter'&&/^nm[NS]$/.test(e.target.id)){e.preventDefault();return e.target.id==='nmN'?$('nmS').focus():nomeOk()}
  if(e.key==='Enter'&&/^p[atf]$/.test(e.target.dataset?.f||'')){e.preventDefault();return e.target.closest('.pce').querySelector('[data-a=ipok]').click()}
  if(e.target.id==='ipw'&&e.key==='Enter'){e.preventDefault();return document.querySelector('[data-a=ipdf]').click()}
  if(e.target.id==='emq'&&e.key==='Enter'){e.preventDefault();return e.target.value.trim()&&$('eml').querySelector('.eg button')?.click()}
  if(e.target.id==='cpq'&&e.key==='Enter'){e.preventDefault();$('cpr').querySelector('button')?.click();return}
  if(e.target.id==='vzT'&&e.key==='Enter'){e.preventDefault();return vozGrava()}
  if(e.target.id==='fala'&&e.key==='Enter'){e.preventDefault();clearTimeout(falaT);preenche();e.target.blur()}});
$('mais').addEventListener('close',()=>{if($('vzB'))VOZ?.abort()});
$('dlg').addEventListener('close',()=>{VOZ?.abort();if(!$('dlg').open){if(!form?.inl){form=null;$('dlg').innerHTML=''}dock();marca()}setTimeout(()=>refocus(from))});


/* ==================== telas novas, no formato dos prints de referência ====================
   Início em quadros, Cartões, Fatura e Perfil. Os cálculos são os mesmos das telas antigas. */
Object.assign(P,{hist:'<path d="M4 12a8 8 0 1 0 2.500-5.800L4 8.500M4 4v4.500h4.500M12 8v4.500l3 1.800"/>',clipe:'<path d="M19 11.500l-7.300 7.300a4.500 4.500 0 0 1-6.400-6.400l7.800-7.800a3 3 0 0 1 4.300 4.300l-7.600 7.600a1.500 1.500 0 0 1-2.200-2.200l6.800-6.700"/>',cadeado:'<path d="M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3M12 14.500v2"/>',chave:'<path d="M8.500 19.500a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM11.500 12.500 19.500 4.500M16 8l2.500 2.500"/>',digi:'<path d="M7.500 19c1-2 1.500-4.500 1.500-7a3 3 0 0 1 6 0c0 2.800-.4 5.400-1.200 8M12 12c0 3-.5 5.800-1.600 8.500M5 16c.6-1.200 1-2.600 1-4a6 6 0 0 1 12 0c0 2-.2 4-.6 6M4 9a9 9 0 0 1 16 0"/>',eye:'<path d="M4 13.400C7.600 7.800 16.400 7.800 20 13.400"/><circle cx="12" cy="13" r="3.700"/>',eyeo:'<path d="M4 10.500C7.600 16.100 16.400 16.100 20 10.500M6.700 13.100l-1.700 2.300M12 14.700v3M17.300 13.100l1.700 2.300"/>',chat:'<path d="M12 4c4.700 0 8.500 3.200 8.500 7.200S16.700 18.400 12 18.400c-1 0-2-.1-2.900-.4L4.500 20l1.200-3.500c-1.400-1.300-2.200-3.100-2.200-5.300C3.500 7.200 7.300 4 12 4zM8.500 11.200h.01M12 11.200h.01M15.500 11.200h.01"/>',carro:'<path d="M5 17v2M19 17v2M4 17h16v-4l-2-5.500A2 2 0 0 0 16.100 6H7.900A2 2 0 0 0 6 7.500L4 13zM4 12.500h16M7.500 15h.01M16.500 15h.01"/>',cart:'<path d="M3 4h2.200l2 11h10.300l2-8H6M9 19.500h.01M16 19.500h.01"/>',garfo:'<path d="M7 3v18M4.500 3v4.500a2.500 2.500 0 0 0 5 0V3M17 21v-7M17 14c-2 0-3-1.500-3-5s1.500-6 3-6z"/>',cam:'<path d="M4 8h3l1.500-2.500h7L17 8h3v11H4zM12 16.500a3.200 3.200 0 1 0 0-6.400 3.200 3.200 0 0 0 0 6.400z"/>',scan:'<path d="M4 8.500V6.500A2.500 2.500 0 0 1 6.500 4h2M15.500 4h2A2.500 2.500 0 0 1 20 6.500v2M20 15.500v2a2.500 2.500 0 0 1-2.500 2.500h-2M8.500 20h-2A2.500 2.500 0 0 1 4 17.500v-2M8 10h8M5 13h14M8 16h8"/>',filt:'<path d="M4 7h9M17 7h3M4 12h3M11 12h9M4 17h9M17 17h3M15 5v4M9 10v4M15 15v4"/>',sai:'<path d="M7 17 17 7M9 7h8v8"/>',entra:'<path d="M17 7 7 17M15 17H7V9"/>',dial:'<path d="M12 4a8 8 0 1 1-7 4.200L4 5M4 5v4h4"/>',envia:'<path d="M12 19V5M6 11l6-6 6 6"/>',menc:'<path d="M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM8.500 12h7"/>',mais0:'<path d="M12 6v12M6 12h12"/>',seta:'<path d="M5 18v-5a4 4 0 0 1 4-4h9M14 5l4 4-4 4"/>',copia:'<path d="M9 9V6a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-3M6 9h7a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2z"/>',sino:'<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.500 2h-15zM10 20.500h4"/>'});
const ICAT={moradia:'casa',mercado:'cart',transporte:'carro',extras:'garfo',pessoais:'bag',educacao:'luz',saude:'cora',assinaturas:'tv',temporarios:'clock'};
/* ---------- logos ---------- */
// Logos para reconhecer de quem é o gasto, a conta ou o cartão. As marcas são dos seus donos; aqui só identificam a empresa.
// Origem dos desenhos no LEIA-ME. Cada linha: [nome, fundo, cor, tamanho em %, viewBox ou altura da letra, desenho ou texto].
const BANCOM=[
[/nubank|\bnu\b/,'#820ad1','#fff',62,'0 0 24 24',"<path d=\"M7.2795 5.4336c-1.1815 0-2.1846.4628-2.9432 1.252h-.002c-.0541-.0022-.1074-.002-.162-.002-1.5436 0-2.9925.8835-3.699 2.2559-.3088.5996-.4234 1.2442-.459 1.9003-.0321.589 0 1.1863 0 1.7696v5.6523H3.184s.0022-2.784 0-5.1777c-.0014-1.6112-.0118-3.0471 0-3.3418.056-1.3937.4372-2.3053 1.1484-3.0508 2.3585.0018 3.8852 1.6091 3.9705 4.168.0196.5874.0254 3.7304.0254 3.7304v3.672h3.1678v-4.965c0-1.5007.0127-2.8006-.0918-3.6952-.292-2.5-1.821-4.168-4.1248-4.168zm8.3903.3008l-3.166.0039v4.9648c0 1.5009-.0127 2.8007.0919 3.6953.2921 2.5001 1.821 4.168 4.1248 4.168 1.1815 0 2.1846-.4628 2.9432-1.252.0003-.0003.0016.0004.002 0 .0542.0023.1093.002.164.002 1.5435 0 2.9905-.8835 3.6971-2.2558.3088-.5997.4233-1.2442.459-1.9004.032-.5889 0-1.1862 0-1.7695V5.7383H20.816s-.0022 2.784 0 5.1777c.0015 1.6113.0119 3.047 0 3.3418-.056 1.3935-.4372 2.3053-1.1483 3.0508-2.3586-.0018-3.8853-1.6091-3.9706-4.168-.0196-.5874-.0273-2.0437-.0273-3.7324Z\"/>"],
[/bradesco/,'#fff','',100,'0 0 378.76 378.81',"<g fill=\"#000\"><path fill=\"#cc2229\" fill-rule=\"evenodd\" d=\"M-.01.2h378.73v378.71H222.08v-156.9h-34.34v156.9H169.5V271.79h-17.16v107.12H-.01Zm12.87 132.01 60.08-27.05c80.42-113.04 184.9-70.25 222.1-16.23-86.56-55.9-150.58-27.4-182.4 10.82 243.2-25.43 304 123.88 172.74 178.53C401.6 184.15 253.9 107.32 99.77 114.9c-37.03 68.88-24.87 119.74 9.65 165.55C72.2 251.7 47.51 209.7 67.58 120.3z\" clip-rule=\"evenodd\"/></g>"],
[/\bitau\b/,'#fff','',74,'0 0 192.76 192.76',"<g fill=\"#000\"><g fill-rule=\"evenodd\" clip-rule=\"evenodd\"><path fill=\"#33348e\" d=\"m35.4.17 122.34.07a35.1 35.1 0 0 1 34.96 35.1v122.32c0 19.27-15.83 35.02-35.1 35.02l-122.42-.07A35.2 35.2 0 0 1 .15 157.5L.29 35.2A35.1 35.1 0 0 1 35.39.17\"/><path fill=\"#fff22d\" d=\"M165.58 87.97h-13.95l-5.76 10.93h9.79zm9.28 17.77h-13.6v29.34c0 8.99-6.04 11.57-10.5 11.57-4.24 0-8.92-1.58-8.84-9.42v-31.5h-13.6l-.07 33.44c0 12.95 7.41 18.7 17.63 18.7 7.11.07 12.65-3.02 15.75-8.49h.14v7.12h13.1zm-57.18 13.44c0-12.58-13.24-14.81-20.57-14.81-10.58 0-21.58 2.23-23.24 17.76h13.17c.43-2.95 1.65-7.05 8.41-7.05 3.53 0 9 .3 9 5.9 0 2.88-2.67 3.74-4.83 4.03l-12.22 1.8c-8.7 1.22-15.18 6.32-15.18 16.25 0 10.5 8.06 14.81 15.75 14.81 9.35 0 13.74-4.24 16.76-7.33.29 2.8.5 3.52 1.3 5.97l11.72-.08c0-5.6-.07-9.7-.07-9.77zM59.7 87.98H46.1v17.68h-7.04v9.57h6.98v30.85c0 6.54 2.08 11 13.88 11h1.8c2.16 0 4.31-.14 6.4-.21v-10.15c-.94.08-1.94.22-2.8.22-5.54 0-5.69-1.15-5.69-4.17l.07-27.54h8.5v-9.57h-8.5Zm-26.9-.08H18.13l-.07 68.53h14.67z\"/><path fill=\"#33348e\" d=\"M104.44 138.31v-6.54c-1.36 1.08-3.67 1.94-9.28 2.73-5.1.86-9.28 2.16-9.28 7.7 0 4.6 3.75 6.1 6.33 6.1 6.05 0 12.23-3.8 12.23-9.99\"/></g></g>"],
[/santander/,'#ff0000','',100,'-0.51 1.96 2318 2318.07',"<g fill=\"#000\"><path fill=\"#fe0000\" d=\"M-9.84 2.33H2336.3v2327.79H-9.85z\"/><path fill=\"#fff\" d=\"M1208.4 426.22c-4.85 42.81-2.83 88.71 9.49 125.78 16.58 49.92 39.52 85.9 123.97 195.78 89.12 115.94 117.64 157.96 138.85 218.09 17.34 49.15 17.7 77.55 10.26 122.16 78.08 14.88 206.06 56.33 291.83 107.78 79.57 48.93 137.42 112.38 158.6 173.93 12.53 36.42 12.02 92.86-1.28 128.16-12.77 33.9-30.28 62.2-56.12 90.51-102.69 112.5-306.03 193.3-550.97 219.02-54.18 5.69-186.96 9.74-232.5 7.09-327.2-19.04-590.3-132.1-665.18-285.71-31.14-63.9-30.38-118.9 2.44-182.08 27.06-52.1 101.24-116.47 188.46-163.7 83.91-40.4 162.69-70.59 247.13-94.35 4.11 55.12 111.54 186.9 147.1 233.54 77.55 101.5 108.22 149.91 130.14 188.7 13.16 23.28 20.6 38.16 16.88 82.5 0 0 29.84-27.02 41.1-49.97 14.56-29.7 19.76-59.83 16.96-98.53-3.37-46.63-11.29-75.2-33.58-120.84-21.66-44.37-52.72-89.26-111.77-161.74-83.38-102.33-114.26-158.55-127-231.56-14.14-81.04 8.64-167.18 55.3-209.14 10.16-9.13 26.5-18.01 26.5-18.01s-1.4 20.88-1.4 44.61c0 50.2 5.73 76.33 24.99 114.57 23.91 47.48 57 91.87 158.48 212.63 89.81 106.87 117.7 161.17 117.7 229 0 15.94.03 32.71.03 32.71s23.72-18.1 34.71-34.68c34.82-52.55 40.33-134.54 13.83-207.17-18.17-49.78-47.61-95.08-134.67-204.5-88.6-111.36-125.8-200.6-125.8-274.96s16.14-145.3 85.52-189.62\"/></g>"],
[/\bcaixa\b/,'#fff','',62,'0 0 192.76 192.76',"<g fill=\"#000\"><g fill-rule=\"evenodd\" clip-rule=\"evenodd\"><path fill=\"#0d6fab\" d=\"M60.45 106.89h64.89l44.47 73.65h-64.9z\"/><path fill=\"#db8135\" d=\"M67.2 95.57h67.07l58.25-73.33h-67.08zM.11 181h67.07l58.25-74.24H58.37z\"/><path fill=\"#0d6fab\" d=\"M24.3 21.35h62.6l42.9 74.22H67.2z\"/></g></g>"],
[/banco do brasil|\bbb\b|ourocard/,'#ffef38','',66,'0 0 192.76 192.76',"<g fill=\"#000\"><g fill=\"#33348e\" fill-rule=\"evenodd\" clip-rule=\"evenodd\"><path d=\"M96.4 16.93 17.55 69.78l32.82 21.3 39.2-26.42-15.55-10.22 21.3-14.27 46.24 30.68-75.85 50.92 16.4 10.86 94.39-62.85-.22-.21zm78.63.02-32.81 21.73 16.4 11.08 16.4-11.08zM17 175.83l32.8-21.73-16.4-11.08L17 154.1z\"/><path d=\"m96.36 175.79 78.85-52.85-32.82-21.31-39.21 26.42 15.55 10.22-21.3 14.27-46.23-30.68 75.84-50.91-16.4-10.87-94.38 62.85.21.21z\"/></g></g>"],
[/\binter\b/,'#fff','',56,'0 0 2500 2500',"<g fill=\"none\"><path fill=\"#ff7a00\" d=\"M274.08 375.8c-.13 3.54-.13 7.74-.13 16.14v31.3c0 8.4 0 12.6.13 16.13 3.95 105.32 93.45 189.83 204.99 193.6 3.77.13 8.21.13 17.16.13 8.9 0 13.34 0 17.05-.13 111.6-3.77 201.16-88.28 205.05-193.6.18-3.53.18-7.73.18-16.13v-31.3c0-8.4 0-12.6-.18-16.13-3.9-105.33-93.45-189.9-204.99-193.6-3.77-.13-8.22-.13-17.1-.13-8.96 0-13.4 0-17.17.12-111.54 3.72-201.04 88.28-205 193.6m1652.47 411.94c-269.35 0-435.55 159.14-518.72 315.67l-19.3-264.17H989.14V2501.5h418.74v-934.23c0-275.74 146.24-444.5 367.24-444.5s302.83 146.24 302.83 399.39v979.34h418.75V1432c.67-371.08-160.43-644.25-570.16-644.25M3.34 839.24v283.16h283.34v1379.1H705.6V839.24Z\"/></g>"],
[/\bc6\b/,'#111','',72,'0 0 2500 2500',"<g fill=\"#000\"><path fill=\"#fff\" fill-rule=\"evenodd\" d=\"M851.06 1502.56c43.4-37.99 71.67-87.9 85-149.7h428.36c-19.63 176.64-90.75 319.65-213.28 429.13-122.6 109.5-273.53 164.26-452.68 164.26q-196-.01-352.95-86.11-156.96-86.1-244.97-239.28t-88.01-343.92 88.01-343.91q88.02-153.19 244.97-239.28c104.64-57.45 222.27-86.12 352.95-86.12q264.45-.01 446.6 158.52c121.36 105.64 193.1 244.13 215.01 415.42H937.85q-26.84-84.74-91.92-136.43-65.02-51.63-145.69-51.65-111.02 0-179.04 78.14c-45.45 52.1-68.1 120.53-68.1 205.26 0 84.22 22.87 152.38 68.5 204.47 45.73 52.1 105.19 78.09 178.64 78.09q85.86 0 150.88-56.9zm1520.45-348.04c83.16 79.76 124.77 182.94 124.77 309.38 0 144.58-47.86 261.15-143.62 349.6-95.83 88.52-222 132.75-378.72 132.75q-232.24 0-377.71-133.19c-97.05-88.85-145.52-203.92-145.52-345.42q.01-115.89 39.93-233.2c26.6-78.2 67.77-163.76 123.49-256.57l196.89-327.4 416.09-.06-232.98 386.3c23.26-1.22 41.6-1.83 55.1-1.83 131.58 0 238.95 39.88 322.22 119.64zm-280.94 428.08q44.94-45.75 44.95-118.7-.01-72.87-44.95-119.63-45.03-46.76-116.57-46.74c-47.75 0-86.68 15.61-116.58 46.74-30.06 31.17-45 71.05-45 119.63 0 48.64 14.94 88.19 44.95 118.7 29.95 30.56 68.88 45.84 116.57 45.84q71.63 0 116.57-45.84z\" clip-rule=\"evenodd\" shape-rendering=\"geometricPrecision\"/></g>"],
[/\bneon\b/,'#fff','',76,'0 0 2500 2500',"<g fill=\"#000\"><defs><clipPath id=\"mbneonba\"><path fill=\"none\" d=\"M0 988.26h2500v543.48H0z\"/></clipPath></defs><g fill=\"#0f92ff\" clip-path=\"url(#mbneonba)\"><path d=\"M1524.12 988.29c-153.7 0-278.74 121.9-278.74 271.73s125.04 271.72 278.74 271.72 278.75-121.89 278.75-271.72-125.05-271.73-278.75-271.73m0 415.24c-81.18 0-147.22-64.37-147.22-143.51s66.04-143.52 147.22-143.52 147.23 64.39 147.23 143.52-66.05 143.51-147.23 143.51m660.48-415.24c-173.9 0-315.39 137.92-315.39 307.45 0 81.98 32.77 159.11 92.27 217.19a66 66 0 0 0 21.32 13.91 67.3 67.3 0 0 0 50.33.04 66 66 0 0 0 21.35-13.88 62.97 62.97 0 0 0 .06-90.66c-34.7-33.87-53.81-78.83-53.81-126.59 0-98.85 82.48-179.24 183.87-179.24s183.87 80.41 183.87 179.24c0 47.76-19.11 92.73-53.8 126.6a62.96 62.96 0 0 0 .07 90.65c25.7 25.01 67.34 24.98 92.99-.07 59.49-58.08 92.26-135.21 92.26-217.19 0-169.53-141.49-307.45-315.39-307.45m-1869.21 0C141.49 988.29 0 1126.21 0 1295.74c0 81.98 32.76 159.11 92.26 217.2 25.66 25.05 67.3 25.08 93 .06a62.97 62.97 0 0 0 .06-90.66c-34.7-33.87-53.81-78.83-53.81-126.59 0-98.85 82.48-179.24 183.87-179.24s183.87 80.41 183.87 179.24c0 47.76-19.11 92.73-53.81 126.59a62.97 62.97 0 0 0 .07 90.66 66 66 0 0 0 21.34 13.88 67 67 0 0 0 25.17 4.86c8.64 0 17.19-1.67 25.16-4.9a66 66 0 0 0 21.33-13.91c59.5-58.08 92.26-135.21 92.26-217.2 0-169.53-141.49-307.45-315.39-307.45Zm858.04 166.13a62.96 62.96 0 0 0-2.01-90.63c-52.16-48.7-120.62-75.53-192.77-75.53-153.7 0-278.75 121.9-278.75 271.73s125.05 271.72 278.75 271.72c72.14 0 140.61-26.82 192.77-75.53 26.23-24.49 27.13-65.07 2.01-90.63s-66.76-26.44-92.98-1.95c-27.56 25.74-63.71 39.91-101.79 39.91-81.18 0-147.23-64.37-147.23-143.51s66.05-143.52 147.23-143.52c38.08 0 74.23 14.17 101.79 39.91 26.22 24.49 67.85 23.62 92.98-1.96Z\"/><path d=\"M978.66 1324.06c36.29 0 65.71-28.68 65.71-64.05s-29.42-64.05-65.71-64.05-65.71 28.68-65.71 64.05 29.42 64.05 65.71 64.05\"/></g></g>"],
[/pagbank|pagseguro/,'#fff','',86,'0 0 2500 2500',"<g fill=\"none\"><path fill=\"#000\" d=\"M1716.65 2405.22c632.92-262.28 933.5-987.9 671.36-1620.9-262.2-632.91-987.82-933.57-1620.81-671.36-633 262.21-933.58 987.83-671.44 1620.9 262.2 632.91 987.83 933.57 1620.82 671.36Z\"/><path fill=\"#dde05b\" d=\"M1241.85 2122.5c569.7 0 1031.61-461.84 1031.61-1031.54S1811.56 59.42 1241.78 59.42c-569.49 0-1031.4 461.84-1031.4 1031.62 0 569.62 461.84 1031.46 1031.54 1031.46z\"/><path fill=\"#000\" d=\"M1241.85 2149.63a1070.77 1070.77 0 1 1 0-2141.54 1070.77 1070.77 0 0 1 0 2141.54m0-2062.23a992.88 992.88 0 1 0 992.88 991.46A993.9 993.9 0 0 0 1242 85.7v1.78z\"/><path fill=\"#9ed5d6\" d=\"M1069.2 2419.53c472.88 0 856.2-383.31 856.2-856.26 0-472.88-383.32-856.19-856.2-856.19-472.94 0-856.26 383.31-856.26 856.26 0 472.88 383.32 856.19 856.26 856.19\"/><path fill=\"#000\" d=\"M1070.98 2458.61a895.13 895.13 0 1 1 873.7-707.67 895.6 895.6 0 0 1-872.56 707.67zM1069 745.67a817.6 817.6 0 1 0 .21 1635.13 817.6 817.6 0 0 0-.21-1635.06z\"/><path fill=\"#ffe72d\" d=\"M1817.1 2130.62a531.25 531.25 0 1 0 0-1062.44 531.25 531.25 0 0 0 0 1062.44\"/><path fill=\"#000\" d=\"M1817.1 2169.5a570.06 570.06 0 1 1 570.13-570.13 570.7 570.7 0 0 1-570.13 570.12m0-1062.45a492.53 492.53 0 1 0-.35 985.05 492.53 492.53 0 0 0 .35-985.05\"/></g>"],
[/sicoob/,'#fff','',62,'-153 -46 2500 2500',"<g fill=\"#000\"><path fill=\"#6ebb49\" d=\"M-15.02 203.67c-19.73 1.64-39.47 6.58-57.56 18.1-42.76 24.66-67.43 70.71-67.43 116.76 0 19.74 4.93 41.12 14.8 60.85l662.8 1152.9 215.45-371.68 350.31-605.24L887.9 203.67Z\"/><path fill=\"#6ebb49\" d=\"M-15.01 203.67a135.85 135.85 0 0 0-125 134.86c0 19.74 4.94 41.12 14.8 60.85L537.6 1552.3l215.45-371.7 350.31-605.23-215.46-371.7z\"/><path fill=\"#00ae9c\" d=\"m889.55 203.67 564.11 975.28h427.61l452.29-782.86c8.22-18.09 13.15-36.18 13.15-57.56 0-72.36-55.92-129.93-126.64-134.86z\"/><path fill=\"#b8d335\" d=\"M1851.67 1178.95H754.68l-215.45 371.7 453.93 782.85c9.87 16.45 26.31 29.6 42.76 41.12 21.38 11.51 44.4 18.09 67.43 18.09 44.4 0 87.17-23.03 113.48-60.85l666.09-1152.9z\"/><path fill=\"#00ae9c\" d=\"M2331.91 394.45a136.84 136.84 0 0 0-54.27-175.98c-18.1-9.87-37.83-16.44-59.2-16.44L887.9 205.3 1103.35 577l350.32 603.59 429.25-3.3z\"/><path fill=\"#b8d335\" d=\"M991.52 2333.5c11.51 16.45 26.31 29.6 44.4 41.12 42.76 24.67 93.75 23.02 134.86 0 18.1-9.87 32.9-24.67 44.41-42.76l666.09-1151.26h-429.26l-698.98-1.65-213.8 371.7z\"/></g>"],
[/sicredi/,'#fff','',72,'0 0 2500 2500',"<g fill=\"#000\"><path fill=\"#146e37\" d=\"M1615.06 784.18c-.55 102.09-28.95 153.52-64.16 157.3-23.02 2.58-49.63-15.23-73.75-52.2-78.98-120.98-165.41-236.38-257.21-349.59 0-.19.13-.45.2-.7 35.63-178.66 92.63-360.85 190.16-519.32 121.99 229.38 206.2 509.42 204.76 764.5m-457.98-5.9c86.22 72.06 109.86 129.66 90.56 160.97-12.61 20.57-44.1 30.28-90.22 25.2-154.59-16.97-308.76-23.6-464.8-24.69l-.48-.64C544.78 775.63 411.56 591.38 325.96 392.54c291.88 64.48 607.82 199.16 831.12 385.72m-294.43 372.87c115.23-22.7 178.23-3.99 192.36 31.5 9.3 23.2-2.2 54.39-34.88 87.62-107.86 109.8-206.76 225.2-301.66 345.36h-.9c-232.33 16-473.97 7.07-700.72-45.71 231.02-190.8 544.13-359.43 845.8-418.77m131.64 459.91c50.38-100.03 104.2-137.64 141.22-127.16 24.33 6.82 42.18 34.27 48.72 78.37 20.75 139.24 50.73 275.72 87.33 412.4-.14.13-.35.39-.48.64-126.34 167.34-261.97 328.32-432.07 459.4-20.2-270.4 32.4-579.68 155.28-823.65m436.4 164.19c-44.86-91.6-41.48-153.65-11.09-175.18 19.99-14.02 51.7-11.32 88.77 9.06 112.96 62.23 229.37 120.28 351.43 166.5 0 .13.07.4.14.65 43.9 171.07 69.4 350.56 58.17 526.7-203.18-124.2-387.62-324-487.41-527.73m384.3-225.52c-92.97-19.22-137.43-58.05-134.53-93.34 1.86-23.21 23.5-45.46 61.54-61.2 116.83-48.35 232.2-101.58 340.82-165.22.14.12.41.19.55.25 143.9 68.53 282.23 155.51 393.4 265.7-202.14 73.42-452.47 96.95-661.78 53.81m76.09-425.39c-73.6 60.11-130.26 70.27-155.07 45.84-16.27-16-19.5-46.87-7.17-86.79 39-126.7 69.4-254.58 94.56-384.63.2 0 .48-.13.69-.2 148.25-64.8 297.26-124.2 461.9-140.27-77.8 207.33-218.82 422.43-394.91 566.05\"/><path fill=\"#64c832\" d=\"M1410.23 19.74c-97.53 158.4-154.52 340.6-190.16 519.25l-.2.7c-24.47-29.7-56.93-65.44-85.05-98.03-106.48-123.63-224.13-239.47-343.23-353.07 195.46-73.16 410.15-97.14 618.64-68.85M4.1 989c182.23-20.77 365.28-39.73 546.61-45.52 46.87-1.48 100-3.73 141.98-3.8-.2-.18-.35-.44-.55-.63-147.29-163.49-280.51-347.67-366.18-546.5C163.51 560 52.48 767.9 4.1 989m358.94 1162.18c85.74-145.67 175.95-290.06 274.79-426.1 26.26-36.12 55.76-77.59 80.5-109.54q-.41.09-.83.07c-232.26 16-473.9 7.07-700.58-45.65 58.03 218 176.92 420.95 346.12 581.22m1093.7 328.83c-55.13-129.73-108.06-260.23-150.17-391.83-11.72-36.58-25.43-79.14-35.08-113.6-.14.26-.35.4-.48.65-126.34 167.34-261.97 328.31-432.07 459.4 205.38 56.05 404.91 82.48 617.8 45.38m852.5-566.7c-118.48-27.96-236.47-59.71-349.85-101.3-32.25-12.03-69.82-24.56-99.66-36.33 0 .13.07.39.14.64 43.9 171.07 69.4 350.56 58.17 526.58 159.62-100.67 293.46-234.9 391.2-389.58m158.86-942.45c-95.11 72.9-192.91 143.62-296.3 205.4-28.8 17.29-61.68 38.12-89.04 53.61q.22.18.55.26c143.9 68.53 282.16 155.45 393.4 265.57 26.47-182 24.33-343.74-8.61-524.84m-588.04-790.03c-8.68 136.36-19.23 272.97-39 406.36-5.31 36.2-11.45 78.37-17.51 111.6.2-.06.41-.19.62-.25C1972.49 633.8 2121.36 574.4 2286 558.27c-103.52-151.84-242.12-282.22-405.95-377.43\"/></g>"],
[/\bxp\b/,'#fff','',66,'0 0 2500 2500',"<g fill=\"#000\"><path d=\"M2100.84 2064.08c-63.03 0-126.05-15.76-178.57-42.02v351.89h299.37c152.31 0 273.11-120.8 273.11-273.11v-262.61c-84.03 136.55-225.84 225.84-393.91 225.84Zm-488.44-183.83v-651.26c-89.29 120.8-210.08 283.61-241.6 325.63 31.51 42.02 147.06 199.58 241.6 325.63\"/><path d=\"M2221.64 126.05H273.11C120.8 126.05 0 246.85 0 399.16v1701.68c0 152.31 120.8 273.11 273.11 273.11H1612.4v-325.63h-246.85s-120.8-162.82-173.32-241.6c-57.77 78.78-173.32 241.6-173.32 241.6H651.26s315.13-425.42 362.39-493.7c-47.27-68.28-341.39-467.44-341.39-467.44h367.65s105.04 141.81 157.56 215.34c52.52-73.53 157.56-215.34 157.56-215.34h430.67s31.51 57.77 42.02 84.03c78.78-63.03 178.57-99.79 278.36-99.79 162.82 0 309.87 89.29 393.91 225.84v-898.1c-5.25-152.31-126.05-273.11-278.36-273.11Z\"/><path d=\"M2253.15 1570.38c0-110.29-73.53-199.58-162.82-199.58-94.54 0-168.07 89.29-168.07 199.58s73.53 199.58 168.07 199.58c89.29 0 162.82-89.29 162.82-199.58\"/></g>"],
[/\bbtg\b/,'#fff','',78,'0 0 2500 2500',"<g fill=\"#000\"><path fill=\"#001e61\" fill-rule=\"evenodd\" d=\"m1786.67 1152.88 27.46-135.59h-233.98V832.51l-164.18 25.17v552.63c0 191.07 73.22 247.71 273.45 247.71h87.53l27.46-134.44h-102.98c-90.96 0-120.7-22.88-120.7-124.71V1152.3c-1.15.58 205.94.58 205.94.58M656.82 768.44v593.82c0 220.25 99.54 311.78 315.79 311.78 224.82 0 324.36-89.25 324.36-310.64v-56.64c0-208.23-92.1-309.49-293.47-309.49-64.07 0-133.87 13.16-180.78 50.92V742.12Zm322.08 361.55c113.84 0 153.89 45.77 153.89 182.5v50.91c0 133.3-40.05 179.06-156.18 179.06s-156.18-45.77-156.18-180.2v-68.65c0-122.43 40.05-163.62 158.47-163.62m1205.37-132.72c-216.25 0-315.79 93.25-315.79 306.06v32.61c0 201.94 86.38 299.77 290.04 299.77 65.22 0 130.44-12.01 176.2-49.77v24.03c0 113.84-48.62 151.02-161.9 151.02h-68.07c-38.9.58-56.64 8.01-80.1 46.91-195.07 315.8-533.74 508.58-902.73 508.58-589.24 0-1068.07-489.7-1068.07-1091.52 0-601.83 478.83-1091.53 1068.07-1091.53 413.61 0 790.04 244.85 966.24 625.86h49.2c-180.2-408.47-577.8-671.62-1015.44-671.62-613.84 0-1112.7 510.29-1112.7 1137.29s498.86 1137.29 1112.7 1137.29c360.98 0 693.36-176.77 901.02-470.25h159.04c209.38 0 316.93-81.24 316.93-287.76v-311.78c0-205.95-102.97-295.19-314.64-295.19m151.6 358.7c0 113.84-38.9 148.73-151.6 148.73-126.43 0-151.6-44.62-151.6-176.77v-20.6c0-130.43 22.3-177.91 151.6-177.91 126.43 0 151.6 45.77 151.6 179.06z\" clip-rule=\"evenodd\"/></g>"],
[/\bpan\b/,'#0bb2ff','',66,'0 0 1500 1500',"<g fill=\"#000\"><path fill=\"#fff\" d=\"M786.74 906.5c-82.07 0-148.6-65.22-148.6-145.68s66.68-145.67 148.6-145.67 148.6 65.36 148.6 145.67c0 80.46-66.67 145.82-148.6 145.82m0-501.21c-199.9 0-362.42 159.45-362.42 355.4v544.44h213.82v-219.83l16.85 6.45q63.31 24.18 131.75 24.32c199.9 0 362.43-159.45 362.43-355.39S986.5 405.57 786.74 405.57\"/><path fill=\"#0ab2f9\" d=\"M424.32 305.63h199.9V105.58h-199.9Z\"/></g>"],
[/\bstone\b|\bton\b/,'#fff','',60,'0 0 2500 2500',"<g fill=\"none\"><path fill=\"#00a868\" d=\"M600.78 646.7a77.97 77.97 0 0 0-110.2 0L41.44 1141.88a155.3 155.3 0 0 0 0 211.26v.31l449.23 495.18a77.97 77.97 0 0 0 132.97-55.3V701.7a78 78 0 0 0-22.87-55.1Zm646.65 1773.84a74.85 74.85 0 0 0 79.12 74.54c652.17-41.17 1168.56-583.86 1168.56-1247.47C2495 584.01 1978.5 41.11 1326.45.15a74.33 74.33 0 0 0-79.02 74.54v468.05a85.67 85.67 0 0 0 76.2 84.42 623.5 623.5 0 0 1 390.6 206.47 625.66 625.66 0 0 1 0 827.55 623.5 623.5 0 0 1-390.6 206.48 85.46 85.46 0 0 0-76.3 84.52v468.36zm-3795-2449.47h111.08a8 8 0 0 0 5.96-2.06 8 8 0 0 0 2.6-5.62v-301.4c0-85.49 42.75-130.51 116.52-130.51 73.8 0 115.76 45.02 115.76 130.5v301.46a7.7 7.7 0 0 0 5.36 7.25 8 8 0 0 0 3.2.4h111.07a8 8 0 0 0 5.96-2.02 8 8 0 0 0 2.6-5.66v-300.64c0-129-73.01-241.94-243.95-241.94-170.97 0-244.7 112.95-244.7 241.92v300.66a7.7 7.7 0 0 0 2.59 5.63 8 8 0 0 0 5.95 2zm-764.48 6.87c40.4 0 66.84-4.6 78.48-9.17a9.9 9.9 0 0 0 6.22-8.39v-90.1c0-5.37-2.35-8.4-9.34-8.4-5.43 0-20.97 3.03-33.41 3.03-48.17 0-69.12-17.53-69.12-58.74v-254.1h102.56a8.7 8.7 0 0 0 6-2.44 8.4 8.4 0 0 0 2.53-5.95v-98.44a8.4 8.4 0 0 0-2.52-5.9 8.7 8.7 0 0 0-6.04-2.5h-106.42v-85.45c0-9.17-3.9-12.99-10.88-12.99h-104.89c-8.52 0-12.42 3.84-12.42 12.99v467.8c0 113.73 64.46 158.75 159.25 158.75m-445.9 6.1c125.1 0 214.46-75.56 214.46-174 0-110.68-74.61-142.7-176.36-164.07l-50.52-10.69c-38.04-8.39-59.04-25.98-59.04-55.72 0-38.15 38.85-58.75 92.46-58.75 75.36 0 126.64 33.56 134.38 33.56a12.1 12.1 0 0 0 10.12-6.87l20.19-74.01c3.92-9.93 3.11-12.2-3.9-16.02-45.05-22.9-93.22-35.89-161.6-35.89-126.64 0-214.43 71.74-214.43 167.16 0 90.1 70.71 139.63 171.76 161.03l51.27 10.7c41.16 8.38 64.4 24.4 64.4 58.74 0 35.1-27.97 65.62-94.03 65.62-93.22 0-156.92-36.61-167.01-36.61-6.23 0-8.55 3.06-10.88 12.96l-13.2 61.83c-3.9 12.96 0 21.38 8.55 25.17 31.87 17.53 118.87 35.85 183.38 35.85m847.58-106.08c-81.58 0-156.13-60.3-156.13-174s74.58-172.56 156.13-172.56c82.35 0 155.38 58.77 155.38 172.56 0 114.46-73.06 174-155.38 174m0 109.89c163.15 0 281.97-119.8 281.97-283.9 0-164.08-118.82-283.12-281.97-283.12-162.36 0-282.02 119.06-282.02 283.13s119.64 283.89 282.02 283.89m1447.73-290c0-168.7-98.69-277.02-255.67-277.02-147.6 0-275 111.43-275 280.83 0 180.87 130.5 286.19 270.32 286.19 117.34 0 185.01-45.4 226.88-100.72 8.11-10.72 9.74-15.34 9.74-18.35 0-2.97-1.92-5.33-8.99-11.5l-48.95-41.94c-11.69-9.93-15.61-12.99-19.48-12.99-3.92 0-6.25 2.3-9.36 6.12-33.4 44.27-80.02 69.43-142.94 69.43-79.36 0-132.27-52.98-145.69-138.9h358.5c25 .06 40.64-7.68 40.64-41.13zm-260.27-170.95c84.78 0 129.62 56.18 132.06 118.28h-269.03c14.74-66.67 60.8-118.28 136.97-118.28\"/></g>"],
[/\boriginal\b/,'#fff','',66,'0 0 2500 2500',"<g fill=\"#000\"><path fill=\"#18ad47\" fill-rule=\"evenodd\" d=\"M2246.73 945.71a75.86 75.86 0 0 1 76.03 75.73v814.12a75.7 75.7 0 0 1-38.01 65.57l-1011 581.53a76.3 76.3 0 0 1-75.9 0l-1010.66-580.2a75.9 75.9 0 0 1-38.1-65.58v-813.73a75.86 75.86 0 0 1 76.02-75.72 75.86 75.86 0 0 1 76 75.72v769.98l934.62 536.44 935.02-537.81v-770.32a75.86 75.86 0 0 1 75.98-75.69M1198.02 23.6a76.3 76.3 0 0 1 76.07-.05l1010.66 581.32a75.73 75.73 0 0 1 0 131.14l-1010.96 581.57a76.3 76.3 0 0 1-75.95 0L187.2 737.38a75.9 75.9 0 0 1-38.1-65.57 75.8 75.8 0 0 1 37.97-65.61zm38.1 153L377.17 671.64l858.56 492.86 858.99-494.1Z\"/></g>"],
[/banrisul/,'#fff','',68,'0 0 2500 2500',"<g fill=\"#000\"><g transform=\"translate(-756.98 -870.45)scale(13.4403)\"><defs><path id=\"mbanrisula\" d=\"M56.4 70.1H968v171H56.4z\"/></defs><clipPath id=\"mbanrisulb\"><use href=\"#mbanrisula\" width=\"100%\" height=\"100%\" overflow=\"visible\"/></clipPath><path fill=\"#0788fe\" d=\"M202.6 113.5 181.1 76c-2.1-3.7-6.1-6-10.3-6h-43c-4.3 0-8.2 2.3-10.3 6L96 113.5c-2.1 3.7-2.1 8.3 0 12l21.5 37.5c2.1 3.7 6.1 6 10.3 6h15.6l5.9-10.3h-21.5c-.6 0-1.2-.3-1.5-.9l-21.5-37.5c-.3-.5-.3-1.2 0-1.7l21.5-37.5c.3-.5.9-.9 1.5-.9h43c.6 0 1.2.3 1.5.9l21.5 37.5c.3.5.3 1.2 0 1.7l-12.5 21.8h11.8l9.6-16.6c2.1-3.7 2.1-8.3-.1-12\" clip-path=\"url(#mbanrisulb)\"/><path fill=\"#a06ffe\" d=\"m164.7 185.6-9.6-16.6h-11.8l12.5 21.8c.3.5.3 1.2 0 1.7L134.3 230c-.3.5-.9.9-1.5.9h-43c-.6 0-1.2-.3-1.5-.9l-21.5-37.5c-.3-.5-.3-1.2 0-1.7l21.5-37.5c.3-.5.9-.9 1.5-.9h21.5l-5.9-10.3H89.9c-4.3 0-8.2 2.3-10.3 6L58 185.6c-2.1 3.7-2.1 8.3 0 12l21.5 37.5c2.1 3.7 6.1 6 10.3 6h43c4.3 0 8.2-2.3 10.3-6l21.5-37.5c2.3-3.7 2.3-8.3.1-12\" clip-path=\"url(#mbanrisulb)\"/><path fill=\"#00d9cb\" d=\"M240.5 185.6 219 148.2c-2.1-3.7-6.1-6-10.3-6h-43c-4.3 0-8.2 2.3-10.3 6l-12 20.8h11.8l9-15.7c.3-.5.9-.9 1.5-.9h43c.6 0 1.2.3 1.5.9l21.5 37.5c.3.5.3 1.2 0 1.7L210.2 230c-.3.5-.9.9-1.5.9h-43c-.6 0-1.2-.3-1.5-.9l-9-15.6-5.9 10.3 6.1 10.5c2.1 3.7 6.1 6 10.3 6h43c4.3 0 8.2-2.3 10.3-6l21.5-37.5c2.2-3.8 2.2-8.4 0-12.1\" clip-path=\"url(#mbanrisulb)\"/></g></g>"]];
const LOJAM=[
[/mercado ?pago/,'#ffe600','',80,'0 0 2500 2500',"<g fill=\"#000\"><path fill=\"#28316b\" d=\"M2499.14 1293.5c0-451.03-559.61-816.87-1249.52-816.87S.09 844.13.09 1293.5v48.44c0 477.76 489.45 865.32 1249.53 865.32 765.08 0 1249.52-387.56 1249.52-865.32z\"/><path fill=\"#50b4e9\" d=\"M2452.25 1293.43c0 424.3-537.9 768.42-1201.08 768.42-664.85 0-1202.75-344.12-1202.75-768.42S586.32 525 1249.5 525c664.85-1.67 1202.75 344.12 1202.75 768.43\"/><path fill=\"#fff\" d=\"M851.44 1050.12c0 1.67-13.37 13.36-5.02 23.39 18.38 25.05 76.85 38.42 136.98 25.05 35.08-8.35 80.19-43.43 123.62-78.51 46.77-38.42 95.22-75.17 142-90.2 50.1-16.71 81.85-8.36 103.56-3.35 23.39 6.68 50.12 21.72 93.55 55.13 81.85 61.8 412.61 350.8 469.4 400.92 46.78-20.05 250.58-108.59 527.88-170.4-23.38-148.67-113.6-283.98-250.57-394.23-188.77 80.18-422.63 121.95-649.82 10.02-1.67 0-123.62-58.46-245.56-55.12-180.42 3.34-258.93 81.85-342.45 165.38z\"/><path fill=\"#fff\" d=\"M1902.67 1413.33c-3.34-3.34-387.55-339.11-476.09-405.93-50.11-38.42-78.51-46.78-108.58-51.79-15.04-1.67-36.75 1.67-51.79 5.01-40.09 11.7-93.54 46.78-140.32 83.53-48.44 38.42-95.22 75.17-136.98 85.2-55.12 11.69-120.27-1.68-152.01-23.4-11.7-8.35-21.72-18.37-25.06-26.72-11.7-26.73 10.02-46.78 13.36-50.12l106.91-115.26 36.76-36.75c-33.41 5.01-65.15 13.36-96.9 21.72-38.41 11.69-75.16 21.71-113.59 21.71-15.03 0-98.55-13.36-115.26-18.37-95.22-25.06-178.74-51.79-305.7-110.26-150.34 111.93-252.24 252.25-280.64 407.6 21.71 5.02 56.8 16.7 71.83 20.05 342.45 76.84 447.7 153.68 467.74 170.39 21.71-23.39 51.78-38.42 85.2-38.42 38.41 0 71.82 18.37 91.87 48.44a133.6 133.6 0 0 1 81.85-28.4c15.04 0 31.74 3.35 48.45 8.36 38.42 13.36 58.46 38.42 68.49 61.8 13.36-6.68 28.4-10.02 46.77-10.02s38.42 3.34 56.8 11.7c63.48 26.72 73.5 88.53 66.82 135.3h13.36a134.75 134.75 0 0 1 135.31 135.31c0 23.4-6.68 45.1-16.7 63.48 20.04 11.7 71.83 36.75 116.93 31.74 36.75-5 50.11-16.7 55.13-23.38 3.34-5.02 6.68-10.03 3.34-15.04l-96.9-106.91s-16.7-15.03-10.01-20.05c5-6.68 15.03 3.34 21.71 8.36 48.45 41.76 108.58 103.57 108.58 103.57 1.67 0 5.02 8.35 26.73 11.69 18.38 3.34 53.46 1.67 76.84-18.38 6.69-5 11.7-11.69 16.7-16.7l-1.66 1.67c25.06-31.74-3.34-63.48-3.34-63.48l-108.58-126.96s-16.7-15.03-10.03-21.71c5.01-5.01 15.04 3.34 21.72 8.35 35.08 30.07 86.86 80.18 133.64 126.96 10.02 6.68 51.78 33.4 108.58-3.34 33.41-21.72 40.1-50.12 40.1-70.16-1.68-26.73-23.4-46.78-23.4-46.78l-153.68-153.68s-16.7-13.37-10.02-21.72c5-6.68 15.03 3.34 21.71 8.35 48.45 41.77 182.09 162.04 182.09 162.04 1.67 1.67 48.44 33.41 103.57-1.67 20.04-13.36 33.4-31.74 35.08-55.13 1.67-38.42-26.73-61.8-26.73-61.8\"/><path fill=\"#fff\" d=\"M1157.83 1609.98c-23.39 0-50.11 13.37-53.46 11.7-1.67-1.67 1.67-10.03 3.35-16.7 1.67-5.02 33.4-100.24-43.44-131.98-58.46-25.05-93.55 3.34-106.9 16.7-3.35 3.35-5.02 3.35-5.02-1.66-1.67-16.7-8.35-63.48-58.47-78.51-71.83-21.72-118.6 28.4-130.3 46.77a83.02 83.02 0 0 0-165.37 10.02c0 46.78 36.75 83.53 83.52 83.53a83.5 83.5 0 0 0 58.47-23.4v3.35c-3.34 20.05-10.03 96.89 68.49 126.96 31.74 11.7 58.46 3.34 80.18-13.37 6.68-5 8.35-3.34 6.68 3.34-3.34 20.05 0 60.14 58.47 85.2 43.43 18.38 70.16 0 86.87-16.7q10.02-10.03 10.02 5c1.67 56.8 48.44 100.24 105.24 100.24a104.8 104.8 0 0 0 105.24-105.25c1.67-58.46-45.1-105.24-103.57-105.24\"/><path fill=\"#28316b\" d=\"M1157.83 1812.97a96.3 96.3 0 0 1-96.89-93.54c0-5.02 0-16.7-10.02-16.7-3.34 0-8.35 1.66-11.7 6.67-13.36 11.7-28.4 21.72-50.11 21.72-10.02 0-20.05-1.67-31.74-6.68-55.13-23.39-56.8-61.81-53.45-76.85 0-3.34 0-8.35-1.68-11.69l-3.34-3.34h-3.34c-3.34 0-6.68 1.67-10.02 3.34-16.7 11.7-31.74 16.7-46.77 16.7-8.36 0-16.7-1.66-26.73-5-73.5-28.4-66.82-98.56-63.48-118.61 0-5.01 0-6.68-3.34-10.02l-6.68-3.34-5.01 5a76.68 76.68 0 0 1-130.3-55.12c0-43.43 35.08-76.84 76.84-76.84 38.42 0 70.16 28.4 75.17 66.82l3.34 20.04 11.7-16.7c1.67-1.67 31.74-48.45 88.53-48.45 10.03 0 21.72 1.68 33.41 5.02 45.1 13.36 53.46 55.12 53.46 71.83 1.67 10.02 8.35 10.02 10.02 10.02a9.2 9.2 0 0 0 8.35-5.01 78.6 78.6 0 0 1 56.8-23.39c13.36 0 26.73 3.34 41.76 10.02 71.83 30.07 38.42 121.95 38.42 123.62-6.68 15.04-6.68 21.72 0 25.06l3.34 1.67h1.67c3.35 0 6.69-1.67 13.37-3.34 10.02-3.34 25.06-8.35 38.42-8.35 53.46 0 98.56 45.1 98.56 98.55-1.67 53.46-45.1 96.9-98.56 96.9m760.07-439.35c-118.6-103.57-392.56-342.45-466.06-397.57-41.77-31.74-71.84-48.45-96.9-56.8a177 177 0 0 0-48.44-6.68q-27.56 0-60.13 10.02c-48.45 15.04-95.22 53.46-142 90.2l-1.67 1.68c-43.43 33.4-86.86 70.16-121.94 76.84q-22.55 5.01-45.1 5.01c-38.43 0-71.84-11.7-83.53-26.73-1.67-3.34 0-6.68 3.34-13.36v-1.67l103.57-111.92c81.86-81.86 158.7-158.7 335.77-163.71h8.35c110.25 0 220.5 50.11 233.87 55.13 103.57 50.11 210.48 76.84 319.06 76.84 111.93 0 227.2-28.4 349.14-83.53-13.37-11.69-28.4-21.71-41.77-33.4q-157.86 70.15-305.7 70.15c-100.22 0-200.45-25.05-297.34-71.83-5.01-1.67-126.96-60.13-253.92-60.13h-10.02c-148.67 3.34-233.87 56.8-289 103.57-55.12 1.67-101.9 15.03-145.33 26.72-38.42 10.03-70.16 20.05-101.9 20.05-13.36 0-36.75-1.67-38.42-1.67-36.75-1.67-220.5-46.77-367.5-101.9a428 428 0 0 0-43.44 33.4C462.91 874.17 650 922.6 708.47 927.62c16.7 1.67 33.4 3.34 51.78 3.34 38.42 0 76.85-11.69 115.27-21.71a749 749 0 0 1 71.83-18.38l-20.05 20.05-105.24 115.26c-8.35 8.35-26.73 31.74-15.03 58.47 5 11.7 15.03 21.72 28.4 31.74 25.05 16.7 70.16 28.4 111.92 28.4q25.06 0 45.1-5.01c45.1-10.03 90.2-46.78 140.32-86.87 40.1-31.74 95.22-70.16 138.65-81.85 11.7-3.35 26.73-5.02 38.42-5.02h10.03c28.4 3.35 55.12 13.37 105.24 50.12 86.86 65.15 472.75 402.59 476.09 405.93 0 0 25.06 21.71 23.38 56.8a61.8 61.8 0 0 1-30.06 48.44q-25.06 15.03-50.12 15.03c-25.06 0-43.43-11.69-45.1-13.36s-133.64-121.95-182.09-162.04c-8.35-6.68-15.03-11.7-23.38-11.7-3.34 0-8.35 1.68-10.03 5.02-8.35 10.02 1.68 21.72 11.7 31.74l153.68 155.35s18.38 18.38 21.72 41.77c1.67 25.05-11.7 46.77-36.75 63.48-18.38 11.69-36.75 18.37-55.13 18.37-23.38 0-40.09-10.02-43.43-13.36l-21.72-21.72c-40.09-40.1-81.85-80.18-111.92-106.91-11.7-8.35-20.05-15.03-28.4-15.03-3.34 0-6.68 1.67-10.02 3.34-3.34 3.34-6.68 10.02 3.34 21.71a34 34 0 0 0 8.35 8.35l111.93 126.96c1.67 1.67 23.38 28.4 1.67 53.46l-3.34 5-10.03 10.03c-18.37 15.04-45.1 16.7-55.12 16.7-5.02 0-10.03 0-15.04-1.66-11.7-1.67-18.37-5.01-21.71-10.03l-1.68-1.67c-6.68-6.68-63.47-63.48-110.25-103.57-6.68-5-13.36-11.7-21.71-11.7q-5.02 0-10.03 5.02c-10.02 10.02 5.01 25.06 10.03 31.74l95.21 105.24c0 1.67-1.67 3.34-3.34 6.68-3.34 5.01-15.03 16.7-50.11 20.05h-13.37c-36.75 0-73.5-16.7-93.54-28.4a143.66 143.66 0 0 0-130.3-203.8h-5.01c3.34-36.75-1.67-103.57-71.83-133.64-20.05-8.35-40.1-13.36-60.14-13.36-15.04 0-30.07 3.34-43.43 8.35a125.3 125.3 0 0 0-70.16-60.14c-15.04-1.67-31.74-5-50.12-5-28.4 0-56.8 8.34-80.18 25.05a123.6 123.6 0 0 0-93.55-45.1c-31.74 0-61.8 13.36-85.2 35.08-30.06-23.4-148.67-98.56-464.4-170.4-15.03-3.34-50.1-13.36-71.82-20.04-3.34 16.7-6.68 35.08-8.36 51.78 0 0 58.47 13.37 70.17 16.71 324.07 71.83 430.98 147 449.36 160.37a112 112 0 0 0-10.03 46.77 122.6 122.6 0 0 0 143.67 120.28c10.02 48.44 41.76 86.86 91.87 105.24 15.04 5 28.4 8.35 43.44 8.35 10.02 0 18.37-1.67 28.4-3.34 8.35 23.38 30.06 51.78 75.17 70.16 16.7 6.68 31.74 10.02 48.44 10.02 13.36 0 25.06-1.67 36.75-6.68a142 142 0 0 0 233.87 45.1c23.39 13.37 71.83 36.75 120.28 36.75 6.68 0 11.69 0 18.37-1.67 48.45-6.68 71.83-25.05 81.85-40.09 1.68-3.34 3.35-5.01 5.02-8.35 11.69 3.34 23.38 6.68 38.42 6.68 26.73 0 51.78-8.35 78.51-28.4 25.06-18.37 43.43-45.1 46.77-66.82v-1.67c8.36 1.67 16.7 3.34 26.73 3.34q42.6 0 80.19-25.05c50.11-33.41 58.46-75.18 58.46-103.57 8.36 1.67 18.38 3.34 26.73 3.34 25.06 0 51.79-8.36 75.17-23.39 31.74-20.05 50.12-50.11 51.79-85.2 1.67-23.38-3.34-48.44-16.7-68.49 83.52-36.75 273.95-105.24 499.47-157.02-1.67-16.7-3.34-35.08-6.68-51.79-273.96 61.81-477.76 148.68-527.88 172.06\"/></g>"],
[/picpay/,'#fff','',54,'0 0 2500 2500',"<g fill=\"#000\"><path fill=\"#11c76f\" d=\"M2237.9 460.77h-262.1v264.27h262.1zM766.13 589.5h-376.3v332.03h349.43c221.77 0 349.43 108.4 349.43 311.7S961.02 1551.7 739.26 1551.7H389.83V928.3H0v1456.83h389.8V1883.7h369.57c450.3 0 712.4-243.93 712.4-664.03 0-393-255.4-630.17-705.67-630.17zM2500 196.5h-786.27v792.8H2500zm-127.7 657.27h-524.17V325.23h524.17z\"/></g>"],
[/netflix/,'#000','#e50914',58,'0 0 24 24',"<path d=\"m5.398 0 8.348 23.602c2.346.059 4.856.398 4.856.398L10.113 0H5.398zm8.489 0v9.172l4.715 13.33V0h-4.715zM5.398 1.5V24c1.873-.225 2.81-.312 4.715-.398V14.83L5.398 1.5z\"/>"],
[/spotify/,'#000','#1ed760',68,'0 0 24 24',"<path d=\"M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z\"/>"],
[/youtube|\byt premium/,'#fff','#ff0000',68,'0 0 24 24',"<path d=\"M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z\"/>"],
[/ifood/,'#ea1d2c','#fff',74,'0 0 24 24',"<path d=\"M8.428 1.67c-4.65 0-7.184 4.149-7.184 6.998 0 2.294 2.2 3.299 4.25 3.299l-.006-.006c4.244 0 7.184-3.854 7.184-6.998 0-2.29-2.175-3.293-4.244-3.293zm11.328 0c-4.65 0-7.184 4.149-7.184 6.998 0 2.294 2.2 3.299 4.25 3.299l-.006-.006C21.061 11.96 24 8.107 24 4.963c0-2.29-2.18-3.293-4.244-3.293zM14.172 14.52l2.435 1.834c-2.17 2.07-6.124 3.525-9.353 3.17A8.913 8.913 0 01.23 14.541H0a9.598 9.598 0 008.828 7.758c3.814.24 7.323-.905 9.947-3.13l-.004.007 1.08 2.988 1.555-7.623-7.234-.02Z\"/>"],
[/prime ?video|amazon ?prime/,'#fff','#00a8e1',76,'0 0 24 24',"<path fill=\"currentColor\" d=\"M19.437 6.004a3.6 3.6 0 0 0 .569.045a1 1 0 0 0 .31-.027a.43.43 0 0 0 .368-.278a.55.55 0 0 0 .013-.251a.36.36 0 0 0-.221-.304a.8.8 0 0 0-.255-.058a.72.72 0 0 0-.757.453a1.3 1.3 0 0 0-.093.334c-.005.08-.005.08.066.086m-.976-.364a1.645 1.645 0 0 1 1.485-1.234a2.2 2.2 0 0 1 .96.092c.596.204.918.846.722 1.445a.9.9 0 0 1-.444.534a1.8 1.8 0 0 1-.6.192a3.2 3.2 0 0 1-1.098-.015a1 1 0 0 0-.132-.02a.8.8 0 0 0 .651.867a2.4 2.4 0 0 0 .904 0c.14-.03.275-.059.415-.093s.198.011.198.155v.356a.22.22 0 0 1-.164.236a2.7 2.7 0 0 1-.569.155a3 3 0 0 1-1.103-.009a1.51 1.51 0 0 1-1.237-1.157a2.67 2.67 0 0 1 .015-1.505Zm.288 5.788a2.4 2.4 0 0 1 .92.035a1.76 1.76 0 0 1 1.282 1.487v.01h-.013v.091a.07.07 0 0 0 .022.072v-.019l.006.009v.555l-.01.019v-.009c-.028.018-.019.043-.019.073v.067a1.66 1.66 0 0 1-1.494 1.561a2.4 2.4 0 0 1-.907-.047a1.55 1.55 0 0 1-1.133-1.013a2.57 2.57 0 0 1 0-1.823a1.58 1.58 0 0 1 1.347-1.068Zm-6.75-6.749q0-.059.015-.115a.145.145 0 0 1 .134-.093h.609a.17.17 0 0 1 .167.134c.025.068.04.133.064.201c.048 0 .078-.031.11-.05a2.5 2.5 0 0 1 .86-.362a1.8 1.8 0 0 1 .723 0a.9.9 0 0 1 .559.375l.027.035v.011c.12-.07.247-.148.378-.214a2.2 2.2 0 0 1 1.093-.242a.964.964 0 0 1 .996.933v2.694c0 .217-.027.246-.246.246H16.9a1 1 0 0 1-.114 0a.14.14 0 0 1-.117-.111a1 1 0 0 1-.009-.159V5.728a1 1 0 0 0-.03-.266a.36.36 0 0 0-.327-.268a1.7 1.7 0 0 0-.829.16a.08.08 0 0 0-.057.088v2.534a1 1 0 0 1-.01.141a.116.116 0 0 1-.116.116h-.736c-.179 0-.218-.043-.218-.221V5.727a1 1 0 0 0-.024-.251a.364.364 0 0 0-.337-.289a1.7 1.7 0 0 0-.844.164a.077.077 0 0 0-.054.093V8.02c0 .177-.04.214-.217.214h-.64c-.171 0-.213-.048-.213-.21Zm2.464 9.017a.2.2 0 0 0-.067-.01a2 2 0 0 0 .051.295a.76.76 0 0 0 .637.578a2.5 2.5 0 0 0 .989-.034a6 6 0 0 0 .314-.077c.14-.034.202.021.202.154v.35a.214.214 0 0 1-.172.247a3.1 3.1 0 0 1-1.038.197a2.7 2.7 0 0 1-.723-.072a1.48 1.48 0 0 1-1.105-1.032a2.7 2.7 0 0 1-.018-1.615a1.68 1.68 0 0 1 1.671-1.239a2.2 2.2 0 0 1 .72.092c.4.112.704.436.789.843a1.4 1.4 0 0 1 0 .534a.89.89 0 0 1-.486.64a2 2 0 0 1-.81.209a3.8 3.8 0 0 1-.96-.061Zm-2.848-2.002c.024-.033.011-.068.011-.101v-1.55c0-.184.033-.217.216-.217h.667c.147.006.189.04.189.189v5.078c0 .134-.045.183-.179.183h-.627a.17.17 0 0 1-.169-.133a.7.7 0 0 0-.052-.168c-.043.007-.063.041-.097.061a1.56 1.56 0 0 1-1.468.251a1.4 1.4 0 0 1-.834-.738a2.3 2.3 0 0 1-.242-1.027a2.7 2.7 0 0 1 .17-1.114a1.5 1.5 0 0 1 .751-.859a1.6 1.6 0 0 1 1.557.101a.3.3 0 0 0 .107.053Zm-.725-3.47h-.666a.3.3 0 0 1-.068 0a.134.134 0 0 1-.134-.124V4.631c0-.115.049-.16.164-.164a18 18 0 0 1 .752 0c.111 0 .145.034.155.144v3.335a1 1 0 0 1-.009.16a.12.12 0 0 1-.116.109h-.081Zm-.95-4.953a.56.56 0 0 1 .584-.533h.058a.6.6 0 0 1 .226.033a.545.545 0 0 1 .373.609a.536.536 0 0 1-.46.486a.9.9 0 0 1-.323 0a.534.534 0 0 1-.458-.6ZM7.129 7.997V4.713c0-.222.024-.246.246-.246h.464a.19.19 0 0 1 .216.163c.034.12.064.239.091.37a.14.14 0 0 0 .083-.059a4 4 0 0 1 .275-.245a1.27 1.27 0 0 1 .876-.266c.126 0 .169.044.179.164c.009.163 0 .332 0 .495a1 1 0 0 1-.011.2a.134.134 0 0 1-.133.133a2 2 0 0 1-.2 0a2.3 2.3 0 0 0-.934.133c-.067.024-.067.072-.067.126v2.434a.12.12 0 0 1-.116.111a1 1 0 0 1-.12 0v.009H7.35a1 1 0 0 1-.106 0a.136.136 0 0 1-.115-.12Zm.822 2.935a.6.6 0 0 1-.174 0a1 1 0 0 1-.16-.019a.545.545 0 0 1-.424-.636a.534.534 0 0 1 .516-.487a.5.5 0 0 1 .1 0a.6.6 0 0 1 .285.049a.51.51 0 0 1 .328.449a.567.567 0 0 1-.471.651Zm.4.777v3.422a.134.134 0 0 1-.121.144h-.8a.134.134 0 0 1-.147-.116v-.024a1 1 0 0 1 0-.091v-3.336c0-.149.041-.191.191-.191h.683c.149.006.192.049.192.198Zm-1.555.043l-.288.767l-.97 2.522c-.009.029-.025.057-.034.086a.236.236 0 0 1-.241.159h-.638a.27.27 0 0 1-.289-.198c-.121-.317-.246-.64-.366-.959q-.437-1.134-.873-2.276a1 1 0 0 1-.063-.189c-.014-.095.019-.143.116-.143h.82c.116 0 .168.077.198.178c.052.183.106.371.163.554c.198.667.391 1.345.588 2.016h.009l.087-.28l.666-2.236l.028-.087a.195.195 0 0 1 .194-.133h.738c.182-.003.221.049.16.222ZM2.714 4.565a.35.35 0 0 1 .289-.098h.444a.19.19 0 0 1 .213.164q.011.073.033.145a.02.02 0 0 0 .018.014a.4.4 0 0 0 .1-.073a1.7 1.7 0 0 1 1.442-.321c.436.104.795.411.965.826a2.3 2.3 0 0 1 .186.725h-.007c.046.404.01.812-.108 1.201a1.76 1.76 0 0 1-.5.8a1.42 1.42 0 0 1-1.134.353a1.64 1.64 0 0 1-.837-.334c-.036.03-.02.067-.02.103v1.369c0 .299 0 .299-.304.299h-.52a.26.26 0 0 1-.267-.115Zm17.609 13.839a.55.55 0 0 1-.16.182a10.6 10.6 0 0 1-1.784 1.134a14 14 0 0 1-3.774 1.278a16 16 0 0 1-2.282.245v.02h-.59v-.016c-.266-.013-.525-.024-.789-.043a14 14 0 0 1-2.087-.32a14.15 14.15 0 0 1-6.259-3.263c-.168-.149-.328-.303-.491-.458a.4.4 0 0 1-.092-.132a.177.177 0 0 1 .089-.233a.18.18 0 0 1 .134 0a1 1 0 0 1 .125.063a18.7 18.7 0 0 0 5.604 2.314a20 20 0 0 0 2.011.362a18.6 18.6 0 0 0 2.92.133a16 16 0 0 0 1.568-.133a19 19 0 0 0 3.577-.815a17 17 0 0 0 1.793-.705a.4.4 0 0 1 .29-.039a.3.3 0 0 1 .218.362l-.02.06Zm.934 1.353a3.3 3.3 0 0 1-.559.688a.36.36 0 0 1-.154.097a.112.112 0 0 1-.154-.112a.6.6 0 0 1 .035-.148c.168-.451.332-.9.463-1.367a5 5 0 0 0 .164-.781a1.6 1.6 0 0 0 0-.289a.37.37 0 0 0-.267-.353a1.8 1.8 0 0 0-.463-.086a7.6 7.6 0 0 0-1.326.058l-.583.073c-.064 0-.12 0-.155-.059a.16.16 0 0 1 .013-.173a.6.6 0 0 1 .147-.134a3.4 3.4 0 0 1 1.181-.511a6 6 0 0 1 .997-.11q.473.002.935.11a1.4 1.4 0 0 1 .251.092c.11.046.187.148.199.267a1.8 1.8 0 0 1 .013.413a5.3 5.3 0 0 1-.733 2.319Zm-2.318-5.2a1 1 0 0 0 .274.009a.64.64 0 0 0 .459-.266a.9.9 0 0 0 .134-.28l-.009.013a1.7 1.7 0 0 0 .068-.617a3 3 0 0 0 0-.266a1.5 1.5 0 0 0-.134-.546a.63.63 0 0 0-.439-.341a.8.8 0 0 0-.275-.01a.64.64 0 0 0-.492.299a1.1 1.1 0 0 0-.134.318a2.6 2.6 0 0 0-.038.848a1.4 1.4 0 0 0 .133.477a.62.62 0 0 0 .452.361Zm-3.202-1.782a.43.43 0 0 0-.359-.582c-.023 0-.042-.009-.066-.009a.73.73 0 0 0-.705.275a1.2 1.2 0 0 0-.191.525c-.014.043.009.063.052.067a5 5 0 0 0 .584.048q.15.008.298-.024a.42.42 0 0 0 .387-.3m-5.438-.232a1 1 0 0 0-.096.237a2.5 2.5 0 0 0-.059.906a1.4 1.4 0 0 0 .134.487a.66.66 0 0 0 .516.356a1.18 1.18 0 0 0 .756-.144a.14.14 0 0 0 .078-.133v-.879h.007c0-.293-.009-.582 0-.88a.136.136 0 0 0-.087-.141a1.46 1.46 0 0 0-.743-.134a.62.62 0 0 0-.506.325M4.595 7.501a.68.68 0 0 0 .444-.171a.73.73 0 0 0 .22-.386a2.5 2.5 0 0 0 .06-.911a1.4 1.4 0 0 0-.123-.491a.59.59 0 0 0-.459-.348a1.3 1.3 0 0 0-.829.125a.145.145 0 0 0-.096.149v1.743a.14.14 0 0 0 .082.133a1.34 1.34 0 0 0 .701.155\"/>"],
[/amazon|\bamzn/,'#fff','#ff9900',60,'0 0 24 24',"<path d=\"M.045 18.02c.072-.116.187-.124.348-.022 3.636 2.11 7.594 3.166 11.87 3.166 2.852 0 5.668-.533 8.447-1.595l.315-.14c.138-.06.234-.1.293-.13.226-.088.39-.046.525.13.12.174.09.336-.12.48-.256.19-.6.41-1.006.654-1.244.743-2.64 1.316-4.185 1.726a17.617 17.617 0 01-10.951-.577 17.88 17.88 0 01-5.43-3.35c-.1-.074-.151-.15-.151-.22 0-.047.021-.09.051-.13zm6.565-6.218c0-1.005.247-1.863.743-2.577.495-.71 1.17-1.25 2.04-1.615.796-.335 1.756-.575 2.912-.72.39-.046 1.033-.103 1.92-.174v-.37c0-.93-.105-1.558-.3-1.875-.302-.43-.78-.65-1.44-.65h-.182c-.48.046-.896.196-1.246.46-.35.27-.575.63-.675 1.096-.06.3-.206.465-.435.51l-2.52-.315c-.248-.06-.372-.18-.372-.39 0-.046.007-.09.022-.15.247-1.29.855-2.25 1.82-2.88.976-.616 2.1-.975 3.39-1.05h.54c1.65 0 2.957.434 3.888 1.29.135.15.27.3.405.48.12.165.224.314.283.45.075.134.15.33.195.57.06.254.105.42.135.51.03.104.062.3.076.615.01.313.02.493.02.553v5.28c0 .376.06.72.165 1.036.105.313.21.54.315.674l.51.674c.09.136.136.256.136.36 0 .12-.06.226-.18.314-1.2 1.05-1.86 1.62-1.963 1.71-.165.135-.375.15-.63.045a6.062 6.062 0 01-.526-.496l-.31-.347a9.391 9.391 0 01-.317-.42l-.3-.435c-.81.886-1.603 1.44-2.4 1.665-.494.15-1.093.227-1.83.227-1.11 0-2.04-.343-2.76-1.034-.72-.69-1.08-1.665-1.08-2.94l-.05-.076zm3.753-.438c0 .566.14 1.02.425 1.364.285.34.675.512 1.155.512.045 0 .106-.007.195-.02.09-.016.134-.023.166-.023.614-.16 1.08-.553 1.424-1.178.165-.28.285-.58.36-.91.09-.32.12-.59.135-.8.015-.195.015-.54.015-1.005v-.54c-.84 0-1.484.06-1.92.18-1.275.36-1.92 1.17-1.92 2.43l-.035-.02zm9.162 7.027c.03-.06.075-.11.132-.17.362-.243.714-.41 1.05-.5a8.094 8.094 0 011.612-.24c.14-.012.28 0 .41.03.65.06 1.05.168 1.172.33.063.09.099.228.099.39v.15c0 .51-.149 1.11-.424 1.8-.278.69-.664 1.248-1.156 1.68-.073.06-.14.09-.197.09-.03 0-.06 0-.09-.012-.09-.044-.107-.12-.064-.24.54-1.26.806-2.143.806-2.64 0-.15-.03-.27-.087-.344-.145-.166-.55-.257-1.224-.257-.243 0-.533.016-.87.046-.363.045-.7.09-1 .135-.09 0-.148-.014-.18-.044-.03-.03-.036-.047-.02-.077 0-.017.006-.03.02-.063v-.06z\"/>"],
[/\buber\b/,'#000','#fff',68,'0 0 24 24',"<path d=\"M0 7.97v4.958c0 1.867 1.302 3.101 3 3.101.826 0 1.562-.316 2.094-.87v.736H6.27V7.97H5.082v4.888c0 1.257-.85 2.106-1.947 2.106-1.11 0-1.946-.827-1.946-2.106V7.971H0zm7.44 0v7.925h1.13v-.725c.521.532 1.257.86 2.06.86a3.006 3.006 0 0 0 3.034-3.01 3.01 3.01 0 0 0-3.033-3.024 2.86 2.86 0 0 0-2.049.861V7.971H7.439zm9.869 2.038c-1.687 0-2.965 1.37-2.965 3 0 1.72 1.334 3.01 3.066 3.01 1.053 0 1.913-.463 2.49-1.233l-.826-.611c-.43.577-.996.847-1.664.847-.973 0-1.753-.7-1.912-1.64h4.697v-.373c0-1.72-1.222-3-2.886-3zm6.295.068c-.634 0-1.098.294-1.381.758v-.713h-1.131v5.774h1.142V12.61c0-.894.544-1.47 1.291-1.47H24v-1.065h-.396zm-6.319.928c.85 0 1.564.588 1.756 1.47H15.52c.203-.882.916-1.47 1.765-1.47zm-6.732.012c1.086 0 1.98.883 1.98 2.004a1.993 1.993 0 0 1-1.98 2.001A1.989 1.989 0 0 1 8.56 13.02a1.99 1.99 0 0 1 1.992-2.004z\"/>"],
[/^99( ?(app|pop|food|taxi)|\b(?! ))|\b99 ?(app|pop|food|taxi)/,'#ffdd00','#111',0,0.5,"99"],
[/disney/,'#0b1b4d','#fff',80,'0 0 24 24',"<path fill=\"currentColor\" d=\"M2.96 7.303c-.44 0-.96-.058-.96-.319c0-1.839 3.238-1.918 4.618-1.918c1.799 0 4.097.558 6.055 1.258c2.979 1.08 9.016 4.678 9.016 8.795c0 3.638-3.918 5.377-7.556 5.377a20 20 0 0 1-2.918-.3c-.06.221-.1.38-.24.84a4 4 0 0 1-.7.079l-.459-.039c-.3-.36-.4-.939-.52-1.559c-1.818-1.059-2.999-1.959-3.538-2.579c-.46-.48-.98-1.12-.98-1.739c0-.319.2-.6.66-.918c.94-.7 2.139-1.08 4.098-1.421l.04-.818c.02-.2.22-2.339.68-2.739c.739.6.819 1.219.879 2.139c.02.4.04.819.1 1.259h.28c1.399 0 5.677.359 5.677 2.378c0 .48-.7 1.379-1.38 1.379a1.73 1.73 0 0 1-.879-.259c.299-.341.739-.64.859-.9c-.4-.48-2.558-1.039-4.137-1.039a4 4 0 0 0-.52.02l.02 4.378c.639.4 1.419.439 1.918.439c2.2 0 6.756-.379 6.756-3.938c0-3.518-4.497-6.236-7.855-7.515a19.5 19.5 0 0 0-7.216-1.36a6.6 6.6 0 0 0-1.639.18c-.339.08-.459.16-.459.24c0 .139.679.22.76.26a.2.2 0 0 1 .1.159a.24.24 0 0 1-.08.16c-.081 0-.26.02-.48.02m6.495 7.016c-1.978.161-4.178.361-4.178 1.06c0 .54.92 1.2 1.48 1.619a6.4 6.4 0 0 0 2.518 1.2Zm10.141-8.955a31 31 0 0 0-.038 1.567c0 .272 0 .583.009.933c-.038.176-.291.195-.418.253a1 1 0 0 1-.233-.174V5.482c0-.264.009-.535.009-.944c0-.205 0-.438-.009-.72c0-.175.029-.34.137-.729a.31.31 0 0 1 .272-.204c.223.058.447.155.525.34c-.234.691-.214 1.449-.254 2.139m-.349-.077c.389.019.856.038 1.566.038c.272 0 .584 0 .933-.009c.176.037.196.291.254.417q-.071.129-.175.234h-2.461c-.262 0-.535-.009-.942-.009c-.205 0-.439 0-.72.009c-.176.002-.341-.027-.73-.135a.32.32 0 0 1-.205-.272c.058-.224.156-.448.34-.526c.691.234 1.45.214 2.141.253Z\"/>"],
[/\bhbo\b|^max\b( \d|$)/,'#000','#fff',76,'0 0 24 24',"<path d=\"M3.784 8.716c-.655 0-1.32.29-2.173.946v-.78H0v6.236h1.715V11.24c.749-.592 1.091-.78 1.372-.78.333 0 .551.209.551.729v3.928h1.715V11.23c.748-.582 1.081-.769 1.372-.769.333 0 .55.208.55.728v3.928H8.99v-4.53c0-1.403-.8-1.871-1.57-1.871-.654 0-1.32.27-2.192.936-.28-.697-.894-.936-1.444-.936zm8.689 0c-1.705 0-3.118 1.466-3.118 3.284 0 1.82 1.413 3.285 3.118 3.285.842 0 1.57-.312 2.131-.988v.82h1.632V8.883h-1.632v.822c-.561-.676-1.29-.988-2.131-.988zm4.064.166c.707 1.102 1.507 2.09 2.443 3.077a26.593 26.593 0 0 0-2.443 3.16h2.069a13.603 13.603 0 0 1 1.673-2.183 14.067 14.067 0 0 1 1.632 2.182H24a25.142 25.142 0 0 0-2.432-3.16A23.918 23.918 0 0 0 24 8.883h-2.047a14.65 14.65 0 0 1-1.674 2.11 13.357 13.357 0 0 1-1.674-2.11zm-3.804 1.279c1.018 0 1.84.82 1.84 1.84a1.837 1.837 0 0 1-1.84 1.839c-1.019 0-1.84-.82-1.84-1.84 0-1.018.821-1.84 1.84-1.84zm0 .415c-.78 0-1.414.633-1.414 1.423s.634 1.424 1.413 1.424c.78 0 1.414-.634 1.414-1.424s-.634-1.424-1.414-1.424z\"/>"],
[/globoplay|globo play/,'#fff','#fb0234',66,'0 0 24 24',"<path fill=\"currentColor\" d=\"M4.683 11.525v-1.514c0-.18.072-.241.294-.143c.258.112.324.133.324.348c0 .818 0 1.732-.008 2.573c0 .166.008.236-.194.327c-.041.019-.124.061-.186.083c-.121.05-.233 0-.23-.177v-1.063c-.003-.138-.003-.29 0-.434m12.087.002V13c0 .115-.041.16-.153.155a2 2 0 0 0-.292 0c-.133.008-.175-.053-.175-.173v-2.9c0-.165.023-.191.188-.193h.279c.113 0 .153.045.153.155c-.003.5 0 .993 0 1.483m-5.927.464a1.186 1.186 0 1 1 1.169 1.2a1.186 1.186 0 0 1-1.169-1.2m1.761 0a.573.573 0 0 0-.541-.6h-.056a.59.59 0 0 0-.563.612a.2.2 0 0 0 0 .041a.6.6 0 0 0 .6.579a.585.585 0 0 0 .561-.606v-.021Zm-4.646.003a1.192 1.192 0 0 1-2.383.055v-.076a1.19 1.19 0 0 1 1.2-1.175a1.177 1.177 0 0 1 1.183 1.169Zm-.623.027a.578.578 0 1 0-1.154-.076v.028a.6.6 0 0 0 .556.647h.017a.586.586 0 0 0 .581-.592Zm11.48-.955c.03-.215 0-.217.236-.215h.212c.119-.013.156.054.156.157V13c0 .112-.048.174-.169.163h-.187c-.212 0-.254 0-.254-.234a.84.84 0 0 1-.613.278a.95.95 0 0 1-.7-.248a1.24 1.24 0 0 1-.158-1.749a1.2 1.2 0 0 1 .259-.234a.93.93 0 0 1 1.113.024ZM17.672 12a.571.571 0 1 0 1.14.044V12a.585.585 0 0 0-.558-.611h-.02a.575.575 0 0 0-.56.59v.013Zm-3.548.953v.933c0 .223 0 .223-.23.223h-.239c-.1 0-.133-.048-.133-.144v-2.974c0-.1.037-.148.141-.134h.252c.183 0 .172.054.172.228a1.063 1.063 0 0 1 1.75.626a1.215 1.215 0 0 1-.615 1.385a.92.92 0 0 1-.955-.052c-.045-.024-.077-.05-.143-.091m-.01-.959a.58.58 0 0 0 .543.619h.028a.57.57 0 0 0 .579-.559V12a.547.547 0 0 0-.549-.606a.57.57 0 0 0-.6.536a.4.4 0 0 0 0 .063Zm-5.254-.955a.9.9 0 0 1 .607-.243a1.1 1.1 0 0 1 .877.437a1.33 1.33 0 0 1-.032 1.58a1.036 1.036 0 0 1-1.456.159l-.045-.038c-.014-.013 0 .133-.032.174c-.039.075-.488.069-.533 0A.2.2 0 0 1 8.222 13v-2.968c0-.119.052-.165.165-.165a3 3 0 0 0 .292 0c.133 0 .169.056.169.174c.005.288.012.988.012.998m.547.354a.6.6 0 1 0 .569.69v-.078a.567.567 0 0 0-.522-.61h-.046Zm10.264 2.618c-.082-.041-.057-.133-.018-.2q.021-.04.045-.079c.11-.212.11-.215.335-.162a.275.275 0 0 0 .333-.133a2.4 2.4 0 0 0 .187-.357s-.611-1.392-.889-2.029c-.079-.18-.071-.191.124-.191h.371a.15.15 0 0 1 .166.115c.165.418.519 1.332.519 1.332c.068-.2.146-.4.209-.581c.087-.248.18-.5.267-.748a.157.157 0 0 1 .183-.126c.113.008.227 0 .344 0c.157 0 .183.041.123.188c-.133.353-.28.708-.423 1.066c-.176.437-.4.97-.573 1.4a.95.95 0 0 1-.8.656a.77.77 0 0 1-.503-.151m-16.57.167a1.6 1.6 0 0 1-.973-.3c-.1-.08-.116-.142-.062-.239q.055-.105.1-.209c.061-.124.12-.144.241-.072a1.36 1.36 0 0 0 .748.207a.554.554 0 0 0 .581-.644a.77.77 0 0 1-.605.23a1.17 1.17 0 0 1-.667-.219a1.11 1.11 0 0 1-.444-1.113a1.14 1.14 0 0 1 .849-.987a.89.89 0 0 1 .918.236c0-.105.008-.172.052-.207a.43.43 0 0 1 .213-.031c.341 0 .334-.014.331.222v1.683c0 .641-.201 1.443-1.282 1.443M3.763 12a.56.56 0 0 0-.519-.605h-.043a.56.56 0 0 0-.585.531v.07a.572.572 0 1 0 1.143.055V12Z\"/>"],
[/paramount/,'#0064ff','#fff',72,'0 0 24 24',"<path d=\"M16.347 21.373c.057-.084.151-.314-.025-.74l-.53-1.428c-.073-.182.084-.293.19-.173 0 0 1.004 1.157 1.264 1.64l.495.822c.425.028 1.6.06 2.732.06a3.26 3.26 0 0 1-.316-.364c-1.93-2.392-3.154-3.724-3.166-3.737-.391-.426-.572-.508-.87-.643a4.82 4.82 0 0 1-.138-.065v.364c0 .047-.057.073-.086.022l-2.846-5.001a1.598 1.598 0 0 0-.508-.587l-.277-.194-1.354 3.123c.212 0 .354.216.27.409l-1.25 2.893h1.147c.443 0 .883.087 1.294.255l.302.125s-.913 1.878-.913 2.867c0 .181.028.362.075.534h2.104l-.096-.595s1.266.294 2.502.413M12 2.437c-6.627 0-12 5.373-12 12 0 2.669.873 5.133 2.346 7.126.503-.218.783-.542.983-.791l2.234-2.858a.467.467 0 0 1 .179-.138l.336-.146 3.674-4.659.534-.417 1.094-1.524a.482.482 0 0 1 .101-.102l.478-.347a.34.34 0 0 1 .398-.004l.578.407c.308.216.557.504.726.84l2.322 4.077c.051.09.09.129.182.174.454.227.732.268 1.33.913.277.304 1.495 1.666 3.203 3.784.236.318.538.588.963.783A11.948 11.948 0 0 0 24 14.437c0-6.627-5.373-12-12-12M3.236 15.1l-.778-.253-.48.662v-.818l-.778-.253.778-.253v-.818l.48.662.778-.253-.48.662Zm-.185 2.676-.252.778-.253-.778h-.818l.661-.481-.253-.777.663.48.66-.48-.252.777.662.481Zm.156-6.195.253.778-.661-.48-.663.48.253-.778-.66-.48h.817l.253-.778.252.777h.818Zm1.314-1.76L4.04 9.16l-.778.253.48-.661-.48-.663.778.254.48-.662v.818l.778.253-.777.252Zm2.045-2.862-.253.777-.252-.777h-.818l.662-.48-.253-.778.661.48.661-.48-.252.777.662.48Zm2.577-1.313-.48.661V5.49l-.779-.254.778-.253v-.817l.48.66.78-.253-.481.663.48.66zm3.265-.75.253.778-.661-.48-.662.48.252-.777-.66-.481h.818L12 3.637l.252.778h.818zm2.93.595v.816l-.481-.661-.777.252.48-.662-.48-.662.777.253.48-.66v.817l.779.252zm5.426 8.285.778.253.48-.662v.818l.778.253-.778.253v.818l-.48-.662-.778.253.48-.662zm-3.077-6.04-.253-.777h-.818l.662-.48-.253-.778.662.48.662-.48-.254.778.662.48h-.818zm1.792 2.086v-.818l-.777-.252.777-.253V7.68l.481.662.777-.254-.48.663.48.66-.777-.252zm1.469 1.278.253-.777.254.777h.816l-.66.481.252.778-.662-.48-.661.48.253-.778-.662-.48zm.506 6.676-.253.778-.253-.778h-.817l.662-.481-.253-.777.66.48.663-.48-.253.777.661.481zm-12.08-.615.76-1.588c.024-.048-.032-.108-.067-.067l-.664.668c-.313.329-.847 1.25-.95 1.421l-.808 1.335a.109.109 0 0 1 .1.162l-.739 1.238c-.18.309.145.523.189.452 1.157-1.868 1.832-1.719 1.832-1.719l.387-.897c.022-.047-.001-.1-.05-.12-.12-.05-.316-.27.01-.885z\"/>"],
[/crunchyroll/,'#fff','#ff5e00',66,'0 0 24 24',"<path d=\"M2.909 13.436C2.914 7.61 7.642 2.893 13.468 2.898c5.576.005 10.137 4.339 10.51 9.819q.021-.351.022-.706C24.007 5.385 18.64.006 12.012 0S.007 5.36 0 11.988 5.36 23.994 11.988 24q.412 0 .815-.027c-5.526-.338-9.9-4.928-9.894-10.538Zm16.284.155a4.1 4.1 0 0 1-4.095-4.103 4.1 4.1 0 0 1 2.712-3.855 8.95 8.95 0 0 0-4.187-1.037 9.007 9.007 0 1 0 8.997 9.016q-.001-.847-.15-1.651a4.1 4.1 0 0 1-3.278 1.63Z\"/>"],
[/deezer/,'#fff','#a238ff',64,'0 0 24 24',"<path d=\"M.693 10.024c.381 0 .693-1.256.693-2.807 0-1.55-.312-2.807-.693-2.807C.312 4.41 0 5.666 0 7.217s.312 2.808.693 2.808ZM21.038 1.56c-.364 0-.684.805-.91 2.096C19.765 1.446 19.184 0 18.526 0c-.78 0-1.464 2.036-1.784 5-.312-2.158-.788-3.536-1.325-3.536-.745 0-1.386 2.704-1.62 6.472-.442-1.932-1.083-3.145-1.793-3.145s-1.35 1.213-1.793 3.145c-.242-3.76-.874-6.463-1.628-6.463-.537 0-1.013 1.378-1.325 3.535C6.938 2.036 6.262 0 5.474 0c-.658 0-1.247 1.447-1.602 3.665-.217-1.291-.546-2.105-.91-2.105-.675 0-1.221 2.807-1.221 6.272 0 3.466.546 6.273 1.221 6.273.277 0 .537-.476.736-1.273.32 2.928.996 4.938 1.776 4.938.606 0 1.143-1.204 1.507-3.11.251 3.622.875 6.195 1.602 6.195.46 0 .875-1.023 1.187-2.677C10.142 21.6 11 24 12.004 24c1.005 0 1.863-2.4 2.235-5.822.312 1.654.727 2.677 1.186 2.677.728 0 1.352-2.573 1.603-6.195.364 1.906.9 3.11 1.507 3.11.78 0 1.455-2.01 1.775-4.938.208.797.46 1.273.737 1.273.675 0 1.22-2.807 1.22-6.273-.008-3.457-.553-6.272-1.23-6.272ZM23.307 10.024c.381 0 .693-1.256.693-2.807 0-1.55-.312-2.807-.693-2.807-.381 0-.693 1.256-.693 2.807s.312 2.808.693 2.808Z\"/>"],
[/icloud/,'#fff','#3693f3',66,'0 0 24 24',"<path d=\"M13.762 4.29a6.51 6.51 0 0 0-5.669 3.332 3.571 3.571 0 0 0-1.558-.36 3.571 3.571 0 0 0-3.516 3A4.918 4.918 0 0 0 0 14.796a4.918 4.918 0 0 0 4.92 4.914 4.93 4.93 0 0 0 .617-.045h14.42c2.305-.272 4.041-2.258 4.043-4.589v-.009a4.594 4.594 0 0 0-3.727-4.508 6.51 6.51 0 0 0-6.511-6.27z\"/>"],
[/apple|itunes/,'#fff','#111',56,'0 0 24 24',"<path d=\"M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701\"/>"],
[/google|\bgoog\b/,'#fff','#4285f4',58,'0 0 24 24',"<path d=\"M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z\"/>"],
[/xbox|game ?pass/,'#fff','#107c10',64,'0 0 32 32',"<path fill=\"currentColor\" d=\"M5.469 28.041A15.9 15.9 0 0 0 16 32c4.036 0 7.719-1.489 10.536-3.959c2.5-2.547-5.755-11.609-10.536-15.219c-4.776 3.609-13.036 12.672-10.531 15.219m14.88-19.202c3.333 3.948 9.979 13.749 8.104 17.213A15.92 15.92 0 0 0 32 16.005c0-4.453-1.817-8.484-4.76-11.38c0 0-.037-.032-.109-.057a1 1 0 0 0-.376-.057c-.785 0-2.645.577-6.405 4.328zM4.869 4.568c-.072.025-.109.057-.115.057a15.93 15.93 0 0 0-4.755 11.38c0 3.807 1.328 7.297 3.547 10.041c-1.864-3.468 4.771-13.265 8.109-17.208C7.895 5.082 6.03 4.51 5.244 4.51a.9.9 0 0 0-.376.063zM16 4.735s-3.927-2.297-6.995-2.407c-1.203-.041-1.937.391-2.027.453C9.838.86 12.879 0 15.978 0h.021c3.115 0 6.14.86 9.021 2.781c-.089-.063-.819-.495-2.027-.453c-3.068.109-6.995 2.401-6.995 2.401z\"/>"],
[/microsoft|office ?365/,'#fff','',48,'0 0 256 256',"<path fill=\"#f1511b\" d=\"M121.666 121.666H0V0h121.666z\"/><path fill=\"#80cc28\" d=\"M256 121.666H134.335V0H256z\"/><path fill=\"#00adef\" d=\"M121.663 256.002H0V134.336h121.663z\"/><path fill=\"#fbbc09\" d=\"M256 256.002H134.335V134.336H256z\"/>"],
[/playstation|\bpsn\b/,'#0070d1','#fff',64,'0 0 24 24',"<path d=\"M8.984 2.596v17.547l3.915 1.261V6.688c0-.69.304-1.151.794-.991.636.18.76.814.76 1.505v5.875c2.441 1.193 4.362-.002 4.362-3.152 0-3.237-1.126-4.675-4.438-5.827-1.307-.448-3.728-1.186-5.39-1.502zm4.656 16.241l6.296-2.275c.715-.258.826-.625.246-.818-.586-.192-1.637-.139-2.357.123l-4.205 1.5V14.98l.24-.085s1.201-.42 2.913-.615c1.696-.18 3.785.03 5.437.661 1.848.601 2.04 1.472 1.576 2.072-.465.6-1.622 1.036-1.622 1.036l-8.544 3.107V18.86zM1.807 18.6c-1.9-.545-2.214-1.668-1.352-2.32.801-.586 2.16-1.052 2.16-1.052l5.615-2.013v2.313L4.205 17c-.705.271-.825.632-.239.826.586.195 1.637.15 2.343-.12L8.247 17v2.074c-.12.03-.256.044-.39.073-1.939.331-3.996.196-6.038-.479z\"/>"],
[/\bsteam\b/,'#14233a','#fff',68,'0 0 24 24',"<path d=\"M11.979 0C5.678 0 .511 4.86.022 11.037l6.432 2.658c.545-.371 1.203-.59 1.912-.59.063 0 .125.004.188.006l2.861-4.142V8.91c0-2.495 2.028-4.524 4.524-4.524 2.494 0 4.524 2.031 4.524 4.527s-2.03 4.525-4.524 4.525h-.105l-4.076 2.911c0 .052.004.105.004.159 0 1.875-1.515 3.396-3.39 3.396-1.635 0-3.016-1.173-3.331-2.727L.436 15.27C1.862 20.307 6.486 24 11.979 24c6.627 0 11.999-5.373 11.999-12S18.605 0 11.979 0zM7.54 18.21l-1.473-.61c.262.543.714.999 1.314 1.25 1.297.539 2.793-.076 3.332-1.375.263-.63.264-1.319.005-1.949s-.75-1.121-1.377-1.383c-.624-.26-1.29-.249-1.878-.03l1.523.63c.956.4 1.409 1.5 1.009 2.455-.397.957-1.497 1.41-2.454 1.012H7.54zm11.415-9.303c0-1.662-1.353-3.015-3.015-3.015-1.665 0-3.015 1.353-3.015 3.015 0 1.665 1.35 3.015 3.015 3.015 1.663 0 3.015-1.35 3.015-3.015zm-5.273-.005c0-1.252 1.013-2.266 2.265-2.266 1.249 0 2.266 1.014 2.266 2.266 0 1.251-1.017 2.265-2.266 2.265-1.253 0-2.265-1.014-2.265-2.265z\"/>"],
[/nintendo/,'#e60012','#fff',76,'0 0 32 32',"<path fill=\"currentColor\" d=\"M0 .803h9.469L22.598 22V.803h9.401v30.395h-9.385L9.411 10.001v21.197H-.001z\"/>"],
[/twitch/,'#9146ff','#fff',56,'0 0 24 24',"<path d=\"M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714Z\"/>"],
[/discord/,'#5865f2','#fff',62,'0 0 24 24',"<path d=\"M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z\"/>"],
[/mercado ?livre/,'#ffe600','#2d3277',0,0.42,"ML"],
[/shopee/,'#ee4d2d','#fff',58,'0 0 24 24',"<path d=\"M15.9414 17.9633c.229-1.879-.981-3.077-4.1758-4.0969-1.548-.528-2.277-1.22-2.26-2.1719.065-1.056 1.048-1.825 2.352-1.85a5.2898 5.2898 0 0 1 2.8838.89c.116.072.197.06.263-.039.09-.145.315-.494.39-.62.051-.081.061-.187-.068-.281-.185-.1369-.704-.4149-.983-.5319a6.4697 6.4697 0 0 0-2.5118-.514c-1.909.008-3.4129 1.215-3.5389 2.826-.082 1.1629.494 2.1078 1.73 2.8278.262.152 1.6799.716 2.2438.892 1.774.552 2.695 1.5419 2.478 2.6969-.197 1.047-1.299 1.7239-2.818 1.7439-1.2039-.046-2.2878-.537-3.1278-1.19l-.141-.11c-.104-.08-.218-.075-.287.03-.05.077-.376.547-.458.67-.077.108-.035.168.045.234.35.293.817.613 1.134.775a6.7097 6.7097 0 0 0 2.8289.727 4.9048 4.9048 0 0 0 2.0759-.354c1.095-.465 1.8029-1.394 1.9449-2.554zM11.9986 1.4009c-2.068 0-3.7539 1.95-3.8329 4.3899h7.6657c-.08-2.44-1.765-4.3899-3.8328-4.3899zm7.8516 22.5981-.08.001-15.7843-.002c-1.074-.04-1.863-.91-1.971-1.991l-.01-.195L1.298 6.2858a.459.459 0 0 1 .45-.494h4.9748C6.8448 2.568 9.1607 0 11.9996 0c2.8388 0 5.1537 2.5689 5.2757 5.7898h4.9678a.459.459 0 0 1 .458.483l-.773 15.5883-.007.131c-.094 1.094-.979 1.9769-2.0709 2.0059z\"/>"],
[/aliexpress/,'#e43225','#fff',66,'0 0 24 24',"<path d=\"M5.166 9.096a.022.022 0 0 0-.022.021c0 .396-.32.717-.713.717a.021.021 0 0 0-.021.022c0 .012.01.021.021.021.394 0 .713.322.713.718 0 .012.01.021.022.021.011 0 .021-.01.021-.021A.717.717 0 0 1 5.9 9.88a.021.021 0 0 0 0-.043.716.716 0 0 1-.713-.718v-.002a.021.021 0 0 0-.006-.015.022.022 0 0 0-.015-.006zm-3.693.526L0 13.462h.48l.355-.922h1.782l.354.922h.481L1.98 9.622zm2.264.002v3.838h.491V9.624zm2.375 0v3.838h2.413v-.502H6.613v-1.19H8.19v-.477H6.613v-1.166h1.773v-.502zm-4.386.592l.698 1.82H1.028zm14.689.402a1.466 1.466 0 0 0-.966.366V10.7h-.491v2.763h.49c.002-.477 0-.955.002-1.433a.969.969 0 0 1 .965-.918zm4.18.007c-.053 0-.105.003-.158.01-.315.031-.606.175-.753.377a.689.689 0 0 0-.14.465c.007.2.066.357.233.496.184.147.42.2.657.259.311.067.426.095.546.186.08.07.133.127.136.27 0 .25-.221.372-.42.41a.89.89 0 0 1-.894-.344l-.371.288c.33.382.777.505 1.09.5.54-.01.891-.217 1.029-.534.066-.153.063-.309.063-.38a.677.677 0 0 0-.267-.545c-.228-.177-.583-.228-.636-.242-.437-.078-.658-.196-.697-.341-.043-.192.102-.35.297-.411a.76.76 0 0 1 .857.277l.367-.247a1.166 1.166 0 0 0-.939-.494zm2.387 0c-.052 0-.105.003-.157.01-.316.031-.607.175-.753.377a.689.689 0 0 0-.14.465c.006.2.065.357.233.496.183.147.42.2.657.259.31.067.426.095.545.186.081.07.134.127.136.27.001.25-.221.372-.42.41a.89.89 0 0 1-.894-.344l-.371.288c.33.382.777.505 1.09.5.541-.01.891-.217 1.03-.534.065-.153.062-.309.062-.38a.677.677 0 0 0-.267-.545c-.227-.177-.583-.228-.636-.242-.437-.078-.658-.196-.696-.341-.043-.192.101-.35.297-.411a.76.76 0 0 1 .857.277l.367-.247a1.167 1.167 0 0 0-.94-.494zm-9.84.002a1.461 1.461 0 0 0-1.42 1.117 1.305 1.305 0 0 0-.041.327v2.833h.491v-1.813c.17.18.487.42.96.454a1.447 1.447 0 0 0 1.208-.627 1.457 1.457 0 0 0-1.199-2.292zm4.804 0a1.448 1.448 0 0 0-1.288 2.08c.255.53.811.87 1.412.833a1.452 1.452 0 0 0 1.012-.51l-.363-.291a.968.968 0 0 1-1.106.273 1.01 1.01 0 0 1-.602-.69h2.239l.002-.427a1.295 1.295 0 0 0-1.306-1.268zm-9.2.08l1.062 1.377-1.062 1.378h.581l.779-1.01.778 1.01h.581l-1.062-1.378 1.062-1.378h-.581l-.778 1.01-.779-1.01zm-3.825.015v2.74h.49v-2.74zm8.233.37a.96.96 0 0 1 .95.993.963.963 0 0 1-.863.998.962.962 0 0 1-1.034-.739c-.074-.382 0-.746.307-1.019a.959.959 0 0 1 .64-.233zm4.79.015a.823.823 0 0 1 .819.755h-1.76a.964.964 0 0 1 .94-.755z\"/>"],
[/\bshein\b/,'#000','#fff',0,0.25,"SHEIN"],
[/magalu|magazine luiza/,'#0086ff','#fff',0,0.235,"magalu"],
[/\bzara\b/,'#fff','#000',72,'0 0 24 24',"<path d=\"M8.562 7l.002.006 2.794 7.621v-7.23h-1.15v-.07h3.96c1.903 0 3.231.976 3.231 2.375 0 1.02-.91 1.868-2.263 2.109l-.249.031.25.026c.821.094 1.473.346 1.935.75l.003.003L19.141 7h.07l.002.006 3.556 9.698H24v.07h-3.918v-.07h1.154l-1.17-3.189h-2.373v.002l.013.037c.094.281.142.576.139.873v1.196c0 .615.271 1.238.79 1.238.304 0 .547-.107.837-.372l.041.038c-.314.332-.695.473-1.266.473-.43 0-.8-.104-1.096-.308l-.056-.04c-.39-.296-.644-.778-.753-1.435l-.018-.106-.018-.16-.002-.028-.654 1.78h.928v.07h-1.942v-.07h.938l.718-1.954v-.005a6.35 6.35 0 01-.013-.346v-.854c0-1.049-.78-1.65-2.14-1.65h-1.337v4.81h1.158v.07H9.433v-.07h1.154l-1.17-3.189H6.172l-1.158 3.154.048-.008c1.521-.262 2.22-1.423 2.23-2.645h.07v2.758H0l5.465-9.377H3.268c-1.822 0-2.646 1.407-2.659 2.81H.54v-2.88h6.634l-.04.07-5.425 9.307h2.854c.071 0 .141-.003.212-.009l.072-.006.09-.01L8.491 7h.07zm9.883 2.095l-1.313 3.576.007.007.067.066c.193.197.347.43.452.684l.007.017h2.375l-1.595-4.35zm-10.648 0l-1.599 4.35h3.194l-1.595-4.35zm6.026-1.698h-1.02v4.427h1.336c1.353 0 1.767-.493 1.767-2.107 0-1.517-.72-2.32-2.083-2.32z\"/>"],
[/\bnike\b/,'#fff','#111',70,'0 0 24 24',"<path d=\"M24 7.8L6.442 15.276c-1.456.616-2.679.925-3.668.925-1.12 0-1.933-.392-2.437-1.177-.317-.504-.41-1.143-.28-1.918.13-.775.476-1.6 1.036-2.478.467-.71 1.232-1.643 2.297-2.8a6.122 6.122 0 00-.784 1.848c-.28 1.195-.028 2.072.756 2.632.373.261.886.392 1.54.392.522 0 1.11-.084 1.764-.252L24 7.8z\"/>"],
[/adidas/,'#fff','#111',62,'0 0 24 24',"<path d=\"m24 19.535-8.697-15.07-4.659 2.687 7.145 12.383Zm-8.287 0L9.969 9.59 5.31 12.277l4.192 7.258ZM4.658 14.723l2.776 4.812H1.223L0 17.41Z\"/>"],
[/samsung/,'#1428a0','#fff',78,'0 0 24 24',"<path d=\"M19.8166 10.2808l.0459 2.6934h-.023l-.7793-2.6934h-1.2837v3.3925h.8481l-.0458-2.785h.023l.8366 2.785h1.2264v-3.3925zm-16.149 0l-.6418 3.427h.9284l.4699-3.1175h.0229l.4585 3.1174h.9169l-.6304-3.4269zm5.1805 0l-.424 2.6132h-.023l-.424-2.6132H6.5788l-.0688 3.427h.8596l.023-3.0832h.0114l.573 3.0831h.8711l.5731-3.083h.023l.0228 3.083h.8596l-.0802-3.4269zm-7.2664 2.4527c.0343.0802.0229.1949.0114.2522-.0229.1146-.1031.2292-.3324.2292-.2177 0-.3438-.126-.3438-.3095v-.3323H0v.2636c0 .7679.6074.9971 1.2493.9971.6189 0 1.1346-.2178 1.2149-.7794.0458-.298.0114-.4928 0-.5616-.1605-.722-1.467-.9283-1.5588-1.3295-.0114-.0688-.0114-.1375 0-.1834.023-.1146.1032-.2292.3095-.2292.2063 0 .321.126.321.3095v.2063h.8595v-.2407c0-.745-.6762-.8596-1.1576-.8596-.6074 0-1.1117.2063-1.2034.7564-.023.149-.0344.2866.0114.4585.1376.7106 1.364.9169 1.5358 1.3524m11.152 0c.0343.0803.0228.1834.0114.2522-.023.1146-.1032.2292-.3324.2292-.2178 0-.3438-.126-.3438-.3095v-.3323h-.917v.2636c0 .7564.596.9857 1.2379.9857.6189 0 1.1232-.2063 1.2034-.7794.0459-.298.0115-.4814 0-.5616-.1375-.7106-1.4327-.9284-1.5243-1.318-.0115-.0688-.0115-.1376 0-.1835.0229-.1146.1031-.2292.3094-.2292.1948 0 .321.126.321.3095v.2063h.848v-.2407c0-.745-.6647-.8596-1.146-.8596-.6075 0-1.1004.1948-1.192.7564-.023.149-.023.2866.0114.4585.1376.7106 1.341.9054 1.513 1.3524m2.8882.4585c.2407 0 .3094-.1605.3323-.2522.0115-.0343.0115-.0917.0115-.126v-2.533h.871v2.4642c0 .0688 0 .1948-.0114.2292-.0573.6419-.5616.8482-1.192.8482-.6303 0-1.1346-.2063-1.192-.8482 0-.0344-.0114-.1604-.0114-.2292v-2.4642h.871v2.533c0 .0458 0 .0916.0115.126 0 .0917.0688.2522.3095.2522m7.1518-.0344c.2522 0 .3324-.1605.3553-.2522.0115-.0343.0115-.0917.0115-.126v-.4929h-.3553v-.5043H24v.917c0 .0687 0 .1145-.0115.2292-.0573.6303-.596.8481-1.2034.8481-.6075 0-1.1461-.2178-1.2034-.8481-.0115-.1147-.0115-.1605-.0115-.2293v-1.444c0-.0574.0115-.172.0115-.2293.0802-.6419.596-.8482 1.2034-.8482s1.1347.2063 1.2034.8482c.0115.1031.0115.2292.0115.2292v.1146h-.8596v-.1948s0-.0803-.0115-.1261c-.0114-.0802-.0802-.2521-.3438-.2521-.2521 0-.321.1604-.3438.2521-.0115.0458-.0115.1032-.0115.1605v1.5702c0 .0458 0 .0916.0115.126 0 .0917.0917.2522.3323.2522\"/>"],
[/\brappi\b/,'#ff441f','#fff',0,0.3,"rappi"],
[/mc ?donald|\bmequi\b/,'#da291c','#ffc72c',62,'0 0 24 24',"<path d=\"M17.243 3.006c2.066 0 3.742 8.714 3.742 19.478H24c0-11.588-3.042-20.968-6.766-20.968-2.127 0-4.007 2.81-5.248 7.227-1.241-4.416-3.121-7.227-5.231-7.227C3.031 1.516 0 10.888 0 22.476h3.014c0-10.763 1.658-19.47 3.724-19.47 2.066 0 3.741 8.05 3.741 17.98h2.997c0-9.93 1.684-17.98 3.75-17.98Z\"/>"],
[/burger ?king/,'#f5ebdc','#d62300',62,'0 0 24 24',"<path d=\"M15.39 12.614c-.72 0-1.11.538-1.11 1.215v1.508c0 .125-.043.182-.12.182-.056 0-.098-.035-.147-.133l-.971-1.885c-.37-.72-.755-.887-1.196-.887-.734 0-1.14.552-1.14 1.243v4.314c0 .678.392 1.215 1.112 1.215.72 0 1.112-.537 1.112-1.215v-1.507c0-.126.042-.182.119-.182.055 0 .097.035.146.133l.972 1.885c.37.719.769.886 1.195.886.735 0 1.14-.551 1.14-1.242v-4.315c0-.677-.391-1.215-1.111-1.215zm-4.02-.405c.364 0 .68-.286.68-.642 0-.238-.099-.412-.224-.572-.203-.266-.385-.496-.476-.74-.02-.056-.007-.105.056-.154.217-.167.469-.537.469-1.124 0-.886-.734-1.389-1.622-1.389h-.79c-.553 0-.819.321-.819.754v3.114c0 .419.245.754.692.754.448 0 .693-.335.693-.754v-.74c0-.09.042-.133.111-.133.084 0 .112.049.126.133.063.356.23.837.42 1.082.237.314.46.411.685.411zm-1.146-2.666h-.098c-.119 0-.175-.07-.175-.161v-.474c0-.09.056-.16.175-.16h.098c.294 0 .385.208.385.39 0 .174-.091.405-.385.405zm-3.761 2.666c1.132 0 1.734-.677 1.734-1.528V8.328c0-.419-.245-.754-.692-.754-.448 0-.693.335-.693.754v2.276c0 .167-.097.363-.35.363-.251 0-.335-.196-.335-.363V8.328c0-.419-.252-.754-.7-.754-.447 0-.691.335-.691.754v2.353c0 .852.594 1.528 1.727 1.528zm12.011-.034c.392 0 .7-.23.7-.65 0-.412-.308-.642-.7-.642h-.63c-.118 0-.174-.07-.174-.16v-.133c0-.091.056-.161.175-.161h.482c.336 0 .602-.202.602-.559 0-.355-.266-.558-.602-.558h-.482c-.12 0-.175-.07-.175-.16V9.04c0-.091.056-.161.175-.161h.629c.392 0 .7-.23.7-.65 0-.411-.308-.642-.7-.642h-1.321c-.553 0-.818.321-.818.754v3.079c0 .432.265.754.818.754h1.321zm2.642 3.127h-.342c-.615 0-1.09.286-1.09.914 0 .573.517.845.901.845.189 0 .322.056.322.202 0 .182-.224.3-.462.3-.79 0-1.328-.537-1.328-1.535 0-1.11.734-1.515 1.3-1.515.692 0 .804.349 1.287.349a.927.927 0 0 0 .936-.915.95.95 0 0 0-.398-.788c-.427-.315-1.07-.545-1.979-.545-1.629 0-3.216 1.026-3.216 3.414 0 2.282 1.587 3.35 3.153 3.35 1.643 0 2.685-1.012 2.685-2.492 0-.935-.587-1.584-1.769-1.584zm-12.43-2.688c-.783 0-1.21.587-1.21 1.32v4.132c0 .734.427 1.32 1.21 1.32.783 0 1.21-.586 1.21-1.32v-4.132c0-.733-.427-1.32-1.21-1.32zm11.494-.405c.447 0 .692-.335.692-.754v-.74c0-.09.042-.132.112-.132.084 0 .111.049.125.133.063.355.231.837.42 1.082.238.314.461.412.685.412.363 0 .678-.286.678-.643 0-.237-.098-.412-.224-.572-.237-.3-.384-.496-.475-.74-.02-.056-.007-.105.056-.153.217-.168.469-.538.469-1.124 0-.887-.735-1.39-1.623-1.39h-.79c-.552 0-.817.321-.817.754v3.114c0 .419.244.753.692.753zm.615-3.301c0-.09.056-.161.175-.161h.098c.293 0 .384.21.384.391 0 .175-.09.405-.384.405h-.098c-.12 0-.175-.07-.175-.16zm-18.87 3.267h.986c.93 0 1.496-.622 1.496-1.397 0-.621-.37-.907-.454-.977-.035-.028-.07-.056-.07-.084 0-.035.021-.048.056-.09.133-.154.266-.398.266-.754 0-.838-.567-1.285-1.448-1.285h-.832c-.552 0-.817.321-.817.754v3.079c0 .433.265.754.817.754zm.413-3.386c0-.09.056-.16.175-.16h.09c.301 0 .392.209.392.39 0 .168-.09.405-.391.405h-.091c-.12 0-.175-.07-.175-.16zm0 1.634c0-.091.056-.161.175-.161h.126c.335 0 .433.223.433.426 0 .181-.098.44-.433.44h-.126c-.12 0-.175-.07-.175-.161zm11.878 1.794c1.098 0 1.79-.699 1.79-1.718 0-.649-.391-1.096-1.174-1.096h-.224c-.413 0-.734.196-.734.636 0 .39.342.58.601.58.133 0 .217.041.217.139 0 .125-.147.21-.315.21-.524 0-.88-.37-.88-1.062 0-.768.489-1.047.866-1.047.462 0 .539.238.86.238.37 0 .623-.308.623-.629a.669.669 0 0 0-.266-.544c-.294-.217-.706-.377-1.321-.377-1.084 0-2.14.712-2.14 2.36 0 1.576 1.056 2.31 2.097 2.31zm-8.718 3.762a.354.354 0 0 1-.07-.188c0-.077.042-.133.126-.21.196-.181.678-.635.944-1.047.202-.314.286-.6.286-.837 0-.607-.552-1.082-1.153-1.082-.385 0-.748.216-.993.614-.329.53-.72 1.145-.972 1.39-.063.062-.098.076-.146.076-.084 0-.12-.056-.12-.146v-.699c0-.684-.405-1.235-1.139-1.235-.74 0-1.14.551-1.14 1.235v4.3c0 .685.399 1.237 1.14 1.237.734 0 1.14-.552 1.14-1.236v-.991c0-.084.035-.147.119-.147.111 0 .14.112.167.168.161.384.63 1.2 1.063 1.682.294.32.657.524 1.042.524.65 0 1.196-.566 1.196-1.173 0-.377-.161-.657-.469-.991-.392-.427-.853-.986-1.021-1.244zm15.751 6.702C19.432 23.707 16.313 24 12 24c-4.313 0-7.432-.293-9.25-1.32-1.09-.614-1.642-1.451-1.642-2.052 0-.342.181-.537.587-.537h20.61c.406 0 .587.195.587.537 0 .6-.552 1.438-1.643 2.053zm1.056-15.917H1.695c-.406 0-.587-.209-.587-.586C1.108 3.944 4.47 0 12 0c7.46 0 10.892 3.944 10.892 6.178 0 .377-.181.586-.587.586Z\"/>"],
[/starbucks/,'#006241','#fff',80,'0 0 24 24',"<path d=\"M13.2072 5.2801c-.1052-.0188-.6126-.104-1.2072-.104s-1.102.0848-1.2072.104c-.0605.0108-.0837-.0484-.0377-.0828.0417-.0308 1.2445-.9463 1.2445-.9463l1.244.9463c.0469.0344.024.0936-.0364.0828zm-2.0783 5.9446s-.0636.0228-.0804.0788c.252.1937.4257.6343.9515.6343s.6995-.4406.9511-.6343c-.0164-.0564-.08-.0788-.08-.0788s-.3293.0776-.8711.0776c-.5418 0-.8711-.0776-.8711-.0776zM12 10.4832c-.146 0-.178-.0552-.2777-.0548-.0948.0004-.2789.076-.319.1453a.1542.1542 0 00.0413.0948c.2129.032.309.1505.5558.1505.2469 0 .3425-.1185.5558-.1505a.1579.1579 0 00.0412-.0948c-.0396-.0692-.224-.1445-.3193-.1453-.1-.0008-.1324.0548-.2781.0548zm11.9868 2.27a11.964 11.964 0 01-.076.8528c-1.359.2249-1.8447-.986-3.2368-.9252.0832.2954.1508.5963.2029.9036 1.148-.0008 1.6105 1.0724 2.8878.9143-.0672.3281-.148.6519-.2413.9708-1.01.0992-1.3657-.9044-2.5345-.8767.0096.1664.0148.3345.0148.5041l-.0048.2805 2.2696.866a12.04 12.04 0 01-.3965.9479c-.6823-.0376-.9175-.9127-1.9555-.8431a9.0882 9.0882 0 01-.118.665c.9015-.0632 1.0955.7667 1.7414.834a12.2317 12.2317 0 01-.5302.8767c-.3826-.205-.7143-.8231-1.4398-.8612a8.6035 8.6035 0 00.195-.6994c-.6435 0-1.3794-.2509-1.9964-.8127.2-1.1388-1.5674-2.2984-1.5674-3.1324 0-.9059.4582-1.4073.4582-2.6285 0-.9063-.4402-1.8895-1.104-2.5614a2.2175 2.2175 0 00-.4114-.3309c.6098.7547 1.078 1.6494 1.078 2.6858 0 1.15-.535 1.757-.535 2.8186 0 1.0612 1.5526 1.9796 1.5526 3.074 0 .4305-.1377.851-.5914 1.677.697.6962 1.605 1.076 2.1908 1.076.19 0 .292-.058.3601-.2073a9.0925 9.0925 0 00.1665-.391c.631.0245.9199.5979 1.2692.8268-.1916.2573-.393.5057-.6038.7462-.234-.2593-.5486-.6954-1.0092-.8167a9.2087 9.2087 0 01-.2613.473c.3966.108.6679.5082.878.7715a12.1305 12.1305 0 01-.7075.6754c-.1532-.2384-.3917-.541-.659-.7042a8.3639 8.3639 0 01-.3077.391c.2272.154.4277.4313.5586.6574-.2833.2272-.5763.443-.8796.6446-.1496-1.2192-1.8138-2.0548-1.3653-3.4693-.1472.2493-.3229.561-.3229.9364 0 1.024 1.0908 1.8366 1.1776 2.8542-.226.1353-.4573.2625-.693.383-.0392-1.1185-1.194-2.3425-1.194-3.2604 0-1.0248 1.342-2.054 1.342-3.2636 0-1.2105-1.5485-2.0484-1.5485-3.1112 0-1.062.6586-1.673.6586-3.0343 0-.9972-.4738-2.0063-1.2056-2.651-.1297-.1144-.2573-.2052-.4106-.2849.6903.828 1.0904 1.579 1.0904 2.7186 0 1.2801-.7546 1.9908-.7546 3.244 0 1.2537 1.5197 1.9507 1.5197 3.1192 0 1.1684-1.4145 2.1532-1.4145 3.3536 0 1.092 1.2468 2.182 1.2653 3.4777a11.7704 11.7704 0 01-.8327.3257c.1584-1.3089-1.245-2.659-1.245-3.727 0-1.1676 1.4674-2.1712 1.4674-3.43 0-1.2597-1.4917-1.8451-1.4917-3.138 0-1.292.9151-2.0075.9151-3.4352 0-1.1129-.5494-2.1136-1.352-2.7338l-.0509-.0385c-.0756-.056-.138.0116-.0844.078.5682.7095.8719 1.427.8719 2.4894 0 1.306-1.0512 2.3673-1.0512 3.6325 0 1.4934 1.4117 1.9203 1.4117 3.1456 0 1.2248-1.5137 2.2048-1.5137 3.5053 0 1.206 1.4325 2.5445 1.1868 3.9366a11.6645 11.6645 0 01-.8743.192c.2689-1.7334-1.1364-2.9782-1.1364-4.1122 0-1.2277 1.5677-2.322 1.5677-3.5217 0-1.1316-1.1252-1.5014-1.2732-2.659-.0204-.158-.1473-.2753-.3221-.2461-.2285.0416-.5214.192-.9816.192-.4602 0-.753-.1508-.982-.192-.1744-.0288-.3013.0884-.3217.246-.1476 1.1577-1.2736 1.527-1.2736 2.659 0 1.1997 1.5681 2.2937 1.5681 3.5218 0 1.134-1.4053 2.3788-1.1368 4.1123a12.1233 12.1233 0 01-.8743-.1921c-.2457-1.3921 1.1872-2.7306 1.1872-3.9366 0-1.3005-1.5141-2.2805-1.5141-3.5053 0-1.2253 1.412-1.6522 1.412-3.1456 0-1.2652-1.0515-2.326-1.0515-3.6325 0-1.062.3037-1.7795.8723-2.4893.0532-.0665-.0088-.134-.0848-.078l-.0504.0384c-.802.6186-1.351 1.6193-1.351 2.7322 0 1.4277.9152 2.1431.9152 3.4352 0 1.2925-1.4917 1.878-1.4917 3.138 0 1.2588 1.4673 2.2624 1.4673 3.43 0 1.0684-1.4033 2.4181-1.2445 3.727a11.8995 11.8995 0 01-.833-.3257c.0188-1.2957 1.2648-2.3861 1.2648-3.4777 0-1.2004-1.4137-2.1852-1.4137-3.3536 0-1.1685 1.519-1.8655 1.519-3.1192 0-1.2532-.7543-1.9639-.7543-3.244 0-1.1396.3997-1.8907 1.09-2.7186-.1537.0797-.281.1705-.4102.285-.7318.6446-1.2052 1.6537-1.2052 2.651 0 1.3612.6586 1.9722.6586 3.0342 0 1.0628-1.5485 1.9007-1.5485 3.1112 0 1.2096 1.342 2.2392 1.342 3.2636 0 .9183-1.1556 2.1423-1.1944 3.2604a11.8754 11.8754 0 01-.693-.383c.0872-1.0176 1.1776-1.8303 1.1776-2.8542 0-.3754-.1753-.687-.323-.9364.4486 1.4145-1.2156 2.25-1.3652 3.4693a12.1204 12.1204 0 01-.8796-.6446c.1305-.2257.331-.5034.5586-.6575a7.9134 7.9134 0 01-.3077-.391c-.2677.1633-.5066.4659-.6594.7043a12.2459 12.2459 0 01-.707-.6754c.21-.2633.4813-.6635.8779-.7715a9.0433 9.0433 0 01-.2613-.473c-.4606.1213-.7755.5574-1.0092.8167a12.141 12.141 0 01-.6038-.7462c.3493-.229.6382-.8027 1.2688-.8267.0529.1312.1085.2617.1669.3909.068.1493.1705.2073.3601.2073.5858 0 1.4934-.3798 2.1908-1.076-.4537-.826-.5914-1.2465-.5914-1.677 0-1.094 1.5526-2.0124 1.5526-3.074 0-1.0615-.535-1.6686-.535-2.8186 0-1.0364.4682-1.9311 1.078-2.6858a2.2175 2.2175 0 00-.4114.331c-.6638.6722-1.104 1.655-1.104 2.5613 0 1.2212.4586 1.7226.4586 2.6285 0 .834-1.7679 1.9936-1.5678 3.1324-.617.5618-1.3529.8127-1.9967.8127a9.305 9.305 0 00.1949.6994c-.7251.0385-1.0568.6567-1.4398.8612a12.0872 12.0872 0 01-.5302-.8768c.6455-.0672.84-.897 1.7419-.8339a9.1275 9.1275 0 01-.1185-.665c-1.038-.0696-1.2732.8059-1.9555.8431a12.04 12.04 0 01-.3965-.948l2.27-.8659-.0048-.2805c0-.1696.0052-.3377.0144-.5041-1.1688-.0273-1.5246.976-2.5345.8767a12.106 12.106 0 01-.241-.9708c1.2766.158 1.7395-.9151 2.888-.9143a8.7482 8.7482 0 01.2024-.9036c-1.392-.0604-1.8779 1.1505-3.2364.9252a11.7352 11.7352 0 01-.076-.8527c1.5794.1764 2.1716-1.122 3.6097-.9632a8.4303 8.4303 0 01.471-.9963c-1.803-.317-2.4153 1.1908-4.0935.9591C.1813 5.2805 5.4844.0898 12 .0898S23.8187 5.2805 24 11.753c-1.6786.2317-2.2908-1.2757-4.0935-.9591.1773.32.335.6526.471.9963 1.4373-.1592 2.0295 1.1396 3.6093.9632zm-17.147-5.035c-.884-.3613-1.954-.278-2.868.309-.1416-.8504-.603-1.6058-1.26-2.0616-.0908-.0628-.1853-.0032-.1769.102.1389 1.7967-.9115 3.3569-2.2032 4.7282 1.3313.4001 2.4645-1.3141 4.1912-.7159a9.0364 9.0364 0 012.3168-2.3617zM12 6.6314c-1.1144 0-2.048.6303-2.2924 1.4446-.0188.0624.0068.1028.0788.0704.2005-.09.4285-.1333.6762-.1333.4546 0 .8551.1669 1.092.4574.1049.3457.1137.8463-.0048 1.132-.1872-.042-.2545-.1868-.4373-.1868-.1829 0-.3245.1284-.6347.1284-.3097 0-.346-.1465-.5498-.1465-.2396 0-.2837.247-.2837.5254 0 1.2417 1.1413 2.9503 2.3553 2.9503 1.2136 0 2.3549-1.7086 2.3549-2.9503 0-.2785-.0573-.517-.3077-.5494-.1249.09-.2397.1705-.5254.1705-.3102 0-.3958-.1284-.5783-.1284-.2204 0-.1984.465-.4601.491-.1745-.4194-.1829-.9572-.038-1.4362.2373-.2905.6374-.4574 1.092-.4574.2477 0 .4773.0437.6758.1333.0724.0324.0976-.0084.0788-.0704-.244-.8143-1.1772-1.4446-2.2916-1.4446zm1.7743 1.7815c-.2673 0-.5807.082-.7775.3013-.0204.0596-.0204.1484.0084.2077.4845-.166.9119-.1725 1.1184.0584.11-.1.1452-.19.1452-.2945 0-.1613-.164-.273-.4945-.273zm-3.8979.5674c.2337-.234.7263-.224 1.238-.0352.0225-.2545-.4333-.5326-.8887-.5326-.3309 0-.4945.1116-.4945.2733 0 .1044.0352.1949.1452.2945zm7.6804-4.2031c-.8799.0628-1.6442.3649-2.2624.8683.2625-.7443.5958-1.3953 1.0184-2.0264-1.1204.1189-2.0572.5286-2.7406 1.2289l-.535-1.4025 1.1876-1.0488-1.5902-.1125L12 .8053l-.635 1.479-1.5902.1124 1.1876 1.0488-.5346 1.4025c-.6838-.7003-1.6206-1.11-2.7402-1.2289.4218.6315.7551 1.2825 1.0176 2.0264-.6178-.5038-1.3821-.806-2.262-.8683.5278.6786.9955 1.402 1.342 2.18.0393.0876.1233.1164.2141.0712 1.2053-.599 2.5634-.936 4.0003-.936 1.437 0 2.7946.3374 4.0007.936.0908.0452.1748.0164.2136-.0712.347-.778.8147-1.5014 1.343-2.18zm1.9211 5.3035c1.7259-.5982 2.8595 1.1156 4.1908.7159-1.2917-1.3713-2.3417-2.9315-2.2028-4.7282.0084-.1052-.0865-.1652-.1769-.102-.6574.4558-1.1188 1.2112-1.26 2.0615-.9144-.587-1.984-.6706-2.868-.3089a9.0431 9.0431 0 012.317 2.3617z\"/>"],
[/carrefour/,'#fff','#004e9f',66,'0 0 24 24',"<path d=\"M12.14 4.045c-2.569 0-3.572 3.64-3.572 7.979 0 4.34 1.003 7.931 3.572 7.931 1.541 0 2.855-.903 2.86-1.645a.625.625 0 0 0-.199-.453c-.73-.706-1.016-1.412-1.018-2.034-.005-1.189 1.026-2.074 1.977-2.074 1.306 0 2.077 1.027 2.077 2.357 0 1.26-.537 2.31-1.121 3.15a.193.193 0 0 0-.034.107c0 .065.04.12.098.12.035 0 .076-.02.122-.065l6.561-6.344c.328-.28.537-.608.537-1.073 0-.468-.21-.794-.537-1.073l-6.561-6.346c-.045-.045-.087-.064-.122-.064-.059 0-.097.055-.098.12 0 .035.01.073.034.107.584.84 1.12 1.89 1.12 3.15 0 1.329-.77 2.356-2.076 2.356-.95 0-1.982-.884-1.977-2.073.002-.622.288-1.328 1.018-2.033A.624.624 0 0 0 15 5.69c-.004-.743-1.319-1.646-2.86-1.646m-5.043.537L.537 10.93C.209 11.207 0 11.534 0 12c0 .465.21.793.537 1.073l6.56 6.345c.042.043.083.06.117.06.062 0 .105-.057.103-.123a.188.188 0 0 0-.057-.123C5.72 17.32 4.6 15.126 4.6 12.024c0-3.104 1.12-5.341 2.66-7.255a.185.185 0 0 0 .057-.123c.002-.068-.04-.123-.103-.123-.034 0-.075.017-.117.06\"/>"],
[/(posto|auto posto) shell|^shell\b/,'#ffd500','#dd1d21',64,'0 0 24 24',"<path d=\"M12 .863C5.34.863 0 6.251 0 12.98c0 .996.038 1.374.246 2.33l3.662 2.71.57 4.515h6.102l.326.227c.377.262.705.375 1.082.375.352 0 .732-.101 1.024-.313l.39-.289h6.094l.563-4.515 3.695-2.71c.208-.956.246-1.334.246-2.33C24 6.252 18.661.863 12 .863zm.996 2.258c.9 0 1.778.224 2.512.649l-2.465 12.548 3.42-12.062c1.059.36 1.863.941 2.508 1.814l.025.034-4.902 10.615 5.572-9.713.033.03c.758.708 1.247 1.567 1.492 2.648l-6.195 7.666 6.436-6.5.01.021c.253.563.417 1.36.417 1.996 0 .509-.024.712-.164 1.25l-3.554 2.602-.467 3.71h-4.475l-.517.395c-.199.158-.482.266-.682.266-.199 0-.483-.108-.682-.266l-.517-.394H6.322l-.445-3.61-3.627-2.666c-.11-.436-.16-.83-.16-1.261 0-.72.159-1.49.426-2.053l.013-.024 6.45 6.551L2.75 9.621c.25-1.063.874-2.09 1.64-2.713l5.542 9.776L4.979 6.1c.555-.814 1.45-1.455 2.546-1.827l3.424 12.069L8.355 3.816l.055-.03c.814-.45 1.598-.657 2.457-.657.195 0 .286.004.528.03l.587 13.05.46-13.059c.224-.025.309-.029.554-.029z\"/>"],
[/airbnb/,'#fff','#ff5a5f',58,'0 0 24 24',"<path d=\"M12.001 18.275c-1.353-1.697-2.148-3.184-2.413-4.457-.263-1.027-.16-1.848.291-2.465.477-.71 1.188-1.056 2.121-1.056s1.643.345 2.12 1.063c.446.61.558 1.432.286 2.465-.291 1.298-1.085 2.785-2.412 4.458zm9.601 1.14c-.185 1.246-1.034 2.28-2.2 2.783-2.253.98-4.483-.583-6.392-2.704 3.157-3.951 3.74-7.028 2.385-9.018-.795-1.14-1.933-1.695-3.394-1.695-2.944 0-4.563 2.49-3.927 5.382.37 1.565 1.352 3.343 2.917 5.332-.98 1.085-1.91 1.856-2.732 2.333-.636.344-1.245.558-1.828.609-2.679.399-4.778-2.2-3.825-4.88.132-.345.395-.98.845-1.961l.025-.053c1.464-3.178 3.242-6.79 5.285-10.795l.053-.132.58-1.116c.45-.822.635-1.19 1.351-1.643.346-.21.77-.315 1.246-.315.954 0 1.698.558 2.016 1.007.158.239.345.557.582.953l.558 1.089.08.159c2.041 4.004 3.821 7.608 5.279 10.794l.026.025.533 1.22.318.764c.243.613.294 1.222.213 1.858zm1.22-2.39c-.186-.583-.505-1.271-.9-2.094v-.03c-1.889-4.006-3.642-7.608-5.307-10.844l-.111-.163C15.317 1.461 14.468 0 12.001 0c-2.44 0-3.476 1.695-4.535 3.898l-.081.16c-1.669 3.236-3.421 6.843-5.303 10.847v.053l-.559 1.22c-.21.504-.317.768-.345.847C-.172 20.74 2.611 24 5.98 24c.027 0 .132 0 .265-.027h.372c1.75-.213 3.554-1.325 5.384-3.317 1.829 1.989 3.635 3.104 5.382 3.317h.372c.133.027.239.027.265.027 3.37.003 6.152-3.261 4.802-6.975z\"/>"],
[/booking/,'#003580','#fff',0,0.5,"B."],
[/^claro\b/,'#fff','#da291c',0,0.33,"Claro"],
[/^vivo\b/,'#660099','#fff',74,'0 0 24 24',"<path d=\"M19.604 14.101c-1.159 0-1.262-.95-1.262-1.24 0-.29.103-1.242 1.262-1.242h2.062c1.16 0 1.263.951 1.263 1.242 0 .29-.104 1.24-1.263 1.24m-2.062-3.527c-2.142 0-2.333 1.752-2.333 2.287 0 .535.19 2.286 2.333 2.286h2.062c2.143 0 2.334-1.751 2.334-2.286 0-.535-.19-2.287-2.334-2.287m-5.477.107c-.286 0-.345.05-.456.213-.11.164-2.022 3.082-2.022 3.082-.06.09-.126.126-.206.126-.08 0-.145-.036-.206-.126 0 0-1.912-2.918-2.022-3.082-.11-.164-.17-.213-.456-.213h-.668c-.154 0-.224.12-.127.267l2.283 3.467c.354.521.614.732 1.196.732s.842-.21 1.196-.732l2.284-3.467c.096-.146.026-.267-.128-.267m-8.876.284c0-.203.08-.284.283-.284h.505c.203 0 .283.08.283.283v3.9c0 .202-.08.283-.283.283h-.505c-.203 0-.283-.08-.283-.283zm-1.769-.285c-.287 0-.346.05-.456.213-.11.164-2.022 3.082-2.022 3.082-.061.09-.126.126-.206.126-.08 0-.145-.036-.206-.126 0 0-1.912-2.918-2.023-3.082-.11-.164-.169-.213-.455-.213H.175c-.171 0-.224.12-.127.267l2.283 3.467c.355.521.615.732 1.197.732.582 0 .842-.21 1.196-.732l2.283-3.467c.097-.146.044-.267-.127-.267m1.055-.893c-.165-.164-.165-.295 0-.46l.351-.351c.165-.165.296-.165.46 0l.352.351c.165.165.165.296 0 .46l-.352.352c-.164.165-.295.165-.46 0z\"/>"],
[/^tim\b/,'#004691','#fff',70,'0 0 24 24',"<path fill=\"currentColor\" d=\"M2.013 17.952v1.17a1.24 1.24 0 0 0 1.241 1.24h6.802v-3.65H3.254a1.24 1.24 0 0 0-1.241 1.24m18.746-1.24H13.93v3.65h6.829A1.24 1.24 0 0 0 22 19.122v-1.17a1.24 1.24 0 0 0-1.241-1.24M2 11.412v1.17a1.24 1.24 0 0 0 1.241 1.24h6.815v-3.65H3.241A1.24 1.24 0 0 0 2 11.412m18.746-1.24H13.93v3.65h6.816a1.24 1.24 0 0 0 1.241-1.24v-1.17a1.24 1.24 0 0 0-1.241-1.24M3.241 3.638h17.506a1.24 1.24 0 0 1 1.24 1.24v1.17a1.24 1.24 0 0 1-1.24 1.24H3.241A1.24 1.24 0 0 1 2 6.048v-1.17a1.24 1.24 0 0 1 1.241-1.24\"/>"],
[/^oi (fibra|movel|internet|tv)/,'#fff','#00a651',0,0.5,"oi"],
[/^sky\b/,'#fff','#0072c9',76,'0 0 24 24',"<path d=\"M7.387 13.656c0 1.423-.933 2.454-2.823 2.675-1.35.147-3.337-.025-4.294-.148-.025-.147-.074-.343-.074-.49 0-1.252.663-1.522 1.3-1.522.664 0 1.694.123 2.455.123.834 0 1.104-.295 1.104-.565 0-.368-.343-.515-1.006-.638l-1.767-.343C.785 12.453 0 11.423 0 10.343c0-1.325.933-2.454 2.798-2.65 1.398-.148 3.116.024 4.049.122.024.172.049.32.049.491 0 1.252-.663 1.522-1.276 1.522-.491 0-1.227-.099-2.086-.099-.884 0-1.227.246-1.227.54 0 .32.343.442.883.54l1.718.32c1.742.294 2.479 1.3 2.479 2.527m3.092 1.521c0 .761-.295 1.203-1.792 1.203-.196 0-.368-.025-.54-.05V6.22c0-.76.27-1.57 1.767-1.57.196 0 .393.024.565.049zm6.085 3.927c.197.098.59.22 1.105.245.859.025 1.325-.319 1.693-1.08L24 7.913a2.5 2.5 0 0 0-.957-.22c-.589 0-1.399.122-1.914 1.325l-1.497 3.534-2.945-4.81c-.196-.05-.662-.148-1.006-.148-1.03 0-1.62.393-2.233 1.031l-2.871 3.141 2.306 3.632c.418.663.982 1.006 1.89 1.006.589 0 1.104-.147 1.325-.245l-2.773-4.196 1.963-2.086 3.24 5.08Z\"/>"],
[/chatgpt|openai/,'#fff','#111',64,'0 0 24 24',"<path d=\"M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.872zm16.5963 3.8558L13.1038 8.364 15.1192 7.2a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997Z\"/>"],
[/claude|anthropic/,'#f0eee6','#d97757',64,'0 0 24 24',"<path d=\"m4.7144 15.9555 4.7174-2.6471.079-.2307-.079-.1275h-.2307l-.7893-.0486-2.6956-.0729-2.3375-.0971-2.2646-.1214-.5707-.1215-.5343-.7042.0546-.3522.4797-.3218.686.0608 1.5179.1032 2.2767.1578 1.6514.0972 2.4468.255h.3886l.0546-.1579-.1336-.0971-.1032-.0972L6.973 9.8356l-2.55-1.6879-1.3356-.9714-.7225-.4918-.3643-.4614-.1578-1.0078.6557-.7225.8803.0607.2246.0607.8925.686 1.9064 1.4754 2.4893 1.8336.3643.3035.1457-.1032.0182-.0728-.164-.2733-1.3539-2.4467-1.445-2.4893-.6435-1.032-.17-.6194c-.0607-.255-.1032-.4674-.1032-.7285L6.287.1335 6.6997 0l.9957.1336.419.3642.6192 1.4147 1.0018 2.2282 1.5543 3.0296.4553.8985.2429.8318.091.255h.1579v-.1457l.1275-1.706.2368-2.0947.2307-2.6957.0789-.7589.3764-.9107.7468-.4918.5828.2793.4797.686-.0668.4433-.2853 1.8517-.5586 2.9021-.3643 1.9429h.2125l.2429-.2429.9835-1.3053 1.6514-2.0643.7286-.8196.85-.9046.5464-.4311h1.0321l.759 1.1293-.34 1.1657-1.0625 1.3478-.8804 1.1414-1.2628 1.7-.7893 1.36.0729.1093.1882-.0183 2.8535-.607 1.5421-.2794 1.8396-.3157.8318.3886.091.3946-.3278.8075-1.967.4857-2.3072.4614-3.4364.8136-.0425.0304.0486.0607 1.5482.1457.6618.0364h1.621l3.0175.2247.7892.522.4736.6376-.079.4857-1.2142.6193-1.6393-.3886-3.825-.9107-1.3113-.3279h-.1822v.1093l1.0929 1.0686 2.0035 1.8092 2.5075 2.3314.1275.5768-.3218.4554-.34-.0486-2.2039-1.6575-.85-.7468-1.9246-1.621h-.1275v.17l.4432.6496 2.3436 3.5214.1214 1.0807-.17.3521-.6071.2125-.6679-.1214-1.3721-1.9246L14.38 17.959l-1.1414-1.9428-.1397.079-.674 7.2552-.3156.3703-.7286.2793-.6071-.4614-.3218-.7468.3218-1.4753.3886-1.9246.3157-1.53.2853-1.9004.17-.6314-.0121-.0425-.1397.0182-1.4328 1.9672-2.1796 2.9446-1.7243 1.8456-.4128.164-.7164-.3704.0667-.6618.4008-.5889 2.386-3.0357 1.4389-1.882.929-1.0868-.0062-.1579h-.0546l-6.3385 4.1164-1.1293.1457-.4857-.4554.0608-.7467.2307-.2429 1.9064-1.3114Z\"/>"],
[/\bcanva\b/,'#00c4cc','#fff',100,'0 0 32 32',"<path fill=\"currentColor\" d=\"M16 0C7.161 0 0 7.161 0 16s7.161 16 16 16s16-7.161 16-16S24.839 0 16 0M9.281 10.24c1.005 0 1.787.733 1.875 1.599c.095.781-.229 1.464-1.093 1.875c-.459.229-.641.229-.735.093c-.047-.093 0-.181.093-.276c.824-.681.824-1.233.729-2.009c-.047-.505-.411-.824-.776-.824c-1.604 0-3.885 3.563-3.568 6.172c.141 1.005.735 2.193 2.011 2.193c.412 0 .871-.136 1.281-.317c.667-.355 1.068-.625 1.464-1.068c-.099-1.183.937-2.729 2.468-2.729c.688 0 1.235.276 1.281.781c.089.683-.505.776-.687.776s-.505-.047-.505-.229c-.041-.183.411-.093.369-.505c-.047-.276-.323-.364-.593-.364c-.964 0-1.511 1.328-1.375 2.145c.047.369.228.735.599.735c.271 0 .683-.412.817-1.005c.093-.412.459-.688.781-.688c.136 0 .224.047.271.229v.183c-.041.183-.183.735-.135.869c0 .095.047.229.228.229c.12 0 .579-.24 1.037-.615c.151-.787.333-1.729.333-1.807c.047-.323.183-.641.823-.641c.14 0 .229.047.276.229v.183l-.183.823c.595-.776 1.464-1.323 2.011-1.323c.229 0 .412.135.412.364c0 .136 0 .365-.095.595c-.181.5-.411 1.281-.547 1.963c0 .183.047.365.276.365s.912-.271 1.459-1.005l.011-.005c0-.089-.011-.177-.011-.265c0-.552.047-1.005.141-1.328c.093-.365.547-.683.823-.683c.135 0 .276.088.276.224c0 .047 0 .14-.047.183c-.183.599-.324 1.145-.324 1.692c0 .323.048.776.141 1.052c0 .047.041.093.088.093c.095 0 .735-.593 1.188-1.375c-.412-.271-.641-.729-.641-1.276c0-.963.6-1.464 1.147-1.464c.459 0 .823.319.823.959c0 .412-.136.871-.364 1.281h.135c.292.011.579-.109.776-.317a.4.4 0 0 1 .183-.156c.448-.568 1.104-.989 1.88-.989c.64 0 1.229.276 1.276.776c.093.687-.505.823-.688.823c-.181 0-.504-.047-.504-.229s.411-.093.369-.5c-.047-.276-.323-.369-.599-.369c-.912 0-1.505 1.187-1.371 2.151c.047.364.229.776.595.776c.276 0 .687-.412.869-1.005c.088-.364.459-.688.776-.688c.14 0 .229.047.276.229c0 .095 0 .276-.183.871c-.229.411-.229.64-.181.823c.041.364.224.64.411.776a1 1 0 0 1 .089.135c0 .095-.048.188-.183.188c-.047 0-.089 0-.136-.047c-.687-.276-.963-.735-1.052-1.193c-.276.323-.593.505-.963.505c-.595 0-1.183-.547-1.276-1.235a2.1 2.1 0 0 1 .099-.864c-.271.172-.563.271-.833.271h-.224c-.599.869-1.24 1.464-1.693 1.735a1.2 1.2 0 0 1-.505.14c-.088 0-.228-.047-.271-.14c-.129-.203-.208-.521-.26-.885c-.641.697-1.527 1.072-1.937 1.072c-.459 0-.729-.276-.776-.733v-.5c.135-1.005.505-1.604.505-1.787a.105.105 0 0 0-.095-.093c-.317 0-1.369 1.099-1.552 1.833l-.14.593c-.089.411-.5.687-.776.687c-.136 0-.229-.047-.271-.228v-.183l.057-.312c-.579.411-1.157.676-1.433.676c-.411 0-.64-.229-.681-.552c-.276.371-.595.552-1.005.552c-.475 0-.932-.323-1.151-.791c-.329.369-.699.739-1.136 1.02c-.64.412-1.369.729-2.24.729c-.776 0-1.463-.412-1.828-.776c-.552-.505-.869-1.281-.916-2.011c-.271-2.239 1.099-5.12 3.197-6.401c.505-.276 1.011-.457 1.511-.457zm13.026 4.391c-.135 0-.228.229-.228.452c0 .371.181.781.411 1.011a2.3 2.3 0 0 0 .141-.781c0-.452-.183-.681-.324-.681z\"/>"],
[/\badobe\b/,'#fff','#ff0000',56,'0 0 24 24',"<path d=\"M13.966 22.624l-1.69-4.281H8.122l3.892-9.144 5.662 13.425zM8.884 1.376H0v21.248zm15.116 0h-8.884L24 22.624Z\"/>"],
[/github/,'#fff','#111',68,'0 0 24 24',"<path d=\"M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12\"/>"],
[/notion/,'#fff','#111',62,'0 0 24 24',"<path d=\"M4.459 4.208c.746.606 1.026.56 2.428.466l13.215-.793c.28 0 .047-.28-.046-.326L17.86 1.968c-.42-.326-.981-.7-2.055-.607L3.01 2.295c-.466.046-.56.28-.374.466zm.793 3.08v13.904c0 .747.373 1.027 1.214.98l14.523-.84c.841-.046.935-.56.935-1.167V6.354c0-.606-.233-.933-.748-.887l-15.177.887c-.56.047-.747.327-.747.933zm14.337.745c.093.42 0 .84-.42.888l-.7.14v10.264c-.608.327-1.168.514-1.635.514-.748 0-.935-.234-1.495-.933l-4.577-7.186v6.952L12.21 19s0 .84-1.168.84l-3.222.186c-.093-.186 0-.653.327-.746l.84-.233V9.854L7.822 9.76c-.094-.42.14-1.026.793-1.073l3.456-.233 4.764 7.279v-6.44l-1.215-.139c-.093-.514.28-.887.747-.933zM1.936 1.035l13.31-.98c1.634-.14 2.055-.047 3.082.7l4.249 2.986c.7.513.934.653.934 1.213v16.378c0 1.026-.373 1.634-1.68 1.726l-15.458.934c-.98.047-1.448-.093-1.962-.747l-3.129-4.06c-.56-.747-.793-1.306-.793-1.96V2.667c0-.839.374-1.54 1.447-1.632z\"/>"],
[/dropbox/,'#fff','#0061ff',62,'0 0 24 24',"<path d=\"M6 1.807L0 5.629l6 3.822 6.001-3.822L6 1.807zM18 1.807l-6 3.822 6 3.822 6-3.822-6-3.822zM0 13.274l6 3.822 6.001-3.822L6 9.452l-6 3.822zM18 9.452l-6 3.822 6 3.822 6-3.822-6-3.822zM6 18.371l6.001 3.822 6-3.822-6-3.822L6 18.371z\"/>"],
[/linkedin/,'#0a66c2','#fff',58,'0 0 32 32',"<path fill=\"currentColor\" d=\"M27.26 27.271h-4.733v-7.427c0-1.771-.037-4.047-2.475-4.047c-2.468 0-2.844 1.921-2.844 3.916v7.557h-4.739V11.999h4.552v2.083h.061c.636-1.203 2.183-2.468 4.491-2.468c4.801 0 5.692 3.161 5.692 7.271v8.385zM7.115 9.912a2.75 2.75 0 0 1-2.751-2.756a2.753 2.753 0 1 1 2.751 2.756m2.374 17.359H4.74V12h4.749zM29.636 0H2.36C1.057 0 0 1.031 0 2.307v27.387c0 1.276 1.057 2.307 2.36 2.307h27.271c1.301 0 2.369-1.031 2.369-2.307V2.307C32 1.031 30.932 0 29.631 0z\"/>"],
[/duolingo/,'#fff','#58cc02',66,'0 0 24 24',"<path d=\"M14.484 18.213c1.142 1.033 2.657 1.662 4.316 1.662l.294-.001c1.985-.038 3.749-.976 4.905-2.422v1.98c0 2.522-2.043 4.568-4.567 4.568H4.569C2.045 23.998.002 21.954.002 19.43v-1.92c1.181 1.443 2.976 2.365 4.985 2.365l.35-.001c1.61-.027 3.076-.646 4.191-1.648.555.764 1.456 1.26 2.473 1.26 1.023 0 1.928-.502 2.483-1.273zm-5.349-.996c-.989 1.022-2.375 1.658-3.909 1.658h-.239c-2.229 0-4.146-1.343-4.987-3.262v-7.16c.281-.64.68-1.216 1.169-1.699-.035-.731.132-1.469.511-2.128.256-.44.867-.504 1.21-.124l.766.851c.007-.003.014-.003.021-.005-.098-.78.037-1.587.419-2.308.24-.45.757-.53 1.114-.164 0 0 3.939 3.979 4.035 4.084 1.542 1.348 4.066 1.287 5.686-.18.002-.003.007-.005.009-.007.042-.042 3.855-3.9 3.855-3.9.3361-.3451.8619-.3101 1.113.164.385.724.518 1.535.417 2.32.002.001.003.001.004.002l.007.002c.001 0 .002 0 .003.001l.776-.86c.342-.38.954-.316 1.207.124.387.673.553 1.427.509 2.173.496.501.897 1.099 1.169 1.762v6.941c-.816 1.978-2.761 3.373-5.032 3.373H18.8c-1.547 0-2.945-.648-3.936-1.686a.8386.8386 0 0 0-.009-.067c.313-.017.528-.162.688-.33.152-.16.299-.397.299-.776 0 0-.022-.312-.024-.324.693.767 1.696 1.249 2.811 1.249 2.092 0 3.787-1.696 3.787-3.787v-2.243c0-2.092-1.697-3.787-3.787-3.787-2.093 0-3.787 1.695-3.787 3.787v2.243c0 .266.027.526.079.776-.712-.784-1.744-1.278-2.842-1.278-1.239 0-2.339.523-3.064 1.355.063-.274.097-.56.097-.853v-2.243c0-2.092-1.697-3.787-3.788-3.787-2.09 0-3.787 1.695-3.787 3.787v2.243c0 2.093 1.697 3.787 3.787 3.787 1.151 0 2.182-.513 2.876-1.322-.008.035-.039.395-.039.395 0 .378.147.616.298.775.16.168.374.312.688.331a.7783.7783 0 0 0-.012.097zm.997.073c.729.131 1.733.305 1.792.305h.157c.059 0 1.789-.303 1.789-.303-.327.705-1.041 1.194-1.869 1.194-.829 0-1.543-.49-1.869-1.196zm-.971-1.379c.246-1.313 1.462-2.259 2.918-2.259 1.324 0 2.521.97 2.763 2.259v.105c0 .082-.029.115-.103.106l-2.658.473h-.157l-2.66-.476c-.075.01-.103-.023-.103-.105Zm8.023-6.392c.255-.14.549-.22.861-.22.992 0 1.798.804 1.798 1.798v1.919c0 .991-.804 1.797-1.798 1.797-.991 0-1.797-.803-1.797-1.797v-1.542c.034.003.068.005.103.005.64 0 1.16-.518 1.16-1.156 0-.312-.125-.596-.327-.804zM5.162 9.461c.227-.104.48-.162.746-.162.991 0 1.798.804 1.798 1.798v1.919c0 .991-.804 1.797-1.798 1.797-.991 0-1.797-.803-1.797-1.797v-1.571c.089.022.182.034.278.034.641 0 1.16-.518 1.16-1.156 0-.342-.149-.65-.387-.862ZM.002 6.554V4.568C.002 2.044 2.045 0 4.569 0h14.865c2.522 0 4.565 2.044 4.565 4.568v2.041a5.1847 5.1847 0 0 0-.164-.197 4.8592 4.8592 0 0 0-.646-2.284c-.433-.754-1.315-1.037-2.07-.786a4.785 4.785 0 0 0-.327-.774h-.001c-.287-.54-.758-.835-1.248-.908-.493-.073-1.033.072-1.464.515l-3.82 3.864c-1.226 1.11-3.127 1.199-4.313.205-.103-.109-4.025-4.071-4.025-4.071-.427-.438-.966-.584-1.46-.51-.489.073-.961.367-1.248.907v.002c-.133.25-.241.508-.327.771-.753-.252-1.635.029-2.071.782 0 0-.001.001-.001.002-.4.694-.613 1.459-.645 2.23-.057.065-.113.13-.167.197z\"/>"],
[/strava/,'#fc4c02','#fff',60,'0 0 24 24',"<path d=\"M15.387 17.944l-2.089-4.116h-3.065L15.387 24l5.15-10.172h-3.066m-7.008-5.599l2.836 5.598h4.172L10.463 0l-7 13.828h4.169\"/>"],
[/tinder/,'#fff','#ff6b6b',60,'0 0 24 24',"<path d=\"M9.317 9.451c.045.073.123.12.212.12.06 0 .116-.021.158-.057l.015-.012c.39-.325.741-.66 1.071-1.017 3.209-3.483 1.335-7.759 1.32-7.799-.09-.21-.03-.459.15-.594.195-.135.435-.12.615.033 10.875 10.114 7.995 17.818 7.785 18.337-.87 3.141-4.335 5.414-8.444 5.53-.138.008-.242.008-.363.008-4.852 0-8.977-2.989-8.977-6.807v-.06c0-5.297 4.795-10.522 5.009-10.744.136-.149.345-.195.525-.105.18.076.297.255.291.451-.043 1.036.167 1.935.631 2.7v.015l.002.001z\"/>"],
[/audible/,'#fff','#f8991c',66,'0 0 24 24',"<path d=\"M12.008 17.362L24 9.885v2.028l-11.992 7.509L0 11.912V9.886l12.008 7.477zm0-9.378c-2.709 0-5.085 1.363-6.448 3.47.111-.111.175-.175.286-.254 3.374-2.804 8.237-2.17 10.883 1.362l1.758-1.124c-1.394-2.044-3.786-3.454-6.48-3.454m0 3.47a4.392 4.392 0 0 0-3.548 1.821 3.597 3.597 0 0 1 2.139-.697c1.299 0 2.455.666 3.232 1.79l1.679-1.045c-.729-1.157-2.028-1.87-3.501-1.87M3.897 8.412c4.943-3.897 11.929-2.836 15.652 2.344l.031.032 1.822-1.125a11.214 11.214 0 0 0-9.394-5.085c-3.897 0-7.366 1.996-9.394 5.085.364-.412.824-.903 1.283-1.251\"/>"],
[/paypal/,'#fff','#002991',56,'0 0 24 24',"<path d=\"M15.607 4.653H8.941L6.645 19.251H1.82L4.862 0h7.995c3.754 0 6.375 2.294 6.473 5.513-.648-.478-2.105-.86-3.722-.86m6.57 5.546c0 3.41-3.01 6.853-6.958 6.853h-2.493L11.595 24H6.74l1.845-11.538h3.592c4.208 0 7.346-3.634 7.153-6.949a5.24 5.24 0 0 1 2.848 4.686M9.653 5.546h6.408c.907 0 1.942.222 2.363.541-.195 2.741-2.655 5.483-6.441 5.483H8.714Z\"/>"],
[/hostinger/,'#fff','#673de6',58,'0 0 24 24',"<path d=\"M16.415 0v7.16l5.785 3.384V2.949L16.415 0ZM1.8 0v11.237h18.815L14.89 8.09l-7.457-.003V3.024L1.8 0Zm14.615 20.894v-5.019l-7.514-.005c.007.033-5.82-3.197-5.82-3.197l19.119.091V24l-5.785-3.106ZM1.8 13.551v7.343l5.633 2.949v-6.988L1.8 13.551Z\"/>"],
[/smart ?fit/,'#ffb800','#111',0,0.21,"smart fit"],
[/wellhub|gympass/,'#111','#fff',0,0.21,"wellhub"]];

// b: nome de conta ou cartão. Nomes de banco que também são palavras comuns (Caixa, Inter, Original) só valem aí
const mkC={};
function logoDe(n,k,b){const t=plainTxt(n||''),q=(b?'b|':'l|')+t,m=mkC[q]??=(b?[...BANCOM,...LOJAM.slice(0,2)]:LOJAM).find(x=>x[0].test(t))||0;
  return m?`<span class="${k} mk" style="--c:${m[1]};color:${m[2]||'#111'}" aria-hidden="true">${m[3]?`<svg viewBox="${m[4]}" style="width:${m[3]}%;height:${m[3]}%">${m[5]}</svg>`:`<svg viewBox="0 0 100 100"><text x="50" y="51" text-anchor="middle" dominant-baseline="central" font-size="${m[4]*100}">${m[5]}</text></svg>`}</span>`:''}
// símbolo redondo do lançamento: ícone nas categorias de fábrica, emoji nas criadas pela pessoa
const sbo=o=>o.inv?`<span class="sb0">${ic('card')}</span>`:o.type!=='t'&&logoDe(o.desc,'sb0')||(ICAT[o.cat]?`<span class="sb0" style="--c:var(--c${corOf(o.cat)})">${ic(ICAT[o.cat])}</span>`:o.type==='r'?`<span class="sb0" style="--c:var(--grn)">${ic('down')}</span>`:allCats()[o.cat]?cem(o.cat,o.sub):`<span class="sb0">${ic(o.type==='t'?'swap':'tag')}</span>`);
BANKS.push([/roxo/i,7],[/verde/i,3]);
const inic=(n,c,b)=>logoDe(n,'bco',b)||`<span class="bco" style="--c:var(--c${c})" aria-hidden="true">${esc([...n.replace(/^cart[ãa]o /i,'').trim()][0]?.toUpperCase()||'?')}</span>`;
// cor da marca, para a faixa do cartão e as barras; sem banco conhecido, a cor de sempre
const CORB=[[/nubank|\bnu\b/,'#820ad1'],[/bradesco/,'#cc092f'],[/\bitau\b/,'#ec6a00'],[/santander/,'#e10600'],[/\bcaixa\b/,'#0066b3'],[/banco do brasil|\bbb\b|ourocard/,'#fbe100'],[/\binter\b/,'#f26b00'],[/\bc6\b/,'#5b5b60'],[/\bneon\b/,'#0aa5e8'],[/mercado ?pago/,'#009ee3'],[/picpay/,'#0fa958'],[/pagbank|pagseguro/,'#1f9e6b'],[/sicredi/,'#33820d'],[/sicoob/,'#00857a'],[/\boriginal\b/,'#00a33b'],[/banrisul/,'#0a5cb8'],[/\bbtg\b/,'#2a5db0'],[/\bxp\b/,'#5b5b60'],[/\bpan\b/,'#0a8fd6'],[/\bstone\b|\bton\b/,'#0a9b4a']];
const corB=x=>CORB.find(c=>c[0].test(plainTxt(x.name)))?.[1]||`var(--c${bankC(x)})`,claraB=x=>corB(x)==='#fbe100';
const fim4=c=>cardEnd(c)?' •••• '+cardEnd(c):'';
const linhaT=(o,s)=>`<div class="ro"><button type="button" class="nm x" data-a="${o.inv?'fat':'xdet'}" ${dat(o)}>${sbo(o)}<span class="x"><strong>${ttl(o)}</strong><small>${s||`${dm(o.date)} • ${esc(o.inv?'Fatura do cartão':o.type==='t'?'Transferência':catShow(o))}`}</small></span><b class="vlr ${o.val<0||o.type==='r'?'grn':''}">${o.type==='r'?'+'+fmt(o.val):o.val<0?'+'+fmt(-o.val):fmt(o.val)}</b></button></div>`;
const dLonga=d=>`${+d.slice(8)} de ${cap1(mLow(d))}`;

/* ---------- caminho de volta: cada tela sabe de onde veio ---------- */
let pilha=['inicio'];
const marcaPilha=()=>{const i=pilha.indexOf(view);if(view==='inicio')pilha=['inicio'];else if(i>=0)pilha.length=i+1;else pilha.push(view)};
const voltaTela=()=>{marcaPilha();view=pilha.at(-2)||'inicio';const b=document.body.classList;b.add('vt');go();setTimeout(()=>b.remove('vt'),450)};

/* ---------- contas e cartões no canto do topo, e a escolha do banco ao adicionar ---------- */
const topoB=()=>{const v=new Set;return[...live('acc'),...live('card')].filter(x=>{const k=CORB.findIndex(c=>c[0].test(plainTxt(x.name))),q=k<0?x.id:k;return!v.has(q)&&v.add(q)}).slice(0,3)};
// quando cada conta ou cartão recebeu um extrato ou fatura pela última vez; sem registro, 0
const impEm=(t,id)=>{const D=lemD();return S.bud._imp?.em?.[t+':'+id]||(t==='c'&&D.card===id&&D.imp?+new Date(D.imp+'T12:00'):0)};
function haQto(t){const m=Math.floor((Date.now()-t)/6e4),h=Math.floor(m/60),d=Math.round((new Date(today()+'T12:00')-new Date(dISO(t)+'T12:00'))/864e5);return m<1?'agora':m<60?`há ${m} min`:h<24&&d<2?`há ${h}h`:d<2?'ontem':d<31?`há ${d} dias`:'em '+dm(dISO(t))+'/'+dISO(t).slice(0,4)}
const dISO=t=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const gruB=()=>{const g=new Map;for(const[t,l]of[['a',live('acc')],['c',live('card')]])for(const x of l){const k=CORB.findIndex(c=>c[0].test(plainTxt(x.name))),q=k<0?x.id:k;if(!g.has(q))g.set(q,{n:t==='a'?accName(x):cardName(x),x,l:[]});g.get(q).l.push([t,x])}return[...g.values()]};
const bkp=document.createElement('dialog');bkp.id='bkp';bkp.setAttribute('aria-label','Contas e cartões');document.body.append(bkp);
let bkA=-1;
const bkFecha=()=>{if(!bkp.open)return;if(matchMedia('(prefers-reduced-motion:reduce)').matches)return bkp.close();bkp.classList.add('sai');setTimeout(()=>{bkp.classList.remove('sai');bkp.close()},170)};
bkp.addEventListener('click',e=>{if(e.target===bkp)bkFecha()});bkp.addEventListener('cancel',e=>{e.preventDefault();bkFecha()});
function bkPinta(){
  const ir=(t,x)=>{const f=t==='c'&&fatV(x);return f?`data-v="fatura" data-c="${esc(x.id)}" data-m="${f.m}"`:'data-v="contas"'},imp=(t,x,n)=>btn('xbki',ic('rep'),'ib',`data-t="${t}" data-id="${esc(x.id)}" aria-label="Importar ${t==='c'?'fatura':'extrato'} de ${esc(n)}"`);
  bkp.innerHTML=gruB().map((g,i)=>{const um=g.l.length===1,[t,x]=g.l[0],em=Math.max(...g.l.map(([t,x])=>impEm(t,x.id))),mao=um&&t==='a'&&/carteira|dinheiro/.test(plainTxt(x.name)),ab=!um&&bkA===i,s=em?'Atualizado '+haQto(em):mao?'Você lança à mão':'Importe para atualizar',R=`${inic(g.n,bankC(g.x),1)}<span class="x"><strong>${esc(g.n)}</strong><small>${s}</small></span>`;
    return`<div class="bkr">${um?btn('xbkv',R,'bkm',ir(t,x)):btn('xbka',R,'bkm',`data-v="${i}" aria-expanded="${ab}"`)}${mao?'':um?imp(t,x,g.n):btn('xbka',ic('rep'),'ib',`data-v="${i}" aria-expanded="${ab}" aria-label="Escolher o que importar de ${esc(g.n)}"`)}</div>${ab?`<div class="bks">${g.l.map(([t,x])=>{const c=t==='c',n=c?'Cartão'+(cardEnd(x)?' •••• '+cardEnd(x):' '+esc(cardName(x))):'Conta'+(g.l.filter(y=>y[0]==='a').length>1?' '+esc(accName(x)):''),e=impEm(t,x.id);return`<div class="bkr">${btn('xbkv',`<span class="x"><strong>${n}</strong><small>${e?'Atualizado '+haQto(e):c?'Fatura de '+mLow(fatV(x).m):'Saldo'}</small></span><b>${fmt(c?fatV(x).v:bal(x))}</b>`,'bkm',ir(t,x))}${imp(t,x,n)}</div>`}).join('')}</div>`:''}`}).join('')+`<div class="bkf">${btn('xbkn',ic('plus')+'Adicionar conta','bkad','data-v="acc"')}${btn('xbkn','Adicionar cartão','lk','data-v="card"')}</div>`}
function folhaB(){bkA=-1;bkPinta();const r=(document.querySelector('.pfq [data-a=xbks]')||document.querySelector('#hd .cts')).getBoundingClientRect();
  bkp.style.setProperty('--t',Math.round(Math.min(r.bottom+10,innerHeight*.6))+'px');bkp.style.setProperty('--d',Math.round(Math.max(12,innerWidth-r.right))+'px');bkp.classList.remove('sai');if(!bkp.open)bkp.showModal()}
const BCS=['Nubank','Inter','Itaú','Mercado Pago','Santander','PicPay','Bradesco','Caixa','Banco do Brasil','C6 Bank','PagBank','Neon','Sicredi','Sicoob','Banrisul','BTG Pactual','XP','Banco Pan','Original','Stone','Safra','Will Bank','Digio'];
let bkT='acc',bkN=0;
function bancos(t){bkT=t;bkN=live(t).length;abreTela('banco')}
V.banco=()=>{
  if(live(bkT).length>bkN){pilha=pilha.filter(x=>x!=='banco');view=bkT==='acc'?'contas':'cartoes';shell();return V[view]()} // acabou de cadastrar
  const c=bkT==='card',L=[...BCS,...(c?[]:['Dinheiro na carteira'])];
  return`<div class="agh"><h2 class="tit">Selecione o banco</h2><p>${c?'Escolha de qual banco é o cartão.':'Escolha onde você tem conta. O saldo você informa em seguida.'}</p></div><label class="bsc">${ic('find')}<span class="sr">Buscar banco</span><input id="bkq" type="search" autocomplete="off" placeholder="Buscar bancos"></label>
  <div class="ctx0 bkl">${L.map(n=>btn('xbke',`${inic(n,hue(n),1)}<span class="x"><strong>${n}</strong></span>${ic('r')}`,'',`data-v="${n}"`)).join('')}${btn('xbke',`<span class="sb0">${ic('plus')}</span><span class="x"><strong>Outro</strong><small>Não achei na lista</small></span>${ic('r')}`,'','data-v=""')}</div>`};
document.addEventListener('input',e=>{if(e.target.id!=='bkq')return;const q=plainTxt(e.target.value);document.querySelectorAll('.bkl button[data-v]').forEach(b=>b.hidden=!!b.dataset.v&&!plainTxt(b.dataset.v).includes(q))});

/* ---------- topo e barra de baixo ---------- */
const foto=()=>{try{const f=localStorage.getItem('foto');return/^data:image\/jpeg;base64,[\w+/=]+$/.test(f||'')?f:''}catch{return''}};
const rosto=()=>{const n=window.meuNome?.()?.trim(),f=foto();return f?`<img src="${f}" alt="">`:n?esc([...n][0].toUpperCase()):ic('pen')};
const TIT={fatura:'Fatura',perfil:'Perfil',cats:'Gastos por categoria',gastos:'Gastos',fluxo:'Fluxo de caixa',detalhe:'Lançamento',similares:'Lançamentos parecidos',conversa:'Pergunte',cofre:'Meta',cofres:'Economizar',orc:'Economizar',edu:'Limites',semana:'Resumo da semana',prev:'Previsão',sim:'Simulador',agentes:'Agentes',agente:'Agente',dados:'Perfil',ajustes:'Preferências',categs:'Categorias',copia:'Dados e arquivos'},SEMT=['dados','ajustes','categs','copia','agente','banco','seg','cartoes','fatura','perfil','lanc','gastos','fluxo','detalhe','similares','conversa','contas','invest','assin','cats','empr','eco','cofre','cofres','orc','edu','semana','prev','sim'];
function shell(){
  marcaPilha();const c=recolhido(),b=document.body.classList,ini=view==='inicio',casaT=ini||view==='invest'||view==='cartoes'&&!calOn,n=NAV.find(x=>x[0]===atual()),barra=['inicio','agentes','lanc','cartoes','fatura','invest'].includes(view)&&!(calOn&&view==='cartoes');
  const t=view==='importar'?imp?.fat?'Importar fatura':'Importar arquivo':TIT[view]||n?.[1]||'';
  b.toggle('col',c);b.toggle('pini',ini);if(!ini)wEd=false;b.toggle('wed1',wEd);b.toggle('cbar',barra);b.toggle('semt',SEMT.includes(view));b.toggle('vlan',view==='lanc');
  $('side').innerHTML=`<div class="in">${logo()}${navs()}</div>${btn('col',`<i>${ic('l')}</i>`,'edge',`aria-label="${c?'Expandir':'Recolher'} menu"`)}`;
  $('hd').innerHTML=`${casaT?btn('view',rosto()+(loaded&&avisosN()?'<i class="pto"></i>':''),'ib av',`data-v="perfil" aria-label="Seu perfil${loaded&&avisosN()?', com avisos':''}"`):view==='lanc'?'':btn('voltar',ic(view==='conversa'?'x':'back'),'ib',`id="volt" aria-label="${view==='conversa'?'Fechar':'Voltar'}"`)}<div><h1 id="ttl">${t}</h1>${ini&&window.meuNome?.()?.trim()?`<span class="nmt" aria-hidden="true">${esc(window.meuNome().trim())}</span>`:''}${view==='assin'&&loaded&&!calOn&&asL().length?`<b class="rol1" aria-hidden="true">${fmt(sum(asL(),x=>x.mes))}</b>`:''}</div>${btn('hide',ic(hidden?'eyeo':'eye'),'ib',`id="hide" aria-pressed="${hidden}" aria-label="Esconder valores"`)}${view==='detalhe'&&detO()?btn('xed','Editar lançamento','ib mesb','aria-haspopup="dialog"'):view==='conversa'?btn('xhis',ic('hist'),'ib','aria-haspopup="dialog" aria-label="Conversas anteriores" title="Conversas anteriores"'):''}${casaT&&loaded&&topoB().length?btn('xbks',`<span class="pilh">${topoB().map(x=>inic(x.close?cardName(x):accName(x),bankC(x),1)).join('')}</span>`+ic('d'),'ib cts','aria-haspopup="dialog" aria-label="Suas contas e cartões"'):''}${['cartoes','assin'].includes(view)&&loaded?`<div class="lcal" role="group" aria-label="Ver como">${btn('xcal',ic('list'),'',`data-v="" aria-label="Lista" aria-pressed="${!calOn}"`)}${btn('xcal',ic('cal'),'',`data-v="1" aria-label="Calendário" aria-pressed="${calOn}"`)}</div>`:''}${view==='cats'?btn('lmes',isY()?ym.slice(0,4):cap1(monthYear(ym)).replace(' de ',' '),'ib mesb',`aria-label="Mudar o período: ${isY()?'ano de '+ym.slice(0,4):mY(ym)}"`):''}${view==='lanc'?btn('lmes',(fil.p!=='m'?RNG[fil.p][0]:isY()?ym.slice(0,4):cap1(mShort(ym))+' '+ym.slice(0,4))+ic('abaixo'),'ib mesb',`aria-label="Mudar o período: ${fil.p!=='m'?RNG[fil.p][0]:isY()?'ano de '+ym.slice(0,4):mY(ym)}"`):''}${btn('theme',ic(escuro()?'sun':'moon'),'ib dsk',`id="tema" aria-label="Usar tema ${escuro()?'claro':'escuro'}"`)}${view==='lanc'?btn('new',ic('plus'),'ib on',`id="add" aria-label="Novo lançamento" title="Novo lançamento" ${loaded?'':'hidden'}`):''}`;
  const fx=['lanc','agentes'].includes(view)?view:'inicio',m=(v,i,t)=>btn('view',ic(i),v===fx?'fixo':'',`data-v="${v}" ${v==='lanc'?'data-f="tudo"':''} aria-label="${t}" title="${t}" ${view===v||v==='inicio'&&ABS.includes(view)?'aria-current="page"':''}`);
  $('bn').innerHTML=barra?`<div class="b1">${btn('impf',ic('scan'),'','aria-label="Importar fatura"')}${btn('xconv','<span>Pergunte ou lance<i> um gasto</i></span>','',`id="vozB" aria-label="Pergunte ou lance um gasto" ${loaded?'':'disabled'}`)}</div><div class="b0">${m('inicio','casa','Início')}${m('lanc','troca','Lançamentos')}${m('agentes','x','Agentes').replace(/<svg.*<\/svg>/,agIc()+(agNovos()?'<i class="pto"></i>':''))}</div>${btn('new',`<svg class="mrc" viewBox="0 0 100 100" aria-hidden="true">${MARCA}</svg>`,'b2',`aria-label="Abrir a conversa" title="Conversa" ${loaded?'':'disabled'}`).replace('data-a="new"','data-a="xpapo"')}`:'';encolhe()}
// no topo da página, a barra fica sobre o menu; ao rolar, tudo vira uma linha só
const encolhe=()=>{const y=scrollY>60;document.body.classList.toggle('curto',y);document.body.style.setProperty('--rol',Math.min(1,Math.max(0,scrollY/130)).toFixed(3));document.querySelectorAll('.b0 button:not(.fixo)').forEach(b=>b.tabIndex=y?-1:0)};
addEventListener('scroll',encolhe,{passive:true});

/* ---------- Início: quadros que a pessoa escolhe e ordena ---------- */
const abasIni=()=>`<div class="qab" role="group" aria-label="Ir para">${[['inicio','Contas'],['cartoes','Cartões'],['invest','Investimentos']].map(([v,t])=>btn('view',t,v===view?'lig':'',`data-v="${v}" ${v===view?'aria-current="page"':''}`)).join('')}</div>`;
// [nome, meio quadro, começa ligado, o que abre, conteúdo]
// a fatura que pede atenção: a que fechou e ainda não foi paga; sem nenhuma, a aberta
const fatV=c=>{const a=invMonth(today(),c),d=fatDeve(c),va=invPaid(c.id,a)?0:invTotal(c.id,a)-invPago(c.id,a);return d?{...d,dv:1,a,va}:{m:a,v:va,d:dueDate(c,a),a,va}};
const WID={
faturas:['Faturas dos cartões',0,1,()=>{
  const td=today(),cs=live('card');if(!cs.length)return`<div class="w">${wt('Cartões')}<p class="wv0">Nenhum cartão cadastrado.</p>${btn('card','Cadastrar cartão','btn')}</div>`;
  return`<div class="w wfat"><div class="desl" tabindex="0" role="group" aria-label="Seus cartões">${cs.map(c=>[c,fatV(c)]).sort((x,y)=>!!y[1].dv-!!x[1].dv||(x[1].dv&&y[1].dv?(x[1].d<y[1].d?-1:x[1].d>y[1].d?1:0):0)).map(([c,{m,v,d,dv,a,va}])=>{return`<button type="button" class="wcar" style="--c:${corB(c)}" data-a="fat" data-c="${esc(c.id)}" data-m="${m}"><span class="faixa${claraB(c)?' esc':''}"><strong>${logoDe(cardName(c),'bco',1)}${esc(cardName(c))}</strong><span>${cardEnd(c)?'•••• '+cardEnd(c):''}</span></span><small>Fatura de ${mLow(m)}</small><b class="wv">${fmt(v)}</b><small class="${dv&&d<td?'red':''}">${dv&&d<td?'Venceu':'Vence'} em ${dLonga(d)}</small>${dv?`<small class="wab">Já fechou. A de ${mLow(a)} está em ${fmt(va)}</small>`:cs.some(x=>fatDeve(x))?'<small class="wab">Aberta</small>':''}</button>`}).join('')}</div>${cs.length>1?`<div class="pts" aria-hidden="true">${cs.map((_,i)=>`<i class="${i?'':'on'}"></i>`).join('')}</div>`:''}</div>`}],
saldo:['Saldo em contas',0,1,()=>{
  const l=live('acc').map(a=>({a,v:bal(a)})).sort((x,y)=>y.v-x.v),T=sum(l,x=>x.v),pos=sum(l,x=>Math.max(0,x.v)),pc=pos>0&&l.every(x=>x.v>=0);
  return wa('contas',wt('Saldo em contas',1)+`<b class="wv ${T<0&&!hidden?'red':''}">${fmt(T)}</b>${pos>0?partes(l.map(x=>[Math.max(0,x.v),`${corB(x.a)}`])):''}${l.slice(0,4).map(x=>`<span class="wl">${inic(accName(x.a),bankC(x.a),1)}<span class="x"><strong>${esc(accName(x.a))}</strong></span><span class="wr"><strong class="${x.v<0&&!hidden?'red':''}">${fmt(x.v)}</strong>${pc&&!hidden?`<small>${pctOf(x.v,pos)}</small>`:''}</span></span>`).join('')||'<span class="wv0">Nenhuma conta cadastrada.</span>'}`)}],
agentes:['Recado dos agentes',0,1,null],
vence:['Vencem em breve',0,1,()=>{
  const td=today(),ate=addD(td,7),L=pend(ymOf(ate)).filter(o=>o.type==='d'&&o.val>0&&o.date<=ate),at=L.filter(o=>o.date<td),q=d=>d<td?'Atrasada':d===td?'Hoje':d===addD(td,1)?'Amanhã':'Em '+pl(days(td,d),'dia','dias');
  return`<div class="w">${btn('view',wt('Vencem em breve',1),'wtb','data-v="lanc" data-f="p"')}${L.length?`${at.length?`<p class="wat">${ic('al')}${pl(at.length,'conta atrasada','contas atrasadas')}, ${fmt(sum(at,o=>o.val))}</p>`:''}${L.slice(0,3).map(o=>linhaT(o,`<span class="${o.date<td?'red':''}">${q(o.date)}</span> • ${dm(o.date)}`)).join('')}${L.length>3?`<small class="wm">E mais ${L.length-3} até ${dm(ate)}</small>`:''}`:'<small class="wm">Nada vence nos próximos 7 dias.</small>'}</div>`}],
fluxo:['Fluxo de caixa',0,1,()=>{
  const x=fxMes();return wa('fluxo',wt('Fluxo de caixa • '+mLow(today()),1)+fxLin(x)+`<span class="wf fim"><strong>${x.T<0?'Falta prevista no mês':'Sobra prevista no mês'}</strong><b class="${x.T<0&&!hidden?'red':''}">${fmt(Math.abs(x.T))}</b></span>`)}],
semana:['Limite da semana',0,1,()=>{
  const x=efLigado()&&efSem(),f=x.resta<0;if(!x?.lim)return wSemL('m');
  return btn('edt',wt('Limite da semana',1)+`<b class="wv ${f&&!hidden?'red':''}">${fmt(Math.abs(x.resta))}</b><small>${f?'acima do limite':'para gastar até domingo'}</small><span class="wesp"></span>${bar(x.g,x.lim,`var(--${efCor(x)})`)}<span class="w2"><small>Gasto: ${fmt(x.g)}</small><small>Limite: ${fmt(x.lim)}</small></span>`,'w','data-v="lim"')}],
prev:['Previsão',0,1,()=>{const P=efPlanoMes(3);if(!P||!Object.keys(S.tx).length)return'';const f=P.L.at(-1),n=P.pior.c<0;
  return wa('prev',wt('Previsão para o fim de '+mLow(f.m),1)+`<b class="wv ${f.c<0&&!hidden?'red':''}">${fmt(f.c)}</b><small class="${n&&!hidden?'red':''}">${n?`Faltam ${fmt(-P.pior.c)} em ${dm(P.pior.d)}`:'Sem faltar em nenhum dia'}</small>${pvGraf(P,'w')}`)}],
resumo:['Resumo da semana',0,1,()=>{const x=semDados(segDe(today()));return wa('semana',wt('Resumo da semana',1)+`<b class="wv">${fmt(x.fp)}</b><small>${x.D.length?'para pagar até domingo':'Nada a pagar até domingo'}</small><span class="wesp"></span><span class="w2"><small>A receber: ${fmt(x.fr)}</small><small>Já pago: ${fmt(x.jp)}</small></span>`)}],
limite:['Limite usado',0,1,()=>{
  const L=live('card').filter(c=>c.limit),T=sum(L,c=>c.limit),U=sum(L,usedOf);if(!T)return'';
  return wa('cartoes',wt('Limite usado',1)+`<b class="wv">${fmt(U)}</b><span class="wesp"></span>${bar(U,T,`var(--${U>T?'red':'ora'})`)}<span class="w2"><small>${U>T?'Passou: '+fmt(U-T):'Disp.: '+fmt(T-U)}</small><small>Total: ${fmt(T)}</small></span>`,'data-t="l"')}],
parc:['Parcelamentos',1,1,()=>{const I=installments();return wa('cartoes',`<span class="wtp"><span class="sb0" style="--c:var(--ora)">${ic('card')}</span>${ic('r')}</span><small>Parcelamentos</small><b class="wn">${hidden?'••':I.list.length}</b><small>Em andamento</small>`,'data-t="p"')}],
atual:['Fatura atual',1,1,()=>{
  const c=live('card')[0];if(!c)return'';const{m,v,d,dv}=fatV(c);
  return`<button type="button" class="w" data-a="fat" data-c="${esc(c.id)}" data-m="${m}"><span class="wtp">${inic(cardName(c),bankC(c),1)}<strong class="x">${cardEnd(c)?'•••• '+cardEnd(c):''}</strong>${ic('r')}</span><small>Fatura ${dv?'fechada':'atual'}</small><b class="wn">${fmt(v)}</b><small>${d<today()?'Venceu':'Vence'} ${dLonga(d)}</small></button>`}],
gastos:['Gastos do mês',0,1,()=>{
  const m=ymOf(today()),D=mesmoDia(),q=D.b>0?Math.round((D.a-D.b)/D.b*100):0;
  return wa('gastos',wt('Gastos do dia a dia • este mês',1)+`<b class="wv">${fmt(D.a)}</b><small>${D.b>0&&!hidden&&q?`<span class="${q>0?'red':'grn'}">${q>0?'↑':'↓'} ${Math.abs(q)}%</span> sobre ${mLow(addM(m,-1))} até o mesmo dia`:'Sem contas fixas nem parcelas antigas'}</small>${linhaG(m)||'<span class="wesp"></span>'}`)}],
ult:['Transações recentes',0,1,()=>{
  const td=today(),c=ymOf(td),L=[addM(c,-1),c].flatMap(m=>items(m).filter(o=>!o.inv&&o.paid)).concat(Object.values(S.tx).filter(t=>t.card&&!t.rep).map(t=>occ(t,t.im)).filter(Boolean)).filter(o=>o.date<=td).sort(novos).slice(0,5);
  return`<div class="w">${btn('view',wt('Transações recentes',1),'wtb','data-v="lanc" data-f="tudo"')}${L.map(o=>linhaT(o)).join('')||'<p class="wv0 meio">Sem transações recentes</p>'}</div>`}],
cat:['Gastos por categoria',1,1,()=>{
  const l=byCat(gasCat([ymOf(today())])),T=sum(l,x=>x[1]);
  return wa('cats',`<span class="wtp"><span></span>${ic('r')}</span>${partes(l.length?l.map(([k,v])=>[v,k?`var(--c${corOf(k)})`:'var(--fline)']):[])}<small class="desce">Gastos • este mês</small><b class="wn">${fmt(T)}</b>`,'data-t="tudo"')}],
assin:['Assinaturas',1,1,()=>{const L=asL();return wa('assin',`<span class="wtp"><span class="pilh">${L.slice(0,3).map(x=>inic(x.o.desc,hue(x.r))).join('')}</span>${ic('r')}</span><small class="desce">Assinaturas</small><b class="wn">${fmt(sum(L,x=>x.mes))}</b><small>${L.length?pl(L.length,'assinatura','assinaturas'):'Nenhuma'}</small>`)}],
inv:['Investimentos',0,0,()=>{const l=iok()?invs():[],T=sum(l,x=>x.val||0);return wa('invest',wt('Investimentos',1)+`<b class="wv">${fmt(T)}</b>${T>0?partes(l.map(x=>[x.val||0,`var(--c${corDe(x)})`])):''}${l.slice(0,3).map(x=>`<span class="wl">${inic(x.name,corDe(x))}<span class="x"><strong>${esc(x.name)}</strong></span><span class="wr"><strong>${fmt(x.val||0)}</strong></span></span>`).join('')||'<span class="wv0">Nenhum investimento anotado.</span>'}`)}],
empr:['Empréstimos',0,1,null],sim:['Simulador',1,1,null],metas:['Economizar',1,1,null]};
const wt=(t,r)=>`<span class="wt">${t}${r?ic('r'):''}</span>`,wa=(v,h,d='')=>btn('view',h,'w',`data-v="${v}" ${d}`);
const partes=l=>{const T=sum(l,x=>x[0]);return`<span class="parts" aria-hidden="true">${T>0?l.filter(x=>x[0]>0).map(([v,c])=>`<i style="--c:${c};--w:${v/T*100}%"></i>`).join(''):''}</span>`};
let wid={o:[],x:{},s:{},h:{}};try{const w=JSON.parse(localStorage.getItem('quadros')),ob=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{};if(Array.isArray(w?.o)&&w.x)wid={o:w.o,x:ob(w.x),s:ob(w.s),h:ob(w.h)}}catch{}
const widL=()=>{const k=Object.keys(WID),o=wid.o.filter((x,i,a)=>k.includes(x)&&a.indexOf(x)===i);k.forEach((x,i)=>{if(!o.includes(x))o.splice(wid.o.length?x==='agentes'&&o.includes('saldo')?o.indexOf('saldo')+1:o.length:i,0,x)});return o},widOn=k=>wid.x[k]??!!WID[k][2];
/* cada widget tem um desenho por tamanho: p é meia largura (2x2), m é a linha inteira (2x4), g é a linha inteira e alto (4x4).
   Os que já existiam vêm de WID; aqui entram os outros tamanhos. */
const wMeio=(v,topo,t,n,pe='',d='')=>wa(v,`<span class="wtp">${topo}${ic('r')}</span><small class="desce">${t}</small><b class="wn">${n}</b>${pe?`<small>${pe}</small>`:''}`,d);
const wLin=(av,t,s,v,p='',c='')=>`<span class="wl">${av}<span class="x"><strong>${t}</strong>${s?`<small>${s}</small>`:''}</span><span class="wr"><strong class="${c}">${v}</strong>${p?`<small>${p}</small>`:''}</span></span>`;
const wPilha=(l,n)=>`<span class="pilh">${l.slice(0,n).join('')}${l.length>n?`<span class="bco mais">+${l.length-n}</span>`:''}</span>`;
const wIc=(i,c)=>`<span class="sb0" style="--c:var(--${c})">${ic(i)}</span>`;
const wVence=()=>{const td=today(),ate=addD(td,7);return pend(ymOf(ate)).filter(o=>o.type==='d'&&o.val>0&&o.date<=ate)};
const wQuando=d=>{const n=days(today(),d);return n<0?'Atrasada':n===0?'Hoje':n===1?'Amanhã':'Em '+pl(n,'dia','dias')};
const wAs=()=>{const L=asL(),c=L.map(x=>x.o.date).filter(d=>d>=today()).sort()[0];return{L,T:fmt(sum(L,x=>x.mes)),px:!L.length?'Nenhuma assinatura':c?'Próxima '+wQuando(c).toLowerCase():pl(L.length,'assinatura','assinaturas'),av:L.map(x=>inic(x.o.desc,hue(x.r)))}};
const wCat=()=>{const l=byCat(gasCat([ymOf(today())])),T=sum(l,x=>x[1]);return{l,T,b:partes(l.map(([k,v])=>[v,k?`var(--c${corOf(k)})`:'var(--fline)'])),n:k=>esc(allCats()[k]?.name||'Sem categoria'),p:k=>`<i class="wpt" style="--c:${k?`var(--c${corOf(k)})`:'var(--fline)'}"></i>`}};
// sem limite ligado, o widget convida a definir: é por ele que se chega à tela
const wSemL=s=>s==='p'?wMeio('edu',wIc('dial','grn'),'Limite da semana','Definir'):wa('edu',wt('Limite da semana',1)+'<b class="wv">Definir</b><small>Quanto dá para gastar por semana, pela sua renda e suas contas</small>');
const wEm=()=>{const td=today(),{l,v}=emContas(),T=F=>sum(F||[],o=>o.v),L=[...l.map(x=>({n:x.t.desc,F:x.F,v:v(x),f:T(x.F),N:x.F?emNum(x.t):0})),...Object.values(emD().c||{}).map(x=>({n:x.t,F:emFol(x,td),v:x.v,N:0})).filter(x=>x.F.length).map(x=>({...x,f:T(x.F)}))].sort((a,b)=>b.f-a.f);
  return{L,T:sum(L,x=>x.f),M:sum(L,x=>x.v),s:x=>!x.F?'Sem data para acabar':`${x.F.length===1?'Falta 1 parcela':`Faltam ${x.F.length} parcelas`}, até ${mShort(ymOf(x.F.at(-1).d))} ${x.F.at(-1).d.slice(0,4)}`}};
const wMt=()=>{const G=xok()?live('goal'):[];return{G,S:G.length?savedAll():0,T:sum(G,g=>g.target||0)}};
const wSimB=()=>`<span class="wsb">${btn('xsc',ic('card')+'Uma compra')}${btn('xpvs',ic('calc')+'Uma mudança')}</span>`;
const wInv=()=>{const l=iok()?invs():[];return{l,T:sum(l,x=>x.val||0)}};
const WTM={
faturas:{d:'m',p(){const C=live('card');if(!C.length)return WID.faturas[3]();return wMeio('cartoes',wPilha(C.map(c=>inic(cardName(c),bankC(c),1)),3),'Total em faturas',fmt(sum(C,c=>fatV(c).v)),pl(C.length,'cartão','cartões'),'data-t="f"')},
  g(){const C=live('card');if(!C.length)return WID.faturas[3]();const F=C.map(c=>[c,fatV(c)]).sort((a,b)=>a[1].d<b[1].d?-1:1);return wa('cartoes',wt('Total em faturas',1)+`<b class="wv">${fmt(sum(F,x=>x[1].v))}</b>${F.slice(0,5).map(([c,f])=>wLin(inic(cardName(c),bankC(c),1),esc(cardName(c)),`${f.d<today()&&f.v>0?'Venceu':'Vence'} ${dLonga(f.d)}`,fmt(f.v))).join('')}`,'data-t="f"')}},
saldo:{d:'g',p(){const L=live('acc');return wMeio('contas',wPilha(L.map(a=>inic(accName(a),bankC(a),1)),3)||'<span></span>','Saldo em contas',fmt(sum(L,bal)),pl(L.length,'conta','contas'))},
  m(){const L=live('acc'),T=sum(L,bal);return wa('contas',wt('Saldo em contas',1)+`<b class="wv ${T<0&&!hidden?'red':''}">${fmt(T)}</b>${partes(L.map(a=>[Math.max(0,bal(a)),corB(a)]))}<small>${pl(L.length,'conta','contas')}</small>`)}},
agentes:{d:'m',p(){if(!Object.keys(S.tx).length)return'';const T=agL().filter(x=>x.on),x=agRec()[0],ct=s=>s.length>46?s.slice(0,44).trim()+'…':s;if(!x)return btn('view',`<span class="wtp"><span class="pilh">${T.length?agAv(T[0].A.id):agIc()}</span>${ic('r')}</span><small class="desce">Agentes</small><span class="agt">${T.length?'Está tudo calmo':'Monte o seu time'}</span>`,'w wag','data-v="agentes"');
  return btn('xag',`<span class="wtp"><span>${agAv(x.A.id)}</span>${x.novo?'<i class="agn"></i><span class="sr">Não lido</span>':ic('r')}</span><small class="desce">${x.A.n}</small><span class="agt">${esc(ct(agTx(x.r.t)))}</span>`,'w wag',`data-v="${x.A.id}"`)},
  g(){if(!Object.keys(S.tx).length)return'';const R=agRec().slice(0,4);if(R.length<2)return WID.agentes[3]();return`<div class="w">${btn('view',wt('Recados dos agentes',1),'wtb','data-v="agentes"')}<div class="wags">${R.map(x=>btn('xag',`${agAv(x.A.id)}<span class="x"><strong>${x.A.n}</strong><small>${x.r.t}</small></span>${x.novo?'<i class="agn"></i><span class="sr">Não lido</span>':''}`,'',`data-v="${x.A.id}"`)).join('')}</div></div>`}},
vence:{d:'g',p(){const L=wVence(),a=L.filter(o=>o.date<today()).length;return wMeio('lanc',wIc('cal',a?'red':'ora'),'Vencem em 7 dias',fmt(sum(L,o=>o.val)),a?`<span class="red">${pl(a,'atrasada','atrasadas')}</span>`:L.length?pl(L.length,'conta','contas'):'Nada a vencer','data-f="p"')},
  m(){const L=wVence(),o=L[0];return`<div class="w">${btn('view',wt('Vencem em 7 dias',1),'wtb','data-v="lanc" data-f="p"')}<b class="wv">${fmt(sum(L,o=>o.val))}</b>${o?linhaT(o,`<span class="${o.date<today()?'red':''}">${wQuando(o.date)}</span> • ${dm(o.date)}`):'<small>Nada vence nos próximos 7 dias.</small>'}</div>`}},
fluxo:{d:'g',p(){const x=fxMes();return wMeio('fluxo',wIc('troca',x.T<0?'red':'grn'),x.T<0?'Falta no mês':'Sobra no mês',fmt(Math.abs(x.T)),'Prevista')},
  m(){const x=fxMes();return wa('fluxo',wt('Fluxo de caixa • '+mLow(today()),1)+`<b class="wv ${x.T<0&&!hidden?'red':''}">${fmt(Math.abs(x.T))}</b><small>${x.T<0?'Falta prevista no mês':'Sobra prevista no mês'}</small><span class="wduo"><span><small>Entradas</small><strong class="grn">${fmt(x.rp+x.rf)}</strong></span><span><small>Saídas</small><strong>${fmt(x.dp+x.df)}</strong></span></span>`)}},
semana:{d:'m',p(){const x=efLigado()&&efSem(),f=x.resta<0;if(!x?.lim)return wSemL('p');return btn('edt',`<span class="wtp">${wIc('dial',f?'red':'grn')}${ic('r')}</span><small class="desce">${f?'Acima do limite':'Até domingo'}</small><b class="wn">${fmt(Math.abs(x.resta))}</b>${bar(x.g,x.lim,`var(--${efCor(x)})`)}`,'w','data-v="lim"')},
  g(){const x=efLigado()&&efSem(),f=x.resta<0;if(!x?.lim)return wSemL('g');const C=wCat();return btn('edt',wt('Limite da semana',1)+`<b class="wv ${f&&!hidden?'red':''}">${fmt(Math.abs(x.resta))}</b><small>${f?'acima do limite':'para gastar até domingo'}</small>${bar(x.g,x.lim,`var(--${efCor(x)})`)}<span class="w2"><small>Gasto: ${fmt(x.g)}</small><small>Limite: ${fmt(x.lim)}</small></span>${byCat(x.G).slice(0,4).map(([k,v])=>wLin(C.p(k),C.n(k),'',fmt(v))).join('')||'<span class="wv0">Nenhum gasto nesta semana.</span>'}`,'w','data-v="lim"')}},
prev:{d:'g',p(){const P=efPlanoMes(3);if(!P||!Object.keys(S.tx).length)return'';const f=P.L.at(-1),n=P.pior.c<0;return wMeio('prev',wIc('clock',n?'red':'grn'),'Fim de '+mLow(f.m),fmt(f.c),n?`<span class="red">Falta em ${dm(P.pior.d)}</span>`:'Sem faltar')},
  m(){const P=efPlanoMes(3);if(!P||!Object.keys(S.tx).length)return'';const n=P.pior.c<0;return wa('prev',wt('Previsão do saldo',1)+`<span class="wduo">${[P.L[0],P.L.at(-1)].map(x=>`<span><small>Fim de ${mLow(x.m)}</small><strong class="${x.c<0&&!hidden?'red':''}">${fmt(x.c)}</strong></span>`).join('')}</span><small class="${n&&!hidden?'red':''}">${n?`Faltam ${fmt(-P.pior.c)} em ${dm(P.pior.d)}`:'Sem faltar em nenhum dia'}</small>`)}},
resumo:{d:'m',p(){const x=semDados(segDe(today()));return wMeio('semana',wIc('cal','ora'),'A pagar na semana',fmt(x.fp),'Até domingo')},
  g(){const x=semDados(segDe(today()));return wa('semana',wt('Resumo da semana',1)+`<b class="wv">${fmt(x.fp)}</b><small>${x.D.length?'para pagar até domingo':'Nada a pagar até domingo'}</small>${x.D.slice(0,4).map(o=>wLin(sbo(o),ttl(o),wQuando(o.date),fmt(o.val))).join('')}<span class="w2"><small>A receber: ${fmt(x.fr)}</small><small>Já pago: ${fmt(x.jp)}</small></span>`)}},
limite:{d:'m',p(){const L=live('card').filter(c=>c.limit),T=sum(L,c=>c.limit),U=sum(L,usedOf);if(!T)return'';return wa('cartoes',`<span class="wtp">${wIc('dial',U>T?'red':'ora')}${ic('r')}</span><small class="desce">Limite usado</small><b class="wn">${hidden?'••':Math.round(U/T*100)}%</b>${bar(U,T,`var(--${U>T?'red':'ora'})`)}`,'data-t="l"')},
  g(){const L=live('card').filter(c=>c.limit),T=sum(L,c=>c.limit),U=sum(L,usedOf);if(!T)return'';return wa('cartoes',wt('Limite usado',1)+`<b class="wv">${fmt(U)}</b><small>de ${fmt(T)}</small>${L.slice(0,4).map(c=>{const u=usedOf(c);return wLin(inic(cardName(c),bankC(c),1),esc(cardName(c)),'Disponível: '+fmt(c.limit-u),hidden?'••%':Math.round(u/c.limit*100)+'%','',u>c.limit?'red':'')+bar(u,c.limit,`var(--${u>c.limit?'red':'ora'})`)}).join('')}`,'data-t="l"')}},
parc:{d:'p',m(){const I=installments();return wa('cartoes',wt('Parcelamentos',1)+`<b class="wv">${fmt(I.total)}</b><small>${I.list.length?`Falta pagar em ${pl(I.list.length,'compra','compras')}`:'Nenhuma compra parcelada'}</small>${I.list.length?`<small>${fmt(I.months[0][1])} neste mês</small>`:''}`,'data-t="p"')},
  g(){const I=installments();return wa('cartoes',wt('Parcelamentos',1)+`<b class="wv">${fmt(I.total)}</b><small>${I.list.length?'Falta pagar':'Nenhuma compra parcelada'}</small>${I.list.slice(0,4).map(x=>wLin(inic(x.t.desc,hue(x.t.id)),esc(x.t.desc),`${pl(x.n,'parcela','parcelas')} até ${mShort(x.end)} ${x.end.slice(0,4)}`,fmt(x.left))).join('')}`,'data-t="p"')}},
atual:{d:'p',m(){const c=live('card')[0];if(!c)return'';const{m,v,d,dv}=fatV(c);return`<button type="button" class="w" data-a="fat" data-c="${esc(c.id)}" data-m="${m}">${wt(`Fatura ${dv?'fechada':'atual'} • ${esc(cardName(c))}`,1)}<b class="wv">${fmt(v)}</b><small>${d<today()?'Venceu':'Vence'} ${dLonga(d)}</small>${c.limit?bar(usedOf(c),c.limit,corB(c))+`<small>${hidden?'••':Math.round(usedOf(c)/c.limit*100)}% do limite</small>`:''}</button>`},
  g(){const c=live('card')[0];if(!c)return'';const{m,v,d,dv}=fatV(c),L=month(m).filter(o=>o.card===c.id).sort(novos).slice(0,4);return`<div class="w"><button type="button" class="wtb" data-a="fat" data-c="${esc(c.id)}" data-m="${m}">${wt(`Fatura ${dv?'fechada':'atual'} • ${esc(cardName(c))}`,1)}</button><b class="wv">${fmt(v)}</b><small>${d<today()?'Venceu':'Vence'} ${dLonga(d)}</small>${L.map(o=>linhaT(o)).join('')||'<p class="wv0 meio">Nenhuma compra nesta fatura</p>'}</div>`}},
gastos:{d:'m',p(){const D=mesmoDia(),q=D.b>0?Math.round((D.a-D.b)/D.b*100):0;return wMeio('gastos',wIc('bars','grn'),'Gastos do mês',fmt(D.a),D.b>0&&!hidden&&q?`<span class="${q>0?'red':'grn'}">${q>0?'↑':'↓'} ${Math.abs(q)}%</span> sobre ${mShort(addM(ymOf(today()),-1))}`:'Este mês')},
  g(){const m=ymOf(today()),D=mesmoDia(),C=wCat();return wa('gastos',wt('Gastos do dia a dia • este mês',1)+`<b class="wv">${fmt(D.a)}</b>${linhaG(m)||'<span class="wesp"></span>'}${byCat(D.A).slice(0,3).map(([k,v])=>wLin(C.p(k),C.n(k),'',fmt(v))).join('')}`)}},
ult:{d:'g',p(){const o=wUlt(1)[0];return o?wa('lanc',`<span class="wtp">${sbo(o)}${ic('r')}</span><small class="desce">Última transação</small><b class="wn">${o.type==='r'?'+':''}${fmt(Math.abs(o.val))}</b><small class="wcor">${ttl(o)}</small>`,'data-f="tudo"'):wMeio('lanc',wIc('troca','grn'),'Última transação',fmt(0),'Nenhuma ainda','data-f="tudo"')},
  m(){return wUltT(2)}},
cat:{d:'p',m(){const C=wCat();return wa('cats',wt('Gastos por categoria • este mês',1)+`<b class="wv">${fmt(C.T)}</b>${C.b}<span class="wleg">${C.l.slice(0,3).map(([k])=>`<small>${C.p(k)}${C.n(k)}</small>`).join('')||'<small>Nenhum gasto ainda</small>'}</span>`,'data-t="tudo"')},
  g(){const C=wCat();return wa('cats',wt('Gastos por categoria • este mês',1)+`<b class="wv">${fmt(C.T)}</b>${C.b}${C.l.slice(0,5).map(([k,v])=>wLin(C.p(k),C.n(k),'',fmt(v),hidden?'':pctOf(v,C.T))).join('')||'<span class="wv0">Nenhum gasto ainda.</span>'}`,'data-t="tudo"')}},
assin:{d:'p',m(){const A=wAs();return wa('assin',wt('Assinaturas por mês',1)+`<b class="wv">${A.T}</b>${A.L.length?`<span class="wpl">${wPilha(A.av,4)}</span>`:''}<small>${A.px}</small>`)},
  g(){const A=wAs();return wa('assin',wt('Assinaturas por mês',1)+`<b class="wv">${A.T}</b>${A.L.slice(0,5).map((x,i)=>wLin(A.av[i],esc(x.o.desc),`${dCurta(x.o.date)}${x.o.date>=today()?' • '+wQuando(x.o.date).toLowerCase():''}`,fmt(x.o.val))).join('')||'<span class="wv0">Nenhuma assinatura ainda.</span>'}`)}},
inv:{d:'g',p(){const I=wInv();return wMeio('invest',I.l.length?wPilha(I.l.map(x=>inic(x.name,corDe(x))),3):wIc('up','grn'),'Investimentos',fmt(I.T),I.l.length?pl(I.l.length,'investimento','investimentos'):'Nenhum anotado')},
  m(){const I=wInv();return wa('invest',wt('Investimentos',1)+`<b class="wv">${fmt(I.T)}</b>${partes(I.l.map(x=>[x.val||0,`var(--c${corDe(x)})`]))}<small>${I.l.length?pl(I.l.length,'investimento','investimentos'):'Nenhum anotado'}</small>`)}},
empr:{d:'m',p(){const E=wEm();return wMeio('empr',wIc('juro','c1'),'Empréstimos',E.L.length?fmt(E.T):'Adicionar',E.L.length?'Falta pagar':'Nenhum ainda')},
  m(){const E=wEm(),x=E.L[0];return wa('empr',wt('Empréstimos',1)+(x?`<b class="wv">${fmt(E.T)}</b><small>${E.L.length===1?E.s(x):pl(E.L.length,'empréstimo','empréstimos')}</small>${E.L.length===1&&x.N>x.F?.length?bar(x.N-x.F.length,x.N,'var(--focus)'):''}<small>${fmt(E.M)} por mês</small>`:'<b class="wv">Adicionar</b><small>Veja quanto falta e quanto economiza se quitar antes</small>'))},
  g(){const E=wEm();return E.L.length?wa('empr',wt('Empréstimos',1)+`<b class="wv">${fmt(E.T)}</b><small>Falta pagar, ${fmt(E.M)} por mês</small>${E.L.slice(0,4).map(x=>wLin(wIc('juro','c1'),esc(x.n),E.s(x),fmt(x.v))).join('')}`):WTM.empr.m()}},
sim:{d:'p',p(){return wMeio('sim',wIc('calc','c2'),'Simulador','Simular','Compra ou mudança')},
  m(){return`<div class="w">${btn('xsc',wt('Simulador',1),'wtb')}<small>Veja o efeito no seu saldo antes de decidir</small>${wSimB()}</div>`},
  g(){const P=live('card').length?prazos(today()).slice(0,3):[];return`<div class="w">${btn('xsc',wt('Simulador',1),'wtb')}<small>Veja o efeito no seu saldo antes de decidir</small>${wSimB()}${P.length?`<small class="wesq">Comprando hoje, você paga em</small>${P.map(x=>wLin(inic(cardName(x.c),bankC(x.c),1),esc(cardName(x.c)),'',dm(x.d))).join('')}`:''}</div>`}},
metas:{d:'p',p(){const M=wMt();return wMeio('eco',wIc('pig','c4'),'Economizar',M.G.length?fmt(M.S):'Criar meta',M.G.length?(M.T&&!hidden?pctOf(M.S,M.T)+' das metas':pl(M.G.length,'meta','metas')):'Nenhuma ainda')},
  m(){const M=wMt();return wa('eco',wt('Economizar',1)+(M.G.length?`<b class="wv">${fmt(M.S)}</b><small>de ${fmt(M.T)} em ${pl(M.G.length,'meta','metas')}</small>${bar(M.S,M.T,'var(--focus)')}`:'<b class="wv">Criar meta</b><small>Viagem, reserva ou uma compra, com prazo e quanto guardar por mês</small>'))},
  g(){const M=wMt();return M.G.length?wa('eco',wt('Economizar',1)+`<b class="wv">${fmt(M.S)}</b><small>de ${fmt(M.T)}</small>${M.G.slice(0,4).map(g=>{const p=goalPlan(g);return wLin(gEmo(g),esc(g.name),p.left?prz(g):'Alcançada',fmt(p.saved))+bar(p.saved,g.target,`var(--c${corDe(g)})`)}).join('')}`):WTM.metas.m()}}};
// a tela de cada widget, para abrir também direto da galeria
const TEW={faturas:'cartoes',saldo:'contas',agentes:'agentes',vence:'lanc',fluxo:'fluxo',semana:'edu',prev:'prev',resumo:'semana',limite:'cartoes',parc:'cartoes',atual:'cartoes',gastos:'gastos',ult:'lanc',cat:'cats',assin:'assin',inv:'invest',empr:'empr',sim:'sim',metas:'eco'};
const wUlt=n=>{const td=today(),c=ymOf(td);return[addM(c,-1),c].flatMap(m=>items(m).filter(o=>!o.inv&&o.paid)).concat(Object.values(S.tx).filter(t=>t.card&&!t.rep).map(t=>occ(t,t.im)).filter(Boolean)).filter(o=>o.date<=td).sort(novos).slice(0,n)};
const wUltT=n=>`<div class="w">${btn('view',wt('Transações recentes',1),'wtb','data-v="lanc" data-f="tudo"')}${wUlt(n).map(o=>linhaT(o)).join('')||'<p class="wv0 meio">Sem transações recentes</p>'}</div>`;
for(const k in WTM)WTM[k][WTM[k].d]??=()=>WID[k][3]();
const TAMS=[['p','2x2','Pequeno, meia linha'],['m','2x4','Médio, linha inteira'],['g','4x4','Grande, linha inteira']],tamW=k=>['p','m','g'].includes(wid.s?.[k])?wid.s[k]:WTM[k].d,nW=k=>WID[k][0];
// com os dados deste widget ocultos, ele se desenha como se o olho do topo estivesse fechado
function desW(k,s=tamW(k),oc=wid.h?.[k]){const h=hidden;if(!oc||h)return WTM[k][s]();hidden=true;agC=null;try{return WTM[k][s]()}finally{hidden=h;agC=null}}
const clW=s=>s==='p'?' m':s==='g'?' g':'';
let wEd=false;
const ctlW=k=>`<button type="button" class="wx" data-a="xwx" data-id="${k}" aria-label="Remover ${nW(k)}">${ic('x')}</button><button type="button" class="wo" data-a="xwo" data-id="${k}" aria-haspopup="dialog" aria-label="Opções de ${nW(k)}">${ic('pts')}</button>`;
function widsIni(){return`<div class="wids">${widL().filter(widOn).map(k=>[k,desW(k)]).filter(x=>x[1]).map(([k,h])=>`<div class="wc${clW(tamW(k))}" data-w="${k}"><div class="wi" ${wEd?'inert':''}>${h}</div>${wEd?ctlW(k):''}</div>`).join('')}</div>`}
const peW=()=>wEd?btn('wedit',ic('plus')+'Adicionar','btn')+btn('wok','Concluir','btn pri'):btn('wedit',ic('plus')+'Adicionar widgets','btn')+'<small>Segure um widget para mudar o tamanho, o lugar ou remover.</small>';
// entra e sai da edição sem redesenhar a tela, porque o dedo pode já estar segurando um widget
function modoW(on){if(wEd===on)return;wEd=on;document.body.classList.toggle('wed1',on);document.querySelectorAll('#main .wids .wc').forEach(e=>{e.firstElementChild.inert=on;e.querySelectorAll('.wx,.wo').forEach(b=>b.remove());if(on)e.insertAdjacentHTML('beforeend',ctlW(e.dataset.w))});const p=document.querySelector('.wmais');if(p)p.innerHTML=peW()}
const salvaWid=w=>{wid={...wid,...w};guarda('quadros',JSON.stringify(wid));if(view==='inicio')render()};
Object.assign(P,{up2:'<path d="m6 15 6-6 6 6"/>',pts:'<path d="M5 12h.01M12 12h.01M19 12h.01"/>',lixo:'<path d="M4 7h16M9 7V4.500h6V7M6 7l1 13h10l1-13M10 11v5.500M14 11v5.500"/>'});
/* o menu que aparece ao segurar */
const wmn=document.createElement('dialog');wmn.id='wmn';document.body.append(wmn);let wmK='';
wmn.addEventListener('click',e=>{if(e.target===wmn)wmn.close()});
function menuW(k,x,y){
  if(!WTM[k]||wmn.open)return;wmK=k;const oc=!!wid.h?.[k],V=[...document.querySelectorAll('#main .wids .wc')].map(e=>e.dataset.w),i=V.indexOf(k);
  wmn.setAttribute('aria-label','Opções de '+nW(k));
  wmn.innerHTML=btn('wmh',ic(oc||hidden?'eye':'eyeo')+(oc?'Mostrar dados':'Ocultar dados'),'',hidden?'disabled':'')+(wEd?`<div class="wmv">${btn('wmv',ic('up2')+'Subir','',`data-v="-1" ${i>0?'':'disabled'}`)}${btn('wmv',ic('d')+'Descer','',`data-v="1" ${i<V.length-1?'':'disabled'}`)}</div>`:btn('wme',ic('pen')+'Editar widgets'))+btn('wmr',ic('lixo')+'Remover','red')+`<div class="wmt" role="group" aria-label="Tamanho">${TAMS.map(([s,t,a])=>btn('wms',t,'',`data-v="${s}" aria-pressed="${s===tamW(k)}" aria-label="${t}. ${a}"`)).join('')}</div>`;
  wmn.showModal();const r=wmn.getBoundingClientRect(),li=(v,t,n)=>Math.max(12,Math.min(v,t-n-12));wmn.style.left=li(x-r.width/2,innerWidth,r.width)+'px';wmn.style.top=li(y-r.height/3,innerHeight,r.height)+'px';trilha()}
const ordemW=V=>{const o=widL();let i=0;return o.map(k=>V.includes(k)?V[i++]:k)};
/* segurar abre o menu; continuar segurando e mover arrasta. Na edição, segurar um instante já arrasta. */
let sg0=null,comeu=false;
const soltaW=()=>{if(!sg0)return;clearTimeout(sg0.t);cancelAnimationFrame(sg0.r);sg0.e.classList.remove('wpg','wdr');sg0.e.style.transform='';const d=sg0.d;sg0=null;if(d)salvaWid({o:ordemW([...document.querySelectorAll('#main .wids .wc')].map(e=>e.dataset.w))})};
document.addEventListener('pointerdown',e=>{comeu=false;if(sg0)return soltaW();const c=e.target.closest?.('#main .wids .wc');if(!c||e.button||!e.isPrimary||e.target.closest('.wx,.wo')||view!=='inicio')return;
  const m=e.pointerType==='mouse';sg0={e:c,m,x:e.clientX,y:e.clientY,cx:e.clientX,cy:e.clientY};
  if(m&&wEd)return;
  sg0.t=setTimeout(()=>{if(!sg0)return;sg0.ok=comeu=true;navigator.vibrate?.(wEd?8:18);if(wEd)pegaW();else{c.classList.add('wpg');menuW(c.dataset.w,sg0.x,sg0.y)}},wEd?170:430)},true);
function pegaW(){const g=sg0;if(!g||g.d)return;if(wmn.open)wmn.close();modoW(true);comeu=true;g.d=true;g.e.classList.remove('wpg');g.e.classList.add('wdr');g.ol=g.e.offsetLeft;g.ot=g.e.offsetTop;g.sy=scrollY;g.px=g.cx;g.py=g.cy;
  const roda=()=>{if(sg0!==g)return;const v=g.cy<120?-9:g.cy>innerHeight-170?9:0;if(v){const a=scrollY;scrollBy(0,v);if(scrollY!==a)levaW()}g.r=requestAnimationFrame(roda)};roda()}
function levaW(){const g=sg0,e=g.e,P0=e.parentElement,R=P0.getBoundingClientRect(),px=g.cx-R.left,py=g.cy-R.top;
  const poe=()=>e.style.transform=`translate(${g.ol+g.cx-g.px-e.offsetLeft}px,${g.ot+g.cy-g.py+scrollY-g.sy-e.offsetTop}px) scale(1.03)`;
  const alvo=[...P0.children].find(c=>c!==e&&px>=c.offsetLeft&&px<=c.offsetLeft+c.offsetWidth&&py>=c.offsetTop&&py<=c.offsetTop+c.offsetHeight);
  if(!alvo)g.ult=null;else if(alvo!==g.ult){g.ult=alvo;const L=[...P0.children],i=L.indexOf(e),j=L.indexOf(alvo),O=L.map(c=>[c,c.offsetLeft,c.offsetTop]);
    // quem está na mão nunca sai do lugar no documento: os outros é que passam por ele
    if(j>i)L.slice(i+1,j+1).forEach(c=>P0.insertBefore(c,e));else{let r=e;for(const c of L.slice(j,i).reverse()){r.after(c);r=e}}
    if(!matchMedia('(prefers-reduced-motion:reduce)').matches)for(const[c,x,y]of O)if(c!==e&&(x!==c.offsetLeft||y!==c.offsetTop))c.animate([{translate:`${x-c.offsetLeft}px ${y-c.offsetTop}px`},{translate:'0 0'}],{duration:190,easing:'cubic-bezier(.2,.8,.3,1)'})}
  poe()}
document.addEventListener('pointermove',e=>{const g=sg0;if(!g||!e.isPrimary)return;g.cx=e.clientX;g.cy=e.clientY;const d=Math.hypot(g.cx-g.x,g.cy-g.y);
  if(!g.d){if(g.ok){if(d>14)pegaW()}else if(d>8){if(g.m&&wEd)pegaW();else return soltaW()}}
  if(sg0?.d)levaW()});
document.addEventListener('pointerup',()=>soltaW());document.addEventListener('pointercancel',()=>soltaW());
document.addEventListener('touchmove',e=>{if(sg0?.ok&&e.cancelable)e.preventDefault()},{passive:false});
document.addEventListener('click',e=>{if(comeu){comeu=false;e.preventDefault();e.stopImmediatePropagation();return}
  if(wEd&&!e.target.closest('[data-a]')){const c=e.target.closest('#main .wids .wc');if(c)menuW(c.dataset.w,e.clientX,e.clientY)}},true);
// botão direito no computador, ou a tecla de menu; no celular o segurar já cuidou disso
document.addEventListener('contextmenu',e=>{const c=e.target.closest?.('#main .wids .wc');if(!c)return;e.preventDefault();if(sg0&&!sg0.m||wmn.open)return;const r=c.getBoundingClientRect();menuW(c.dataset.w,e.clientX||r.left+r.width/2,e.clientY||r.top+40)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&wEd&&!document.querySelector('dialog[open]'))modoW(false)});
/* a galeria: só o que não está no Início, com uma amostra de cada tamanho */
function galeria(){
  const F=widL().filter(k=>!widOn(k));
  janela('Adicionar widgets',F.length?`<label class="bsc">${ic('find')}<span class="sr">Buscar widget</span><input id="wq" type="search" autocomplete="off" placeholder="Buscar widget"></label><div class="wgal">${F.map(k=>{const A=TAMS.map(([s,t])=>[s,t,desW(k,s,0)]);return`<section data-n="${k}"><div class="wgt"><h3>${nW(k)}</h3>${btn('view','Abrir tela','lk',`data-v="${TEW[k]}" aria-label="Abrir ${nW(k)}"`)}</div>${A.every(a=>a[2])?`<div class="wids">${A.map(([s,t,h])=>`<div class="wc${clW(s)}"><div class="wi" inert>${h}</div>${btn('xwa','Adicionar','btn',`data-id="${k}" data-v="${s}" aria-label="Adicionar ${nW(k)}, tamanho ${t}"`)}</div>`).join('')}</div>`:'<p class="cap">Ainda não há dados para mostrar aqui.</p>'}</section>`}).join('')}</div>`:`<div class="wtd">${ic('okc')}<p>Todos os widgets já estão no Início. Ao remover um, ele volta para cá.</p></div>`);
  $('mais').className='tl'}
const AW={wedit:galeria,xsc(){smT='c';abreTela('sim')},wok(){modoW(false)},
  xwa(d){const k=d.id;if(!WTM[k])return;const h={...wid.h},s={...wid.s,[k]:d.v};delete h[k];$('mais').close();wid={...wid,o:[...widL().filter(x=>x!==k),k],x:{...wid.x,[k]:true},s,h};guarda('quadros',JSON.stringify(wid));if(view!=='inicio'){view='inicio';go()}else render();
    const e=document.querySelector(`#main .wids [data-w="${k}"]`);e?.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});e?.classList.add('wnv');toast(nW(k)+' entrou no Início.')},
  xwx(d){tiraW(d.id)},xwo(d){const r=document.querySelector(`#main .wids [data-w="${d.id}"] .wo`).getBoundingClientRect();menuW(d.id,r.left,r.top)},
  wmh(){const h={...wid.h};if(h[wmK])delete h[wmK];else h[wmK]=1;wmn.close();salvaWid({h})},wme(){wmn.close();modoW(true)},wmr(){wmn.close();tiraW(wmK)},
  wms(d){wmn.close();salvaWid({s:{...wid.s,[wmK]:d.v}})},
  wmv(d){const V=[...document.querySelectorAll('#main .wids .wc')].map(e=>e.dataset.w),i=V.indexOf(wmK),j=i+ +d.v;wmn.close();if(i<0||!V[j])return;[V[i],V[j]]=[V[j],V[i]];salvaWid({o:ordemW(V)});document.querySelector(`#main .wids [data-w="${wmK}"] .wo`)?.focus()}};
function tiraW(k){if(!WTM[k])return;salvaWid({o:widL(),x:{...wid.x,[k]:false}});toast(nW(k)+' saiu do Início. Está em Adicionar widgets.')}
V.inicio=()=>{const novo=!Object.keys(S.tx).length;return abasIni()+sauda()+vozFeito()+(novo?steps(live('acc'),live('card')):'')+widsIni()+`<div class="wmais">${peW()}</div>`};


/* ---------- Lançamentos: do mais novo para o mais antigo, por dia ---------- */
const fil0=()=>({p:'m',de:'',ate:'',a:[],c:[],o:'rec'}),RNG={hj:['Hoje',0,0],on:['Ontem',1,1],d7:['Últimos 7 dias',6,0],d15:['Últimos 15 dias',14,0],m6:['Últimos 6 meses'],px:['Personalizado']};
let fil=fil0(),fd=null,fdM=false,anoP=0;
const nFil=()=>(flt!=='tudo')+(fil.p!=='m')+fil.a.length+fil.c.length+(fil.o!=='rec'),dCurta=d=>`${+d.slice(8)} de ${mShort(d)}`;
// de e até, quando o período não é um mês nem um ano inteiro
const faixaF=f=>{const t=today();if(f.p==='m6')return[addD(dateIn(addM(ymOf(t),-6),+t.slice(8)),1),t];if(f.p==='px')return[f.de,f.ate].sort();const r=RNG[f.p];return r?[addD(t,-r[1]),addD(t,-r[2])]:null};
const perTxt=f=>f.p==='m'?f.mode==='y'?f.ym.slice(0,4):mY(f.ym):f.p==='px'?faixaF(f).map(dmy).join(' a '):RNG[f.p][0];
function entreDatas(a,z){ // cada lançamento pela própria data, compras do cartão incluídas
  const out=[];for(const t of Object.values(S.tx)){const b=ymOf(t.date);if(!t.rep){if(t.date>=a&&t.date<=z)out.push(occ(t,t.card?t.im:b));continue}
    for(let i=Math.max(0,num(ymOf(a))-num(b)-1);i<=num(ymOf(z))-num(b)+1;i++){const o=occ(t,addM(t.card?t.im:b,i));if(o&&o.date>=a&&o.date<=z)out.push(o)}}
  return out.filter(Boolean)}
const filAt=()=>({...fil,t:flt,ym,mode:isY()?'y':'m'});
function filtra(f){
  const k=plainTxt(q.trim()),R=faixaF(f),ms=f.mode==='y'?[...Array(12).keys()].map(i=>f.ym.slice(0,4)+'-'+p2(i+1)):[f.ym],acha=o=>!k||plainTxt(o.desc+' '+(o.inv?'':catShow(o))+' '+(o.note||'')+' '+plain(Math.abs(o.val))+' '+fmtN(Math.abs(o.val))).includes(k);
  // com período solto, busca, categoria ou cartão escolhido, as compras aparecem uma a uma no lugar da fatura, para nada contar duas vezes
  const um=k||f.c.length||f.t==='c'||f.a.some(i=>S.card[i]);let l=f.t==='p'?pend(R?ymOf(R[1]):ms.at(-1)).filter(o=>!R||o.date>=R[0]&&o.date<=R[1]):R?entreDatas(...R):ms.flatMap(m=>um?month(m):items(m));
  if(f.t==='c')l=l.filter(o=>o.card);else if(/^[rdt]$/.test(f.t))l=l.filter(o=>o.type===f.t);
  if(f.a.length)l=l.filter(o=>f.a.some(a=>o.inv?o.id===a||invDe(o.id,o.m,a)>0:(o.card||o.acc)===a||o.to===a));
  if(f.c.length)l=l.filter(o=>!o.inv&&o.type!=='t'&&f.c.includes(catDe(o)));
  return l.filter(acha)}
const diaN=d=>{const t=today(),n=days(d,t);return n===0?'Hoje':n===1?'Ontem':n>1&&n<=7?SEM[diaSem(d)]+(/^(S.b|Dom)/.test(SEM[diaSem(d)])?'':'-feira'):dCurta(d)+(d.slice(0,4)===t.slice(0,4)?'':' de '+d.slice(0,4))};
function linhaA(o){
  const c=o.inv?S.card[o.id]:S.card[o.card],a=c||S.acc[o.acc],ab=!o.paid&&!o.card,at=ab&&o.date<today(),v=o.type==='t'?0:o.type==='r'?o.val:-o.val;
  return`<div class="ro at"><button type="button" class="nm x" data-a="${o.inv?'fat':'xdet'}" ${dat(o)}><span class="sbb">${sbo(o)}${a?inic(c?cardName(c):accName(a),bankC(a),1):''}</span><span class="x"><strong>${ttl(o)}</strong><small>${dCurta(o.date)} • ${esc(o.inv?'Fatura do cartão':o.type==='t'?'Transferência':catShow(o))}</small><small>${esc(o.inv?cardName(c):onde(o))}${ab?` • <span class="${at?'red':'ora'}">${at?'Atrasado':o.type==='r'?'A receber':'Em aberto'}</span>`:''}${o.inv&&o.pago&&!o.paid?', já pagou '+fmt(o.pago):''}${o.oc?' • fora do somatório':''}</small></span></button><span class="vla"><b class="${v>0?'grn':v<0?'red':''}">${o.est?'≈ ':''}${o.type==='t'?fmt(o.val):signed(v)}</b>${ab?btn('pay',o.type==='r'?'Receber':o.type==='t'?'Feita':'Pagar','pgb',`${dat(o)} aria-pressed="false" aria-label="${o.type==='r'?'Marcar como recebido':'Marcar como pago'}: ${esc(o.desc)}"`):''}</span></div>`}
const diasA=x=>{let d='',h='';for(const o of x){if(o.date!==d){d=o.date;h+=`<h2 class="dia">${diaN(d)}</h2>`}h+=linhaA(o)}return h};
function lista(){
  const k=q.trim(),f=filAt(),l=filtra(f),td=today(),E=sum(l,o=>o.type==='r'&&!o.oc?o.val:0),D=sum(l,o=>o.type==='d'&&!o.oc?o.val:0),tem=k||nFil(),cedo=(a,b)=>a.date<b.date?-1:a.date>b.date?1:0;
  const topo=`<p class="atr">${pl(l.length,'resultado','resultados')} ${f.p==='m'?'em '+(isY()?ym.slice(0,4):mLow(ym)):'• '+perTxt(f)}</p><div class="att"><div><i class="grn">${ic('entra')}</i><span><small>Total entradas</small><b>${fmt(E)}</b></span></div><div><i class="red">${ic('sai')}</i><span><small>Total saídas</small><b>${fmt(D)}</b></span></div></div>`;
  if(!l.length)return topo+vaz(k?'find':'list',tem?'Nada encontrado com esse filtro.':'Nenhum lançamento neste período.',tem?btn('filx','Limpar filtros','btn'):btn('new','Novo lançamento','btn pri'));
  const fimL=n=>n>200&&!k?'<p class="cap">Mostrando os 200 primeiros. Use a busca ou os filtros para achar os outros.</p>':'',c2=x=>x.length>200&&!k?x.slice(0,200):x;
  if(f.o==='mai'||f.o==='men')return topo+'<h2 class="dia">'+(f.o==='mai'?'Do maior para o menor':'Do menor para o maior')+'</h2>'+c2(l.sort((a,b)=>(Math.abs(b.val)-Math.abs(a.val))*(f.o==='mai'?1:-1))).map(linhaA).join('')+fimL(l.length);
  if(flt==='p'||f.o==='ant')return topo+diasA(c2(l.sort(cedo)))+fimL(l.length);
  const F=l.filter(o=>o.date>td).sort(cedo),A=l.filter(o=>o.date<=td).sort(novos);
  return topo+(F.length?A.length?`<details class="prox" data-k="prox"><summary><strong>Próximos</strong><span>${pl(F.length,'lançamento','lançamentos')}</span>${ic('d','cv1')}</summary>${diasA(F)}</details>`:diasA(F):'')+diasA(c2(A))+fimL(A.length)}
V.lanc=()=>`<h2 class="tit">Lançamentos</h2><label class="bsc">${ic('find')}<span class="sr">Buscar por descrição, categoria ou valor</span><input id="q" type="search" autocomplete="off" placeholder="Buscar" value="${esc(q)}"></label>
  <div class="qab">${btn('fili',ic('filt')+'Filtros'+(nFil()?` (${nFil()})`:''),nFil()?'lig':'','aria-haspopup="dialog"')}${[['r','Entradas'],['d','Saídas'],['p','Em aberto'],['c','No cartão'],['t','Transferências']].map(([k,t])=>btn('flta',t,'',`data-v="${k}" aria-pressed="${flt===k}"`)).join('')}</div>
  ${semCat().length?btn('cls',`<span class="sb0">${ic('tag')}</span><span class="x"><strong>Classificar ${semCat().length} sem categoria</strong><small>Junta os parecidos em uma lista só</small></span>${ic('r')}`,'k avl'):''}<div id="list">${lista()}</div>`;
// o rascunho fd só vale ao tocar em Mostrar
const icCat=c=>ICAT[c.id]?`<span style="color:var(--c${corOf(c.id)})">${ic(ICAT[c.id])}</span>`:`<span aria-hidden="true">${esc(emoOf(c.id))}</span>`;
function filtros(){
  const d=$('mais'),ja=d.open&&$('fdl'),y=ja?$('fdl').scrollTop:0,foco=ja&&document.activeElement?.dataset?.k,cur=ymOf(today()),pas=addM(cur,-1),A=(k,on,t,x='')=>btn('xfd',t,'',`data-k="${k}" aria-pressed="${!!on}" ${x}`);
  const mes=(m,o='m')=>fd.p==='m'&&fd.mode===o&&(o==='y'?fd.ym.slice(0,4)===m.slice(0,4):fd.ym===m),ano=addM(cur,-12),sec=(t,h,c='fdc')=>`<section class="fds"><h3>${t}</h3><div class="${c}">${h}</div></section>`;
  const C=[...cats('d'),...cats('r')],vis=fdM?C:C.slice(0,9),extra=fd.c.filter(i=>!vis.some(c=>c.id===i)),nomeC=i=>i==='-'?'Sem categoria':allCats()[i]?.name||'';
  const sel=[...(fd.p!=='m'||fd.mode==='y'||fd.ym!==cur?[['p:z',perTxt(fd)]]:[]),...(fd.t!=='tudo'?[['t:'+fd.t,FLT.find(x=>x[0]===fd.t)[1]]]:[]),...fd.a.map(i=>['a:'+i,S.acc[i]?accName(S.acc[i]):S.card[i]?.name||'']),...fd.c.map(i=>['c:'+i,nomeC(i)]),...(fd.o!=='rec'?[['o:rec',{ant:'Mais antigos',mai:'Maior valor',men:'Menor valor'}[fd.o]]]:[])];
  const marca1=(i,n,x)=>btn('xfd',`${inic(n,bankC(x),1)}<span class="x">${esc(n)}${S.card[i]&&cardEnd(x)?' - final '+cardEnd(x):''}</span><i class="cx">${ic('ok')}</i>`,'fdk',`role="checkbox" data-k="a:${esc(i)}" aria-checked="${fd.a.includes(i)}"`),n=filtra(fd).length;
  const h=`<h2 id="mst" class="sr">Filtros</h2><div class="fdt">${btn('xmais',ic('x'),'ib','aria-label="Fechar"')}</div><div id="fdl"><p class="tit" aria-hidden="true">Filtros</p>
  ${sel.length?sec('Selecionado',sel.map(([k,t])=>btn('xfd',esc(t)+ic('x'),'tira',`data-k="${esc(k)}" data-s="1" aria-label="Tirar ${esc(t)}"`)).join('')):''}
  ${sec('Período',A('p:hj',fd.p==='hj','Hoje')+A('p:on',fd.p==='on','Ontem')+A('p:d7',fd.p==='d7','Últimos 7 dias')+A('p:d15',fd.p==='d15','Últimos 15 dias')+A('m:'+cur,mes(cur),'Mês atual')+A('m:'+pas,mes(pas),'Mês passado')+A('p:m6',fd.p==='m6','Últimos 6 meses')+A('y:'+cur,mes(cur,'y'),'Este ano')+A('y:'+ano,mes(ano,'y'),'Ano passado')+A('p:px',fd.p==='px',ic('cal')+'Personalizado'))}
  ${fd.p==='px'?`<div class="f2 fpx"><label>De<input type="date" id="fxde" value="${fd.de}"></label><label>Até<input type="date" id="fxate" value="${fd.ate}"></label></div>`:''}
  ${sec('Tipo',FLT.filter(x=>x[0]!=='tudo').map(([k,t])=>A('t:'+k,fd.t===k,t)).join(''))}
  ${live('acc').length?sec('Contas',live('acc').map(a=>marca1(a.id,accName(a),a)).join(''),'fdb'):''}${live('card').length?sec('Cartões',live('card').map(c=>marca1(c.id,cardName(c),c)).join(''),'fdb'):''}
  ${sec('Categoria',[...vis,...C.filter(c=>extra.includes(c.id))].map(c=>A('c:'+esc(c.id),fd.c.includes(c.id),icCat(c)+esc(c.name))).join('')+(fdM?A('c:-',fd.c.includes('-'),'Sem categoria'):'')+(fdM?'':btn('xfmais','Mostrar mais'+ic('r'),'fdv')))}
  ${sec('Ordenar por',[['rec','Mais recentes'],['ant','Mais antigos'],['mai','Maior valor'],['men','Menor valor']].map(([k,t])=>A('o:'+k,fd.o===k,t)).join(''))}</div>
  <div class="fdf">${btn('xfapl',n?`Mostrar ${pl(n,'resultado','resultados')}`:'Nenhum resultado','btn cla')}${btn('xflim','Limpar tudo','lk')}</div>`;
  d.className='tl fdx';d.innerHTML=h;if(!d.open)d.showModal();$('fdl').scrollTop=y;if(foco)d.querySelector(`[data-k="${CSS.escape(foco)}"]:not(.tira)`)?.focus({preventScroll:true})}
function fdToca(k,tirar){
  const i=k.indexOf(':'),g=k.slice(0,i),v=k.slice(i+1),alt=(l,x)=>l.includes(x)?l.filter(y=>y!==x):[...l,x],cur=ymOf(today());
  if(g==='p'){if(v==='z'||tirar)Object.assign(fd,{p:'m',ym:cur,mode:'m'});else{fd.p=v;if(v==='px'&&!fd.de)Object.assign(fd,{de:cur+'-01',ate:today()})}}
  else if(g==='m'||g==='y')Object.assign(fd,{p:'m',ym:v,mode:g});else if(g==='t')fd.t=fd.t===v?'tudo':v;else if(g==='o')fd.o=v;else fd[g]=alt(fd[g],v);
  filtros()}
function escolheMes(){
  janela('Período',`<div class="mpk"><div>${btn('lyr',ic('l'),'ib',`data-v="-1" aria-label="${anoP-1}"`)}<strong>${anoP}</strong>${btn('lyr',ic('r'),'ib',`data-v="1" aria-label="${anoP+1}"`)}</div><div class="gm">${MES.map((x,i)=>{const m=anoP+'-'+p2(i+1);return btn('lmok',x.slice(0,3),'',`data-m="${m}" aria-label="${x} de ${anoP}" aria-pressed="${m===ym&&!isY()&&(fil.p==='m'||view==='cats')}"`)}).join('')}</div>${btn('lmok','Ano de '+anoP+' inteiro','btn',`data-m="${anoP}-${ym.slice(5)}" data-v="y"`)}</div>`)}

/* ---------- Cartões: Faturas, Parcelas e Limites ---------- */
let abaC='f',soC='',mesP='';
/* Compra no cartão que é parcela (3/10 no nome), mas entrou avulsa: as próximas não existem em lugar nenhum. */
const nomP=t=>soLetra(nomeParc(t.desc)),numP=t=>t.lbl&&/^\d+\/\d+$/.test(t.lbl)?t.lbl:parcDe(t.desc);
function parcDaqui(t,a,of){ // vira parcelada a partir desta, parando antes da primeira parcela que já existe
  const nm=nomP(t),ja=m=>Object.values(S.tx).some(x=>{if(x.id===t.id||x.card!==t.card||x.rep==='m'||nomP(x)!==nm)return false;const o=occ(x,m,1);return!!o&&perto(o.val,t.val)});
  let n=1;while(a+n<=of&&!ja(addM(t.im,n)))n++;const{lbl,paid,...r}=t;return{...r,desc:nomeParc(t.desc)||t.desc,rep:'p',of,k0:a,n,ov:{}}}
function parcSoltas(){const cur=ymOf(today()),Q={};for(const t of Object.values(S.tx)){if(t.type!=='d'||!t.card||t.rep||!(t.val>0)||!S.card[t.card]||S.card[t.card].off)continue;const k=numP(t);if(!k)continue;const[a,of]=k.split('/').map(Number);if(a>=of)continue;const g=t.card+'|'+nomP(t)+'|'+of+'|'+Math.round(t.val/300);if(!Q[g]||Q[g].t.im<t.im)Q[g]={t,a,of}}
  return Object.values(Q).filter(({t,a,of})=>addM(t.im,of-a)>=cur&&t.im>=addM(cur,-3)&&parcDaqui(t,a,of).n>1).sort((x,y)=>y.t.val-x.t.val)}
const soltasH=l=>l.length?`<section class="sec slt"><div class="sh"><div><h2>${l.length===1?'Uma compra parcelada sem as próximas':l.length+' compras parceladas sem as próximas'}</h2><p>${l.length===1?'Ela entrou como compra avulsa':'Elas entraram como compras avulsas'}, então o que falta não aparece nas faturas nem na previsão.</p></div></div>${l.map(({t,a,of})=>`<div class="ro">${sbo(t)}<span class="x"><strong>${esc(nomeParc(t.desc)||t.desc)}</strong><small>${a} de ${of} • faltam ${of-a} de ${fmt(t.val)}</small></span>${btn('xpl','Lançar','pgb',`data-id="${esc(t.id)}" aria-label="Lançar as próximas de ${esc(t.desc)}"`)}</div>`).join('')}${l.length>1?largo('xpl','Lançar todas','data-id=""'):''}</section>`:'';
// rosca do limite: duas pontas arredondadas com um respiro entre elas
function rosca(p){const g=2.600,u=Math.min(1,Math.max(0,p))*100,arco=(a,z,c)=>`<circle class="${c}" cx="60" cy="60" r="50" pathLength="100" stroke-dasharray="${Math.max(.01,z-a).toFixed(2)} 200" stroke-dashoffset="${(-a).toFixed(2)}"/>`;
  const h=hidden||u<=0?arco(0,100,'r0'):u>=100?arco(0,100,'r1'):u<2*g+.5||u>99.500-2*g?arco(0,100,'r0')+arco(g,Math.max(g+.01,u-g),'r1'):arco(u+g,100-g,'r0')+arco(g,u-g,'r1');
  return`<div class="ros ${p>1?'pas':''}"><svg viewBox="0 0 120 120" aria-hidden="true">${h}</svg><p><b>${hidden?'••':p>0&&p<.01?'&lt;1':Math.round(p*100)}%</b><small>Utilizado</small></p></div>`}
const sitF=(c,m)=>{const t=invTotal(c.id,m),a=invMonth(today(),c);return invPaid(c.id,m)?['Paga','grn']:t>0&&dueDate(c,m)<today()?['Vencida','red']:m>a?['Futura','mut']:m===a?['Aberta','ora']:t?['Fechada','ora']:['Sem compras','mut']};
function barrasM(M,sel,nome,ac='mon'){ // [mês, valor]; sel: o mês escolhido, ou nada quando não dá para tocar
  const mx=Math.max(1,...M.map(x=>x[1])),h=([m,v])=>`<i style="--h:${hidden?50:Math.max(0,v)/mx*100}%"></i><span>${mShort(m).toUpperCase()}/${m.slice(2,4)}</span>`;
  return`<div class="bms rol" role="group" aria-label="${nome}">${M.map(x=>sel?btn(ac,h(x),'',`data-m="${x[0]}" aria-pressed="${x[0]===sel}" aria-label="${mY(x[0])}, ${fmt(x[1])}"`):`<div role="img" aria-label="${mY(x[0])}, ${fmt(x[1])}">${h(x)}</div>`).join('')}</div>`}
V.cartoes=()=>{
  const cs=live('card'),td=today();if(!cs.length)return`<section class="sec">${vaz('card','Nenhum cartão ainda. Com os dias de fechamento e vencimento, cada compra cai sozinha na fatura certa.',btn('card','Cadastrar cartão','btn pri'))}</section>`;
  if(soC&&!cs.some(c=>c.id===soC))soC='';const L=soC?cs.filter(c=>c.id===soC):cs;
  const abas=`<div class="tri" role="group" aria-label="Ver">${[['f','Faturas'],['p','Parcelas'],['l','Limites']].map(([k,t])=>btn('abac',t,'',`data-v="${k}" aria-pressed="${abaC===k}"`)).join('')}</div>`;
  const quais=cs.length>1?`<div class="qab">${btn('soc',ic('card')+'Todos os cartões','',`data-v="" aria-pressed="${!soC}"`)}${cs.map(c=>btn('soc',inic(cardName(c),bankC(c),1)+(cardEnd(c)?'•••• '+cardEnd(c):esc(cardName(c))),'',`data-v="${esc(c.id)}" aria-pressed="${soC===c.id}" aria-label="${esc(c.name)}"`)).join('')}</div>`:'';
  const novo=`<div class="wmais">${btn('card',ic('plus')+'Novo cartão','btn')}</div>`,topo=(t,v,s='')=>`<div class="gde"><span>${t}</span><b style="--n:${ems(fmt(v))}">${fmt(v)}</b>${s?`<small>${s}</small>`:''}</div>`;
  const lim=c=>{const u=usedOf(c);return c.limit?`<span class="clm"><small>Limite</small>${bar(u,c.limit,u>c.limit?'var(--red)':`${corB(c)}`)}<span class="w2"><small>Usado: ${fmt(u)}</small><small>Total: ${fmt(c.limit)}</small></span></span>`:'<span class="clm"><small>Sem limite cadastrado</small></span>'};
  const cab=c=>`<span class="cct">${inic(cardName(c),bankC(c),1)}<strong class="x">${esc(cardName(c))}${fim4(c)}</strong>${ic('r')}</span>`;
  if(abaC==='p'){
    const I=installments(),l=I.list.filter(x=>soC?x.t.card===soC:1),SO=parcSoltas().filter(x=>!soC||x.t.card===soC),M=I.months.map(([m])=>[m,0]),g=Object.fromEntries(M.map((x,i)=>[x[0],i])),cur=ymOf(td);const mesX=g[mesP]===undefined;if(mesX)mesP=cur;
    const conta=()=>{M.forEach(x=>x[1]=0);return l.map(({t,left,end})=>{let pagas=(t.k0||1)-1,pago=pagas*t.val,doMes=0;for(let i=0;i<t.n;i++){const o=occ(t,addM(t.card?t.im:ymOf(t.date),i));if(!o)continue;if(o.paid){pagas++;pago+=o.val;continue}const k=g[o.m<cur?cur:o.m];if(k!==undefined)M[k][1]+=o.val;if((o.m<cur?cur:o.m)===mesP)doMes+=o.val}return{t,left,end,pagas,pago,doMes,tot:t.of||t.n}})};
    let P=conta();if(mesX&&!M[0][1]){const x=M.find(x=>x[1]);if(x){mesP=x[0];P=conta()}} // tudo pago neste mês: abre no próximo que tem parcela
    while(M.length>6&&!M.at(-1)[1]&&M.at(-1)[0]!==mesP)M.pop();
    return abas+topo('Comprometido em '+mLow(mesP),M[g[mesP]][1],`Restam ${fmt(sum(l,x=>x.left))} no total`)+(l.length?barrasM(M,mesP,'Parcelas por mês','xmes'):'')+quais+soltasH(SO)+P.sort((a,b)=>!!b.doMes-!!a.doMes||(a.end<b.end?1:a.end>b.end?-1:b.left-a.left)).map(({t,left,end,pagas,pago,tot})=>{const c=S.card[t.card],a=c||S.acc[t.acc],m=t.card?t.im:ymOf(t.date);return btn('xdet',`<span class="pcl"><span class="sbb">${sbo(t)}${a?inic(c?cardName(c):accName(a),bankC(a),1):''}</span><span class="x"><strong>${esc(t.desc)}</strong><small>${pagas} de ${tot} pagas</small></span><b>${fmt(t.val)}</b></span>${bar(pago,pago+left,'var(--ink)')}<span class="w2"><small>Pago: ${fmt(pago)}</small><small>Falta: ${fmt(left)}</small></span><small class="clm">Última parcela em ${mLow(end)} de ${end.slice(0,4)}</small>`,'sec ccb pcc',`data-id="${esc(t.id)}" data-m="${m}"`)}).join('')+(l.length||SO.length?'':`<section class="sec">${vaz('card','Nenhuma compra marcada como parcelada aqui. Se ela está lançada, abra a compra na fatura e toque em “É uma compra parcelada?”.',soC?btn('fat','Abrir a fatura','btn',`data-c="${esc(soC)}" data-m="${fatV(S.card[soC]).m}"`):'')}</section>`)}
  if(abaC==='l'){
    const C=cs.filter(c=>c.limit),T=sum(C,c=>c.limit),U=sum(C,usedOf),p=T?U/T:0;
    return abas+(T?`<div class="gde lid"><span>Limite total utilizado</span><b style="--n:${ems(fmt(U)+'00')}"><i style="--c:var(--${p>1?'red':'men'})"></i>${fmt(U)}</b><small><i></i>${U>T?'Passou do limite: '+fmt(U-T):'Limite disponível: '+fmt(T-U)}</small></div>${rosca(p)}`:'')+`<h2 class="pft">Seu limite por cartão</h2>`+cs.map(c=>{const u=usedOf(c),r=c.limit?u/c.limit:0;return btn('card',`${inic(cardName(c),bankC(c),1)}<span class="x"><strong>${esc(cardName(c))}${fim4(c)}</strong>${c.limit?`<span>Utilizado: ${fmt(u)}</span>${bar(u,c.limit,`var(--${r>1?'red':r>=.8?'ora':'men'})`)}<small>${u>c.limit?'Passou: '+fmt(u-c.limit):'Disponível: '+fmt(c.limit-u)}</small>`:'<small>Sem limite cadastrado. Toque para informar.</small>'}</span>`,'sec lic',`data-id="${esc(c.id)}"`)}).join('')+novo}
  const v=m=>sum(L,c=>invTotal(c.id,m)),hj=Math.max(...cs.map(c=>num(invMonth(td,c)))),a=Math.min(hj-7,num(ym)),z=Math.max(hj+4,num(ym)),M=[...Array(z-a+1).keys()].map(i=>toYm(a+i)).map(m=>[m,v(m)]);
  return abas+topo('Total em faturas em '+mLow(ym),v(ym))+barrasM(M,ym,'Mês da fatura')+quais+L.map(c=>{const[s,k]=sitF(c,ym);return`<button type="button" class="sec ccb" style="--c:${corB(c)}" data-a="fat" data-c="${esc(c.id)}" data-m="${ym}">${cab(c)}<span class="ccv"><b>${fmt(invTotal(c.id,ym))}</b><span class="slo ${k}">${s}</span></span>${lim(c)}</button>`}).join('')+novo};

/* ---------- Fatura ---------- */
let abaF='t',qF='';
const ehP=o=>o.rep==='p'||/^\d+\/\d+$/.test(o.lbl||''),ehA=o=>!ehP(o)&&asEh(o);
const FAB=[['t','Transações',o=>!ehP(o)&&!ehA(o)||o.val<0],['p','Parcelas',o=>ehP(o)&&o.val>=0],['a','Assinaturas',o=>ehA(o)&&o.val>=0],['e','Estornos',o=>o.val<0]];
const fatL=()=>month(ym).filter(o=>o.card===selCard).sort(novos);
const fatLista=()=>{const f=FAB.find(x=>x[0]===abaF),b=plainTxt(qF.trim()),l=fatL().filter(f[2]).filter(o=>!b||plainTxt(o.desc+' '+catShow(o)).includes(b));return l.map(o=>linhaT(o)).join('')||`<p class="empty">${b?'Nada encontrado.':{t:'Nenhuma compra avulsa nesta fatura.',p:'Nenhuma parcela nesta fatura.',a:'Nenhuma assinatura nesta fatura.',e:'Nenhum estorno nesta fatura.'}[abaF]}</p>`};
V.fatura=()=>{
  const c=S.card[selCard]&&!S.card[selCard].off?S.card[selCard]:live('card')[0];if(!c)return V.cartoes();selCard=c.id;
  const l=fatL(),tot=invTotal(c.id,ym),paid=invPaid(c.id,ym),pago=invPago(c.id,ym),IV=S.inv[c.id+'_'+ym],parte=!!IV&&!paid,[s,k]=sitF(c,ym),du=dueDate(c,ym),pos=l.filter(o=>o.val>=0);
  const R=[['Parcelas',sum(pos.filter(ehP),o=>o.val),'--c1'],['Transações',sum(pos.filter(o=>!ehP(o)&&!ehA(o)),o=>o.val),'--men'],['Assinaturas',sum(pos.filter(ehA),o=>o.val),'--ink'],['Estornos',sum(l.filter(o=>o.val<0),o=>o.val),'--c0']];
  return`<div class="fcab">${inic(cardName(c),bankC(c),1)}<span>${esc(cardName(c))}${fim4(c)}</span><b style="--n:${ems(fmt(tot))}">${fmt(tot)}</b><small>Vencimento ${dLonga(du)}, ${du.slice(0,4)}</small></div>${impFeito(c)}
  <section class="sec fres"><div class="frt"><div><small>Fatura</small><strong>${mY(ym)}</strong></div>${btn('mon',ic('l'),'ib',`data-m="${addM(ym,-1)}" aria-label="Fatura anterior"`)}${btn('mon',ic('r'),'ib',`data-m="${addM(ym,1)}" aria-label="Próxima fatura"`)}<span class="slo ${k}">${s}</span></div>${partes(R.slice(0,3).map(x=>[x[1],`var(${x[2]})`]))}
  ${R.map(([n,v,c])=>`<div class="frl"><i style="--c:var(${c})"></i><span>${n}</span><b class="${v<0?'grn':''}">${v<0?'+'+fmt(-v):fmt(v)}</b></div>`).join('')}${parte?`<div class="frl"><i></i><span>Já pago</span><b>${fmt(pago)}</b></div><div class="frl"><i></i><span>Falta pagar</span><b class="ora">${fmt(tot-pago)}</b></div>`:''}</section>
  <div class="facs">${tot||paid?`<button type="button" class="btn ${paid?'':'pri'}" data-a="pay" data-c="${esc(c.id)}" data-m="${ym}">${paid?'Desfazer pagamento':parte?'Pagar o que falta':'Pagar fatura'}</button>`:''}${parte?btn('pay','Desfazer pagamento','btn',`data-c="${esc(c.id)}" data-m="${ym}" data-v="x"`):''}${btn('impf','Importar','btn',`data-id="${esc(c.id)}" aria-label="Importar fatura"`)}${btn('card','Editar','btn',`data-id="${esc(c.id)}" aria-label="Editar cartão"`)}</div>
  ${IV&&(parte||pago!==tot||IV.mais)?`<p class="cap">${invPgs(IV).map(p=>`Pago ${fmt(p.val)} em ${dm(p.on||du)}${S.acc[p.acc]?', '+esc(accName(S.acc[p.acc])):''}`).join('<br>')}${pago>tot?`<br>São ${fmt(pago-tot)} a mais que a soma das compras.`:''}</p>${pago!==tot?btn('pay',`Na verdade paguei ${fmt(tot)}`,'lk',`data-c="${esc(c.id)}" data-m="${ym}" data-v="tot"`):''}`:''}
  <div class="tri q4" role="group" aria-label="Mostrar">${FAB.map(([k,n])=>btn('abaf',n,'',`data-v="${k}" aria-pressed="${abaF===k}"`)).join('')}</div>
  <label class="bsc">${ic('find')}<span class="sr">Buscar na fatura</span><input id="fq" type="search" autocomplete="off" placeholder="Buscar" value="${esc(qF)}"></label><div class="lst flst" id="flst">${fatLista()}</div>`};

/* ---------- Perfil ---------- */
const cabP=(t,p)=>`<div class="agh"><h2 class="tit">${t}</h2><p>${p}</p></div>`;
const gruP=(t,l)=>`<h2 class="pft">${t}</h2><section class="sec pfg">${l.map(([v,i,x,a])=>btn(a||'view',ic(i)+`<span class="x">${x}</span>`+ic('r'),'',`data-v="${v}"`)).join('')}</section>`;
V.perfil=()=>{
  const n=window.meuNome?.()||'',nb=gruB().length;
  return`<div class="pfc"><label class="pfo" aria-label="Escolher foto"><span>${rosto()}</span><i>${ic('cam')}</i><input type="file" id="pff" accept="image/*" class="sr"></label>${btn('view',n?esc(n):'Colocar meu nome','pfn','data-v="dados"')}</div>
  <div class="pfq">${btn('wedit',ic('home')+`<strong>${pl(widL().filter(widOn).length,'widget','widgets')}</strong><small>No Início</small>`,'sec','aria-haspopup="dialog"')}${btn('xbks',`<span class="pfb">${nb?topoB().map(x=>inic(x.name,bankC(x),1)).join(''):ic('bank')}</span><strong>${nb?pl(nb,'banco','bancos'):'Conectar'}</strong><small>Contas e cartões</small>`,'sec','aria-haspopup="dialog"')}</div>
  ${gruP('Personalização',[['ajustes','gear','Preferências'],['categs','tag','Categorias']])}
  ${gruP('Conta',[['dados','pen','Perfil'],['avisos','sino','Avisos'+(avisosN()?`<em class="pfa">${avisosN()}</em>`:'')]])}
  ${gruP('Segurança',[...(window.seg?[['seg','cadeado','Central de segurança']]:[]),['copia','file','Dados e arquivos']])}
  <p class="pfv">FinvistoTeste ${window.versaoT||''}</p>`};
V.dados=()=>{const[n,...s]=(window.meuNome?.()||'').split(' ');
  return`${cabP('Perfil','Como o app chama você.')}<div class="dpf"><label class="flo"><span>Nome</span><input id="dpN" maxlength="40" autocomplete="given-name" autocapitalize="words" enterkeyhint="next" value="${esc(n)}"></label><label class="flo"><span>Sobrenome</span><input id="dpS" maxlength="40" autocomplete="family-name" autocapitalize="words" enterkeyhint="done" value="${esc(s.join(' '))}"></label><p id="dpE" class="err" role="alert"></p>${btn('xdps','Salvar','btn brc')}${foto()?btn('fotox','Tirar foto','btn lgo'):''}<button type="button" class="btn lgo per" data-ft="volta">Apagar meus dados daqui</button></div>`};
async function dpSalva(){const n=$('dpN').value.trim(),s=$('dpS').value.trim();if(!n){$('dpE').textContent='Preencha o nome.';return $('dpN').focus()}$('dpE').textContent='';if(await window.salvaNome(n,s)){toast('Nome salvo.');voltaTela()}else if($('dpE'))$('dpE').textContent='Não foi salvo. Tente de novo.'}
document.addEventListener('keydown',e=>{if(e.key!=='Enter')return;if(e.target.id==='dpN'){e.preventDefault();$('dpS').focus()}else if(e.target.id==='dpS'){e.preventDefault();dpSalva()}});
/* ---------- Central de segurança; quem bloqueia de verdade é local.js ---------- */
V.seg=()=>{
  const s=window.seg?.estado();if(!s){view='perfil';return V.perfil()}
  const l=(a,i,t,d,fim,x='')=>btn(a,`<span class="sb0">${ic(i)}</span><span class="x"><strong>${t}</strong><small>${d}</small></span>${fim}`,'',x);
  return`<div class="agh"><h2 class="tit">Central de segurança</h2><p>${s.pin?'O app pede o PIN ao abrir.':'Bloqueie o app para ninguém ver seus números, mesmo com o celular desbloqueado.'}</p></div>
  <div class="ctx0 sgl">${l('xsgp','chave',s.pin?'Trocar o PIN':'Criar PIN de segurança',s.pin?'Precisa do PIN atual':'6 números para abrir o app',ic('r'))}
  ${l('xsgb','digi','Acessar com biometria',!s.tem?'Este aparelho ou navegador não oferece':s.pin?'Digital ou rosto do celular. O PIN continua valendo':'Crie o PIN primeiro','<i class="lig0"></i>',`role="switch" aria-checked="${s.bio}" ${s.tem&&s.pin||s.bio?'':'disabled'}`)}
  ${s.pin?l('xsgl','cadeado','Bloquear agora','Fecha o app com o PIN na hora',ic('r')):''}</div>
  ${s.pin?`<div class="agp"><p>Pedir de novo depois de sair do app</p>${tri('xsgt',[['0','Na hora'],['1','1 min'],['5','5 min']],s.t,'Pedir de novo depois de sair do app')}</div>${btn('xsgo','Desligar o bloqueio','btn lgo')}`:''}
  <p class="cap">O bloqueio vale só neste aparelho e protege a tela. Mantenha também o bloqueio do próprio celular. O PIN não fica gravado: se esquecer, será preciso recomeçar neste navegador.</p>`};
window.segMudou=()=>{if(view==='seg'&&loaded)render()};const segFaz=async k=>{const m=await window.seg[k]();render();if(m)toast(m)};

document.addEventListener('change',e=>{const t=e.target;
  if(/^fx(de|ate)$/.test(t.id)){if(/^\d{4}-\d\d-\d\d$/.test(t.value))fd[t.id.slice(2)]=t.value;return filtros()}
  if(t.id!=='pff'||!t.files[0])return;const u=URL.createObjectURL(t.files[0]),i=new Image;
  i.onerror=()=>{URL.revokeObjectURL(u);toast('Não consegui abrir esta imagem.')};
  i.onload=()=>{const c=document.createElement('canvas'),k=Math.min(i.width,i.height);c.width=c.height=256;c.getContext('2d').drawImage(i,(i.width-k)/2,(i.height-k)/2,k,k,0,0,256,256);URL.revokeObjectURL(u);guarda('foto',c.toDataURL('image/jpeg',.85));render();toast(foto()?'Foto salva neste aparelho.':'Não coube neste navegador.')};i.src=u});
document.addEventListener('input',e=>{if(e.target.id==='fq'){qF=e.target.value;$('flst').innerHTML=fatLista()}});
document.addEventListener('scroll',e=>{const d=e.target;if(!d.classList?.contains('desl'))return;const n=Math.round(d.scrollLeft/Math.max(1,d.scrollWidth-d.clientWidth)*(d.children.length-1));d.nextElementSibling?.querySelectorAll('i').forEach((x,i)=>x.classList.toggle('on',i===n))},true);
/* ---------- dinheiro que entrou e saiu das contas: a data do pagamento manda, e a compra no cartão só conta quando a fatura é paga ---------- */
function caixa(){
  const out=[],td=today();
  for(const t of Object.values(S.tx)){if(t.card||t.type==='t')continue;for(const k of t.rep?Object.keys(t.ov||{}).filter(k=>t.ov[k]==='p'):t.paid?[ymOf(t.date)]:[]){const o=occ(t,k);if(o)out.push({date:o.date>td?td:o.date,v:sgn(o),o})}}
  for(const v of Object.values(S.inv)){const c=S.card[v.card];if(c)for(const p of invPgs(v))if(p.val){const d=p.on||dueDate(c,v.m);out.push({date:d>td?td:d,v:-p.val,o:{inv:1,id:c.id,type:'d',m:v.m,val:p.val,pago:p.val,date:d,desc:'Fatura '+c.name,paid:true}})}}
  return out.sort((a,b)=>novos({date:a.date,id:a.o.id},{date:b.date,id:b.o.id}))}
const somaCx=l=>({rp:sum(l,x=>x.o.type==='r'&&!x.o.oc?x.o.val:0),dp:sum(l,x=>x.o.type==='d'&&!x.o.oc?x.o.val:0)});
// o mês atual: o que já entrou e saiu, mais o que está lançado e falta
function fxMes(){const cur=ymOf(today()),t=somaCx(caixa().filter(x=>ymOf(x.date)===cur)),F=pend(cur).filter(o=>o.type!=='t'&&!o.oc),f=k=>sum(F.filter(o=>o.type===k),o=>o.val),rf=f('r'),df=f('d');return{...t,rf,df,F,T:t.rp+rf-t.dp-df}}
const fxLin=x=>[['Entradas',x.rp,x.rf,'grn','Já entrou','falta entrar'],['Saídas',x.dp,x.df,'red','Já saiu','falta sair']].map(([n,a,b,c,j,f])=>`<span class="wf"><strong>${n}</strong><b>${fmt(a+b)}</b></span>${bar(Math.max(0,a),Math.max(1,a+b),`var(--${c})`)}<small class="wfs">${j} ${fmt(a)}${b?` • ${f} ${fmt(b)}`:''}</small>`).join('');
const gde=(t,v,s='')=>`<div class="gde"><span>${t}</span><b style="--n:${ems(fmt(v))}">${fmt(v)}</b>${s?`<small>${s}</small>`:''}</div>`;
const tri=(a,l,v,n)=>`<div class="tri" role="group" aria-label="${n}">${l.map(([k,t,x])=>btn(a,t,'',`data-v="${k}" aria-pressed="${k===v}" ${x?`aria-label="${x}"`:''}`)).join('')}</div>`;
const largo=(a,t,d='')=>btn(a,t,'btn lgo',d);

/* ---------- Contas ---------- */
V.contas=()=>{
  const l=live('acc').map(a=>({a,v:bal(a)})).sort((x,y)=>y.v-x.v);if(!l.length)return`<section class="sec">${vaz('bank','Cadastre onde seu dinheiro fica: conta corrente, conta digital, carteira.',btn('acc','Cadastrar conta','btn pri'))}</section>`;
  const T=sum(l,x=>x.v),pos=sum(l,x=>Math.max(0,x.v)),pc=pos>0&&l.every(x=>x.v>=0)&&!hidden,sv=savedAll(),ids=l.map(x=>x.a.id),U=caixa().filter(x=>x.o.inv||ids.includes(x.o.acc)).slice(0,5);if(!S.acc[confAcc]||S.acc[confAcc].off)confAcc=l[0].a.id;
  return gde('Saldo em '+pl(l.length,'conta','contas'),T,sv?`${fmt(sv)} guardados em cofrinhos, livres ${fmt(T-sv)}`:'')+partes(l.map(x=>[Math.max(0,x.v),`${corB(x.a)}`]))+`<div class="ctx0">${l.map(({a,v})=>btn('acc',`${inic(accName(a),bankC(a),1)}<span class="x"><strong>${esc(accName(a))}</strong><small>${pc?pctOf(v,pos):a.conf?'Conferida em '+dmy(a.conf):!a.ini&&!moves(a.id)?'Toque para informar o saldo':''}</small></span><b class="${v<0&&!hidden?'red':''}">${fmt(v)}</b>`,'',`data-id="${esc(a.id)}" aria-label="Editar ${esc(accName(a))}, ${fmt(v)}"`)).join('')}</div>
  ${largo('acc','Adicionar conta')}${l.length>1?largo('new','Transferir entre contas','data-v="t"'):''}
  <h2 class="pft">Últimos lançamentos</h2><div>${U.map(x=>linhaA(x.o)).join('')||'<p class="empty">Nada entrou nem saiu ainda.</p>'}</div>${largo('view','Ver lançamentos','data-v="lanc" data-f="tudo"')}
  <details class="prox" data-k="cf" id="cf"><summary><strong>Conferir com o banco</strong><span></span>${ic('d','cv1')}</summary><p class="cap">Copie o saldo do app do banco e veja se bate com o daqui.</p><div class="cf"><form data-f="conf" novalidate><label>Conta<select id="cfa">${l.map(({a})=>opt(a.id,accName(a),confAcc)).join('')}</select></label><label>Saldo que aparece no banco<span class="vi"><em>R$</em><input id="cfv" autocomplete="off" placeholder="0,00" value="${esc(confTxt)}"></span></label><button class="bt p f">Conferir</button></form><div id="cfr">${confRes()}</div></div></details>`};

/* ---------- Fluxo de caixa ---------- */
let fxT='g',fxP='m';
V.fluxo=()=>{
  const td=today(),cur=ymOf(td),n={m:1,3:3,6:6,a:12}[fxP],ini=addM(cur,1-n)+'-01',L=caixa().filter(x=>x.date>=ini),{rp,dp}=somaCx(L),q=fxP==='m'?mLow(cur):{3:'3 meses',6:'6 meses',a:'12 meses'}[fxP];
  const B=fxP==='m'?[...Array(dim(cur)).keys()].map(i=>[cur+'-'+p2(i+1),p2(i+1)]):[...Array(n).keys()].map(i=>{const m=addM(ini.slice(0,7),i);return[m,mShort(m).toUpperCase()]}),G=B.map(([k,t])=>({k,t,...somaCx(L.filter(x=>x.date.startsWith(k)))})),mx=Math.max(1,...G.map(x=>Math.max(fxT==='d'?0:x.rp,fxT==='r'?0:x.dp)));
  const X=fxP==='m'?fxMes():null;if(X){for(const o of X.F){const g=G.find(g=>g.k===(o.date<td?td:o.date));if(g){if(o.type==='r')g.rf=(g.rf||0)+o.val;else g.df=(g.df||0)+o.val}}}const V2=(x,k)=>x[k]+(x[k[0]+'f']||0),mY2=Math.max(mx,...G.map(x=>Math.max(fxT==='d'?0:V2(x,'rp'),fxT==='r'?0:V2(x,'dp'))));
  const pau=(v,c,so)=>v>0?`<i class="${c} ${so?'fu':''}" style="--h:${hidden?50:v/mY2*100}%"></i>`:'<i class="nd"></i>',U=L.filter(x=>fxT==='g'||x.o.type===fxT).slice(0,5),R=X?.F.filter(o=>fxT==='g'||o.type===fxT)||[];
  return`<div class="qab" role="group" aria-label="Mostrar">${[['g','Geral'],['r','Entradas'],['d','Saídas']].map(([k,t])=>btn('xfx',t,'',`data-v="${k}" aria-pressed="${fxT===k}"`)).join('')}</div>
  ${X?gde(`${fxT==='g'?X.T<0?'Falta prevista':'Sobra prevista':fxT==='r'?'Entradas previstas':'Saídas previstas'} em ${q}`,fxT==='g'?Math.abs(X.T):fxT==='r'?rp+X.rf:dp+X.df,fxT==='g'?'Tudo o que entra menos tudo o que sai no mês':fxT==='r'?`Já entrou ${fmt(rp)} • falta entrar ${fmt(X.rf)}`:`Já saiu ${fmt(dp)} • falta sair ${fmt(X.df)}`)+(fxT==='g'?`<section class="sec fxr">${fxLin(X)}</section>`:'')+'<div class="lgd fxl"><span><i style="--c:var(--mut)"></i>Já aconteceu</span><span><i class="fu"></i>Ainda vai acontecer</span></div>':gde(`${{g:'Fluxo geral',r:'Entradas',d:'Saídas'}[fxT]} em ${q}`,fxT==='g'?rp-dp:fxT==='r'?rp:dp)+(fxT==='g'?`<div class="lgd"><span><i style="--c:var(--grn)"></i>Entradas ${fmt(rp)}</span><span><i style="--c:var(--red)"></i>Saídas ${fmt(dp)}</span></div>`:'')}
  <div class="fxg rol" role="group" aria-label="${fxP==='m'?'Por dia':'Por mês'}">${G.map(x=>`<div role="img" ${x.k===td||x.k===cur?'aria-pressed="true"':''} aria-label="${fxP==='m'?'Dia '+ +x.t:mY(x.k)}${fxT==='d'?'':', entra '+fmt(V2(x,'rp'))}${fxT==='r'?'':', sai '+fmt(V2(x,'dp'))}"><span class="pp">${fxT==='d'?'':pau(V2(x,'rp'),'e',!x.rp)}${fxT==='r'?'':pau(V2(x,'dp'),'s',!x.dp)}</span><small>${x.t}</small></div>`).join('')}</div>
  ${tri('xfxp',[['m','Este mês'],['3','3m','3 meses'],['6','6m','6 meses'],['a','1a','12 meses']],fxP,'Período')}<p class="cap">${X?'Conta o que já está lançado. Gastos do dia a dia que ainda vão aparecer não entram; eles estão na Previsão. Compras no cartão contam no pagamento da fatura.':'Só o dinheiro que já entrou e saiu das contas. As compras no cartão entram quando você paga a fatura.'}</p>
  ${R.length?`<h2 class="pft">Ainda em ${q}</h2><div>${R.slice(0,8).map(o=>linhaT(o,(o.date<td?'<span class="red">Atrasado</span> • ':'')+dm(o.date))).join('')}</div>${R.length>8?largo('view',`Ver os outros ${R.length-8}`,'data-v="lanc" data-f="p"'):''}`:''}
  <h2 class="pft">Últimos lançamentos</h2><div>${U.map(x=>linhaA(x.o)).join('')||'<p class="empty">Nada neste período.</p>'}</div>${largo('view','Ver todos os lançamentos',`data-v="lanc" data-f="${fxT==='g'?'tudo':fxT}"`)}`};

/* ---------- Gastos: o dia a dia, pela data da compra ---------- */
let gsP='m';
const gasto1=o=>!!o.card||o.paid; // conta em aberto ainda não é gasto
const gasEntre=(a,z,tudo)=>{const out=[];for(let m=ymOf(a);m<=ymOf(z);m=addM(m,1))for(const o of gastosDe(m))if((tudo||!o.fora&&gasto1(o))&&o.dc>=a&&o.dc<=z)out.push(o);return out};
function gsPer(){ // o período e o anterior do mesmo tamanho
  const td=today(),cur=ymOf(td),d=+td.slice(8);if(gsP==='s')return{a:addD(td,-6),z:td,a2:addD(td,-13),z2:addD(td,-7),t:'nos últimos 7 dias',v:'nos 7 dias antes'};
  const n={m:1,6:6,a:12}[gsP],i=addM(cur,1-n);return{a:i+'-01',z:td,a2:addM(i,-n)+'-01',z2:dateIn(addM(cur,-n),d),t:n===1?'em '+mLow(cur):`em ${n} meses`,v:n===1?`em ${mLow(addM(cur,-1))} até o mesmo dia`:`nos ${n} meses antes`,n}}
function gsGraf(P,L,M){
  const td=today(),mes=P.n>1,X=mes?[...Array(P.n).keys()].map(i=>addM(ymOf(P.a),i)):[...Array(gsP==='s'?7:dim(ymOf(td))).keys()].map(i=>addD(P.a,i)),ac=(l,ini,n)=>{let v=0;return[...Array(n).keys()].map(i=>v+=sum(l.filter(o=>o.dc===addD(ini,i)),o=>o.val))};
  const A=mes?X.map(m=>sum(L.filter(o=>ymOf(o.dc)===m),o=>o.val)):ac(L,P.a,days(P.a,td)+1),B=mes||!M.length?[]:ac(M,P.a2,Math.min(X.length,days(P.a2,P.z2)+1)),mx=Math.max(...A,...B);if(!(mx>0)||hidden)return'';
  const N=Math.max(1,X.length-1),x=i=>i/N*320,y=v=>140-Math.max(0,v)/mx*130,ln=l=>l.length>1?mono(l.map((v,i)=>[x(i),y(v)])):'',a=ln(A),e=mes?X.map((m,i)=>P.n>6&&i%2?'':mShort(m).toUpperCase()):gsP==='s'?X.map(d=>SEM[diaSem(d)].slice(0,3).toUpperCase()):X.map((d,i)=>[0,7,14,21,X.length-1].includes(i)?d.slice(8):'');
  return`<div class="gsg" role="img" aria-label="${mes?X.map((m,i)=>mName(m)+' '+fmt(A[i])).join(', '):`Somando dia a dia, chegou a ${fmt(A.at(-1))}`}"><svg viewBox="0 0 320 142" preserveAspectRatio="none" aria-hidden="true">${a?`<path class="g0" d="${a}L${x(A.length-1)} 142L0 142Z"/>`:''}${B.length>1?`<path class="g2" d="${ln(B)}"/>`:''}${a?`<path class="g1" d="${a}"/>`:''}</svg><i style="left:${(x(A.length-1)/3.2).toFixed(1)}%;top:${(y(A.at(-1))/142*100).toFixed(1)}%"></i><div aria-hidden="true">${e.map((t,i)=>t?`<small style="left:${(i/N*100).toFixed(1)}%">${t}</small>`:'').join('')}</div></div>`}
V.gastos=()=>{
  const P=gsPer(),L=gasEntre(P.a,P.z),M=gasEntre(P.a2,P.z2),T=sum(L,o=>o.val),T2=sum(M,o=>o.val),d=T2>0?(T-T2)/T2*100:0,R={},C=byCat(L).slice(0,5);
  for(const o of L){const k=soLetra(o.desc)||o.id,r=R[k]??={o,n:0,v:0};r.n++;r.v+=o.val}
  const E=Object.values(R).filter(r=>r.v>0).sort((a,b)=>b.v-a.v).slice(0,8);
  return gde('Gastos '+P.t,T,T2>0&&!hidden?`<span class="${d>0?'red':'grn'}">${d>0?'↑':'↓'} ${Math.abs(d).toLocaleString('pt-BR',{maximumFractionDigits:1})}%</span> sobre ${fmt(T2)} ${P.v}`:'')+`<p class="cap">Compras e contas do dia a dia, pela data da compra. Contas fixas e parcelas antigas ficam fora.</p>`+gsGraf(P,L,M)+tri('xgs',[['s','1s','7 dias'],['m','1m','Este mês'],['6','6m','6 meses'],['a','1a','12 meses']],gsP,'Período')
  +(E.length?`<h2 class="pft">Onde você mais gastou</h2><div class="loj">${E.map(r=>btn('xsim',`${sbo(r.o)}<span>${esc(r.o.desc)}</span><b>${fmt(r.v)}</b><small>${pl(r.n,'vez','vezes')}</small>`,'',dat(r.o))).join('')}</div><h2 class="pft">Principais gastos por categoria</h2><div class="ctx0">${C.map(([k,v])=>btn('xgc',`${sbo({type:'d',cat:k})}<span class="x"><strong>${esc(allCats()[k]?.name||'Sem categoria')}</strong><small>${T>0?pctOf(v,T)+' do período':''}</small></span><b>${fmt(v)}</b>`,'',`data-k="${esc(k||'-')}"`)).join('')}</div>`:`<section class="sec">${vaz('bag','Nenhum gasto do dia a dia neste período.')}</section>`)+largo('view','Ver gastos por categoria','data-v="cats" data-t="dia"')};

/* ---------- detalhe de um lançamento ---------- */
let det=null;
const detO=()=>{
  if(!det)return null;let t=S.tx[det.id],o=t&&occ(t,det.m);if(t&&!o&&!t.rep)o=occ(t,t.card?t.im:ymOf(t.date));
  // "este e os próximos" cria outra série: segue nela
  if(!o){t=Object.values(S.tx).find(x=>x.prev===det.id&&occ(x,det.m));o=t&&occ(t,det.m)}return o||null};
function parecidos(t){
  const k=soLetra(t.desc),td=today(),out=[];if(!k)return[];
  for(const x of Object.values(S.tx)){if(x.type!==t.type||soLetra(x.desc)!==k)continue;const b=x.card?x.im:ymOf(x.date),n=!x.rep?1:x.rep==='p'?x.n:Math.max(1,num(ymOf(td))-num(b)+2);
    for(let i=0;i<n;i++){const o=occ(x,addM(b,i));if(o&&(o.date<=td||o.id===t.id&&o.m===t.m))out.push(o)}}
  return out.sort(novos)}
// repete todo mês: a série são os lançamentos ligados, do que está aberto em diante
const serieD=t=>[t.id,...depois(t.id)],fimD=o=>[ymOf(today()),o.key].sort().at(-1);
const segueD=o=>serieD(S.tx[o.id]).some(i=>!S.tx[i].end||S.tx[i].end>fimD(o));
function recorre(){
  const o=detO();if(!o)return;const t=S.tx[o.id],td=today(),ops=[];
  const pula=(x,de)=>{for(let k=addM(de,1);k<=ymOf(td);k=addM(k,1))if(dataM(x,k)<td&&!x.ov[k])x.ov[k]='x'}; // não cria contas vencidas nos meses que já passaram
  if(!t.rep){const{paid,lbl,ac,...r}=t,b=ymOf(t.date),x={...r,rep:'m',ov:paid&&!t.card?{[b]:'p'}:{},...(ac?{ac}:{})};pula(x,b);return commit([['tx',t.id,x]],'Agora repete todo mês.')}
  const S1=serieD(t);if(!segueD(o)){const{end,dec,...r}=S.tx[S1.at(-1)],x={...r,ov:{...r.ov}};pula(x,end);return commit([['tx',x.id,x]],'Voltou a repetir todo mês.')}
  const f=[fimD(o),...S1.flatMap(i=>Object.entries(S.tx[i].ov||{}).filter(e=>e[1]==='p').map(e=>e[0]))].sort().at(-1);
  for(const i of S1){const x=S.tx[i];if(ymOf(x.date)>f)ops.push(['tx',i,null]);else if(!x.end||x.end>f)ops.push(['tx',i,{...x,end:f}])}
  commit(ops,`Não repete mais depois de ${mLow(f)}.`)}
V.detalhe=()=>{
  const o=detO();if(!o){setTimeout(()=>{if(view==='detalhe'&&!detO())voltaTela()});return''}
  const t=S.tx[o.id],c=S.card[o.card],a=c||S.acc[o.acc],n=parecidos(o).length,r=o.type==='r',tr=o.type==='t',ab=!o.paid&&!o.card,at=ab&&o.date<today(),li=(i,l,v,b='')=>`<div class="dtl">${i}<span class="x"><small>${l}</small><strong>${v}</strong></span>${b}</div>`,sy=i=>`<span class="sb0">${ic(i)}</span>`,A=t.rep==='m'&&asL().find(x=>serieD(t).includes(x.o.id)||x.r===t.id);
  const fixaFim=t.rep==='m'&&!segueD(o)&&!!t.end&&t.end>fimD(o)||t.rep==='m'&&!!t.end&&t.end>fimD(o)&&!depois(t.id).length,S9=SEM[diaSem(o.date)];
  return`<div class="dth"><span class="sbb">${sbo(o)}${a?inic(c?cardName(c):accName(a),bankC(a),1):''}</span><h2>${esc(o.desc)}</h2><b class="${r||o.val<0?'grn':''}">${o.est?'≈ ':''}${r?'+':''}${o.val<0?'+'+fmt(-o.val):fmt(o.val)}</b>${t.rep==='m'&&!t.cad&&segueD(o)?`<small>${A?'Assinatura paga todo dia':'Todo mês, no dia'} ${+o.date.slice(8)}</small>`:''}<small>${S9}${/^(S.b|Dom)/.test(S9)?'':'-feira'}, ${+o.date.slice(8)} de ${mLow(o.date)} de ${o.date.slice(0,4)}</small></div>
  ${n>1?btn('xsim',`<span class="x"><strong>Lançamentos parecidos</strong><small>${pl(n,'lançamento','lançamentos')}</small></span>${ic('r')}`,'dts',dat(o)):''}${t.rep==='m'?linhaMes(o,t)+recAno(o,A):''}
  <div>${tr?'':li(sbo(o),'Categoria',esc(catShow(o)),btn('xcat','Editar','pgb','aria-label="Editar categoria"'))}
  ${li(a?inic(c?cardName(c):accName(a),bankC(a),1):sy('bank'),tr?'Da conta':'Conta',a?esc(c?cardName(c):accName(a)):'Sem conta')}${c?li(sy('card'),'Forma de pagamento','Cartão de crédito'+esc(fim4(c))):''}${tr&&S.acc[o.to]?li(inic(accName(S.acc[o.to]),bankC(S.acc[o.to]),1),'Para a conta',esc(accName(S.acc[o.to]))):''}
  ${c?li(sy('file'),'Fatura',mY(o.m)+(o.paid?' • paga':''),btn('fat','Ver','pgb',`data-c="${esc(c.id)}" data-m="${o.m}" aria-label="Ver fatura"`)):li(sy(o.paid?'okc':'clock'),'Situação',o.paid?r?'Recebido':tr?'Feita':'Pago':`<span class="${at?'red':'ora'}">${at?'Atrasado':r?'A receber':'Em aberto'}</span>`,btn('pay',o.paid?'Desfazer':r?'Receber':tr?'Feita':'Pagar','pgb',dat(o)))}
  ${o.extra?li(sy('juro'),'Juros e multa','Inclui '+fmt(o.extra)):''}${o.rep==='p'?li(sy('card'),'Parcela',`${esc(o.lbl.replace('/',' de '))} • última em ${mLow(addM(t.card?t.im:ymOf(t.date),t.n-1))}`):o.lbl?li(sy('card'),'Parcela',esc(o.lbl)):''}${fixaFim?li(sy('rep'),'Repetição',`Todo mês, até ${mLow(t.end)} de ${t.end.slice(0,4)}`):''}${o.note?li(sy('pen'),'Observação',esc(o.note)):''}${o.oc?li(sy('eyeo'),'Somatório','Não conta nos totais'):''}</div>
  ${c&&!t.rep&&o.type==='d'&&o.val>0?(()=>{const k=(numP(t)||'1/').split('/');return`<details class="prox pdt" data-k="pdt"><summary><strong>É uma compra parcelada?</strong><span></span>${ic('d','cv1')}</summary><p class="cap">O valor de ${fmt(o.val)} vale para cada parcela. As próximas entram nas faturas seguintes.</p><div class="f2"><label>Esta é a parcela<input id="xpa" type="number" inputmode="numeric" min="1" max="99" value="${k[0]}"></label><label>De um total de<input id="xpo" type="number" inputmode="numeric" min="2" max="99" value="${k[1]}" placeholder="Ex.: 10"></label></div><p id="xpe" role="alert" class="red"></p>${btn('xpd','Lançar as próximas','btn pri',`data-id="${esc(t.id)}"`)}</details>`})():''}
  ${t.rep==='p'||fixaFim||o.val<0?'':btn('xrec',`${ic('rep')}<span class="x">${t.cad?'Repete todo ano':t.rep==='m'&&segueD(o)?'Lançamento recorrente':'Marcar como recorrente'}</span><i class="lig0"></i>`,'dtr',`role="switch" aria-checked="${t.rep==='m'&&segueD(o)}"`)}
  ${fixo(t)?largo('hist','Ver histórico de preço',`data-id="${esc(t.id)}" data-m="${esc(o.m)}"`):''}${A?largo('asx','Cancelar assinatura',`data-id="${esc(A.r)}"`):''}`};
// cinco meses em volta de hoje: o que foi pago ganha o visto, o mês atual fica maior e o que atrasou fica vermelho
function linhaMes(o,t){
  if(t.cad)return'';const td=today(),cur=ymOf(td),P=parecidos(o).concat(o),M=[-2,-1,0,1,2].map(i=>addM(cur,i));
  return`<ol class="ltm" aria-label="Pagamentos por mês">${M.map(m=>{const l=P.filter(x=>ymOf(x.date)===m),ok=l.length&&l.every(x=>x.card?x.date<=td:x.paid),at=!ok&&l.some(x=>!x.card&&!x.paid&&x.date<td),e=ok?'pago':at?'atrasado':m===cur?'em aberto':'';
    return`<li class="${ok?'ok':at?'atr1':''} ${m===cur?'at':''}"><i>${ok?ic('ok'):''}</i><b>${cap1(mShort(m))}</b><small>${m.slice(0,4)}</small>${e?`<span class="sr">${e}</span>`:''}</li>`}).join('')}</ol>`}
function recAno(o,A){
  const td=today(),d=addD(td,-365),L=parecidos(o).filter(x=>x.date>d&&x.date<=td&&gasto1(x)),T=sum(L,x=>x.val),r=o.type==='r',q=A?'essa assinatura':'esse lançamento';
  return`<div class="ria"><strong><svg viewBox="0 0 100 100" aria-hidden="true">${MARCA}</svg>Seu último ano</strong><p>${T>0?r?`Você recebeu ${fmt(T)} com ${q} no último ano.`:`Você gastou ${fmt(T)} com ${q} no último ano.`:r?`Mantendo assim, entram ${fmt(o.val*12)} em um ano.`:`Ainda não há pagamento no último ano. Mantendo assim, são ${fmt(Math.round(o.val*12/(o.cad||1)))} por ano.`}</p></div>`}
/* editar sem sair do detalhe: nome, data e se conta nos totais. Valor, conta e repetição continuam no formulário completo */
const serieT=t=>{if(t.rep!=='m')return[t.id];const r=asRaiz(t).id;return[r,...depois(r)]};
const edLe=()=>({n:$('edn').value.trim(),d:$('edd')?.value,oc:document.querySelector('#mais [data-a=xedoc]')?.getAttribute('aria-checked')==='true'});
function editaL(){
  const o=detO();if(!o)return;const t=S.tx[o.id];
  janela('Editar lançamento',`<form id="edf" novalidate><h3>Dados do lançamento</h3><label class="flo"><span>Nome do lançamento</span><input id="edn" maxlength="80" autocomplete="off" value="${esc(t.desc)}"></label>
  ${t.rep?`<div class="flo"><span>Data</span>${btn('xedf',`${+o.date.slice(8)} de ${mLow(o.date)} de ${o.date.slice(0,4)}${ic('cal')}`,'','aria-label="Mudar a data no formulário completo"')}</div>`:`<label class="flo"><span>Data</span><input id="edd" type="date" value="${o.date}"></label>`}
  ${btn('xedf',`<span class="x"><strong>Valor, conta e repetição</strong><small>Também é onde se exclui</small></span>${ic('r')}`,'dts')}
  ${o.type==='t'?'':`<h3>Configurações do lançamento</h3>${btn('xedoc',`<span class="sb0">${ic('eyeo')}</span><span class="x"><strong>Ocultar do somatório</strong><small>Não conta nos gastos, no fluxo nem nos limites${t.rep==='m'?', em nenhum mês':''}. O saldo da conta e a fatura continuam certos.</small></span><i class="lig0"></i>`,'dtr',`role="switch" aria-checked="${!!t.oc}"`)}`}
  <p id="ede" role="alert" class="red"></p><button class="btn pri brc" disabled>Salvar</button></form>`);
  $('mais').className='tl'}
const edMuda=()=>{const o=detO(),f=$('edf');if(!o||!f)return;const t=S.tx[o.id],x=edLe();f.querySelector('.brc').disabled=x.n===t.desc&&(!x.d||x.d===o.date)&&x.oc===!!t.oc;$('ede').textContent=''};
async function edSalva(){
  const o=detO();if(!o)return $('mais').close();const t=S.tx[o.id],x=edLe();
  if(!x.n)return $('ede').textContent='Dê um nome.',$('edn').focus();if($('edd')&&!/^\d{4}-\d\d-\d\d$/.test(x.d))return $('ede').textContent='Informe a data.',$('edd').focus();
  const ops=serieT(t).map(i=>{const{oc,...r}=S.tx[i],n={...r,desc:x.n,...(x.oc?{oc:1}:{})};
    if(i===t.id&&!t.rep&&x.d!==t.date){const a=ymOf(t.date),b=ymOf(x.d),c=S.card[t.card];n.date=x.d;if(c)n.im=addM(t.im,num(invMonth(x.d,c))-num(invMonth(t.date,c)));for(const k of['ac','vs'])if(a!==b&&n[k]?.[a]!==undefined)n[k]={[b]:n[k][a]}}return['tx',i,n]});
  const m=ops.find(p=>p[1]===t.id)[2];$('mais').close();if(await commit(ops,'Lançamento atualizado.')!==false&&!t.rep&&det?.id===t.id){det={id:t.id,m:m.card?m.im:ymOf(m.date)};if(view==='detalhe')render()}}
document.addEventListener('submit',e=>{if(e.target.id==='edf'){e.preventDefault();if(!e.target.querySelector('.brc').disabled)edSalva()}});
document.addEventListener('input',e=>{if(/^ed[nd]$/.test(e.target.id))edMuda();if(e.target.id==='paq'){paQ=e.target.value;paV=''; $('pal').innerHTML=paLista();paBot()}});
/* escolher, entre os lançamentos que já existem, um que vira assinatura */
let paQ='',paV='';
function paCand(){
  const L=asL(),td=today(),Q={},ja=o=>L.some(x=>asMesma(o,x.o.desc)||serieT(S.tx[x.o.id]).includes(o.id)),de=addD(td,-400);
  for(const t of Object.values(S.tx)){if(t.type!=='d'||t.rep==='p'||t.val<=0||t.lbl||parcDe(t.desc))continue;const n=soLetra(t.desc);if(!n)continue;
    const o=t.rep?asProx(t):occ(t,t.card?t.im:ymOf(t.date));if(!o||!t.rep&&(t.date>td||t.date<de))continue;const q=Q[n]??={o,M:new Set,r:0};if(t.rep)q.r=1;q.M.add(ymOf(t.date));if(t.rep&&!q.o.rep||!!t.rep===!!q.o.rep&&o.date>q.o.date)q.o=o}
  return Object.values(Q).filter(q=>!ja(q.o)).map(q=>({...q,f:(q.r?4:0)+(asEh(q.o)?2:0)+(q.M.size>1?1:0)})).sort((a,b)=>b.f-a.f||novos(a.o,b.o))}
function paLista(){
  const k=plainTxt(paQ.trim()),C=paCand(),l=k?C.filter(q=>plainTxt(q.o.desc).includes(k)||plain(q.o.val).includes(k)):C.filter(q=>q.f),li=q=>{const o=q.o,c=S.card[o.card],a=c||S.acc[o.acc];
    return btn('xpa',`<span class="sbb">${sbo(o)}${a?inic(c?cardName(c):accName(a),bankC(a),1):''}</span><span class="x"><strong>${esc(o.desc)}</strong><small>${o.rep?'Repete todo '+(o.cad?'ano':'mês'):q.M.size>1?`Apareceu em ${q.M.size} meses`:dCurta(o.date)}</small></span><b>${fmt(o.val)}</b><i class="cx rd">${ic('ok')}</i>`,'',`role="radio" aria-checked="${paV===o.id}" data-id="${esc(o.id)}"`)};
  return l.length?`${k?'':'<h3>Parecem se repetir</h3>'}<div class="ctx0" role="radiogroup" aria-label="Lançamentos">${l.slice(0,40).map(li).join('')}</div>`:`<p class="cap">${k?'Nada encontrado com esse nome.':'Busque pelo nome de um gasto que já está nos seus lançamentos.'}</p>`}
const paBot=()=>{const b=document.querySelector('#mais [data-a=xpaok]');if(b)b.disabled=!paV};
function pegaAs(){paQ=paV='';janela('Assinaturas',`<p class="pat">Encontre um lançamento que se repete para virar assinatura</p><label class="bsc">${ic('find')}<span class="sr">Buscar lançamento</span><input id="paq" type="search" autocomplete="off" placeholder="Buscar lançamento"></label><div id="pal">${paLista()}</div><div class="pab">${btn('xpaok','Marcar como assinatura','btn pri brc','disabled')}${btn('xpan','Criar do zero ou teste grátis','btn lgo')}</div>`);$('mais').className='tl paw'}
function viraAs(){
  const t=S.tx[paV],q=paCand().find(x=>x.o.id===paV),D=asD(),td=today();if(!t||!q)return toast('Este lançamento mudou. Escolha de novo.');
  const nao={...D.nao};delete nao[soLetra(t.desc)];$('mais').close();
  if(t.rep)return commit([['bud','_assin',{...D,nao,l:{...D.l,[asRaiz(t).id]:{uso:td}}}]],`${t.desc} agora é assinatura.`);
  let d='';for(let m=ymOf(t.date);!d||d<=td;m=addM(m,1))d=dateIn(addM(m,1),+t.date.slice(8));const id=uid(),c=S.card[t.card];
  return commit([['tx',id,{id,type:'d',date:d,val:t.val,desc:t.desc,cat:'assinaturas',sub:'',rep:'m',ov:{},...(c?{card:c.id,im:invMonth(d,c)}:{acc:t.acc||''}),...(t.oc?{oc:1}:{})}],['bud','_assin',{...D,nao,l:{...D.l,[id]:{uso:td}}}]],`${t.desc} agora é assinatura. Próxima em ${dm(d)}.`)}
const AP={xed:editaL,xedf(){const o=detO();$('mais').close();if(o)open('tx',{id:o.id,k:o.key,m:o.m})},xedoc(d,b){const e=document.querySelector('#mais [data-a=xedoc]');e.setAttribute('aria-checked',e.getAttribute('aria-checked')!=='true');edMuda()},
  xpas:pegaAs,xpan(){$('mais').close();open('as',{})},xpaok:viraAs,xpa(d){paV=d.id;document.querySelectorAll('#pal [role=radio]').forEach(e=>e.setAttribute('aria-checked',e.dataset.id===paV));paBot()}};
V.similares=()=>{const o=detO();if(!o){setTimeout(()=>{if(view==='similares'&&!detO())voltaTela()});return''}const L=parecidos(o),T=sum(L,x=>x.val);return gde(esc(o.desc),T,`${pl(L.length,'lançamento','lançamentos')}${L.length>1?', em média '+fmt(Math.round(T/L.length)):''}`)+`<div>${diasA(L.slice(0,200))}</div>`};
function trocaCat(){
  const o=detO();if(!o)return;const v=(o.cat||'')+'|'+(o.sub||''),B=(c,b,k='')=>btn('xcatok',`<span aria-hidden="true">${esc(emoOf(c.id,b))}</span> <span>${esc(b||c.name)}</span>`,k,`data-v="${esc(c.id+'|'+b)}" aria-pressed="${v===c.id+'|'+b}"`);
  janela('Trocar categoria',`<p class="cap">${esc(o.desc)}${o.rep?'. Vale para todos os meses dele.':''}</p><div class="cpl"><div class="cpt">${cats(o.type).map(c=>c.subs.length?`<details ${c.id===o.cat?'open':''}><summary><span aria-hidden="true">${esc(emoOf(c.id))}</span><span>${esc(c.name)}</span>${ic('d','cv1')}</summary><div>${c.subs.map(b=>B(c,b)).join('')}</div></details>`:B(c,'','cpu')).join('')}</div></div>`)}

/* ---------- Investimentos ---------- */
V.invest=()=>{
  const l=iok()?invs():[],T=sum(l,x=>x.val||0),ap=sum(l,x=>x.ap||0);
  return abasIni()+(l.length?gde('Valor investido',T,ap?`Aporte de ${fmt(ap)} por mês`:'')+partes(l.map(x=>[x.val||0,`var(--c${corDe(x)})`]))+l.map(x=>btn('inve',`<span class="ivt" aria-hidden="true">${ic('up')}</span><span class="ivx"><span class="w2"><strong>${esc(x.name)}</strong><b>${fmt(x.val||0)}</b></span><small>${esc(x.inst||'Sem instituição')}${x.on?' • atualizado em '+dmy(String(x.on)):''}</small><span class="ivp">${[x.rend&&esc(x.rend),T>0&&!hidden&&pctOf(x.val||0,T)+' do total',x.ap&&'Aporte de '+fmt(x.ap)].filter(Boolean).map(t=>`<i>${t}</i>`).join('')}</span></span>`,'sec ivc',`data-id="${esc(x.id)}" style="--c:var(--c${corDe(x)})" aria-label="Atualizar ${esc(x.name)}"`)).join('')+largo('inve','Adicionar investimento')+'<p class="cap">Os valores são os que você digita. Toque em um investimento para atualizar. Eles ficam fora do saldo das contas.</p>':`<section class="sec">${investVazio()}</section>`)+taxasTela()+rendeTela()};

/* ---------- Assinaturas ---------- */
V.assin=()=>{
  const L=asL(),A=asAl(L),U=asAv(L),C=Object.entries(asD().c||{}).sort((a,b)=>a[1].on<b[1].on?1:-1),cur=ymOf(today()),pp=sum(C,c=>asPoupou(c[1])),mes=sum(L,x=>{const t=S.tx[x.o.id];let v=0;if(t.oc)return 0;for(const i of[x.r,...depois(x.r)]){const o=S.tx[i]&&[addM(cur,-1),cur,addM(cur,1),addM(cur,2)].map(m=>occ(S.tx[i],m,1)).find(o=>o&&ymOf(o.date)===cur);if(o)v+=o.val}return v});
  const pg=({o,cad,x})=>x.tst>=today()?`<span class="grn">Grátis até ${dm(addD(o.date,-1))}</span>, depois cobra`:cad>1?'Renova em '+dmy(o.date):`Pago todo dia ${+o.date.slice(8)}`;
  return gde('Compromisso mensal',sum(L,x=>x.mes),L.length?fmt(sum(L,x=>x.ano))+' por ano':'')+`<div>${btn('xpas',ic('mais0')+'Adicionar assinatura','btn adi','aria-haspopup="dialog"')}</div>
  ${A.some(a=>a.k!=='u')?`<section class="sec">${hd('Para decidir')}<div class="lst">${A.filter(a=>a.k!=='u').map(asLinha).join('')}</div></section>`:''}
  ${L.length?`<div class="ass0"><span>${pl(L.length,'assinatura','assinaturas')}</span><span>${fmt(mes)} este mês</span></div><div class="ctx0">${L.map(x=>{const o=x.o,c=S.card[o.card],a=c||S.acc[o.acc];return btn('xdet',`<span class="sbb">${inic(o.desc,hue(x.r))}${a?inic(c?cardName(c):accName(a),bankC(a),1):''}</span><span class="x"><strong>${esc(o.desc)}</strong><small>${pg(x)}${o.oc?' • fora do somatório':''}</small></span><b>${fmt(o.val)}</b>`,'',dat(o))}).join('')}</div>`:`<section class="sec">${vaz('tv','Streaming, música, nuvem, academia: junte aqui o que cobra sozinho. Eu aviso antes de um teste grátis virar cobrança e de uma anual renovar.')}</section>`}
  ${A.some(a=>a.k==='u')?`<section class="sec">${hd('Ainda usa?','A cada 3 meses eu pergunto, para nada ficar cobrando à toa.')}<div class="lst">${A.filter(a=>a.k==='u').map(asLinha).join('')}</div></section>`:''}
  ${U.length?`<section class="sec">${hd('Apareceram nos seus gastos','Se cobra todo mês, junte à lista. Se foi uma vez só, toque em Não é.')}<div class="lst">${U.map(o=>`<div class="ro lm ask"><span class="x"><strong>${esc(o.desc)}</strong><small>${fmt(o.val)} em ${dm(o.date)}</small></span>${btn('as','Juntar','btn',`data-id="${esc(o.id)}" aria-label="Juntar à lista: ${esc(o.desc)}"`)}${btn('asnao','Não é','btn',`data-v="${esc(o.desc)}" aria-label="Não é assinatura: ${esc(o.desc)}"`)}</div>`).join('')}</div></section>`:''}
  ${C.length?`<section class="sec">${hd('Canceladas',pp?`Você já deixou de pagar <b class="grn money">${fmt(pp)}</b>`:'A economia começa a contar na próxima cobrança que não vier')}<div class="lst">${C.map(([id,c])=>`<div class="ro"><span class="x"><strong>${esc(c.n)}</strong><small>Desde ${dmy(c.on)}</small></span><b class="grn">${fmt(asPoupou(c))}</b>${btn('astira',ic('x'),'ib',`data-id="${esc(id)}" aria-label="Tirar ${esc(c.n)} da lista"`)}</div>`).join('')}</div></section>`:''}`};

/* ---------- Pergunte: lê a frase por regras, neste aparelho. Lançamento sempre pede confirmação ---------- */
let CV=[],cvT='',cvS='';
const SUGS=['O que vence nos próximos 7 dias?','Quanto gastei este mês e onde?','O que fugiu do meu normal este mês?'];
// fundo de pontinhos: manchas que passeiam pela tela, e a densidade vira quadradinhos por uma matriz de limiares
const BAY=(()=>{let m=[[0]];while(m.length<8){const n=m.length;m=Array.from({length:2*n},(_,y)=>Array.from({length:2*n},(_,x)=>4*m[y%n][x%n]+[[0,2],[3,1]][+(y>=n)][+(x>=n)]))}return m.map(l=>l.map(v=>(v+.5)/64))})();
const PIX='<canvas class="pix" aria-hidden="true"></canvas>';let pixN=0;
function pixVivo(){
  const c=document.querySelector('.pix'),vez=++pixN;if(!c)return;const g=c.getContext('2d'),pare=matchMedia('(prefers-reduced-motion:reduce)').matches;let ult=0;
  const pinta=ms=>{const W=Math.ceil(c.clientWidth/4),H=Math.ceil(c.clientHeight/4);if(!W||!H)return;if(c.width!==W||c.height!==H){c.width=W;c.height=H}
    const t=ms/1000,M=[[.86+.3*Math.sin(t*.23),.42+.5*Math.sin(t*.31),.66],[.5+.5*Math.cos(t*.27+1),.92+.16*Math.sin(t*.4),.6],[.2+.34*Math.sin(t*.19+4),.25+.5*Math.cos(t*.22+2.5),.5]].map(([x,y,r])=>[x*W,y*H,r*W]),I=g.createImageData(W,H),D=new Uint32Array(I.data.buffer),k=document.documentElement.dataset.theme==='light'?0xffaee6d8:0xff012318;
    for(let y=0;y<H;y++){const B=BAY[y&7];for(let x=0;x<W;x++){let v=0;for(const m of M){const a=(x-m[0])/m[2],b=(y-m[1])/m[2],q=1-Math.sqrt(a*a+b*b);if(q>v)v=q}if(v*1.45>B[x&7])D[y*W+x]=k}}g.putImageData(I,0,0)};
  const anda=ms=>{if(vez!==pixN||!c.isConnected)return;if(ms-ult>62){ult=ms;pinta(ms)}requestAnimationFrame(anda)};
  pinta(performance.now());if(!pare)requestAnimationFrame(anda)}
function cvPeriodo(n){
  const td=today(),cur=ymOf(td),M=(m,t)=>({a:m+'-01',z:dateIn(m,31),t:t||'em '+mLow(m)+(m.slice(0,4)===cur.slice(0,4)?'':' de '+m.slice(0,4)),m});let m;
  if(/\bhoje\b/.test(n))return{a:td,z:td,t:'hoje'};if(/\bontem\b/.test(n))return{a:addD(td,-1),z:addD(td,-1),t:'ontem'};
  if(/semana passada/.test(n)){const s=addD(segDe(td),-7);return{a:s,z:addD(s,6),t:'na semana passada'}}if(/\bsemana\b/.test(n))return{a:segDe(td),z:addD(segDe(td),6),t:'nesta semana'};
  if(m=n.match(/ultim[oa]s (\d{1,3}) (dias?|mes(?:es)?)/))return m[2][0]==='d'?{a:addD(td,1-Math.max(1,+m[1])),z:td,t:`nos últimos ${m[1]} dias`}:{a:addD(dateIn(addM(cur,-Math.min(120,+m[1])),+td.slice(8)),1),z:td,t:`nos últimos ${m[1]} meses`};
  if(/mes passado/.test(n))return M(addM(cur,-1));if(/mes que vem|proximo mes/.test(n))return M(addM(cur,1));if(/ano passado/.test(n)){const y=cur.slice(0,4)-1;return{a:y+'-01-01',z:y+'-12-31',t:'em '+y}}if(/\b(este|neste|nesse|esse) ano\b|\bno ano\b/.test(n))return{a:cur.slice(0,4)+'-01-01',z:cur.slice(0,4)+'-12-31',t:'em '+cur.slice(0,4)};
  const k=MESN.findIndex(x=>new RegExp('\\b'+x+'\\b').test(n));if(k>=0){const y=n.match(/\b(20\d\d)\b/)?.[1];let q=(y||cur.slice(0,4))+'-'+p2(k+1);if(!y&&q>cur)q=addM(q,-12);return M(q)}
  return M(cur)}
const cvLin=l=>`<div class="cvl">${l.map(([t,v,c=''])=>`<p><span>${t}</span><b class="${c}">${v}</b></p>`).join('')}</div>`;
// assunto da pergunta: uma categoria, uma subcategoria ou palavras da descrição
const VAZIAS=/^(quanto|quantos|quantas|gastei|gasto|gastos|gastou|gastamos|paguei|comprei|onde|como|qual|quais|que|foi|foram|com|por|para|pra|meu|minha|meus|minhas|mes|meses|este|esta|esse|essa|neste|nesta|nesse|nessa|hoje|ontem|semana|passado|passada|ano|dia|dias|ultimo|ultimos|ultimas|total|tudo|mais|menos|ate|agora|tive|tenho|recebi|entrou|recebimento|recebimentos|ganhei|entradas?|saidas?|despesas?|receitas?|uma|uns|das|dos|nos|nas|pelo|pela|seu|sua|isso|vem|proximo|proximos|dinheiro|reais|compras?|feito|sobre|teve|houve|mostra|mostre|diz|lista|liste|ver)$/;
function cvTema(n){
  const w=n.split(/[^a-z0-9]+/).filter(x=>x.length>2&&!VAZIAS.test(x)&&!MESN.includes(x)&&!/^\d+$/.test(x));if(!w.length)return null;
  for(const c of cats('d')){const N=plainTxt(c.name).split(/[^a-z0-9]+/);if(w.some(x=>x.length>3&&N.includes(x)))return{t:c.name,f:o=>catDe(o)===c.id,c:c.id}}
  const D=o=>palC(o.desc).map(x=>soLetra(x)),W=palC(w.join(' '));if(W.length&&Object.values(S.tx).some(o=>W.every(x=>D(o).includes(x))))return{t:W.join(' '),f:o=>W.every(x=>D(o).includes(x))};
  for(const c of cats('d'))for(const b of c.subs)if(w.some(x=>x.length>3&&plainTxt(b).split(/[^a-z0-9]+/).includes(x)))return{t:b,f:o=>o.cat===c.id&&o.sub===b,c:c.id};
  return{t:w.join(' '),f:()=>false,nada:1}}
function cvResposta(f){ // devolve {h: o que dizer, ir: [texto do botão, ação, dados]}
  if(/\bmetas?\b|cofrinho/.test(plainTxt(f))&&xok()){const G=live('goal');return G.length?{h:`<p>Você tem <b>${fmt(savedAll())}</b> guardados em ${pl(G.length,'meta','metas')}.</p>`+cvLin(G.slice(0,6).map(g=>{const p=goalPlan(g);return[`${esc(g.name)}<small>${p.left?p.per?`${fmt(p.per)} por mês até ${monthYear(ymOf(g.due))}`:p.late?'O prazo passou':'Sem prazo':'Alcançada'}</small>`,p.left?'Faltam '+fmt(p.left):fmt(p.saved)]})),ir:['Ver metas','view','data-v="cofres"']}:{h:'<p>Você ainda não tem nenhuma meta.</p>',ir:['Criar meta','goal','']}}
  const n=plainTxt(f).replace(/[?!.,;]/g,' '),td=today(),cur=ymOf(td),ver=(t,v,x='')=>[t,'view',`data-v="${v}" ${x}`],q=d=>d<td?'atrasada':d===td?'hoje':d===addD(td,1)?'amanhã':'em '+dm(d);
  if(/\b(posso|daria|cabe|sobra|sobrar|sobrando)\b|\bda (para|pra)\b|fim do mes/.test(n)){const B=sum(live('acc'),bal),P=pend(cur),E=sum(P,o=>o.type==='r'?o.val:0),D=sum(P,o=>o.type==='d'?o.val:0),r=B+E-D;return{h:`<p>Se tudo o que está lançado acontecer, ${r<0?'faltam':'sobram'} <b class="${r<0?'red':'grn'}">${fmt(Math.abs(r))}</b> nas contas no fim de ${mLow(cur)}. Gastos que você ainda não lançou não entram nessa conta.</p>`+cvLin([['Saldo hoje',fmt(B)],['Ainda entra',fmt(E)],['Ainda sai',fmt(D)]]),ir:ver('Ver em aberto','lanc','data-f="p"')}}
  if(/previs|proximos meses|vermelho|negativ|apert|vai faltar/.test(n)){const P=efPlanoMes(6);if(!P)return{h:'<p>Cadastre sua conta com o saldo para eu calcular.</p>'};return{h:`<p>${P.pior.c<0?`O saldo fica no vermelho. No pior dia, ${dm(P.pior.d)}, faltam <b class="red">${fmt(-P.pior.c)}</b>.`:`Não falta em nenhum dia dos próximos 6 meses. O menor saldo é <b>${fmt(P.pior.c)}</b>, em ${dm(P.pior.d)}.`}</p>`+cvLin(P.L.map(x=>['Fim de '+mLow(x.m),fmt(x.c)])),ir:ver('Ver previsão','prev')}}
  if(/raio|padrao|fugiu|normal|estranh/.test(n)){
    const d=+td.slice(8),H=[1,2,3].map(k=>addM(cur,-k)).map(m=>gasEntre(m+'-01',dateIn(m,d))).filter(l=>l.length),L=gasEntre(cur+'-01',td);if(!H.length)return{h:'<p>Ainda não tenho meses anteriores para comparar. Com um mês completo de gastos eu já consigo.</p>'};
    const A=Object.fromEntries(byCat(L)),X=Object.entries(A).map(([k,v])=>{const m=sum(H,l=>Object.fromEntries(byCat(l))[k]||0)/H.length;return{k,v,m}}).filter(x=>x.v-x.m>=2000&&x.v>x.m*1.2).sort((a,b)=>(b.v-b.m)-(a.v-a.m)).slice(0,4),T=sum(L,o=>o.val),Md=Math.round(sum(H,l=>sum(l,o=>o.val))/H.length),g=L.slice().sort((a,b)=>b.val-a.val)[0],df=T-Md;
    return{h:`<p>Até hoje você gastou <b>${fmt(T)}</b> no dia a dia, ${df===0?'igual à':`<b class="${df>0?'red':'grn'}">${fmt(Math.abs(df))} ${df>0?'a mais':'a menos'}</b> que a`} média de ${H.length===1?'um mês atrás':H.length+' meses'} nesta mesma altura.</p>${X.length?'<p>O que passou do normal:</p>'+cvLin(X.map(x=>[esc(allCats()[x.k]?.name||'Sem categoria'),x.m<1?fmt(x.v)+', novo':`+${fmt(Math.round(x.v-x.m))}`,'red'])):'<p>Nenhuma categoria fugiu do normal.</p>'}${g?`<p>Maior compra: ${esc(g.desc)}, ${fmt(g.val)}.</p>`:''}`,ir:ver('Ver gastos','gastos')}}
  if(/assinatura/.test(n)&&!/gast/.test(n)){const L=asL();return L.length?{h:`<p>São <b>${pl(L.length,'assinatura','assinaturas')}</b>, ${fmt(sum(L,x=>x.mes))} por mês e ${fmt(sum(L,x=>x.ano))} por ano.</p>`+cvLin(L.slice(0,6).map(x=>[esc(x.o.desc),fmt(x.mes)])),ir:ver('Ver assinaturas','assin')}:{h:'<p>Você não tem assinaturas cadastradas.</p>',ir:ver('Ver assinaturas','assin')}}
  if(/\b(venc\w*|atrasad\w*|pendent\w*|a pagar|em aberto|tenho (que|de) pagar|pagar)\b/.test(n)){
    const P=/\b(mes|semana|hoje)\b/.test(n)||/ultim/.test(n)?cvPeriodo(n):null,k=+(n.match(/(\d{1,3}) dias/)?.[1]||7),z=P?P.z:addD(td,k),L=pend(ymOf(z)).filter(o=>o.type==='d'&&o.val>0&&o.date<=z&&(!/atrasad/.test(n)||o.date<td));
    return{h:L.length?`<p>${L.length===1?'É uma conta':`São ${L.length} contas`} até ${dm(z)}, somando <b>${fmt(sum(L,o=>o.val))}</b>.</p>`+cvLin(L.slice(0,8).map(o=>[`${esc(o.desc)}<small class="${o.date<td?'red':''}">${q(o.date)}</small>`,fmt(o.val)]))+(L.length>8?`<p>E mais ${L.length-8}.</p>`:''):`<p>Nada ${/atrasad/.test(n)?'atrasado':'em aberto até '+dm(z)}.</p>`,ir:ver('Ver em aberto','lanc','data-f="p"')}}
  if(/\blimite/.test(n)){const C=live('card').filter(c=>c.limit),T=sum(C,c=>c.limit),U=sum(C,usedOf);return{h:T?`<p>Você usou <b>${fmt(U)}</b> de ${fmt(T)}. ${U>T?'Passou '+fmt(U-T)+'.':'Ainda tem '+fmt(T-U)+'.'}</p>`+(C.length>1?cvLin(C.map(c=>[esc(cardName(c)),fmt(c.limit-usedOf(c))+' livres'])):''):'<p>Nenhum cartão tem limite cadastrado.</p>',ir:ver('Ver limites','cartoes','data-t="l"')}}
  if(/\bparcela/.test(n)){const I=installments();return{h:I.list.length?`<p>${I.list.length===1?'Você tem uma compra parcelada':`São ${I.list.length} compras parceladas`}. Faltam <b>${fmt(I.total)}</b>, e ${fmt(I.months[0][1])} caem em ${mLow(cur)}.</p>`+cvLin(I.list.slice(0,6).map(x=>[esc(x.t.desc)+`<small>até ${mShort(x.end)}/${x.end.slice(2,4)}</small>`,fmt(x.left)])):'<p>Nenhuma parcela em aberto.</p>',ir:ver('Ver parcelas','cartoes','data-t="p"')}}
  if(/\bfatura/.test(n)){const C=live('card');return{h:C.length?'<p>Suas faturas atuais:</p>'+cvLin(C.flatMap(c=>{const x=fatV(c),l=(m,v,d)=>[`${esc(cardName(c))}<small>${m===x.a?'aberta':'fechada'}, ${d<td?'venceu':'vence'} ${dm(d)}</small>`,fmt(v)];return[l(x.m,x.v,x.d),...(x.dv?[l(x.a,x.va,dueDate(c,x.a))]:[])]})):'<p>Nenhum cartão cadastrado.</p>',ir:ver('Ver cartões','cartoes')}}
  if(/\binvest/.test(n)&&!/gast/.test(n)){const l=invs();return{h:`<p>Você tem <b>${fmt(sum(l,x=>x.val||0))}</b> em ${pl(l.length,'investimento','investimentos')}.</p>`+cvLin(l.slice(0,6).map(x=>[esc(x.name),fmt(x.val||0)])),ir:ver('Ver investimentos','invest')}}
  const P=cvPeriodo(n);
  if(/\b(recebi\w*|entrou|entradas?|ganhei|receitas?|renda|salario)\b/.test(n)){const L=caixa().filter(x=>x.o.type==='r'&&x.date>=P.a&&x.date<=P.z);return{h:`<p>Entraram <b class="grn">${fmt(sum(L,x=>x.v))}</b> ${P.t}.</p>`+cvLin(L.slice(0,6).map(x=>[`${esc(x.o.desc)}<small>${dm(x.date)}</small>`,fmt(x.v)])),ir:ver('Ver fluxo de caixa','fluxo')}}
  if(/\b(saldo|quanto (eu )?tenho|nas contas|na conta)\b/.test(n)){const l=live('acc');return{h:`<p>Você tem <b>${fmt(sum(l,bal))}</b> nas contas.</p>`+(l.length>1?cvLin(l.map(a=>[esc(accName(a)),fmt(bal(a))])):''),ir:ver('Ver contas','contas')}}
  if(/\b(gast\w*|despesas?|comprei|paguei|compras?|onde)\b/.test(n)||cvTema(n)&&!cvTema(n).nada){
    const T=cvTema(n),L=gasEntre(P.a,P.z>td?td:P.z,1).filter(o=>(o.card||o.paid)&&(!T||T.f(o))),v=sum(L,o=>o.val);if(T&&!L.length)return{h:`<p>Não achei gasto com <b>${esc(T.t)}</b> ${P.t}.</p>`};
    return{h:`<p>Você gastou <b>${fmt(v)}</b>${T?' com '+esc(T.t):''} ${P.t}${T?`, em ${pl(L.length,'lançamento','lançamentos')}`:', contando contas fixas e compras no cartão pela data da compra'}.</p>`+cvLin(T?L.sort((a,b)=>b.val-a.val).slice(0,5).map(o=>[`${esc(o.desc)}<small>${dm(o.dc)}</small>`,fmt(o.val)]):byCat(L).slice(0,5).map(([k,x])=>[esc(allCats()[k]?.name||'Sem categoria'),fmt(x)])),ir:ver('Ver gastos','gastos')}}
  return{h:'<p>Essa eu ainda não sei responder. Sei falar de gastos, saldo, faturas, limites, parcelas, assinaturas, contas a vencer e quanto entrou. Também posso lançar, se você disser o valor: “50 mercado”.</p>'}}
function cvMsg(m,i){
  if(m.ag)return agMsg(m,i===CV.length-1);
  if(m.eu)return`<div class="cve">${esc(m.eu)}</div>`;
  if(!m.x){const r=cvResposta(m.q),a=AGS.find(a=>a.id===cvQuem(m.q));return`<div class="cvr">${a?`<span class="agc">${agAv(a.id)}<strong>${a.n}</strong></span>`:''}${r.h}${r.ir?btn(r.ir[1],r.ir[0]+ic('r'),'btn',r.ir[2]):''}<div class="cvf"><svg viewBox="0 0 100 100" aria-hidden="true">${MARCA}</svg>${btn('xcopia',ic('copia'),'ib',`data-v="${i}" aria-label="Copiar resposta"`)}</div></div>`}
  const t=m.x,a=S.card[t.card]||S.acc[t.acc],d=`data-v="${i}"`;
  if(m.st)return`<div class="cvr"><p>${esc(m.st)}</p></div>`;
  return`<div class="cvr">${m.l?.length?`<p>Já existe em aberto. É esta?</p>${m.l.map((o,j)=>btn('xcas',`<strong>${o.type==='r'?'Receber':'Dar baixa em'} ${esc(o.desc)}</strong><small>${dl(o.date)} ${fmt(m.p.val||o.val)}</small>`,'btn casa',`${d} data-k="${j}"`)).join('')}<p>${m.p.val?'Ou lance como novo:':''}</p>`:'<p>Posso lançar assim?</p>'}
  ${t.val?`<div class="cvp">${sbo(t)}<span class="x"><strong>${esc(t.desc)}</strong><small>${dCurta(t.date)} • ${t.type==='t'?'Transferência':esc(catShow(t))}</small><small>${esc(t.type==='t'?onde(t):a?S.card[t.card]?cardName(a):accName(a):'Sem conta')}${t.rep==='p'?` • ${t.of}x`:t.rep?' • todo mês':''}</small></span><b class="${t.type==='r'||t.val<0?'grn':''}">${t.type==='r'?'+':''}${fmt(Math.abs(t.val))}</b></div><div class="cvb">${btn('xlan',t.type==='r'?'Lançar entrada':'Lançar','btn pri',d)}${btn('xmud','Mudar','btn',d)}${btn('xnao','Não','btn',d)}</div>`:btn('xnao','Nenhuma','btn',d)}</div>`}
// quem do time responde: o agente do assunto assina a resposta
const CVQ=[['meta',/\bmetas?\b|cofrinho/],['missao',/missao|desafio/],['freio',/limite/],['vigia',/vence|atrasad|previs|vermelho|negativ|vai faltar|saldo/],['detetive',/assinatura|repetid|duplicad/],['comparar',/compar|mes passado|fugiu|normal/],['bomdia',/\bontem\b|\bhoje\b|por dia/],['semana',/semana/],['cacador',/juros|tarifa|economiz/],['organiza',/categoria/],['bronca',/gast/]];
const cvQuem=q=>{const n=plainTxt(q);return CVQ.find(([k,r])=>agS.t[k]&&r.test(n))?.[0]};
const cvTime=()=>{const L=AGS.filter(a=>agS.t[a.id]);return`<section class="cvt"><h3>${L.length?'Chame alguém do seu time':'Ninguém no seu time ainda'}</h3>${L.length?`<div class="cvtl">${L.map(a=>btn('xcha',agAv(a.id)+`<span>${a.n}</span>`,'',`data-v="${a.id}"`)).join('')}</div>`:btn('view','Conhecer os agentes'+ic('r'),'btn','data-v="agentes"')}</section>`};
// conversas anteriores: guarda só as perguntas; ao reabrir, as respostas saem com os números de agora
let cvId=0;
const cvHis=()=>{try{const l=JSON.parse(localStorage.getItem('papos'));return Array.isArray(l)?l.filter(c=>c&&Number.isFinite(c.em)&&Array.isArray(c.p)&&c.p.length&&c.p.every(q=>typeof q==='string')).slice(0,15):[]}catch{return[]}};
const cvGuarda=q=>{if(!cvId)cvId=Date.now();const l=cvHis(),c=l.find(x=>x.em===cvId);if(c)c.p=[...c.p,q].slice(-20);else l.unshift({em:cvId,p:[q]});guarda('papos',JSON.stringify(l.slice(0,15)))};
const cvNova=()=>{CV=[];cvS=cvT='';cvId=0};
function folhaH(){const l=cvHis(),q=em=>{const d=new Date(em),k=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;return k===today()?'Hoje':k===addD(today(),-1)?'Ontem':dm(k)};
  janela('Conversas',`<div class="bks">${l.length?`<div class="ctx0">${l.map(c=>btn('xhab',`<span class="sb0">${ic('chat')}</span><span class="x"><strong>${esc(c.p[0])}</strong><small>${q(c.em)}${c.p.length>1?' • '+pl(c.p.length,'pergunta','perguntas'):''}</small></span>${ic('r')}`,'',`data-v="${c.em}"`)).join('')}</div><p class="cap">Ficam só neste aparelho. Ao abrir, as respostas vêm com os números de hoje.</p>`:'<p class="wv0">Suas perguntas vão aparecer aqui.</p>'}<div class="agk">${btn('xlimpa','Nova conversa','btn pri')}${l.length?btn('xhap','Apagar todas','btn'):''}</div></div>`)}
// o menu do +
const anxFecha=()=>{const m=$('anx');if(m){m.remove();$('cvA')?.setAttribute('aria-expanded','false')}};
function anxAbre(){if($('anx'))return anxFecha();$('cvA').setAttribute('aria-expanded','true');
  document.querySelector('.cvi').insertAdjacentHTML('beforeend',`<div id="anx" role="menu" aria-label="Anexar"><label role="menuitem" tabindex="0"><span class="sb0">${ic('clipe')}</span><span><strong>Arquivo</strong><small>Fatura ou extrato em PDF, CSV ou OFX</small></span><input type="file" id="anf" class="sr" tabindex="-1"></label>${btn('view',`<span class="sb0">${ic('luz')}</span><span><strong>Agentes</strong><small>Ver quem está no seu time</small></span>`,'','role="menuitem" data-v="agentes"')}</div>`);$('anx').firstElementChild.focus({preventScroll:true})}
document.addEventListener('click',e=>{if($('anx')&&!e.target.closest('#anx,#cvA'))anxFecha()});
document.addEventListener('keydown',e=>{if(!$('anx'))return;if(e.key==='Escape'){anxFecha();$('cvA')?.focus()}else if(e.key==='Enter'&&e.target.matches('#anx label')){e.preventDefault();$('anf').click()}});
document.addEventListener('change',e=>{if(e.target.id!=='anf'||!e.target.files[0])return;const f=e.target.files[0];anxFecha();if(imp?.busy)return toast('Ainda estou gravando a importação anterior.');imp=null;view='importar';go();if(imp)readFile(f)});
V.conversa=()=>`${CV.length?'':PIX}<div class="cvm" id="cvm" aria-live="polite">${CV.length?CV.map(cvMsg).join(''):`<div class="cv0"><svg viewBox="0 0 100 100" aria-hidden="true">${MARCA}</svg><h2>Como posso te ajudar?</h2><div>${SUGS.map(t=>btn('xper',ic('seta')+`<span class="x">${t}</span>`+ic('sai'),'',`data-v="${t}"`)).join('')}</div>${cvTime()}</div>`}</div>
  <div class="cvi"><p id="cvS" role="status">${esc(cvS)}</p><div>${arco()}${btn('xanx',ic('mais0'),'ib','id="cvA" aria-haspopup="menu" aria-expanded="false" aria-label="Anexar ou chamar um agente"')}<label><span class="sr">Envie uma mensagem</span><input id="cvT" maxlength="200" autocomplete="off" enterkeyhint="send" placeholder="Envie uma mensagem" value="${esc(cvT)}"></label>${btn('xmic',ic(cvT.trim()?'envia':'mic'),'ib cvg',`id="cvB" aria-label="${cvT.trim()?'Enviar':'Falar'}"`)}</div></div>`;
const cvFim=()=>{render();scrollTo(0,document.documentElement.scrollHeight)};
function cvManda(f){
  f=String(f).trim();if(!f)return;cvT='';cvS='';CV.push({eu:f});if(CV.length>60)CV=CV.slice(-60);if($('cvT'))$('cvT').value='';
  let x=entende(f);if(!x.val&&!x.perg&&/^\d[\d.]*(,\d{1,2})? +[a-zà-ú]/i.test(f))x=entende(f.replace(/^[\d.,]+/,'$& reais')); // "50 mercado"
  const l=x.perg?[]:contasDe(x,f);CV.push(!x.perg&&(x.val||l.length)?{x:txDaFrase({...x,val:x.val||0}),p:x,l,f}:{q:f});if(CV.at(-1).q)cvGuarda(f);cvFim()}
/* a barra do pé vira uma caixa de texto sobre a própria tela, com a borda da tela acesa */
function cpAbre(){const c=$('cmp');c.innerHTML=`<div class="brl" aria-hidden="true"><i></i></div><div class="cpx"><label><span class="sr">Pergunte ou lance um gasto</span><textarea id="cpT" rows="2" maxlength="200" autocomplete="off" enterkeyhint="send" placeholder="Pergunte ou lance um gasto"></textarea></label>${btn('xcpx',ic('x'),'ib cpf','aria-label="Fechar"')}<div>${btn('impf',ic('scan'),'ib','aria-label="Importar fatura" title="Importar fatura"')}${btn('xcpm',ic('mic'),'ib','aria-label="Falar" title="Falar"')}${btn('xcpc',ic('chat'),'ib','aria-label="Abrir a conversa" title="Abrir a conversa"')}${btn('xcps',ic('envia'),'ib cpg','id="cpB" aria-label="Enviar" disabled')}</div></div>`;
  c.showModal();cpSobe();$('cpT').focus()}
const cpManda=()=>{const t=$('cpT').value.replace(/\s+/g,' ').trim();if(!t)return;$('cmp').close();abreTela('conversa');cvManda(t)};
// o teclado do celular cobre o pé da página: a caixa sobe o tanto que ele ocupa
const cpSobe=()=>{const v=window.visualViewport;if(v&&$('cmp').open)$('cmp').style.setProperty('--tec',Math.max(0,innerHeight-v.height-v.offsetTop)+'px')};
window.visualViewport?.addEventListener('resize',cpSobe);window.visualViewport?.addEventListener('scroll',cpSobe);
$('cmp').addEventListener('click',e=>{if(e.target===$('cmp')||e.target.closest('.brl'))$('cmp').close()});
document.addEventListener('input',e=>{if(e.target.id==='cpT')$('cpB').disabled=!e.target.value.trim()});
document.addEventListener('keydown',e=>{if(e.target.id==='cpT'&&e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();cpManda()}});
// o arco que corre em volta do campo: traços com a mesma ponta e comprimentos diferentes, somados, fazem a cauda sumir aos poucos
const arco=()=>`<svg class="arco" aria-hidden="true" style="--d:-${Date.now()%3700}ms">${[1.5,3.5,6,8.5,11,13.5,16,18.5,21,23.5,26,28.5,31,33.5].map(l=>`<rect pathLength="100" rx="29.5" style="--l:${l}px;stroke-dasharray:${l} ${100-l}"/>`).join('')}</svg>`;
/* Contas, Cartões e Investimentos deslizam de lado, na ordem das abas */
document.addEventListener('click',e=>{
  const b=e.target.closest?.('.qab [data-a=view]');if(!b||b.dataset.ja||!document.startViewTransition||matchMedia('(prefers-reduced-motion:reduce)').matches||wide.matches)return;
  const O=['inicio','cartoes','invest'],de=O.indexOf(view),para=O.indexOf(b.dataset.v);if(de<0||para<0||de===para)return;
  e.stopImmediatePropagation();e.preventDefault();const h=document.documentElement;h.dataset.ir=para>de?'d':'e';h.classList.toggle('qfx',para!==1);b.dataset.ja=1;
  const t=document.startViewTransition(()=>b.click());t.finished.finally(()=>{delete h.dataset.ir;h.classList.remove('qfx')})},true);
/* No celular, o dedo também passa de uma aba para a outra: a tela vizinha vem junto e o topo fica parado. */
const ABS=['inicio','cartoes','invest'];let ar0=null,arJa=false;
// monta a tela vizinha sem sair desta; o que ela mexe no caminho volta como estava
function espiaV(v){const g=[view,ym,mode,selCard,abaC,pop,calOn];calOn=false;try{if(v==='cartoes'){fatAtual();abaC='f'}else if(antesFat)[ym,mode]=antesFat;view=v;return V[v]()}finally{[view,ym,mode,selCard,abaC,pop,calOn]=g}}
// o que rola de lado debaixo do dedo fica com o gesto, até chegar ao fim
const rolaX=(t,s)=>{for(let n=t;n&&n.id!=='main';n=n.parentElement){const m=n.scrollWidth-n.clientWidth;if(m>4&&/auto|scroll/.test(getComputedStyle(n).overflowX)&&(s>0?n.scrollLeft<m-3:n.scrollLeft>3))return true}return false};
document.addEventListener('touchstart',e=>{
  if(ar0){if(!ar0.fim&&ar0.on)arSolta(true);else if(!ar0.fim)ar0=null;return}
  const t=e.target;if(e.touches.length!==1||!ABS.includes(view)||wide.matches||wEd||!loaded||calOn&&view==='cartoes'||document.querySelector('dialog[open]')||!t.closest?.('#main')||t.closest('input,select,textarea'))return;
  const p=e.touches[0];ar0={t,x:p.clientX,y:p.clientY,ux:p.clientX,ut:e.timeStamp,v:0,dx:0,L:innerWidth}},{passive:true});
function arComeca(s){ // s: 1 puxa a da direita, -1 a da esquerda
  const A=ar0,w=document.querySelector('#main>.vw'),b=document.body;if(A.g){A.g.remove();A.g=null}A.s=s;A.w=w;A.topo=scrollY<8;A.para=ABS[ABS.indexOf(view)+s];b.classList.add('arra');w.classList.toggle('arp',A.topo);
  if(A.para){const g=document.createElement('div');g.className=`vw v-${A.para} arg`;g.inert=true;g.innerHTML=espiaV(A.para);g.style.cssText=`top:${w.offsetTop+(A.topo?0:scrollY)}px;left:${w.offsetLeft}px;width:${w.offsetWidth}px`;if(A.topo){const q=g.firstElementChild;if(q)q.style.visibility='hidden'}g.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));w.after(g);A.g=g;const c=g.querySelector('.rol'),q=c?.querySelector('[aria-pressed=true]');if(q)c.scrollLeft=q.offsetLeft-c.offsetLeft-(c.clientWidth-q.offsetWidth)/2}
  b.classList.toggle('vemi',A.para==='inicio')}
function arPoe(dx){const A=ar0,b=document.body.style;A.dx=dx;b.setProperty('--ax',dx+'px');b.setProperty('--gx',dx+A.s*A.L+'px');b.setProperty('--lx',(A.para==='inicio'?dx+A.s*A.L:view==='inicio'?dx:0)+'px')}
document.addEventListener('touchmove',e=>{const A=ar0;if(!A||A.fim)return;if(e.touches.length!==1)return;const p=e.touches[0],x=p.clientX-A.x,y=p.clientY-A.y;
  if(!A.on){if(Math.abs(x)<8&&Math.abs(y)<8)return;if(sg0?.ok||Math.abs(x)<Math.abs(y)*1.25||!e.cancelable||rolaX(A.t,x<0?1:-1)){ar0=null;return}A.on=true;soltaW?.()}
  if(e.cancelable)e.preventDefault();if(A.w&&!A.w.isConnected){arLimpa();return}
  const s=x<0?1:-1;if(s!==A.s)arComeca(s);const d=e.timeStamp-A.ut;if(d>0){A.v=.6*(p.clientX-A.ux)/d+.4*A.v;A.ux=p.clientX;A.ut=e.timeStamp}
  arPoe(A.para?x:x*.22)},{passive:false});
function arLimpa(){const A=ar0,b=document.body;ar0=null;A?.g?.remove();A?.w?.classList.remove('arp');b.classList.remove('arra','arv','vemi');for(const k of['--ax','--gx','--lx'])b.style.removeProperty(k)}
function arSolta(nao){const A=ar0;if(!A)return;if(!A.on){ar0=null;return}if(!A.w){arLimpa();return}
  const vai=!nao&&A.para&&A.g?.isConnected&&(Math.abs(A.dx)>A.L*.3||-A.v*A.s>.4&&Math.abs(A.dx)>24),fim=()=>{if(ar0!==A)return;const w=A.w.isConnected;arLimpa();if(!vai||!w)return;
      const q=document.querySelector(`#main .qab [data-a=view][data-v=${A.para}]`);if(!q)return;q.dataset.ja=1;arJa=true;try{q.click()}finally{arJa=false}document.querySelector('#main>.vw')?.classList.remove('an')};
  A.fim=true;if(vai)A.w.querySelectorAll('.qab [data-a=view]').forEach(q=>q.classList.toggle('lig',q.dataset.v===A.para));
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return fim();document.body.classList.add('arv');requestAnimationFrame(()=>{if(ar0===A)arPoe(vai?-A.s*A.L:0)});setTimeout(fim,270)}
document.addEventListener('touchend',()=>{if(ar0&&!ar0.fim)arSolta()});document.addEventListener('touchcancel',()=>{if(ar0&&!ar0.fim)arSolta(true)});
const cvVoz=()=>{const b=$('cvB');ouvir({vivo:()=>view==='conversa'&&!!$('cvB'),txt:x=>{cvS=x;if($('cvS'))$('cvS').textContent=x},liga:on=>{const e=$('cvB')||b;e.setAttribute('aria-label',on?'Parar de ouvir':'Falar');e.classList.toggle('ouve',on)},foco:()=>$('cvT')?.focus(),ok:x=>cvManda(x)})};
async function cvLanca(i){const m=CV[i];if(!m?.x||m.st||gravando)return;gravando=true;try{if(await commit([['tx',m.x.id,m.x]],'Lançado.'))m.st=`Pronto, lancei ${m.x.desc}: ${fmt(Math.abs(m.x.val))}.`;else if(semSal)m.st='Não lancei: falta saldo na conta.'}finally{gravando=false}cvFim()}
async function cvCasa(i,j){const m=CV[i],o=m?.l?.[j];if(!o||m.st)return;casos={x:m.p,l:m.l};if(o.inv)m.st='Abri o pagamento da fatura para você confirmar.';await casar(j);const t=S.tx[o.id];if(!o.inv&&t&&occ(t,o.m)?.paid)m.st=`Pronto, ${o.desc} está ${o.type==='r'?'recebido':'pago'}.`;if(view==='conversa')cvFim()}
function cvMuda(i){const m=CV[i];if(!m?.x||m.st)return;m.st='Abri o formulário para você ajustar.';render();open('tx');if($('fala')){$('fala').value=m.f;preenche()}}
document.addEventListener('input',e=>{const t=e.target;if(t.id==='cvT'){const a=!!cvT.trim();cvT=t.value;if(a!==!!cvT.trim()){$('cvB').innerHTML=ic(a?'mic':'envia');$('cvB').setAttribute('aria-label',a?'Falar':'Enviar')}}
  if(t.id==='wq'){const b=plainTxt(t.value);document.querySelectorAll('.wgal [data-n]').forEach(d=>d.hidden=!!b&&!plainTxt(WID[d.dataset.n][0]).includes(b))}});
document.addEventListener('keydown',e=>{if(e.target.id==='cvT'&&e.key==='Enter'){e.preventDefault();cvManda(e.target.value)}});
const abreTela=v=>{$('mais').close();view=v;go()};
/* ---------- calendário dos compromissos: faturas, assinaturas e contas ---------- */
let calOn=false,calM='',calT='m',calD='';
function compr(m){
  const L=[],v=new Set,S1=new Map(asL().flatMap(x=>[x.r,...depois(x.r)].map(i=>[i,x.r]))),K=[addM(m,-1),m,addM(m,1)];
  const poe=(o,t)=>{const k=(o.inv?'f':'')+o.id+o.date;if(o&&ymOf(o.date)===m&&!v.has(k)){v.add(k);L.push({o,t})}};
  for(const k of K){for(const c of Object.values(S.card)){const o=invItem(c,k);if(o&&(o.val>0||o.pago))poe(o,'f')}
    for(const[i]of S1){const t=S.tx[i],o=t&&occ(t,k);if(o)poe(o,'a')}
    for(const o of month(k))if(!o.card&&o.type==='d'&&!S1.has(o.id)&&(S.tx[o.id].rep||!o.paid))poe(o,'c')}
  return L.sort((a,b)=>a.o.date<b.o.date?-1:a.o.date>b.o.date?1:b.o.val-a.o.val)}
const calIc=({o,t})=>t==='f'?inic(cardName(S.card[o.id]),bankC(S.card[o.id]),1):t==='a'?inic(o.desc,hue(o.id)):sbo(o);
function calTela(){
  const td=today(),L=compr(calM),F=L.filter(x=>!x.o.card),T=sum(F,x=>x.o.val),P=sum(F,x=>x.o.paid?0:x.o.val-(x.o.pago||0)),foi=o=>o.paid||o.card&&o.date<td,dias=dim(calM),vz=(wdOf(calM+'-01')+6)%7,nav=(a,i,v,t)=>btn(a,ic(i),'ib',`data-v="${v}" aria-label="${t}"`);
  const topo=`<div class="calt"><h2>${cap1(mLow(calM))}${calM.slice(0,4)===td.slice(0,4)?'':' '+calM.slice(0,4)}</h2>${nav('xcalm','l',-1,'Mês anterior')}${nav('xcalm','r',1,'Próximo mês')}</div>${tri('xcalt',[['m','Mensal'],['d','Diária']],calT,'Calendário')}`;
  if(calT==='m')return topo+`<div class="calg"><div class="cals" aria-hidden="true">${['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'].map(x=>`<span>${x}</span>`).join('')}</div><div class="cald">${'<i></i>'.repeat(vz)}${[...Array(dias).keys()].map(i=>{const d=calM+'-'+p2(i+1),l=L.filter(x=>x.o.date===d);return btn('xcald',`<b>${i+1}</b>${l.slice(0,2).map(x=>`<span class="${foi(x.o)?'jf':''}">${calIc(x)}</span>`).join('')}${l.length>2?`<small>+${l.length-2}</small>`:''}`,'',`data-d="${d}" ${d===td?'aria-current="date"':''} aria-label="${d===td?'Hoje, ':''}dia ${i+1}${l.length?': '+esc(l.map(x=>x.o.desc+(foi(x.o)?' (já foi)':'')).join(', ')):', nada'}"`)}).join('')}</div></div>
  <div class="ass0"><span>${pl(L.length,'compromisso','compromissos')}, ${fmt(T)}</span><span>${P>0?'Falta '+fmt(P):L.length?'Tudo pago':''}</span></div><p class="cap">Faturas, assinaturas, contas fixas e o que está em aberto. O que já passou ou foi pago fica apagado. A assinatura no cartão não entra na soma, porque já está na fatura.</p>`;
  const s=segDe(calD),l=L.filter(x=>x.o.date===calD),D=[...Array(7).keys()].map(i=>addD(s,i)),tem=Object.fromEntries([...new Set(D.map(ymOf))].map(m=>[m,m===calM?L:compr(m)])),px=compr(calM).concat(compr(addM(calM,1))).find(x=>x.o.date>calD);
  return topo+`<div class="calw">${btn('xcald',ic('l'),'',`data-d="${addD(calD,-7)}" aria-label="Semana anterior"`)}${D.map(d=>btn('xcald',`<small>${SEM[diaSem(d)].slice(0,3)}</small><b>${+d.slice(8)}</b><i ${tem[ymOf(d)].some(x=>x.o.date===d)?'class="t"':''}></i>`,'',`data-d="${d}" aria-pressed="${d===calD}" aria-label="${SEM[diaSem(d)]}, dia ${+d.slice(8)}"`)).join('')}${btn('xcald',ic('r'),'',`data-d="${addD(calD,7)}" aria-label="Próxima semana"`)}</div>
  ${l.length?gde(calD===td?'Hoje':diaN(calD),sum(l,x=>x.o.val),pl(l.length,'compromisso','compromissos')):''}<div>${l.map(x=>linhaA(x.o)).join('')}</div>${l.length?'':`<section class="sec">${vaz('cal',`Nada marcado para ${calD===td?'hoje':dm(calD)}.${px?` O próximo é ${esc(px.o.desc)}, em ${dm(px.o.date)}.`:''}`,px?btn('xcald','Ir para '+dm(px.o.date),'btn',`data-d="${px.o.date}"`):'')}</section>`}`}
for(const k of['cartoes','assin']){const f=V[k];V[k]=()=>calOn?calTela():(k==='cartoes'?abasIni():'')+f()}

/* ---------- Gastos por categoria ---------- */
let ctT='g',ctDia=false;
const gasCat=(M,dia)=>{const td=today();return M.flatMap(gastosDe).filter(o=>o.dc<=td&&gasto1(o)&&!(dia&&o.fora))};
// rosca com uma fatia por cor; fatia pequena ganha um tamanho mínimo para continuar visível
function roscaC(l,meio){
  const T=sum(l,x=>x[0]),mn=4.600;let f=l.filter(x=>x[0]>0);if(f.length>8)f=[...f.slice(0,7),[sum(f.slice(7),x=>x[0]),'var(--fline)']];
  const pq=f.filter(x=>x[0]/T*100<mn),gr=100-pq.length*mn,Tg=sum(f.filter(x=>!pq.includes(x)),x=>x[0]);let a=0;
  const arco=(i,z,c)=>`<circle cx="60" cy="60" r="50" pathLength="100" style="stroke:${c}" stroke-dasharray="${Math.max(.01,z-i).toFixed(2)} 200" stroke-dashoffset="${(-i).toFixed(2)}"/>`;
  const h=!f.length?'<circle class="r0" cx="60" cy="60" r="50"/>':f.map(x=>{const w=pq.includes(x)?mn:x[0]/Tg*gr,i=a+2.100,z=a+w-2.100;a+=w;return arco(i,Math.max(i+.01,z),x[1])}).join('');
  return`<div class="ros rosc"><svg viewBox="0 0 120 120" aria-hidden="true">${h}</svg><p>${meio}</p></div>`}
V.cats=()=>{
  const M=isY()?yr():[ym],L=gasCat(M,ctDia),G=byCat(L),T=sum(G,x=>x[1]),cor=k=>k&&corOf(k)?`var(--c${corOf(k)})`:'var(--mut)',N=k=>esc(allCats()[k]?.name||'Sem categoria'),pc=v=>T>0&&!hidden?pctOf(v,T):'';
  const bola=(k,sb)=>`<span class="ctb" style="--c:${cor(k)}" aria-hidden="true">${ICAT[k]?ic(ICAT[k]):k?esc(emoOf(k,sb)):ic('tag')}</span>`,doK=(o,k)=>(allCats()[o.cat]?o.cat:'')===k,linha=(k,sb,n,v,x,id)=>`<details class="cta0" data-k="ct-${esc(id)}"><summary>${bola(k,sb)}<span class="x"><strong>${n}</strong><small>${pc(v)}</small></span><b>${fmt(v)}</b>${ic('d','cv1')}</summary><div>${x}</div></details>`;
  const ver=k=>largo('xctl','Ver lançamentos',`data-k="${esc(k||'-')}"`),subs=k=>{const m={};for(const o of L)if(doK(o,k))m[o.sub||'']=(m[o.sub||'']||0)+o.val;return Object.entries(m).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1])};
  const H=ctT==='g'?G.map(([k,v])=>linha(k,'',N(k),v,`<div class="cvl">${subs(k).map(([b,x])=>`<p><span>${b?esc(emoOf(k,b))+' '+esc(b):'Sem subcategoria'}</span><b>${fmt(x)}</b></p>`).join('')}</div>${ver(k)}`,'g'+k))
    :G.flatMap(([k])=>subs(k).map(([b,x])=>({k,b,x}))).sort((a,b)=>b.x-a.x).map(({k,b,x})=>{const l=L.filter(o=>doK(o,k)&&(o.sub||'')===b).sort((a,b)=>a.dc<b.dc?1:-1);return linha(k,b,b?esc(b):N(k),x,l.slice(0,20).map(o=>linhaA({...o,date:o.dc})).join('')+(l.length>20?`<p class="cap">E mais ${l.length-20}.</p>`:''),'s'+k+b)});
  return roscaC(G.map(([k,v])=>[v,cor(k)]),`<b style="--n:${ems(fmt(T))}">${fmt(T)}</b><small>${ctDia?'no dia a dia, ':'gastos '}${isY()?'em '+ym.slice(0,4):ym===ymOf(today())?'neste mês':'em '+mLow(ym)}</small>`)+tri('xct',[['c','Categorias'],['g','Grupos']],ctT,'Ver por')+(H.length?`<div class="ctas">${H.join('')}</div>`:`<section class="sec">${vaz('bag','Nenhum gasto neste período.')}</section>`)
  +btn('xctd',`<span class="x">Só o dia a dia<small>Deixa de fora contas fixas e parcelas antigas</small></span><i class="lig0"></i>`,'dtr',`role="switch" aria-checked="${ctDia}"`)};

/* ---------- Avisos: regras fixas, calculadas na hora ---------- */
let avOk=[];try{const a=JSON.parse(localStorage.getItem('avok'));if(Array.isArray(a))avOk=a.filter(x=>typeof x==='string')}catch{}
const P_td=(p,td)=>{const x=p.C.find(c=>c.c<0),l=addD(td,30);if(!x||x.d>l)return null;const r=p.C.filter(c=>c.d<=l).reduce((a,b)=>b.c<a.c?b:a);return{d:x.d,pd:r.d,v:-r.c}}; // só o que falta em até 30 dias
function avisosL(){
  const td=today(),P=pend(ymOf(addD(td,3))).filter(o=>o.type==='d'&&o.val>0&&o.date<=addD(td,3)),g={},R=[];
  for(const c of live('card'))if(c.limit){const u=usedOf(c),r=u/c.limit;if(r>=.8)R.push({c,u,r})}
  for(const t of Object.values(S.tx))if(t.type==='d'&&!t.rep&&!t.lbl&&t.val>0&&t.date<=td&&t.date>=addD(td,-30))(g[[t.date,t.card||t.acc||'',t.val,soLetra(t.desc)].join('|')]??=[]).push(t);
  const w=efLigado()?efSem():null,se=w&&w.lim>0&&w.pc>=80?[w]:[],vo=efVon().filter(x=>!x.r&&x.falta<=0);
  const pf=efPlanoMes(2),fa=pf&&pf.pior.c<0&&P_td(pf,td);
  return{fa:fa?[fa]:[],se,vo,at:P.filter(o=>o.date<td),px:P.filter(o=>o.date>=td),li:R.sort((a,b)=>b.r-a.r),du:Object.entries(g).filter(([k,l])=>l.length>1&&!avOk.includes(k+'|'+l.length)).map(([k,l])=>({k:k+'|'+l.length,l}))}}
const avisosN=()=>{const a=avisosL();return a.at.length+a.px.length+a.li.length+a.du.length+a.se.length+a.vo.length+a.fa.length};
V.avisos=()=>{
  const a=avisosL(),n=a.at.length+a.px.length+a.li.length+a.du.length+a.se.length+a.vo.length+a.fa.length,td=today(),sec=(t,h)=>h?`<h2 class="dia">${t}</h2>${h}`:'';
  return`<div class="gde"><span>${n===1?'Precisa':'Precisam'} de você</span><b style="--n:3">${n||'Nada'}</b><small>${n?[a.at.length&&pl(a.at.length,'conta atrasada','contas atrasadas'),a.px.length&&a.px.length+' para vencer',a.li.length&&pl(a.li.length,'limite alto','limites altos'),a.du.length&&pl(a.du.length,'possível repetida','possíveis repetidas'),a.se.length&&'limite da semana',a.fa.length&&'saldo no vermelho',a.vo.length&&pl(a.vo.length,'compra para decidir','compras para decidir')].filter(Boolean).join(' • '):'Nenhuma conta vence nos próximos 3 dias e seus cartões estão com folga.'}</small></div>${btn('view',`<span class="sb0">${ic('cal')}</span><span class="x"><strong>Resumo da semana</strong><small>${intv(segDe(td),addD(segDe(td),6))}</small></span>${ic('r')}`,'k avl','data-v="semana"')}<div>
  ${sec('Atrasadas',a.at.map(linhaA).join(''))}${sec('Vencem até '+dm(addD(td,3)),a.px.map(linhaA).join(''))}${sec('O saldo pode não dar',a.fa.map(x=>`<div class="ctx0">${btn('view',`<span class="sb0" style="--c:var(--red)">${ic('al')}</span><span class="x"><strong>Faltam ${fmt(x.v)}</strong><small>${x.pd===td?'Hoje':'No dia '+dm(x.pd)}, pela previsão</small></span>${ic('r')}`,'','data-v="prev"')}</div>`).join(''))}
  ${sec('Limite da semana',a.se.map(x=>`<div class="ctx0">${btn('edt',`<span class="sb0" style="--c:var(--${x.resta<0?'red':'ora'})">${ic('dial')}</span><span class="x"><strong>Gastos da semana</strong><small class="${x.resta<0?'red':'ora'}">${x.resta<0?`Passou ${fmt(-x.resta)} do limite`:`Ainda cabem ${fmt(x.resta)}`}</small></span><b>${hidden?'••':Math.floor(x.pc)}%</b>`,'','data-v="lim"')}</div>`).join(''))}${sec('Ainda quer comprar?',a.vo.map(x=>`<div class="ctx0">${btn('edt',`<span class="sb0">${ic('bag')}</span><span class="x"><strong>${esc(x.t)}</strong><small>A espera acabou</small></span><b>${fmt(x.v)}</b>`,'','data-v="von"')}</div>`).join(''))}
  ${sec('Limite dos cartões',a.li.map(({c,u,r})=>`<div class="ctx0">${btn('card',`${inic(cardName(c),bankC(c),1)}<span class="x"><strong>${esc(cardName(c))}</strong><small class="${r>=1?'red':'ora'}">${u>c.limit?'Passou '+fmt(u-c.limit)+' do limite':r>=1?'Limite todo usado':`Sobram ${fmt(c.limit-u)}`}</small></span><b>${hidden?'••':Math.floor(r*100)}%</b>`,'',`data-id="${esc(c.id)}"`)}</div>`).join(''))}
  ${sec('Confira: pode ser repetido',a.du.map(({k,l})=>`<section class="sec avd"><p><strong>${esc(l[0].desc)}</strong> aparece ${l.length} vezes em ${dm(l[0].date)}, com o mesmo valor de ${fmt(l[0].val)}.</p><div class="cvb">${btn('xsim','Ver os lançamentos','btn',`data-id="${esc(l[0].id)}" data-m="${l[0].card?l[0].im:ymOf(l[0].date)}"`)}${btn('xavok','Está certo','btn',`data-k="${esc(k)}"`)}</div></section>`).join(''))}</div>${avisosView()}`};

/* ---------- Empréstimos: o que falta pagar e quanto custa quitar antes ---------- */
let emT='l';
const sanf=(k,bola,n,s,v,x)=>`<details class="cta0" data-k="${esc(k)}"><summary>${bola}<span class="x"><strong>${n}</strong><small>${s}</small></span><b>${v}</b>${ic('d','cv1')}</summary><div>${x}</div></details>`;
const linV=(a,b,c='')=>`<p><span>${a}</span><b class="${c}">${b}</b></p>`;
const emNum=t=>{const r=asRaiz(t);return t.rep==='p'?+t.of||t.n:t.end?num(t.end)-num(ymOf(r.date))+1:0}; // parcelas do contrato, desde a primeira lançada
V.empr=()=>{
  const td=today(),cur=ymOf(td),D=emD(),{l,p,v}=emContas(),C=Object.entries(D.c||{}).map(([id,x])=>({id,x,F:emFol(x,td)})),A=C.filter(c=>c.F.length),Z=C.filter(c=>!c.F.length),tot=F=>sum(F,o=>o.v);
  const ate=F=>`${F.length===1?'Falta 1':'Faltam '+F.length}, até ${mLow(ymOf(F.at(-1).d)).slice(0,3)} ${F.at(-1).d.slice(0,4)}`,bola=(n,ico,c)=>logoDe(n,'bco',1)||`<span class="ctb" style="--c:var(--${c})" aria-hidden="true">${ic(ico)}</span>`;
  const pg=p.length?`<section class="sec">${hd('É empréstimo?','Contas com fim que já estão lançadas')}<div class="lst">${p.map(x=>`<div class="ro lm ask"><span class="x"><strong>${esc(x.t.desc)}</strong><small>${fmt(v(x))} por mês. ${ate(x.F)}</small></span>${btn('empok','É','btn',`data-id="${esc(x.r)}" aria-label="É empréstimo: ${esc(x.t.desc)}"`)}${btn('empnao','Não é','btn',`data-id="${esc(x.r)}" aria-label="Não é empréstimo: ${esc(x.t.desc)}"`)}</div>`).join('')}</div></section>`:'';
  if(!l.length&&!C.length)return`<section class="sec">${vaz('juro','Junte aqui seus empréstimos: os que saem da conta e os que já vêm descontados no salário, como o consignado.',btn('emp','Adicionar empréstimo','btn pri'))}</section>${pg}`;
  const mc=sum(l,v),mf=sum(A,c=>c.x.v),falta=sum(l,x=>x.F?tot(x.F):0)+sum(A,c=>tot(c.F)),R=efCalc().de(cur).R,Q=antL().filter(x=>l.some(y=>y.t.id===x.t.id)||antR(x.t));
  const topo=gde('Falta pagar',falta,`${fmt(mc+mf)} por mês${R&&!hidden?`, ${pctOf(mc+mf,R+mf)} da renda`:''}${l.some(x=>!x.F)?'. Sem os que não têm data para acabar':''}`)+(Q.length?tri('xemt',[['l','Ativos'],['a','Quitar antes']],emT,'Ver'):'');
  if(emT==='a'&&Q.length)return topo+antTela(Q);
  const conta=x=>{const t=x.t,o=x.F?occ(t,toYm(num(ymOf(x.F[0].d)))):x.o,y=o||{id:t.id,key:cur,m:cur},N=x.F?emNum(t):0,pagas=N-(x.F?.length||0),g=antR(t),hj=g&&x.F?g.q&&g.em===td?g.q:antV(x.F,td,g.j):0;
    return sanf('em-'+t.id,bola(t.desc,'juro','c1'),esc(t.desc),x.F?ate(x.F):'Sem data para acabar',fmt(v(x)),`${N>0&&pagas>0?`${bar(pagas,N,'var(--focus)')}<div class="w2"><small>${pagas} de ${N} pagas</small><small>${pctOf(pagas,N)}</small></div>`:''}<div class="cvl">${x.F?linV('Falta pagar',fmt(tot(x.F)))+linV('Próxima parcela',dm(x.F[0].d)):linV('Quantas faltam?','Não informado')}${linV('Sai de',t.acc&&S.acc[t.acc]?esc(accName(S.acc[t.acc])):'Sem conta')}${hj?linV('Quitar hoje',fmt(hj))+linV('Você economiza',fmt(tot(x.F)-hj),'grn'):''}</div>
    ${x.F?.length>1?btn('xemt',hj?'Ver quando cabe quitar':'Ver quanto economizo se quitar antes','btn lgo','data-v="a"'):''}<div class="cvb">${btn('edit',x.F?'Editar':'Informar quantas faltam','btn',dat(y))}${x.F?btn('empsal','Vem no salário','btn',`data-id="${esc(t.id)}" aria-label="Vem descontado no salário: ${esc(t.desc)}"`):''}${btn('empnao','Não é empréstimo','btn',`data-id="${esc(x.r)}" aria-label="Não é empréstimo: ${esc(t.desc)}"`)}</div>`)};
  const folha=({id,x,F})=>{const T=tot(F),b=x.q&&emFol(x,x.em),hj=b?.length&&x.q<tot(b)?x.em===td?x.q:antV(F,td,antJ(b,x.em,x.q)):0;
    return sanf('ef-'+id,bola(x.t,'wal','ora'),esc(x.t),ate(F),fmt(x.v),`<div class="cvl">${linV('Falta pagar',fmt(T))}${linV('Próximo desconto',dm(F[0].d))}${hj?linV('Quitar hoje'+(x.em===td?'':', cerca de'),fmt(hj))+linV('Você economiza',fmt(T-hj),'grn'):''}</div>${largo('emp','Editar',`data-id="${esc(id)}"`)}`)};
  const m0=A.map(c=>ymOf(c.F[0].d)).sort()[0]||emProx(),s=salEm(m0),ds=sum(A,c=>c.F.some(o=>ymOf(o.d)===m0)?c.x.v:0);
  return topo+(l.length?`<h2 class="dia">Saem da conta</h2><div class="ctas">${l.map(conta).join('')}</div>`:'')
  +(C.length?`<h2 class="dia">Descontados no salário</h2><div class="ctas">${A.map(folha).join('')}</div>${Z.map(({id,x})=>`<section class="sec"><div class="ro lm ask"><span class="x"><strong>${esc(x.t)} acabou</strong><small>Seu salário deve subir ${fmt(x.v)}. Confira o valor lançado.</small></span>${btn('emptira','Tirar da lista','btn',`data-id="${esc(id)}"`)}</div></section>`).join('')}${s&&A.length?`<section class="sec">${hd('Na sua renda')}<div class="cvl">${linV('Salário sem os empréstimos',fmt(s.val+ds))}${linV('Desconto no holerite','− '+fmt(ds))}${linV('Cai na conta em '+dm(s.date),fmt(s.val))}</div><p class="cap">O salário lançado deve ser o que cai na conta, já com o desconto. <button type="button" class="lk" data-a="edit" ${dat(s)}>Mudar</button></p></section>`:''}`:'')
  +`<div>${btn('emp',ic('mais0')+'Adicionar empréstimo','btn adi')}</div>`+pg};

/* ---------- Economizar: metas, planejamento e dicas ---------- */
let ecT='m';
const ecAba=()=>tri('xect',[['m','Metas'],['p','Planejar'],['d','Dicas']],ecT,'Parte de Economizar');
const prz=g=>g.due?`até ${mLow(g.due).slice(0,3)} ${g.due.slice(0,4)}`:'sem prazo';
const gEmo=g=>`<span class="ctb" style="--c:color-mix(in srgb,var(--c${corDe(g)}) 26%,var(--card))" aria-hidden="true">${esc(g.emoji||'🎯')}</span>`;
function ecMetas(){
  const G=live('goal');if(!xok()||!G.length)return`<section class="sec">${cofreVazio()}</section>`;
  const sv=savedAll(),T=sum(G,g=>g.target||0),now=sum(live('acc'),bal),da=ecoHist().length>1?ecoGuarda(ecoAperto()):null,per=sum(G,g=>goalPlan(g).per||0);
  return gde('Guardado nas metas',sv,T?`de ${fmt(T)}${hidden?'':', '+pctOf(sv,T)}`:'')+(sv>now?`<p class="warn">O guardado passa do que há nas contas hoje, ${fmt(now)}.</p>`:'')
  +`<div class="ctas">${G.map(g=>{const p=goalPlan(g);return btn('cofre',`${gEmo(g)}<span class="x"><span class="w2"><strong>${esc(g.name)}</strong><b>${fmt(p.saved)}</b></span>${bar(p.saved,g.target,`var(--c${corDe(g)})`)}<span class="w2"><small>${pctGoal(p.saved,g.target)} de ${fmt(g.target||0)}</small><small>${p.left?prz(g):'<span class="grn">Alcançada</span>'}</small></span>${p.late?'<small class="red">O prazo já passou</small>':p.per?`<small>${fmt(p.per)} por mês para chegar lá</small>`:''}</span>`,'mta',`data-id="${esc(g.id)}"`)}).join('')}</div>
  ${largo('goal',ic('plus')+'Nova meta')}${da?`<section class="sec"><div class="cvl">${linV(da.c==='grn'?'Dá para guardar por mês':'Faltam por mês para fechar',fmt(da.v),da.c)}${per?linV('Suas metas pedem por mês',fmt(per)):''}</div><p class="cap">${da.s}</p></section>`:''}<p class="cap">O dinheiro das metas continua nas suas contas. Ele só deixa de aparecer como livre para gastar.</p>`}
function ecPlano(){
  const cur=ymOf(today());ym=cur;mode='m';const M={};for(const o of gastosDe(cur))if(o.type==='d')M[o.cat]=(M[o.cat]||0)+o.val;
  const L=cats('d').map(c=>({c,b:budget(c.id,cur),s:M[c.id]||0})),A=L.filter(x=>x.b).sort((a,b)=>b.s/b.b-a.s/a.b),Z=L.filter(x=>!x.b).sort((a,b)=>b.s-a.s),B=sum(A,x=>x.b),G=sum(A,x=>x.s),f=B-G,bola=(c,t)=>`<span class="ctb" style="--c:var(--c${corOf(c.id)})" aria-hidden="true">${ICAT[c.id]?ic(ICAT[c.id]):esc(emoOf(c.id))}</span>`;
  const dias=dim(cur)-+today().slice(8)+1;
  return(A.length?gde(f<0?`Passou do planejado em ${mLow(cur)}`:`Ainda cabe em ${mLow(cur)}`,Math.abs(f),f>0?`${fmt(Math.floor(f/dias/100)*100)} por dia até o fim do mês`:'')+`<div class="plb">${bar(G,B,`var(--${f<0?'red':G>=B*.8?'ora':'focus'})`)}<div class="w2"><small>Gasto: ${fmt(G)}</small><small>Planejado: ${fmt(B)}</small></div></div>`:`<section class="sec">${vaz('bars','Escolha quanto quer gastar em uma categoria e veja no meio do mês quanto ainda cabe.')}</section>`)
  +(A.length?`<div class="ctas">${A.map(({c,b,s})=>btn('bud',`${bola(c)}<span class="x"><span class="w2"><strong>${esc(c.name)}</strong><b>${fmt(s)}</b></span>${bar(s,b,`var(--${s>b?'red':s>=b*.8?'ora':'grn'})`)}<span class="w2"><small class="${s>b?'red':''}">${s>b?`Passou ${fmt(s-b)}`:`Cabem ${fmt(b-s)}`}</small><small>de ${fmt(b)}</small></span></span>`,'mta',`data-id="${esc(c.id)}" aria-label="Mudar limite de ${esc(c.name)}"`)).join('')}</div>`:'')
  +(Z.length?`<details class="cta0 sem" data-k="ec-sem" ${A.length?'':'open'}><summary><span class="x"><strong>${A.length?'Sem limite':'Definir limites'}</strong><small>${pl(Z.length,'categoria','categorias')}</small></span>${ic('d','cv1')}</summary><div>${Z.map(({c,s})=>btn('bud',`${bola(c)}<span class="x">${esc(c.name)}<small>${s?fmt(s)+' neste mês':'Nada neste mês'}</small></span><b>Definir</b>`,'slm',`data-id="${esc(c.id)}" aria-label="Definir limite de ${esc(c.name)}"`)).join('')}</div></details>`:'')
  +(live('acc').length?btn('view',`<span class="sb0">${ic('clock')}</span><span class="x"><strong>Previsão</strong><small>Seu saldo nos próximos meses</small></span>${ic('r')}`,'k avl','data-v="prev"')+btn('xpvs',`<span class="sb0">${ic('calc')}</span><span class="x"><strong>E se eu mudar algo?</strong><small>Trocar empréstimo, pausar, cortar ou ganhar mais</small></span>${ic('r')}`,'k avl'):'')}
V.eco=()=>ecAba()+(ecT==='m'?ecMetas():ecT==='p'?ecPlano():ecoTela());
V.cofres=()=>{ecT='m';return V.eco()};V.orc=()=>{ecT='p';return V.eco()};
V.cofre=()=>{
  const g=S.goal[selGoal];if(!xok()||!g||g.off){view='eco';return V.eco()}
  const p=goalPlan(g),h=movsOf(g.id);
  return roscaC([[Math.min(p.saved,g.target||p.saved),`var(--c${corDe(g)})`],[p.left,'var(--soft)']],`<span class="mtg" aria-hidden="true">${esc(g.emoji||'🎯')}</span><b style="--n:${ems(fmt(p.saved))}">${fmt(p.saved)}</b><small>${pctGoal(p.saved,g.target)} de ${fmt(g.target||0)}</small>`)
  +`<div class="mtt"><h2>${esc(g.name)}</h2><p class="${p.late?'red':''}">${p.txt}</p></div><div class="cvb mtb">${btn('gmov','Guardar','btn pri',`data-id="${esc(g.id)}" data-v="in"`)}${btn('gmov','Retirar','btn',`data-id="${esc(g.id)}" data-v="out"`)}${btn('goal','Editar','btn',`data-id="${esc(g.id)}"`)}</div>
  ${h.length?`<h2 class="dia">Movimentos</h2><div class="ctx0">${h.map(m=>btn('gmov',`<span class="sb0" style="--c:var(--${m.val<0?'red':'grn'})">${ic(m.val<0?'sai':'entra')}</span><span class="x"><strong>${m.val<0?'Retirada':'Depósito'}</strong><small>${dCurta(m.on)} de ${m.on.slice(0,4)}${m.note?' • '+esc(m.note):''}</small></span><b class="${m.val<0?'red':'grn'}">${signed(m.val)}</b>`,'',`data-id="${esc(g.id)}" data-k="${esc(m.id)}"`)).join('')}</div>`:'<p class="cap">Nenhum movimento ainda. O primeiro depósito aparece aqui.</p>'}`};

/* ---------- Limites: a semana, os cartões e a espera antes de comprar ---------- */
const efCor=x=>x.resta<0?'red':x.pc>=80?'ora':'focus';
const abre1=(k,t,s,h)=>`<details class="cta0 sem" data-k="${k}"><summary><span class="x"><strong>${t}</strong><small>${s}</small></span>${ic('d','cv1')}</summary><div>${h}</div></details>`;
const roLim=(g,t,c,r)=>roscaC(hidden?[]:r<0?[[1,`var(--red)`]]:[[g,`var(--${c})`],[r,'var(--soft)']],`<b class="${r<0?'red':''}" style="--n:${ems(fmt(Math.abs(r)))}">${fmt(Math.abs(r))}</b><small>${t}</small>`);
function liSemana(){
  const td=today(),cur=ymOf(td),C=efCalc(),q=C.de(cur),on=!!efD().ini,mes=mLow(q.m),niv=()=>abre1('li-niv',on?C.fim?'Você completou os 5 níveis':`Nível ${C.n} de 5`:'Sua evolução, em 5 níveis',on?NIV[C.n-1][0]:'O limite se ajusta conforme você sobe',efNivTela(C,on)),conta=()=>abre1('li-cta','Como cheguei nesse valor','Com o que está lançado em '+mes,efConta(q,mes));
  if(!q.R||q.L<=0)return efLimTela();
  if(!on)return gde('Seu limite por semana',Math.floor(q.lim*7/dim(q.m)/100)*100,'Para mercado, restaurante, compras e o resto do dia a dia')+`<p class="cap">Acompanho seus gastos, aviso quando passar de 80% e ajusto o limite conforme você sobe de nível.</p>${btn('edon','Começar com este limite','btn pri lg1')}<div class="ctas">${conta()}${niv()}</div>`;
  const x=efSem(),D=perDay(),cx=live('acc').length&&x.resta>0&&D.free<x.resta?Math.max(0,D.free):null,G=x.G.slice().sort((a,b)=>a.dc<b.dc?1:a.dc>b.dc?-1:b.val-a.val);
  return roLim(x.g,x.resta<0?'acima do limite':'ainda cabem nesta semana',efCor(x),x.resta)
  +`<div class="att lit"><div><span><small>Gasto</small><b>${fmt(x.g)}</b></span></div><div><span><small>Limite</small><b>${fmt(x.lim)}</b></span></div><div><span><small>${x.resta<0?'Semana que vem':'Por dia'}</small><b>${x.resta<0?'− '+fmt(Math.min(-x.resta,Math.floor(x.b*.3))):fmt(Math.floor(x.resta/x.n/100)*100)}</b></span></div></div>
  ${x.cut?`<p class="cap">Já com ${fmt(x.cut)} a menos, porque a semana passada passou do limite.</p>`:''}${cx===null?'':`<div class="bd">${ic('al')}<span>Nas contas há só ${fmt(cx)} livres até ${dm(D.b.d)}. Até lá, vale esse valor.</span></div>`}
  <h2 class="dia">De ${dm(x.a)} a ${dm(x.z)}</h2>${diasS(x.G,x.a,td)}
  ${G.length?`<div>${G.slice(0,5).map(o=>linhaA({...o,date:o.dc})).join('')}${G.length>5?`<p class="cap">E mais ${G.length-5} nesta semana.</p>`:''}</div>`:'<p class="cap">Nenhum gasto do dia a dia nesta semana.</p>'}
  <div class="ctas">${niv()}${conta()}</div><p class="cap">Entram as compras do dia a dia, em qualquer conta ou cartão, pela data da compra. Contas fixas, parcelas em andamento e juros ficam fora.</p><div>${btn('edoff','Desligar o limite','lk')}</div>`}
function liCartoes(){
  const td=today(),cs=live('card'),x=cs.length?efTeto():{};if(x.t===undefined)return efCarTela();
  const{m,v,t,q}=x,r=t-v,ab=cs.filter(c=>invMonth(td,c)===m);
  return roLim(v,r<0?'acima do teto':`cabem até o teto, em ${mLow(m)}`,r<0?'red':v>=t*.8?'ora':'focus',r)
  +`<div class="att lit"><div><span><small>Faturas de ${mLow(m)}</small><b>${fmt(v)}</b></span></div><div><span><small>Teto</small><b>${fmt(t)}</b></span></div></div>${r<0?`<div class="bd">${ic('al')}<span>Evite compras novas no cartão até ${ab.length?dm(ab.map(c=>closeDate(c,m)).sort().pop()):'fechar'}.</span></div>`:''}
  ${btn('teto',x.mao?'Mudar o teto':'Definir outro teto','btn lgo')}<div class="ctx0">${cs.map(c=>{const n=invMonth(td,c);return btn('fat',`${inic(cardName(c),bankC(c),1)}<span class="x"><strong>${esc(cardName(c))}</strong><small>${n===m?'Fecha em '+dm(closeDate(c,m)):`Fechou. Compra nova cai em ${mLow(n)}`}</small></span><b>${fmt(invTotal(c.id,m))}</b>`,'',`data-c="${esc(c.id)}" data-m="${m}"`)}).join('')}</div>
  <div class="ctas">${q.R?abre1('li-tet','Como cheguei no teto',x.mao?`Você definiu ${fmt(x.mao)} no lugar do calculado`:'Muda com a renda, as contas e o nível',`<div class="cvl">${linV(q.av?'Recebimentos lançados':'Renda fixa',fmt(q.R))}${linV('Contas fora do cartão','− '+fmt(x.fora))}${q.meta?linV(`Meta do nível ${q.n}`,'− '+fmt(q.meta)):''}${x.conta?linV('Dia a dia pago na conta','− '+fmt(x.conta)):''}${linV(x.auto?'Teto calculado':'Não sobra para o cartão',fmt(x.auto))}</div>`):''}${abre1('li-jz','Dá para pagar as faturas?','Faturas contra o saldo das contas',efPlano())}</div>`}
function liVont(){
  const V=efVon(),A=V.filter(x=>!x.r),Q=V.filter(x=>x.r==='q'),N=V.filter(x=>x.r==='d'),s=efLigado()?efSem():null,cabe=x=>s?s.resta>=x.v?'Cabe no que resta desta semana':`Passa ${fmt(x.v-Math.max(0,s.resta))} do que resta desta semana`:'',b=(a,t,x,c='btn')=>btn(a,t,c,`data-id="${esc(x.id)}" aria-label="${t}: ${esc(x.t)}"`),novo=`<div>${btn('von',ic('mais0')+'Anotar vontade','btn adi')}</div>`;
  if(!V.length)return`<section class="sec">${vaz('bag','Bateu vontade de comprar? Anote aqui e espere alguns dias. Depois eu pergunto se você ainda quer, já com o seu limite na conta.',btn('von','Anotar vontade','btn pri'))}</section>`;
  const c=(x,t,p,ac)=>`<section class="vnt"><div><span class="ctb" style="--c:var(--soft)" aria-hidden="true">${ic('bag')}</span><span class="x"><strong>${esc(x.t)}</strong><small>${t}</small></span><b>${fmt(x.v)}</b>${btn('von',ic('pen'),'ib',`data-id="${esc(x.id)}" aria-label="Editar ${esc(x.t)}"`)}</div>${p===null?'':bar(p,1,'var(--focus)')}${ac?`<div class="cvb">${ac}</div>`:''}</section>`,dec=A.filter(x=>x.falta<=0),esp=A.filter(x=>x.falta>0);
  return(N.length?gde('Você deixou de gastar',sum(N,x=>x.v),`Desistindo de ${pl(N.length,'compra','compras')}`):gde('Na espera',sum(A,x=>x.v),pl(A.length,'vontade','vontades')))+novo
  +(dec.length?`<h2 class="dia">Ainda quer?</h2><div class="ctas">${dec.map(x=>c(x,['A espera acabou',cabe(x)].filter(Boolean).join('. '),null,b('vonq','Ainda quero',x)+b('vond','Desisti',x))).join('')}</div>`:'')
  +(esp.length?`<h2 class="dia">Esperando</h2><div class="ctas">${esp.map(x=>c(x,x.falta===1?'Falta 1 dia':`Faltam ${x.falta} dias`,Math.max(0,x.d-x.falta)/x.d,'')).join('')}</div>`:'')
  +(Q.length?`<h2 class="dia">Você ainda quer</h2><div class="ctas">${Q.map(x=>c(x,cabe(x)||'Veja se cabe antes de comprar',null,b('vons','Simular',x)+b('vonc','Comprei',x)+b('vond','Desisti',x))).join('')}</div>`:'')
  +(N.length?`<p class="cap">Você desistiu de: ${esc(N.map(x=>x.t).join(', '))}.</p>`:'')}
V.edu=()=>{if(!['lim','car','von'].includes(edt))edt='lim';return tri('edt',[['lim','Semana'],['car','Cartões'],['von','Vontades']],edt,'Parte de Limites')+{lim:liSemana,car:liCartoes,von:liVont}[edt]()};

/* ---------- Resumo da semana: a atual mostra o que falta; as que passaram, como foi ---------- */
let semN=0; // 0 é esta semana; 1, a passada
function semDados(a){
  const z=addD(a,6),na=d=>d>=a&&d<=z,s=l=>sum(l,o=>o.val),P=pend(addM(ymOf(z),1)).filter(o=>na(o.date)&&o.val>0),R=P.filter(o=>o.type==='r'),D=P.filter(o=>o.type==='d');
  const F=[...new Set([addM(ymOf(a),-1),ymOf(a),ymOf(z)])].flatMap(items).filter(o=>o.paid&&na(o.date)&&(o.rep||o.inv||o.lbl||o.type==='r')),ft=k=>s(F.filter(o=>o.type===k));
  return{a,z,R,D,fr:s(R),fp:s(D),jr:ft('r'),jp:ft('d')}}
const intv=(a,z)=>ymOf(a)===ymOf(z)?`${+a.slice(8)} a ${dCurta(z)}`:`${dCurta(a)} a ${dCurta(z)}`;
const diasS=(l,a,td)=>{const dd=[...Array(7).keys()].map(i=>{const d=addD(a,i);return{d,v:sum(l.filter(o=>o.dc===d),o=>o.val)}}),mx=Math.max(1,...dd.map(o=>o.v));
  return`<div class="sma">${dd.map(({d,v})=>`<div ${d===td?'class="hj"':''} role="img" aria-label="${SEM[diaSem(d)]}, ${d>td?'ainda não chegou':fmt(v)}"><span><i style="--h:${hidden?d>td?0:50:Math.max(0,v)/mx*100}%"></i></span><small>${SEM[diaSem(d)].slice(0,3)}</small></div>`).join('')}</div>`};
const semIni=()=>{const d=Object.values(S.tx).map(t=>t.date).sort()[0];return d?segDe(d):segDe(today())};
V.semana=()=>{
  const td=today(),a=addD(segDe(td),-7*semN),z=addD(a,6),s=l=>sum(l,o=>o.val),att=l=>`<div class="att lit">${l.map(([n,v,c])=>`<div><span><small>${n}</small><b class="${c||''}">${fmt(v)}</b></span></div>`).join('')}</div>`;
  const topo=`<div class="calt"><div><h2>${semN===0?'Esta semana':semN===1?'Semana passada':'Semana'}</h2><p>${intv(a,z)}</p></div>${btn('xsem',ic('l'),'ib',`data-v="1" aria-label="Semana anterior" ${addD(a,-7)<semIni()?'disabled':''}`)}${btn('xsem',ic('r'),'ib',`data-v="-1" aria-label="Próxima semana" ${semN?'':'disabled'}`)}</div>`;
  const G=gasEntre(a,z<td?z:td),g=s(G);
  if(!semN){
    const x=semDados(a),t=totals(ymOf(td)),at=pend(ymOf(td)).filter(o=>o.type==='d'&&o.val>0&&o.date<a),w=efLigado()?efSem():null,ms=(n,f,tt,c)=>`<span class="wf"><strong>${n}</strong><b>${fmt(f)}</b></span>${bar(f,tt,`var(--${c})`)}<small>de ${fmt(tt)} previstos</small>`;
    return topo+gde('Falta pagar até domingo',x.fp,x.D.length?pl(x.D.length,'conta','contas'):'Nenhuma conta em aberto nesta semana')+att([['A receber',x.fr],['Já pago',x.jp],['Já recebido',x.jr]])
    +(at.length?btn('view',`<span class="sb0" style="--c:var(--red)">${ic('al')}</span><span class="x"><strong>${pl(at.length,'conta atrasada','contas atrasadas')} de antes</strong><small>${fmt(s(at))}</small></span>${ic('r')}`,'k avl','data-v="lanc" data-f="p"'):'')
    +(x.D.length?`<div><h2 class="dia">A pagar</h2>${x.D.sort((a,b)=>a.date<b.date?-1:1).map(linhaA).join('')}</div>`:'')+(x.R.length?`<div><h2 class="dia">A receber</h2>${x.R.sort((a,b)=>a.date<b.date?-1:1).map(linhaA).join('')}</div>`:'')
    +`<h2 class="dia">Gasto do dia a dia</h2>${w&&w.lim?btn('edt',`<span class="x"><span class="w2"><strong>${fmt(w.g)}</strong><b class="${w.resta<0?'red':''}">${w.resta<0?'Passou '+fmt(-w.resta):'Cabem '+fmt(w.resta)}</b></span>${bar(w.g,w.lim,`var(--${efCor(w)})`)}<small>Limite da semana: ${fmt(w.lim)}</small></span>`,'mta','data-v="lim"'):`<section class="sec"><div class="cvl">${linV('Até hoje',fmt(g))}</div></section>`}
    <h2 class="dia">${cap1(mLow(ymOf(td)))} até agora</h2><section class="sec smt">${ms('Recebido',t.rp,t.r,'grn')}${ms('Pago',t.dp,t.d,'red')}</section>`}
  const A=gasEntre(addD(a,-7),addD(a,-1)),an=s(A),d=an>0?Math.round((g-an)/an*100):0,C=byCat(G).slice(0,4),M=G.filter(o=>o.val>0).sort((x,y)=>y.val-x.val).slice(0,3),on=efD().on,lig=semN===1&&efLigado()&&on&&a>=segDe(on)?efSem():null;
  return topo+gde('Gastos do dia a dia',g,an>0&&!hidden?d?`<span class="${d>0?'red':'grn'}">${d>0?'↑':'↓'} ${Math.abs(d)}%</span> sobre ${fmt(an)} na semana anterior`:'Igual à semana anterior':G.length?pl(G.length,'compra','compras'):'')
  +(G.length?diasS(G,a,td)+(lig?`<div class="bd ${lig.pas?'':'ok'}">${ic(lig.pas?'al':'okc')}<span>${lig.pas?`Passou ${fmt(lig.pas)} do limite. Por isso esta semana começou com ${fmt(lig.cut)} a menos.`:'Ficou dentro do limite da semana.'}</span></div>`:'')
    +`<h2 class="dia">Onde mais gastou</h2><div class="ctx0">${C.map(([k,v])=>btn('xsemc',`<span class="ctb" style="--c:${k?`var(--c${corOf(k)})`:'var(--mut)'}" aria-hidden="true">${ICAT[k]?ic(ICAT[k]):k?esc(emoOf(k)):ic('tag')}</span><span class="x"><strong>${esc(allCats()[k]?.name||'Sem categoria')}</strong><small>${hidden||g<=0?'':pctOf(v,g)+' da semana'}</small></span><b>${fmt(v)}</b>`,'',`data-k="${esc(k||'-')}" data-d="${a}"`)).join('')}</div>
    <div><h2 class="dia">Maiores compras</h2>${M.map(o=>linhaA({...o,date:o.dc})).join('')}</div>`
    :`<section class="sec">${vaz('bag','Nenhuma compra do dia a dia nesta semana.')}</section>`)
  +'<p class="cap">Compras do dia a dia, pela data da compra. Contas fixas e parcelas antigas ficam fora.</p>'};

/* ---------- Previsão: o saldo de hoje mais tudo o que está lançado, menos o dia a dia de costume ---------- */
let pvN='6',pvC=[];
const pvNeg=v=>v<0&&!hidden?'red':'';
function pvGraf(P,k){ // linha do saldo dia a dia; abaixo de zero fica vermelha
  if(hidden||P.C.length<2)return'';const C=P.C,Z=P.S||[],lo=Math.min(0,...C.map(x=>x.c),...Z),hi=Math.max(0,...C.map(x=>x.c),...Z);if(hi===lo)return'';
  const H=k==='w'?64:170,N=C.length-1,x=i=>i/N*320,y=v=>4+(hi-v)/(hi-lo)*(H-8),z=y(0),a=C.map((o,i)=>(i?'L':'M')+x(i).toFixed(1)+' '+y(o.c).toFixed(1)).join(''),q=(z/H*100).toFixed(2)+'%',gr=(id,o)=>`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${H}"><stop offset="${q}" stop-color="var(--focus)" stop-opacity="${o}"/><stop offset="${q}" stop-color="var(--red)" stop-opacity="${o}"/></linearGradient>`;
  const svg=`<svg viewBox="0 0 320 ${H}" preserveAspectRatio="none" aria-hidden="true"><defs>${gr('pvl'+k,1)+gr('pvf'+k,.14)}</defs><path class="pz" d="M0 ${z.toFixed(1)}H320"/><path d="${a}L320 ${z.toFixed(1)}L0 ${z.toFixed(1)}Z" style="fill:url(#pvf${k});stroke:none"/>${Z.length?`<path class="g2" d="${Z.map((v,i)=>(i?'L':'M')+x(i).toFixed(1)+' '+y(v).toFixed(1)).join('')}"/>`:''}<path d="${a}" style="stroke:url(#pvl${k})"/></svg>`;
  if(k==='w')return`<div class="pvm">${svg}</div>`;
  const j=C.findIndex(o=>o.d===P.pior.d),T=C.map((o,i)=>[o,i]).filter(([o,i])=>!i||o.d.slice(8)==='01').filter(([,i],n,l)=>n||!l[1]||l[1][1]/N>.08),pu=T.length>7?2:1;pvC=C.map((o,i)=>({d:o.d,c:o.c,x:i/N*100,y:y(o.c)/H*100}));
  return`<div class="pvg" role="img" aria-label="Saldo dia a dia. ${P.L.map(m=>`Fim de ${mLow(m.m)}, ${fmt(m.c)}`).join('. ')}">${svg}<i class="${C[j].c<0?'neg':''}" style="left:${(x(j)/3.2).toFixed(1)}%;top:${(y(C[j].c)/H*100).toFixed(1)}%"></i><p class="pvt" hidden></p><div aria-hidden="true">${T.map(([o,i],n)=>n%pu?'':`<small style="left:${(i/N*100).toFixed(1)}%">${mShort(ymOf(o.d)).toUpperCase()}</small>`).join('')}</div></div>`}
const pvToca=e=>{const g=e.target.closest?.('.pvg');if(!g||!pvC.length)return;const r=g.getBoundingClientRect(),o=pvC[Math.max(0,Math.min(pvC.length-1,Math.round((e.clientX-r.left)/r.width*(pvC.length-1))))],t=g.querySelector('.pvt');
  t.hidden=false;t.innerHTML=`<small>${dCurta(o.d)}</small><b class="${pvNeg(o.c)}">${fmt(o.c)}</b>`;g.style.setProperty('--px',o.x+'%');g.style.setProperty('--py',o.y+'%');t.style.left=Math.max(20,Math.min(80,o.x))+'%';g.classList.add('tq')};
for(const k of['pointerdown','pointermove'])document.addEventListener(k,pvToca,{passive:true});
document.addEventListener('pointerout',e=>{const g=e.target.closest?.('.pvg');if(g&&e.pointerType==='mouse'&&!g.contains(e.relatedTarget)){g.classList.remove('tq');g.querySelector('.pvt').hidden=true}});
V.prev=()=>{
  if(!live('acc').length)return`<section class="sec">${vaz('bank','Cadastre sua conta com o saldo de hoje e eu mostro como ficam os próximos meses.',btn('acc','Cadastrar conta','btn pri'))}</section>`;
  const td=today(),n={3:3,6:6,a:12}[pvN],P=efPlanoMes(n),neg=P.pior.c<0,f=P.L.at(-1),w=Math.floor(P.dia*7/100)*100,L=pend(P.fim).filter(o=>sgn(o)&&o.date<=dateIn(P.fim,31)),atr=L.filter(o=>o.type==='r'&&o.date<=td),I={};
  for(const o of L)if(!(o.type==='r'&&o.date<=td))(I[ymOf(o.date<td?td:o.date)]??=[]).push(o);
  const prim=P.C.find(x=>x.c<0),ms=P.L.filter(x=>P.C.some(c=>c.c<0&&ymOf(c.d)===x.m)).length;let ant=P.c0;
  const mes=P.L.map(x=>{const dd=ant+x.ent-x.sai-x.c,C=P.C.filter(c=>ymOf(c.d)===x.m),me=C.reduce((a,b)=>b.c<a.c?b:a),l=(I[x.m]||[]).sort((a,b)=>b.val-a.val),li=(t,k)=>{const q=l.filter(o=>o.type===k);return q.length?`<h3>${t}</h3><div class="ctx0">${q.slice(0,5).map(o=>btn(o.inv?'fat':'xdet',`${sbo(o)}<span class="x"><strong>${ttl(o)}</strong><small>${o.date<td?'Atrasado desde ':''}${dCurta(o.date)}</small></span><b>${o.est?'≈ ':''}${fmt(o.val)}</b>`,'',dat(o))).join('')}</div>${q.length>5?`<p class="cap">E mais ${q.length-5}, somando ${fmt(sum(q.slice(5),o=>o.val))}.</p>`:''}`:''};
    const h=`<details class="cta0 pvi" data-k="pv-${x.m}"><summary><span class="x"><strong>${cap1(x.m.slice(0,4)===td.slice(0,4)?mLow(x.m):monthYear(x.m))}</strong><small>${me.c<0?`<span class="red">${x.c<0?'Termina no vermelho':'Fica no vermelho em '+dm(me.d)}</span>`:`Entra ${fmt(x.ent)}`}</small></span><b class="${pvNeg(x.c)}">${fmt(x.c)}</b>${ic('d','cv1')}</summary><div><div class="cvl">${linV(x.m===ymOf(td)?'Saldo de hoje':'Começa com',fmt(ant),pvNeg(ant))}${linV('Entra','+ '+fmt(x.ent),'grn')}${linV('Contas e faturas','− '+fmt(x.sai))}${P.dd?linV('Dia a dia','− '+fmt(dd)):''}${linV('Termina com',fmt(x.c),pvNeg(x.c))}${linV('Menor saldo, '+dm(me.d),fmt(me.c),pvNeg(me.c))}</div>${li('O que entra','r')}${li('Maiores contas','d')}</div></details>`;ant=x.c;return h}).join('');
  return gde(`Saldo no fim de ${f.m.slice(0,4)===td.slice(0,4)?mLow(f.m):monthYear(f.m)}`,f.c,'Com tudo o que está lançado'+(P.dd?' e o seu dia a dia':''))+pvGraf(P,'g')+tri('xpv',[['3','3m','3 meses'],['6','6m','6 meses'],['a','1a','12 meses']],pvN,'Período')
  +(neg?`<div class="bd">${ic('al')}<span>${prim.d===td?'O saldo já está no vermelho':`O saldo fica no vermelho em ${dm(prim.d)}`}. No pior dia, ${dm(P.pior.d)}, faltam ${fmt(-P.pior.c)}.</span></div>`:`<div class="bd ok">${ic('okc')}<span>Não falta em nenhum dia. O menor saldo é ${fmt(P.pior.c)}, em ${dm(P.pior.d)}.</span></div>`)
  +(neg?`<div class="attp"><strong>Como cobrir</strong><p>Veja se um recebimento pode vir antes, se uma conta pode mudar de data ou o que dá para cortar até ${dm(P.pior.d)}.</p>${btn('xpvs','Testar uma mudança','btn')}</div>`:w?`<section class="sec"><div class="cvl">${linV('Dá para gastar a mais por semana',fmt(w),'grn')}</div><p class="cap">${P.dd?'Além do seu dia a dia de costume, sem':'No dia a dia, sem'} faltar até o fim de ${mLow(P.fim)}.</p></section>`:'')
  +`<h2 class="dia">Mês a mês</h2><div class="ctas">${mes}</div><h2 class="dia">O que entra na conta</h2>${btn('ddm',`<span class="x"><span class="w2"><strong>Dia a dia</strong><b>${P.dd?fmt(P.dd)+' por mês':'Informar'}</b></span><small>${P.auto?`Mercado, gasolina e outros. É a média dos seus últimos ${P.auto} meses.`:P.dd?'Mercado, gasolina e outros. Valor que você informou.':`Mercado e gasolina ainda não entram, então a previsão está otimista. Com 2 meses fechados, calculo sozinho.`}</small></span>${ic('r')}`,'mta','aria-label="Mudar o gasto do dia a dia"')}
  <p class="cap">Começa com o saldo de hoje${savedAll()?', sem o dinheiro das metas':''}. Compras no cartão entram no dia em que a fatura vence.${atr.length?` ${pl(atr.length,'recebimento atrasado','recebimentos atrasados')}, de ${fmt(sum(atr,o=>o.val))}, só ${atr.length>1?'entram':'entra'} quando você marcar como recebido.`:''}</p>`};

/* ---------- Simulador: uma compra, ou uma mudança no mês ---------- */
let smT='c';
function simGraf(x){ // o saldo com a compra; em pontilhado, sem ela
  const D=x.B.D.filter(o=>ymOf(o.d)<=x.M.at(-1).m);let k=0;const C=D.map(o=>{while(k<x.n&&x.pg[k]<=o.d)k++;return{d:o.d,c:o.b-k*x.p}}),pior=C.reduce((a,b)=>b.c<a.c?b:a),g=pvGraf({C,S:D.map(o=>o.b),pior,L:x.M.map(m=>({m:m.m,c:C.filter(o=>ymOf(o.d)===m.m).at(-1).c}))},'g');
  return g?g+'<div class="lgd smg"><span><i style="--c:var(--focus)"></i>Com a compra</span><span><i style="--c:var(--mut)"></i>Sem a compra</span></div>':''}
function simVezes(x){const n0=sim.n,l=[...new Set([1,3,6,10,12,n0])].sort((a,b)=>a-b).map(n=>{sim.n=n;const y=simCalc(),lim=y.free!==null&&y.tot>y.free,m=Math.min(y.pior.a,y.base.b),neg=m<0;
  return btn('xsn',`<span class="x"><strong>${n===1?'À vista':n+'x de '+fmt(y.p)}</strong><small class="${lim||neg?'red':''}">${lim?'Passa do limite do cartão':neg?`Faltam ${fmt(-m)} no pior dia`:`Menor saldo: ${fmt(y.pior.a)}`}</small></span>${ic(lim||neg?'al':'okc',lim||neg?'red':'grn')}`,'',`data-v="${n}" aria-pressed="${n===n0}"`)}).join('');sim.n=n0;return l}
function simForm(){
  const cs=live('card'),as=live('acc');if(!cs.length&&!as.length)return`<section class="sec">${vaz('calc','Cadastre um cartão ou uma conta para simular uma compra.',btn('card','Cadastrar cartão','btn pri'))}</section>`;
  if(!simBy())sim.by=cs.length?'c:'+prazos(today())[0].c.id:'a:'+as[0].id;
  return`<form data-f="sim" novalidate class="smf"><label class="smv"><span>Quanto custa</span><span class="vi"><em>R$</em><input id="simv" inputmode="decimal" autocomplete="off" placeholder="0,00" value="${esc(sim.v)}"></span></label><label class="sml"><span>O que é</span><input id="simd" maxlength="60" autocomplete="off" placeholder="Ex.: Geladeira" value="${esc(sim.d)}"></label><label class="sml"><span>Pagar com</span><select id="simb">${cs.length?`<optgroup label="Cartões">${cs.map(c=>opt('c:'+c.id,cardName(c),sim.by)).join('')}</optgroup>`:''}${as.length?`<optgroup label="Contas">${as.map(a=>opt('a:'+a.id,accName(a),sim.by)).join('')}</optgroup>`:''}</select></label>
  <label class="smp"><span class="w2"><span>Parcelas</span><b id="sn">${sim.n===1?'À vista':sim.n+'x'}</b></span><input type="range" min="1" max="24" value="${sim.n}" id="simn"></label></form><div class="vw" id="sr">${simRes()}</div>`}
V.sim=()=>tri('xsm',[['c','Uma compra'],['e','Uma mudança']],smT,'O que simular')+(smT==='c'?simForm():seTela()||`<section class="sec">${vaz('bank','Cadastre sua conta com o saldo de hoje para simular.',btn('acc','Cadastrar conta','btn pri'))}</section>`);

// botões que só existem nestas telas
/* ---------- Agentes: regra fixa com jeito próprio. Cada um lê o que está lançado, devolve um recado e, às vezes, combina algo ---------- */
// desenho de um traço só, como a rubrica: [fundo, plano escuro, plano claro], traço, olhos, planos
const AGA={
semana:[['#4a44c6','#26225f','#7f7af2'],'M16 150'+[[19,30],[19,44],[19,34],[19,56],[19,42],[19,62]].map(([w,h])=>`c1-${h*1.3|0} ${w-1}-${h*1.3|0} ${w} 0`).join('')+'c-4-128 62-128 54 0',[[129,96],[151,96]],'M0 0H200V58L0 128z','M0 150H200V200H0z'],
comparar:[['#e5702b','#8a3410','#f6ab62'],'M20 154C18 84 84 84 86 154C86 18 180 18 178 154',[[44,122],[63,122],[119,86],[144,86]],'M0 0H92L40 200H0z','M0 154H200V200H0z'],
freio:[['#d22f42','#6d0f22','#f0716c'],'M62 184C56 150 40 130 27 112C18 97 37 87 48 101L63 121L60 58C60 42 79 42 80 58L82 98L83 41C84 26 103 26 103 42L103 98L108 52C110 37 128 39 127 54L123 106L132 76C136 62 154 66 151 82C145 118 150 148 134 184',[[87,134],[112,134]],'M200 0V200H96z','M0 0H70L0 92z'],
detetive:[['#108a82','#064744','#48cdbd'],'M174 180L130 136C158 104 142 38 92 38C40 38 26 112 68 138C88 150 112 148 128 134',[[73,92],[108,92]],'M0 0H200V34L0 170z','M0 170L200 118V200H0z'],
vigia:[['#1c477f','#0a1b38','#f3c552'],'M40 182C62 150 70 112 72 76C66 26 134 26 128 76C130 112 138 150 160 182M67 122C90 132 112 132 134 120',[[88,72],[111,72]],'M0 128C60 112 130 146 200 122V200H0z','M120 50L200 14V104L122 82z'],
cacador:[['#528f22','#234a0d','#b4de4a'],'M66 176L66 24C164 52 164 148 66 176M20 124L182 124M164 106L182 124L164 142',[[88,92],[112,92]],'M0 200L200 70V200z','M0 0H120L0 84z'],
meta:[['#d99a12','#7a4a06','#ffd766'],'M22 170L86 78V30L122 44L86 58V78L116 124L134 100L180 170',[[76,132],[100,132]],'M0 200V150L200 92V200z','M200 0V70L90 0z'],
missao:[['#d8458e','#6b1146','#ff9cc6'],'M26 104L176 34L128 168L92 122L176 34M92 122L26 104',[[86,92],[112,80]],'M0 120L200 190V200H0z','M0 0H104L0 66z'],
bomdia:[['#4b9fe0','#175486','#ffcf5c'],'M22 150H178M52 150C52 84 148 84 148 150M100 74V46M48 100L30 82M152 100L170 82',[[86,126],[112,126]],'M0 152H200V200H0z','M0 0H60L0 60z'],
bronca:[['#8a45c9','#3e1466','#c795f2'],'M38 84L138 40V152L38 112zM60 120L70 166H94L86 130M160 78C172 90 172 106 160 118',[[84,97],[110,97]],'M200 60V200H70z','M0 0H80L0 110z'],
organiza:[['#5c6b82','#262f3f','#a9bdd8'],'M30 152V56Q30 46 40 46H78L96 66H160Q170 66 170 76V152Q170 160 160 160H40Q30 160 30 152z',[[86,114],[114,114]],'M0 130L200 84V200H0z','M0 0H200L120 34H0z']};
const agArte=k=>{const[c,t,o,p,q]=AGA[k];return`<svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path fill="${c[0]}" d="M0 0H200V200H0z"/><path fill="${c[1]}" d="${p}"/><path fill="${c[2]}" d="${q}"/><g transform="translate(14 14) scale(.86)"><path d="${t}" transform="translate(9 9)" fill="none" stroke="${c[1]}" stroke-opacity=".55" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><path d="${t}" fill="none" stroke="#fbf3df" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>${o.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="8.500" fill="#fbf3df"/><circle cx="${x+1.5}" cy="${y+1}" r="4.500" fill="#14130f"/>`).join('')}</g></svg>`};
// go devolve {k: o que muda quando o recado é outro, d: dia, t: uma linha, h: detalhe, ir: botão}; ok quando está tudo calmo e não há recado
const agPc=p=>hidden?'••%':Math.floor(p)+'%',agE=(l,n=2)=>l.slice(0,n).join(' e ')+(l.length>n?` e mais ${l.length-n}`:'');
const AGS=[
{id:'vigia',n:'Vigia',d:'Avisa o dia em que o saldo pode faltar',ap:"Olha para a frente todos os dias e avisa antes de o dinheiro faltar, com o dia e o valor. Dá tempo de mudar alguma coisa.",ex:"Podem faltar R$ 320,00 em 18/05.",
 f:{r:["Não quero assustar, mas olha isso.", "Avistei uma coisa lá na frente.", "Melhor saber agora do que no dia."],c:["Horizonte limpo.", "Sigo de olho, pode dormir."]},tt:'Olhar quantos dias à frente',op:[['15','15'],['30','30'],['60','60']],de:'30',rt:o=>`Todo dia, ${o} dias à frente`,q:['Vai faltar nos próximos meses?','O que está em aberto este mês?'],
 go(o){const P=efPlanoMes(3),td=today(),ate=addD(td,+o);if(!P)return{ok:1,t:'Cadastre sua conta com o saldo de hoje para eu começar.'};
  const C=P.C.filter(c=>c.d<=ate),p=C.find(c=>c.c<0),r=C.reduce((a,b)=>b.c<a.c?b:a),L=[['Saldo hoje, sem os cofrinhos',fmt(P.c0)]],nota=P.dd?`<p>A conta inclui ${fmt(P.dd)} por mês de gastos do dia a dia.</p>`:'';
  if(!p)return{ok:1,t:`Nenhum dia no vermelho até ${dm(ate)}. O menor saldo é ${fmt(r.c)}, em ${dm(r.d)}.`};
  return{k:'x'+ymOf(p.d),d:td,t:`Podem faltar ${fmt(-r.c)} em ${dm(r.d)}`,h:cvLin([...L,['Primeiro dia no vermelho',dm(p.d)],['Pior dia, '+dm(r.d),fmt(r.c),'red']])+nota,ir:['Ver previsão','view','data-v="prev"']}}},
{id:'freio',n:'Freio',d:'Avisa quando um limite está chegando',ap:"Acompanha o limite da semana e dos cartões. Quando um deles está chegando, avisa enquanto ainda dá para segurar.",ex:"Já foram 82% do limite da semana. Restam R$ 70,00.",
 f:{r:["Opa, devagar aí.", "Pé no freio.", "Hora de segurar um pouco."],c:["Pista livre.", "Dentro do limite, pode seguir."]},tt:'Avisar a partir de',op:[['70','70%'],['80','80%'],['90','90%']],de:'80',rt:o=>`Quando passar de ${o}%`,q:['Como está o limite dos cartões?','Quanto gastei nesta semana?'],
 go(o){const td=today(),L=[],w=efLigado()?efSem():null,C=live('card').filter(c=>c.limit);
  if(w&&w.lim>0&&w.pc>=+o)L.push({r:w.pc,k:'s'+w.a+(w.resta<0?'!':''),n:'Limite da semana',v:w.resta,t:w.resta<0?`A semana passou ${fmt(-w.resta)} do limite`:`Já foram ${agPc(w.pc)} do limite da semana. Restam ${fmt(w.resta)}`});
  for(const c of C){const u=usedOf(c),r=u/c.limit*100,s=c.limit-u,n=esc(cardName(c));if(r>=+o)L.push({r,k:c.id+ymOf(td)+(s<0?'!':''),n,v:s,t:s<0?`${n} passou ${fmt(-s)} do limite`:`${n} está com ${agPc(r)} do limite usado`})}
  const cabe=!w&&!agS.cb.nl?efCalc().de(efIniD()).lim:0;
  if(!L.length&&cabe>0)return{k:'ligar',d:td,t:`Pelas suas contas, cabem ${fmt(Math.floor(cabe/dim(ymOf(td))*7/100)*100)} por semana. Ligo o limite?`,h:'<p>Entram só as compras do dia a dia. Contas fixas e parcelas ficam fora.</p>',bt:[['Pode ligar',async()=>{if(!await efPoe({ini:efIniD(),on:td},'Limite da semana ligado.'))return'x'}],['Agora não',()=>{agS.cb.nl=1}]]};
  if(!L.length)return{ok:1,t:w||C.length?`Nenhum limite passou de ${o}%.`:'Cadastre o limite de um cartão ou ligue o limite da semana para eu acompanhar.'};
  L.sort((a,b)=>b.r-a.r);return{k:L.map(x=>x.k).sort().join(),d:td,t:L[0].t,h:cvLin(L.map(x=>[`${x.n}<small>${agPc(x.r)} usado</small>`,x.v<0?'Passou '+fmt(-x.v):fmt(x.v)+' livres',x.v<0?'red':''])),ir:['Ver limites','edt',`data-v="${L[0].k[0]==='s'&&L[0].n==='Limite da semana'?'lim':'car'}"`]}}},
{id:'detetive',n:'Detetive',d:'Acha cobrança repetida, aumento e assinatura para decidir',ap:"Passa o pente fino nas cobranças: repetidas, assinaturas que renovam, contas que subiram sem avisar.",ex:"Padaria aparece 2 vezes em 12/05.",
 f:{r:["Tenho uma pista.", "Isso aqui está estranho.", "Caso novo na mesa."],c:["Nenhuma pista suspeita.", "Caso encerrado, por ora."]},tt:'Procurar repetidas nos últimos',op:[['7','7 dias'],['15','15 dias'],['30','30 dias']],de:'30',rt:()=>'Sempre que aparecer algo',q:['Quais são minhas assinaturas?','Quanto gastei nos últimos 30 dias?'],
 go(o){const td=today(),cur=ymOf(td),L=[],jv={};
  for(const{k,l}of avisosL().du)if(l[0].date>=addD(td,-o))L.push({k,n:esc(l[0].desc),s:`${l.length} vezes em ${dm(l[0].date)}`,v:fmt(l[0].val),t:`${esc(l[0].desc)} aparece ${l.length} vezes em ${dm(l[0].date)}`,ir:['Conferir','view','data-v="avisos"']});
  for(const a of asAl())if(a.k!=='u'){const q=a.x?.o||a.o;L.push({k:a.k+q.id+q.date,n:esc(q.desc),s:{c:'Cobrou depois de cancelada',t:'O teste grátis está acabando',a:'Renova em '+dm(q.date)}[a.k],v:fmt(q.val),t:a.t,ir:['Ver assinaturas','view','data-v="assin"']})}
  for(const m of[cur,addM(cur,1)])for(const x of month(m).filter(fixo)){const u=rise(S.tx[x.id],m);if(u&&!jv[x.id]){jv[x.id]=1;L.push({k:'u'+x.id+m,n:esc(x.desc),s:'Ficou mais cara',v:'+'+fmt(u),t:`${esc(x.desc)} subiu ${fmt(u)} por ${x.cad?'cobrança':'mês'}`,ir:['Ver histórico','hist',`data-id="${esc(x.id)}" data-m="${m}"`]})}}
  if(!L.length)return{ok:1,t:`Nada repetido nos últimos ${o} dias e nenhuma conta fixa subiu.`};
  return{k:L.map(x=>x.k).sort().join(),d:td,t:L[0].t+(L.length>1?`, e mais ${L.length-1}`:''),h:cvLin(L.slice(0,6).map(x=>[`${x.n}<small>${x.s}</small>`,x.v]))+(L.length>6?`<p>E mais ${L.length-6}.</p>`:''),ir:L[0].ir}}},
{id:'semana',n:'Semana',d:'Resume como foi a sua semana',ap:"Fecha a sua semana em um recado: quanto foi, para onde foi e o que vem pela frente.",ex:"A semana fechou em R$ 410,00, R$ 60,00 a menos que a anterior.",
 f:{r:["Semana encerrada. Vamos aos números.", "Passo a passo, foi assim.", "O resumo saiu."],c:["Semana tranquila por aqui.", "Sem pressa, chego lá."]},tt:'Dia do resumo',op:[['1','Segunda'],['5','Sexta'],['0','Domingo']],de:'1',rt:o=>({1:'Toda segunda',5:'Toda sexta',0:'Todo domingo'})[o],q:['Quanto gastei na semana passada?','O que vence nos próximos 7 dias?'],
 go(o){const td=today(),D=addD(td,-((wdOf(td)-o+7)%7)),a=addD(D,-7),z=addD(D,-1),L=gasEntre(a,z),v=sum(L,x=>x.val),A=gasEntre(addD(a,-7),addD(a,-1)),b=sum(A,x=>x.val),f=v-b,g=L.slice().sort((x,y)=>y.val-x.val)[0],P=pend(ymOf(addD(td,7))).filter(x=>x.type==='d'&&x.val>0&&x.date<=addD(td,7));
  if(!L.length)return{ok:1,t:`Nenhum gasto do dia a dia de ${intv(a,z)}.`};
  return{k:D,d:D,t:`A semana fechou em ${fmt(v)}${A.length?f?`, ${fmt(Math.abs(f))} ${f>0?'a mais':'a menos'} que a anterior`:', igual à anterior':''}`,h:`<p>De ${intv(a,z)}, só os gastos do dia a dia.</p>`+cvLin([...byCat(L).slice(0,3).map(([k,x])=>[esc(allCats()[k]?.name||'Sem categoria'),fmt(x)]),['Maior compra<small>'+esc(g.desc)+'</small>',fmt(g.val)],[`A pagar até ${dm(addD(td,7))}<small>${P.length?pl(P.length,'conta','contas'):'Nada em aberto'}</small>`,fmt(sum(P,x=>x.val))]]),ir:['Ver gastos','view','data-v="gastos"']}}},
{id:'comparar',n:'Comparador',d:'Compara o mês que fechou com o anterior',ap:"Coloca o mês que fechou ao lado do anterior e mostra o que subiu e o que caiu.",ex:"Abril fechou em R$ 2.300,00, R$ 180,00 a menos que março.",
 f:{r:["Um ao lado do outro fica claro.", "Coloquei os dois meses na balança.", "Os números não mentem."],c:["Ainda juntando as peças.", "Sem comparação por enquanto."]},tt:'Dia do recado',op:[['1','Dia 1'],['5','Dia 5'],['10','Dia 10']],de:'1',rt:o=>`Todo mês, no dia ${o}`,q:['O que fugiu do meu normal este mês?','Quanto gastei no mês passado?'],
 go(o){const td=today(),m=addM(ymOf(td),+td.slice(8)>=+o?-1:-2),n=addM(m,-1),de=x=>gasEntre(x+'-01',dateIn(x,31),1).filter(y=>y.card||y.paid),L=de(m),v=sum(L,x=>x.val),pr=Object.keys(mediaVar().ja).sort()[0];
  if(!L.length||pr&&m<pr)return{ok:1,t:'Ainda não há um mês fechado para comparar.'};
  const N=pr&&n<pr?[]:de(n),b=sum(N,x=>x.val),A=Object.fromEntries(byCat(N)),B=Object.fromEntries(byCat(L)),X=[...new Set([...Object.keys(A),...Object.keys(B)])].map(k=>[k,(B[k]||0)-(A[k]||0)]).filter(x=>x[1]),up=X.filter(x=>x[1]>0).sort((x,y)=>y[1]-x[1]).slice(0,3),dn=X.filter(x=>x[1]<0).sort((x,y)=>x[1]-y[1]).slice(0,2),lin=(l,c)=>cvLin(l.map(([k,x])=>[esc(allCats()[k]?.name||'Sem categoria'),signed(x),c]));
  return{k:m,d:dateIn(addM(m,1),+o),t:`${cap1(mLow(m))} fechou em ${fmt(v)}${b>0?v===b?`, igual a ${mLow(n)}`:`, ${fmt(Math.abs(v-b))} ${v>b?'a mais':'a menos'} que ${mLow(n)}`:''}`,
   h:b>0?(up.length?'<p>O que mais subiu:</p>'+lin(up,'red'):'')+(dn.length?'<p>O que mais caiu:</p>'+lin(dn,'grn'):'')+(n===pr?`<p>${cap1(mLow(n))} foi seu primeiro mês de uso e pode estar incompleto.</p>`:''):'<p>Ainda não há um mês anterior completo para comparar. Por enquanto, onde mais foi dinheiro:</p>'+cvLin(byCat(L).slice(0,3).map(([k,x])=>[esc(allCats()[k]?.name||'Sem categoria'),fmt(x)])),ir:['Ver gastos','view','data-v="gastos"']}}},
{id:'cacador',n:'Caçador',d:'Procura onde dá para pagar menos',ap:"Procura juros, tarifas, assinaturas e exageros que dão para cortar sem mudar a sua vida.",ex:"Suas 3 assinaturas: R$ 81,70 por mês.",
 f:{r:["Na mira.", "Achei dinheiro escapando.", "Dá para pagar menos aqui."],c:["Nada na mira hoje.", "Seguindo o rastro."]},tt:'Só avisar a partir de',op:[['1000','R$ 10'],['3000','R$ 30'],['5000','R$ 50']],de:'3000',rt:()=>'Uma vez por mês',q:['Quanto falta das minhas parcelas?','Quanto gastei este mês e onde?'],
 go(o){if(!Object.keys(S.tx).length)return{ok:1,t:'Assim que houver gastos lançados, eu começo a procurar.'};
  const L=ecoDicas().L.filter(x=>['juros','assin','cat'].includes(x.k)&&x.v>=+o).sort((a,b)=>b.v-a.v);if(!L.length)return{ok:1,t:'Nenhum juro, tarifa ou categoria acima do normal agora.'};
  return{k:ymOf(today())+[...new Set(L.map(x=>x.k))].sort().join(),d:today(),t:`${L[0].t}: ${fmt(L[0].v)}${L[0].un?' '+L[0].un:''}`,h:cvLin(L.map(x=>[`${x.t}${x.un?`<small>${x.un}</small>`:''}`,fmt(x.v)]))+`<p>${L[0].a[0]||''}</p>`,ir:['Ver dicas','xect','data-v="d"']}}}];
/* ---------- os cinco que combinam algo e cobram depois. bt: respostas por botão, cada uma com o que ela faz ---------- */
const agG=(c,a,z)=>sum(gasEntre(a,z).filter(o=>catDe(o)===c),o=>o.val),agCt=(c,s='')=>esc((allCats()[c]?.name||'Sem categoria')+(s?', '+s:'')),agMet=l=>{const s=l.slice().sort((a,b)=>a-b),n=s.length;return n%2?s[n>>1]:(s[n/2-1]+s[n/2])/2};
// missões que cabem na semana que começa em s, medidas só pelo que veio antes dela. f: quanto do normal
function miLista(s,f){
  const g=gasEntre(addD(s,-28),addD(s,-1)).filter(o=>o.val>0),ini=g.map(o=>o.dc).sort()[0];if(!ini||days(ini,s)<14)return[];
  const n=Math.min(4,Math.ceil(days(ini,s)/7)),x=(v,q)=>Math.floor(v/n*q/500)*500,C=byCat(g).filter(([c])=>c&&g.filter(o=>catDe(o)===c).length>=3).slice(0,3).map(([c,v])=>({s,a:s,k:'cat',c,x:x(v,f)})).filter(m=>m.x>=2000),T=x(sum(g,o=>o.val),(1+f)/2);
  return[C[0],{s,a:s,k:'zero'},C[1],T>=5000&&{s,a:s,k:'lim',x:T},C[2]].filter(Boolean)}
function miVer(m){ // como está a missão, pelo que foi lançado
  const td=today(),z=addD(m.s,6),L=m.a>td?[]:gasEntre(m.a,z<td?z:td).filter(o=>o.val>0&&(m.k!=='cat'||catDe(o)===m.c)),g=sum(L,o=>o.val),fim=td>z;
  if(m.k!=='zero')return{g,fim,mal:g>m.x,ok:fim&&g<=m.x};
  const D=new Set(L.map(o=>o.dc));let n=0;for(let d=m.a;d<=z&&d<td;d=addD(d,1))if(!D.has(d))n++;
  const r=fim?0:days(td,z)+1-(D.has(td)?1:0);return{g,n,fim,ok:n>=3,mal:n+r<3}}
const miTx=m=>m.k==='zero'?'3 dias sem gastar nada no dia a dia':m.k==='lim'?`no máximo ${fmt(m.x)} no dia a dia até domingo`:m.x?`no máximo ${fmt(m.x)} em ${agCt(m.c)} até domingo`:`nada em ${agCt(m.c)} até domingo`,miL=()=>agS.mi.filter(m=>allCats()[m.c]||m.k!=='cat');
const miBar=(m,v)=>m.k==='zero'?cvLin([['Dias sem gasto',`${v.n} de 3`]]):(m.x?`<div class="agb0">${bar(v.g,m.x,`var(--${v.mal?'red':v.g>=m.x*.8?'ora':'grn'})`)}</div>`:'')+cvLin([['Gasto até agora',fmt(v.g),v.mal?'red':''],...(m.x?[[v.mal?'Passou':'Ainda cabem',fmt(Math.abs(m.x-v.g)),v.mal?'red':'']]:[])]);
const agPoeMi=m=>{agS.mi=[m,...agS.mi.filter(x=>x.s!==m.s)].slice(0,30)};
const AGN=[
{id:'bronca',n:'Bronca',d:'Reclama quando um gasto foge do seu normal',ap:'Conhece o seu normal em cada categoria. Quando aparece um gasto muito acima dele, fala na hora e quer saber: era necessário?',ex:'R$ 280,00 em roupa? O seu normal é R$ 90,00. Quero ouvir a explicação.',
 f:{r:['Senta aqui, vamos conversar.','Eu vi. E não gostei.','Me explica isso, por favor.','O seu dinheiro pediu socorro.'],c:['Nada a declarar. Por enquanto.','Estou de braços cruzados, mas em paz.','Milagre: hoje não tenho bronca.']},
 tt:'Reclamar a partir de',op:[['3','3x o normal'],['2','2x'],['1.5','1,5x']],de:'2',rt:o=>`Gastos ${o.replace('.',',')} vezes acima do normal`,q:['O que fugiu do meu normal este mês?','Onde gastei mais este mês?'],
 go(o){const td=today(),W=gasEntre(addD(td,-6),td).filter(x=>x.val>0),A=gasEntre(addD(td,-96),addD(td,-7)).filter(x=>x.val>0),visto=agS.cb.br||{},L=[],V=c=>A.filter(x=>catDe(x)===c);
  for(const x of W){const c=catDe(x),v=V(c).map(x=>x.val);if(x.val<5000||v.length<4||visto[x.id])continue;const m=agMet(v);if(x.val>=m*o)L.push({k:x.id,c,r:x.val/m,d:x.dc,t:`${fmt(x.val)} em ${esc(x.desc)}? O normal é ${fmt(m)}`,l:[['Categoria',agCt(c)],['Quando',diaN(x.dc)],['Seu normal por compra',fmt(m)]]})}
  const ini=A.map(x=>x.dc).sort()[0];if(ini&&days(ini,td)>=35)for(const[c,v]of byCat(W)){const k=c+segDe(td),l=W.filter(x=>catDe(x)===c),m=sum(V(c),x=>x.val)/((days(ini,td)-6)/7);if(!c||l.length<3||v<10000||!m||v<m*o||visto[k])continue;
   L.push({k,c,r:v/m,d:td,t:`${l.length} compras em ${agCt(c)} em 7 dias: ${fmt(v)}`,l:[['Nos últimos 7 dias',fmt(v)],['Seu normal por semana',fmt(m)]]})}
  if(!L.length)return{ok:1,t:A.length<4?'Ainda estou aprendendo o seu normal. Preciso de mais compras lançadas.':'Nenhum gasto fora do normal nos últimos 7 dias.'};
  const x=L.sort((a,b)=>b.r-a.r)[0],ja=()=>{agS.cb.br=Object.fromEntries([[x.k,1],...Object.entries(visto)].slice(0,80))};
  return{k:x.k,d:x.d,t:x.t,h:cvLin(x.l),bt:[['Foi necessário',()=>{ja();toast('Tá bom, não falo mais desse.')}],['Vacilei',()=>{ja();const dom=td===addD(segDe(td),6),s=dom?addD(td,1):segDe(td);
   if(!agS.t.missao||x.c==='-'||agS.mi.some(m=>m.s===s))return toast('Anotado. Acontece.');agPoeMi({s,a:addD(td,1),k:'cat',c:x.c,x:0});toast(`Combinado: nada em ${allCats()[x.c].name} até ${dom?'o outro ':''}domingo.`)}]]}}},
{id:'meta',n:'Meta',d:'Divide o seu objetivo em partes e cobra',ap:'Você diz o que quer e até quando. Meta faz a conta por mês, combina o valor com você e cobra no dia marcado. Saiu do ritmo? Refaz a conta e propõe outro plano.',ex:'Faltam R$ 1.200,00 para a viagem. Dá R$ 300,00 por mês. Topa?',
 f:{r:['Já fiz a conta. Agora é com você.','Objetivo sem data é só vontade.','Um passo por mês e a gente chega.','Vamos tirar isso do papel?'],c:['No ritmo. Assim a gente chega.','Tudo certo por aqui, segue o plano.','Gosto de quem cumpre o combinado.']},
 tt:'Cobrar o combinado no',op:[['5','Dia 5'],['10','Dia 10'],['20','Dia 20']],de:'10',rt:o=>`Todo mês, no dia ${o}`,q:['Como estão minhas metas?','Quanto posso gastar por dia?'],
 go(o){const td=today(),cur=ymOf(td);if(!xok())return{ok:1,t:'As metas ainda não carregaram.'};
  const c=agS.cb.meta,G=live('goal').filter(g=>g.target>0).map(g=>({g,p:goalPlan(g)})),A=G.filter(x=>x.p.left).sort((a,b)=>(a.g.due||'9')<(b.g.due||'9')?-1:1),fez=c&&G.find(x=>x.g.id===c.g&&!x.p.left);
  if(fez)return{k:'f'+fez.g.id,d:td,t:`${esc(fez.g.name)}: meta alcançada!`,h:cvLin([['Guardado',fmt(fez.p.saved),'grn']]),ir:['Ver meta','cofre',`data-id="${esc(fez.g.id)}"`],bt:[['Qual é a próxima?',()=>{delete agS.cb.meta}]]};
  const x=A.find(x=>x.g.id===(c?.g||c?.px))||A[0];if(!x)return{k:'nova',d:td,t:'O que você quer conquistar?',h:'<p>Diga quanto custa e até quando. Eu divido em partes.</p>',ir:['Criar meta','goal','']};
  const{g,p}=x,n=esc(g.name),ed=()=>{open('goal',{id:g.id});return'x'};
  if(!p.per)return{k:(p.late?'v':'s')+g.id+(g.due||''),d:td,t:p.late?`O prazo de ${n} passou e faltam ${fmt(p.left)}`:`${n} está sem prazo`,h:cvLin([['Guardado',fmt(p.saved)],['Falta',fmt(p.left)]]),bt:[['Escolher o prazo',ed]]};
  const dep=sum(movsOf(g.id).filter(m=>ymOf(m.on||'')===cur),m=>m.val||0),per=Math.ceil((p.left+Math.max(0,dep))/p.n),meu=c?.g===g.id&&c.due===g.due&&c.tg===g.target,atras=meu&&cur>c.m&&per>c.per+100,fecha=(pr,due)=>{agS.cb.meta={g:g.id,per:pr,m:cur,due,tg:g.target,on:td}},L=[['Guardado',fmt(p.saved)],['Falta',fmt(p.left)],['Prazo',monthYear(ymOf(g.due))]];
  if(meu&&!atras){const f=c.per-dep;if(f<=0)return{ok:1,t:`Combinado de ${mLow(cur)} cumprido. Faltam ${fmt(p.left)} para ${n}.`};
   if(+td.slice(8)<+o||c.on===td)return{ok:1,t:`Combinado: ${fmt(c.per)} por mês para ${n}. ${dep>0?`Faltam ${fmt(f)} em ${mLow(cur)}.`:`Eu cobro no dia ${o}.`}`};
   return{k:'c'+cur+g.id,d:td,t:`Faltam ${fmt(f)} do combinado de ${mLow(cur)}`,h:cvLin([['Meta',n],['Combinado do mês',fmt(c.per)],['Já guardado no mês',fmt(Math.max(0,dep))]]),ir:['Guardar agora','gmov',`data-id="${esc(g.id)}" data-v="in"`],bt:[['Este mês não dá',()=>{agS.cb.meta={px:g.id}}]]}}
  const da=ecoHist().length>1?ecoGuarda(ecoAperto()):null,pode=da?.c==='grn'?da.v:0,alt=Math.max(1000,Math.floor(Math.min(per*.7,pode||per)/1000)*1000),n2=Math.ceil((p.left+Math.max(0,dep))/alt);if(pode)L.push(['Dá para guardar por mês',fmt(pode),pode<per?'ora':'grn']);
  if(c?.px===g.id&&alt<per&&n2<=600){const due=dateIn(addM(cur,n2),+g.due.slice(8));
   return{k:'p'+g.id+g.due+per,d:td,t:`E se forem ${fmt(alt)} por mês? ${n} fica para ${monthYear(ymOf(due))}`,h:cvLin([...L.slice(1),['Novo prazo',monthYear(ymOf(due))]]),bt:[['Topo assim',async()=>{if(!await commit([['goal',g.id,{...g,due}]],'Prazo da meta mudou.'))return'x';fecha(alt,due)}],['Prefiro o primeiro plano',()=>{delete agS.cb.meta}]]}}
  return{k:'t'+g.id+g.due+per,d:td,t:`${atras?'O ritmo caiu. ':''}Faltam ${fmt(p.left)} para ${n}. Dá ${fmt(per)} por mês. Topa?`,h:cvLin(L),bt:[['Topo',()=>fecha(per,g.due)],...(alt<per?[['Está puxado',()=>{agS.cb.meta={px:g.id}}]]:[]),['Mudar o valor',ed]]}}},
{id:'missao',n:'Missão',d:'Traz um desafio diferente por semana',ap:'Toda segunda chega uma missão tirada dos seus próprios gastos. Você topa ou pede outra. O placar é contado sozinho, pelo que você lança.',ex:'Missão da semana: 3 dias sem gastar nada no dia a dia. Topa?',
 f:{r:['Chegou a hora. Coragem.','Desafio novo na mesa.','Quero ver se você consegue essa.','Essa eu pensei especialmente para você.'],c:['Estou contando. Sem pressão.','Foco na missão.','O placar está comigo.']},
 tt:'Dificuldade',op:[['0.9','Leve'],['0.8','Média'],['0.65','Puxada']],de:'0.8',rt:()=>'Uma por semana, de segunda a domingo',q:['Quanto gastei nesta semana?','Quanto posso gastar por dia?'],
 go(o){const td=today(),s=segDe(td),M=miL(),m=M.find(x=>x.s===s),pas=M.filter(x=>x.s<s),win=pas.filter(x=>miVer(x).ok).length,pl0=pas.length?cvLin([['Seu placar',`${win} de ${pas.length}`]]):'',ult=pas.find(x=>x.s===addD(s,-7)),uh=ult?`<p>${miVer(ult).ok?'A da semana passada foi cumprida.':'A da semana passada não deu. Essa é outra chance.'}</p>`:'';
  if(m){const v=miVer(m);if(m.k==='zero'&&v.ok)return{k:s+'o',d:td,t:`Missão cumprida: ${miTx(m)}`,h:miBar(m,v)+pl0};
   if(v.mal)return{k:s+'f',d:td,t:`Não deu desta vez: ${miTx(m)}`,h:miBar(m,v)+pl0+'<p>Segunda tem outra.</p>'};
   return{ok:1,t:`Valendo: ${miTx(m)}.`,h:miBar(m,v)+pl0}}
  const L=miLista(s,+o).filter(x=>{const v=miVer(x);return x.k==='zero'?!v.mal&&!v.ok:v.g<x.x*.8});
  if(!L.length||td===addD(s,6))return{ok:1,t:miLista(s,+o).length?'A próxima missão chega na segunda.':'Preciso de duas semanas de gastos lançados para montar a primeira missão.',h:uh+pl0};
  const i=agS.cb.mo?.s===s?agS.cb.mo.i:0,x=L[i%L.length];
  return{k:s+x.k+(x.c||''),d:td,t:`Missão da semana: ${miTx(x)}. Topa?`,h:uh+(x.k==='zero'?'':cvLin([['Gasto desde segunda',fmt(miVer(x).g)]]))+pl0,bt:[['Topo',()=>{agPoeMi(x)}],...(L.length>1?[['Outra missão',()=>{agS.cb.mo={s,i:(i+1)%L.length}}]]:[])]}}},
{id:'bomdia',n:'Bom dia',d:'Resume ontem e o que vem hoje',ap:'Começa o dia com você: o que foi gasto ontem, o que vence até amanhã e quanto ainda cabe na semana. Tudo em poucas linhas.',ex:'Ontem foram R$ 54,00 em 2 compras. Hoje não vence nada.',
 f:{r:['Bom dia! Já olhei tudo para você.','Um café e três números.','Dia novo, conta em dia.','Bom te ver. Vamos ao que importa.'],c:['Descansa, hoje é por minha conta.','Aproveita o dia.']},
 tt:'Quando aparece',op:[['t','Todo dia'],['u','Segunda a sexta']],de:'t',rt:o=>o==='u'?'De segunda a sexta':'Todo dia',q:['Quanto gastei ontem?','O que vence nos próximos 7 dias?'],
 go(o){const td=today(),on=addD(td,-1),am=addD(td,1);if(o==='u'&&[0,6].includes(wdOf(td)))return{ok:1,t:'Volto na segunda.'};if(!Object.keys(S.tx).length)return{ok:1,t:'Assim que houver lançamentos, eu começo.'};
  const L=gasEntre(on,on),g=L.slice().sort((a,b)=>b.val-a.val)[0],P=pend(ymOf(am)).filter(x=>x.type==='d'&&x.val>0),v=P.filter(x=>x.date>=td&&x.date<=am),at=P.filter(x=>x.date<td),w=efLigado()?efSem():null;
  return{k:td,d:td,t:L.length?`Ontem foram ${fmt(sum(L,x=>x.val))} em ${pl(L.length,'compra','compras')}`:'Nenhum gasto do dia a dia lançado ontem',h:cvLin([...(g?[['Maior compra<small>'+esc(g.desc)+'</small>',fmt(g.val)]]:[]),[`Vence até amanhã<small>${v.length?esc(v.slice(0,2).map(x=>x.desc).join(', '))+(v.length>2?` e mais ${v.length-2}`:''):'Nada'}</small>`,fmt(sum(v,x=>x.val))],...(at.length?[['Em atraso',fmt(sum(at,x=>x.val)),'red']]:[]),...(w&&w.lim>0?[[w.resta<0?'Passou do limite da semana':'Ainda cabe na semana',fmt(Math.abs(w.resta)),w.resta<0?'red':'grn']]:[])]),ir:['Ver lançamentos','view','data-v="lanc"']}}},
{id:'organiza',n:'Organizador',d:'Arruma o que está na categoria errada',ap:'Procura gastos sem categoria e os que destoam dos parecidos. Sugere a certa e troca com um toque seu. Nada muda sem você confirmar.',ex:'Posto Avenida parece ser Transporte. Posso trocar?',
 f:{r:['Achei algo fora do lugar.','Isso aqui está me incomodando.','Uma arrumadinha rápida?','Cada coisa no seu canto.'],c:['Tudo no lugar. Que alívio.','Gaveta em ordem.','Nada para arrumar por aqui.']},
 tt:'Olhar os últimos',op:[['30','30 dias'],['60','60 dias'],['90','90 dias']],de:'60',rt:()=>'Sempre que achar algo fora do lugar',q:['Onde gastei mais este mês?','Quanto gastei nos últimos 30 dias?'],
 go(o){const td=today(),C=allCats(),no=agS.cb.or||{},ini=addD(td,-o),D=Object.values(S.tx).filter(t=>t.type==='d'&&t.date<=td),ch=t=>words(t.desc).sort().join(' '),G={},L=[];for(const t of D)if(C[t.cat]&&ch(t))(G[ch(t)]||=[]).push(t);
  const R=D.filter(t=>t.date>=ini&&!no[t.id]).sort((a,b)=>a.date<b.date?1:-1),sem=R.filter(t=>!C[t.cat]);
  for(const t of R)if(C[t.cat]&&!t.rep){const l=(G[ch(t)]||[]).filter(x=>x!==t);if(l.length>=3&&l.every(x=>x.cat===l[0].cat)&&l[0].cat!==t.cat&&!C[l[0].cat].off)L.push({t,c:l[0].cat,s:l.slice().sort((a,b)=>a.date<b.date?1:-1)[0].sub||'',n:l.length})}
  const f=learner();for(const t of sem){const[c,s]=f('d',t.desc).split('|');if(c)L.push({t,c,s})}
  if(!L.length)return sem.length?{k:'s'+sem.length,d:td,t:`${pl(sem.length,'gasto sem categoria','gastos sem categoria')}`,h:'<p>Não reconheci esses nomes. Você escolhe uma vez e eu aprendo.</p>',ir:['Classificar','cls','']}:{ok:1,t:`Nada fora do lugar nos últimos ${o} dias.`};
  const{t,c,s,n}=L[0],nao=()=>{agS.cb.or=Object.fromEntries([[t.id,1],...Object.entries(no)].slice(0,200))};
  return{k:t.id+c,d:td,t:n?`${esc(t.desc)} está em ${agCt(t.cat)}, mas as outras ${n} estão em ${agCt(c)}`:`${esc(t.desc)} parece ser ${agCt(c,s)}. Posso marcar?`,h:cvLin([['Valor',fmt(t.val)],['Data',dCurta(t.date)],...(L.length>1?[['Depois deste',`mais ${L.length-1}`]]:[])]),bt:[[`${n?'Trocar para':'Sim, é'} ${agCt(c)}`,async()=>{if(!await commit([['tx',t.id,{...S.tx[t.id],cat:c,sub:s}]],'Categoria trocada.'))return'x'}],[n?'Está certo assim':'Não é',nao]],...(sem.length>1?{ir:['Classificar todos','cls','']}:{})}}}];
AGS.splice(2,0,...AGN.slice(0,3));AGS.splice(6,0,...AGN.slice(3));
// t: quem está no time; op: ajuste; li: último recado lido; cb: combinados; mi: missões aceitas; h: recados anteriores
const AG6=['vigia','freio','detetive','semana','comparar','cacador'];let agS={t:{},op:{},li:{},cb:{},mi:[],h:[]},agSel='vigia',agC=null;
try{const a=JSON.parse(localStorage.getItem('agentes')),o=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{},tx=x=>typeof x==='string',dt=x=>tx(x)&&/^\d{4}-\d\d-\d\d$/.test(x);if(a){const cb=o(a.cb),m=o(cb.meta),mo=o(cb.mo);
  agS={t:a.t?o(a.t):Object.fromEntries(AG6.filter(k=>!o(a.off)[k]).map(k=>[k,1])),op:o(a.op),li:o(a.li),cb:{...(cb.nl?{nl:1}:{}),br:o(cb.br),or:o(cb.or),...(tx(m.px)?{meta:{px:m.px}}:tx(m.g)&&m.per>0&&tx(m.m)?{meta:m}:{}),...(tx(mo.s)&&Number.isInteger(mo.i)&&mo.i>=0?{mo}:{})},
  mi:(Array.isArray(a.mi)?a.mi:[]).filter(x=>x&&dt(x.s)&&dt(x.a)&&/^(cat|zero|lim)$/.test(x.k)&&(x.k==='zero'||x.x>=0)),h:(Array.isArray(a.h)?a.h:[]).filter(x=>x&&[x.a,x.k,x.t].every(tx)&&dt(x.d))}}}catch{}
const agSalva=()=>guarda('agentes',JSON.stringify(agS)),agOp=A=>A.op.some(x=>x[0]===agS.op[A.id])?agS.op[A.id]:A.de,agTx=h=>{const e=document.createElement('template');e.innerHTML=h;return e.content.textContent},agMk=s=>hidden?s.replace(/R\$\s?[\d.,]+\d/g,'R$ ••••').replace(/\d+%/g,'••%'):s;
// a mesma situação traz sempre a mesma frase; quando o recado muda, a frase muda junto
const agFala=(A,r)=>{const k=r.ok?today()+A.id:r.k,l=r.ok?A.f.c:A.f.r;let h=7;for(const c of k)h=(h*31+c.charCodeAt(0))>>>0;return l[h%l.length]};
// calcula uma vez por desenho de tela; cada recado novo entra no histórico com o dia em que apareceu
function agL(){
  if(agC)return agC;let mudou=false;
  agC=AGS.map((A,i)=>{const on=!!agS.t[A.id],r=on?A.go(agOp(A)):null;if(r&&!r.ok){const j=agS.h.find(x=>x.a===A.id&&x.k===r.k);
      if(j){r.d=j.d;if(!hidden&&j.t!==agTx(r.t)){j.t=agTx(r.t);mudou=true}}else if(!hidden){let n=0;agS.h=[{a:A.id,k:r.k,t:agTx(r.t),d:r.d},...agS.h].filter(x=>x.a!==A.id||++n<=8);mudou=true}}
    return{A,i,on,r,novo:!!r&&!r.ok&&agS.li[A.id]!==r.k}});
  if(mudou)agSalva();queueMicrotask(()=>agC=null);return agC}
const agRec=()=>agL().filter(x=>x.r&&!x.r.ok).sort((a,b)=>b.novo-a.novo||a.i-b.i),agNovos=()=>loaded?agRec().filter(x=>x.novo).length:0;
const agAv=(k,c='')=>`<span class="agv ${c}" aria-hidden="true">${agArte(k)}</span>`,agIc=()=>`<span class="agi">${[...new Set([...AGS.map(a=>a.id).filter(k=>agS.t[k]),'detetive','comparar','vigia'])].slice(0,3).map(k=>agAv(k)).join('')}</span>`;
WID.agentes[3]=()=>{
  if(!Object.keys(S.tx).length)return'';const T=agL(),R=agRec(),x=R[0];if(!T.some(x=>x.on))return btn('view',`<span class="agc">${agIc()}<span class="x"><strong>Agentes</strong><small>Ninguém no time ainda</small></span></span><span class="agt">Escolha quem vai olhar por você</span>`,'w wag','data-v="agentes"');
  if(!x)return btn('view',`<span class="agc">${agAv(T.find(x=>x.on).A.id)}<span class="x"><strong>Agentes</strong><small>${pl(T.filter(x=>x.on).length,'de olho','de olho')}</small></span></span><span class="agt">Nenhum recado agora. Está tudo calmo.</span>`,'w wag','data-v="agentes"');
  return btn('xag',`<span class="agc">${agAv(x.A.id)}<span class="x"><strong>${x.A.n}</strong><small>${diaN(x.r.d)}</small></span>${x.novo?'<i class="agn"></i><span class="sr">Não lido</span>':''}</span><span class="agt">${x.r.t}</span><small class="agr">${x.A.rt(agOp(x.A))}</small>`,'w wag',`data-v="${x.A.id}"`)};
V.agentes=()=>{const R=agRec().sort((a,b)=>(b.A.id==='vigia')-(a.A.id==='vigia')), // saldo faltando fica em cima mesmo depois de lido
  T=agL(),D=T.filter(x=>x.on),F=T.filter(x=>!x.on),card=({A,on})=>btn('xag',`<span class="aga">${agArte(A.id)}${on?'':`<i class="agm0">${ic('plus')}</i>`}</span><strong>${A.n}</strong><small>${A.d}</small>`,'',`data-v="${A.id}"`);
  return`${D.length?`<section class="ags">${R.length?`<div class="ctx0">${R.map(x=>btn('xag',`${agAv(x.A.id)}<span class="x"><span class="agd"><strong>${x.A.n}</strong><small>${diaN(x.r.d)}</small></span><span class="agd"><small>${x.r.t}</small>${x.novo?'<i class="agn"></i><span class="sr">Não lido</span>':''}</span></span>`,'',`data-v="${x.A.id}"`)).join('')}</div>`:'<p class="agz">Nenhum recado agora. Quando algo aparecer, fica aqui.</p>'}</section>
  <h2 class="tit">Seu time</h2><div class="agg" id="agT">${D.map(card).join('')}</div>`:'<p class="agz">Seu time está vazio. Escolha quem vai olhar por você.</p>'}${F.length?`<h2 class="tit">${D.length?'Para o seu time':'Conheça os agentes'}</h2><div class="agg" id="agF">${F.map(card).join('')}</div>`:''}<p class="cap">Regras fixas, com contas feitas neste aparelho. Nada é enviado.</p>`};
const agBts=(A,r)=>r.bt?`<div class="agk">${r.bt.map((b,i)=>btn('xagr',b[0],i?'btn':'btn pri',`data-v="${A.id}" data-i="${i}" data-k="${esc(r.k)}"`)).join('')}</div>`:'',agCorpo=(A,r)=>`<p class="agf">${agFala(A,r)}</p>${r.ok?`<p>${r.t}</p>`:`<strong>${r.t}</strong>`}${r.h||''}${agBts(A,r)}${r.ir?btn(r.ir[1],r.ir[0]+ic('r'),'btn',r.ir[2]):''}`;
V.agente=()=>{
  const x=agL().find(x=>x.A.id===agSel)||agL()[0],{A,on,r}=x,o=agOp(A),H=agS.h.filter(h=>h.a===A.id&&!(r&&h.k===r.k)).slice(0,6);
  const topo=`<div class="aga agG">${agArte(A.id)}</div><div class="agh"><h2 class="tit">${A.n}</h2><p>${on?A.d:A.ap}</p></div>`;
  if(!on)return topo+`<section class="sec agm"><small>Um recado de exemplo</small><p>${A.ex}</p><small>${A.rt(o)}</small></section><div class="agadd">${btn('xaga','Adicionar agente','btn lgo agb')}</div>`;
  return topo+btn('xagc',ic('chat')+'Conversar','btn lgo agb')+`<section class="sec agm"><small>${r.ok?'Tudo calmo':diaN(r.d)}</small>${agCorpo(A,r)}</section>
  <div class="agp"><p>${A.tt}</p>${tri('xagp',A.op,o,A.tt)}</div>
  ${H.length?`<h2 class="dia">Recados anteriores</h2><section class="sec agq">${H.map(h=>`<p><small>${diaN(h.d)}</small>${esc(agMk(h.t))}</p>`).join('')}</section>`:''}<p class="cap">Por enquanto, os recados aparecem quando você abre o app.</p>${btn('xago','Tirar do time','btn lgo')}`};
const agLe=()=>{const x=agL().find(x=>x.A.id===agSel);if(x?.r&&!x.r.ok&&agS.li[agSel]!==x.r.k){agS.li[agSel]=x.r.k;agSalva();agC=null}};
// na conversa, o recado respondido vira texto parado, a resposta entra como fala da pessoa e o agente responde embaixo
const agPara=(id,t)=>{for(const m of CV)if(m.ag===id&&m.fx===undefined)m.fx=t};
function agMsg(m,ult){const x=agL().find(x=>x.A.id===m.ag);if(!x)return'';const{A,r}=x;return`<div class="cvr agw"><span class="agc">${agAv(A.id)}<strong>${A.n}</strong></span>${m.fx!==undefined?`<p>${esc(agMk(m.fx))}</p>`:!r?'<p>Não estou mais no seu time.</p>':agCorpo(A,r)}${ult&&r&&!r.bt?`<div class="agk">${A.q.map(q=>btn('xper',q,'btn',`data-v="${q}"`)).join('')}</div>`:''}</div>`}
async function agResp(d){
  const x=agL().find(x=>x.A.id===d.v),r=x?.r,b=r?.bt?.[+d.i];if(!b||r.k!==d.k)return render();
  const velho=agTx(r.t);if(await b[1]()==='x')return;agC=null;agSel=d.v;agSalva();agLe();
  if(view!=='conversa')return render();agPara(d.v,velho);CV.push({eu:agTx(b[0])},{ag:d.v});if(CV.length>60)CV=CV.slice(-60);cvFim()}

/* ---------- o número grande da tela conta até o valor; ao trocar de mês, sai do valor que estava ---------- */
let conV='',conN=0;
function conta(an){
  const e=document.querySelector('#main .gde>b,#main .dth>b,#main .fcab>b,.v-cats .rosc b'),m=e&&e.childElementCount===0&&/^([^\d]*)([\d.]+,\d\d)$/.exec(e.textContent);if(!m){conV=view;conN=0;return}
  const v=+m[2].replace(/\D/g,'')*(/[−-]/.test(m[1])?-1:1),de=conV===view?conN:0;conV=view;conN=v;
  if(!an||de===v||arJa||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  const fim=e.textContent,t0=performance.now(),pre=/\+/.test(m[1])?'+':'',q=t=>{if(!e.isConnected)return;const p=Math.max(0,Math.min(1,(t-t0)/1400)),s=p<.5?4*p*p*p:1-(2-2*p)**3/2;if(p>=1)return e.textContent=fim;const a=Math.round(de+(v-de)*s);e.textContent=(a>0?pre:'')+fmt(a);requestAnimationFrame(q)};
  q(t0)}

const NOVOS={voltar:voltaTela,
  xpv(d){pvN=d.v;render()},xpl(d){const l=parcSoltas().filter(x=>!d.id||x.t.id===d.id);if(l.length)commit(l.map(({t,a,of})=>['tx',t.id,parcDaqui(t,a,of)]),l.length===1?'Próximas parcelas lançadas.':`Próximas parcelas de ${l.length} compras lançadas.`)},
  xpd(d){const t=S.tx[d.id],a=+$('xpa').value,of=+$('xpo').value;if(!t)return;if(!(Number.isInteger(a)&&Number.isInteger(of)&&a>=1&&of>=2&&of<=99&&a<=of)){$('xpe').textContent='Confira: a parcela vai de 1 até o total.';return $('xpo').focus()}commit([['tx',t.id,parcDaqui(t,a,of)]],of===a?'Marcada como a última parcela.':'Próximas parcelas lançadas.')},xpvs(){smT='e';abreTela('sim')},xsm(d){smT=d.v;render()},xsn(d){sim.n=+d.v;$('simn').value=sim.n;reSim()},sim(d){sim.by=d.by||sim.by;smT='c';abreTela('sim')},
  xsem(d){semN=Math.max(0,semN+ +d.v);render();scrollTo(0,0)},xsemc(d){fil={...fil0(),p:'px',de:d.d,ate:addD(d.d,6),c:[d.k]};flt='d';abreTela('lanc')},
  xemt(d){emT=d.v;render();scrollTo(0,0)},xect(d){ecT=d.v;if(view!=='eco')view='eco';render();scrollTo(0,0)},
  xcal(d){calOn=!!d.v;calM=ymOf(today());calT='m';calD=today();render();scrollTo(0,0)},xcalm(d){calM=addM(calM,+d.v);calD=calM===ymOf(today())?today():calM+'-01';render()},xcalt(d){calT=d.v;render()},xcald(d){calD=d.d;calM=ymOf(calD);calT='d';render();scrollTo(0,0)},
  xct(d){ctT=d.v;render()},xctd(){ctDia=!ctDia;render()},xctl(d){const a=isY()?ym.slice(0,4)+'-01-01':ym+'-01',z=isY()?ym.slice(0,4)+'-12-31':dateIn(ym,31);fil={...fil0(),p:'px',de:a,ate:z,c:[d.k]};flt='d';abreTela('lanc')},
  xavok(d){avOk=[...avOk.filter(k=>k!==d.k),d.k].slice(-200);guarda('avok',JSON.stringify(avOk));render()},async xcopia(d){const m=CV[+d.v];if(!m)return;const e=document.createElement('div');e.innerHTML=cvResposta(m.q).h.replace(/<\/(p|span|small)>/g,'$& ').replace(/<\/p>/g,'\n');try{await navigator.clipboard.writeText(e.textContent.replace(/[ \u00a0]+/g,' ').replace(/ ?\n ?/g,'\n').trim());toast('Copiado.')}catch{toast('Não consegui copiar.')}},
  view(d){if(d.v==='semana'&&semN){semN=0;render()}if(d.v==='cats'){if(d.t){ctDia=d.t==='dia';ym=ymOf(today());mode='m';render()}}if(['cartoes','assin'].includes(d.v)&&calOn){calOn=false;render()}if(d.f&&(fil.p!=='m'||fil.a.length||fil.c.length||fil.o!=='rec')){fil=fil0();render()}},
  xdet(d){det={id:d.id,m:d.m};abreTela('detalhe')},xsim(d){det={id:d.id,m:d.m};abreTela('similares')},xrec:recorre,xcat:trocaCat,async xcatok(d){const o=detO(),[cat,sub]=d.v.split('|');$('mais').close();if(o)await commit([['tx',o.id,{...S.tx[o.id],cat,sub}]],'Categoria trocada.')},
  xfd(d){fdToca(d.k,d.s)},xfmais(){fdM=true;filtros()},xflim(){fd={...fil0(),t:'tudo',ym:ymOf(today()),mode:'m'};filtros()},xfapl(){const{t,ym:m,mode:o,...r}=fd;fil=r;flt=t;ym=m;mode=o;$('mais').close();render();scrollTo(0,0)},
  xmes(d){mesP=d.m;render()},xfx(d){fxT=d.v;render()},xfxp(d){fxP=d.v;render()},xgs(d){gsP=d.v;render()},
  xgc(d){const P=gsPer();fil={...fil0(),p:'px',de:P.a,ate:P.z,c:[d.k]};flt='d';mode='m';ym=ymOf(today());abreTela('lanc')},
  xag(d){if(!AGS.some(a=>a.id===d.v))return;agSel=d.v;agLe();abreTela('agente')},xago(){delete agS.t[agSel];agC=null;agSalva();render();scrollTo(0,0);toast(AGS.find(a=>a.id===agSel).n+' saiu do time.')},xaga(){agS.t[agSel]=1;agC=null;agSalva();agLe();render(true);scrollTo(0,0);toast(AGS.find(a=>a.id===agSel).n+' entrou no time.')},xagr:agResp,xagp(d){agS.op[agSel]=d.v;agC=null;agSalva();agLe();render()},xagc(){const r=agL().find(x=>x.A.id===agSel)?.r;if(!r)return;agPara(agSel,agTx(r.t));CV.push({ag:agSel});cvS='';abreTela('conversa');cvFim()},
  xsgp(){segFaz('pin')},xsgb(){segFaz('bio')},xsgo(){segFaz('tira')},xsgl(){window.seg.tranca()},xsgt(d){window.seg.tempo(d.v);render()},xbks:folhaB,xdps:dpSalva,xbka(d){bkA=bkA===+d.v?-1:+d.v;bkPinta();bkp.querySelector(`.bkm[data-v="${d.v}"]`)?.focus({preventScroll:true})},xbki(d){if(imp?.busy)return toast('Ainda estou gravando a importação anterior.');bkp.close();const k=d.t+':'+d.id;if(d.t==='c'){if(!(imp?.fat&&imp.list&&imp.dest===k))imp={dest:k,fat:1};imp.ver=invMonth(today(),S.card[d.id])}else if(!(imp?.list&&imp.dest===k))imp={dest:k};abreTela('importar')},xbkv(d){bkp.close();if(d.c){selCard=d.c;ym=d.m;mode='m'}abreTela(d.v)},xbkn(d){bkp.close();bancos(d.v)},xbke(d){open(bkT,{},d.v?{name:d.v}:undefined);if(d.v)$(bkT==='acc'?'v':'close')?.focus()},
  xconv(){cpAbre()},xcpx(){$('cmp').close()},xcps(){cpManda()},xcpc(){cvT=$('cpT').value;$('cmp').close();abreTela('conversa')},xcpm(){$('cmp').close();abreTela('conversa');cvVoz()},xper(d){cvManda(d.v)},xlimpa(){$('mais').close();cvNova();render(true);scrollTo(0,0)},xpapo(){if(!CV.some(m=>m.x&&!m.st))cvNova();abreTela('conversa')},xhis:folhaH,xhab(d){const c=cvHis().find(c=>c.em===+d.v);$('mais').close();if(!c)return;cvNova();cvId=c.em;CV=c.p.flatMap(q=>[{eu:q},{q}]);cvFim()},xhap(){guarda('papos','[]');cvId=0;folhaH()},xanx:anxAbre,xcha(d){agSel=d.v;NOVOS.xagc()},xmic(){if(cvT.trim())cvManda(cvT);else cvVoz()},xlan(d){cvLanca(+d.v)},xmud(d){cvMuda(+d.v)},xnao(d){CV[+d.v].st='Certo, não lancei.';cvFim()},xcas(d){cvCasa(+d.v,+d.k)},
  flta(d){flt=flt===d.v?'tudo':d.v;render()},fili(){fd=filAt();fdM=false;filtros()},filx(){flt='tudo';fil=fil0();q='';$('mais').close();render()},lmes(){anoP=+ym.slice(0,4);escolheMes()},lyr(d){anoP+=+d.v;escolheMes()},lmok(d){ym=d.m;if(view!=='cats')fil.p='m';mode=d.v==='y'?'y':'m';$('mais').close();render(true)},...AW,...AP,
  abac(d){abaC=d.v;render()},soc(d){soC=d.v;render()},abaf(d){abaF=d.v;render()},fotox(){try{localStorage.removeItem('foto')}catch{}render()}};

/* ---------- início ---------- */
const say=t=>{$('msg').hidden=!t;$('msg').className=loaded?'':'big';$('msg').firstElementChild.textContent=t};
// Ao recarregar (puxar para atualizar, F5, versão nova), volta à mesma tela. Fica só nesta janela e não guarda nenhum valor.
const ONDE='tela';let rolar=0;
addEventListener('pagehide',()=>{if(loaded)try{sessionStorage.setItem(ONDE,JSON.stringify({view,ym,flt,selCard,selGoal,mode,edt,antesFat,y:Math.round(scrollY),t:Date.now()}))}catch{}});
function ondeEstava(){
  try{const s=JSON.parse(sessionStorage.getItem(ONDE));sessionStorage.removeItem(ONDE);
    if(!s||abrir||performance.getEntriesByType('navigation')[0]?.type!=='reload'||Date.now()-s.t>36e5||!/^\d{4}-\d\d$/.test(s.ym))return null;
    if(['lim','pla','emp','car','von','dic'].includes(s.edt))edt=s.edt;antesFat=Array.isArray(s.antesFat)?s.antesFat:null;rolar=+s.y||0;return{...s,q:''}}catch{return null}}
async function start(st){
  st=st?.ym?st:ondeEstava();
  if(st?.ym){({view,ym,flt,q,selCard}=st);mode=st.mode==='y'?'y':'m';selGoal=st.selGoal||'';if(st.sim)sim={...sim,...st.sim};
    if(view==='plan')view='cofres';if(!Object.hasOwn(V,view))view='inicio';if(!FLT.some(f=>f[0]===flt))flt='tudo';imp=st.imp||null}
  render();
  const tm=setTimeout(()=>say('Está demorando para carregar. Se a internet caiu, os dados aparecem quando ela voltar.'),10000);
  db=await window.claude?.use?.('db')??null;
  if(!db){clearTimeout(tm);return say('Entre para abrir seu planner.')}
  const got=new Set;
  // reabre uma vez o que estava em andamento; formulários de cofrinho esperam os cofrinhos carregarem
  let left=st?.form,back=st?.imp?.list;
  const resume=()=>{
    if(!loaded)return;abreJa();
    if(back){back=null;imp.list=imp.list.filter(r=>!S.tx[r.id]);if(view==='importar')render()}
    if(left&&(left.kind==='inve'?iok():!/^g(oal|mov)$/.test(left.kind)||xok())){const f=left;left=null;open(f.kind,f.a,f.vals)}};
  // cofrinhos e investimentos: uma falha aqui não derruba o resto do planner
  XCOLS.forEach(c=>{
    const bad=()=>{xerr.add(c);if(loaded&&!quiet)render()};
    try{db.collection(c).onSnapshot(s=>{
      const n={};s.docs.forEach(d=>n[d.id]={...d.data(),id:d.id});S[c]=n;
      if(!s.metadata?.fromCache)xgot.add(c);if(loaded&&!quiet)render();resume()},bad)}catch{bad()}});
  COLS.forEach(c=>db.collection(c).onSnapshot(s=>{
    const n={};s.docs.forEach(d=>n[d.id]={...d.data(),id:d.id});S[c]=n;
    if(!s.metadata?.fromCache)got.add(c);
    if(got.size===COLS.length){ready=loaded=true;clearTimeout(tm);say('');if(!quiet)render();if(rolar){const y=rolar;rolar=0;scrollTo(0,y)}resume()}
  },()=>{clearTimeout(tm);ready=false;say('Perdi a conexão com seus dados. Recarregue a página para continuar.')}))}
const hot=window.claude?.hot;
hot?.snapshot?.(()=>{let f=null;if(form&&(!form.inl||form.dirty||form.a.id)){const vals={};host().querySelectorAll('input,select,textarea').forEach(e=>vals[e.id]=/checkbox|radio/.test(e.type)?e.checked:e.value);f={kind:form.kind,a:form.a,vals}}return{view,ym,flt,q,selCard,mode,selGoal,sim,form:f,imp:impState()}});
hot?.ready?hot.ready(start):start(hot?.data);
}

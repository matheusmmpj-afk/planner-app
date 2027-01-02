// FinvistoTeste: no lugar da nuvem, um banco pequeno só neste navegador. Não há login, Firebase nem caminho até os dados do Finvisto.
(()=>{'use strict';
const VERSAO=25,K='ft:dados',$=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),copia=x=>JSON.parse(JSON.stringify(x));
const LS={get(k){try{return localStorage.getItem(k)}catch{return null}},set(k,v){try{localStorage.setItem(k,v);return true}catch{return false}}};
// Os exemplos foram escritos para dezembro de 2026. Aqui eles andam junto com o calendário, para o mês atual sempre ter movimento.
function exemplos(){
  const a=new Date,d2=n=>String(n).padStart(2,'0'),hj=a.getDate(),at=a.getFullYear()+'-'+d2(a.getMonth()+1),passo=(a.getFullYear()-2026)*12+a.getMonth()-11;
  const D=JSON.parse(JSON.stringify(window.EXEMPLOS).replace(/(?<!\d)(20\d\d)-(\d\d)(?!\d)/g,(m,y,q)=>{if(+q<1||+q>12)return m;const t=y*12+ +q-1+passo;return Math.floor(t/12)+'-'+d2(t%12+1)}).replace(/("on":")(\d{4}-\d\d-\d\d)/g,(m,a,d)=>{const h=new Date(),t=h.getFullYear()+'-'+d2(h.getMonth()+1)+'-'+d2(h.getDate());return a+(d>t?t:d)}));
  for(const t of Object.values(D.tx)){
    if(t.rep==='m'){if(+t.date.slice(8)>hj&&t.ov)delete t.ov[at]}
    else if(!t.rep&&t.date.startsWith(at))t.date=at+'-'+d2(1+(+t.date.slice(8)-1)%hj)}
  for(const[k,x]of Object.entries(D.inv))if(x.m===at&&+x.on.slice(8)>hj)delete D.inv[k];
  return D}
let S;try{S=JSON.parse(LS.get(K))}catch{}if(!S||!S.tx){S=exemplos();LS.set(K,JSON.stringify(S))}
// quem já tinha os exemplos antigos ganha os nomes com logo e os depósitos das metas que não apareciam; o que a pessoa mudou fica
{let n=0;for(const[c,i,v,x]of[['acc','a','Banco Azul','Inter'],['card','c1','Cartão Roxo 4321','Nubank 4321'],['card','c2','Cartão Verde 8765','Itaú 8765']])if(S[c]?.[i]?.name===v){S[c][i].name=x;n++}
  for(const m of Object.values(S.gmov||{}))if(m.g&&!m.goal){m.goal=m.g;m.on=m.date;delete m.g;delete m.date;n++}if(n)LS.set(K,JSON.stringify(S))}
const L={},foto=c=>({metadata:{fromCache:false},docs:Object.entries(S[c]||={}).map(([id,d])=>({id,data:()=>copia(d)}))});
const poe=async ops=>{const cs=new Set;for(const[c,id,d]of ops){if(d)(S[c]||={})[id]=copia(d);else delete S[c]?.[id];cs.add(c)}
  if(!LS.set(K,JSON.stringify(S)))throw Error('sem espaço');for(const c of cs)for(const f of L[c]||[])f(foto(c))};
const um=(p,d)=>{const i=p.indexOf('/');return poe([[p.slice(0,i),p.slice(i+1),d]])};
const db={lote:poe,doc:p=>({set:d=>um(p,d),delete:()=>um(p,null)}),collection:c=>({onSnapshot(f){(L[c]||=[]).push(f);setTimeout(()=>f(foto(c)))}})};
const downloads={async save({filename,data}){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'text/plain;charset=utf-8'}));a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}};
window.claude={use:async n=>n==='db'?db:n==='downloads'?downloads:null,hot:{ready:f=>f()}};
window.nuvemFalta=()=>false;
window.meuNome=()=>LS.get('ft:nome')??'Alex Exemplo';
window.salvaNome=async(n,s)=>LS.set('ft:nome',[n,s].map(x=>String(x).trim()).filter(Boolean).join(' ').slice(0,81));
/* Trazer os dados de verdade: lê o arquivo que o Finvisto baixa em Ajustes > Baixar cópia. É só de ida: nada sai daqui.
   A conferência dos registros é a mesma de src/cloud.js. */
const COLS=['tx','acc','card','cat','bud','inv','goal','gmov','inve'];
const DT=/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/,MS=/^\d{4}-(0[1-9]|1[0-2])$/;
const num=v=>typeof v==='number'&&Number.isFinite(v),txt=v=>typeof v==='string',diaMes=v=>num(v)&&v>=1&&v<=31,objDe=(o,f)=>o===undefined||!!o&&typeof o==='object'&&!Array.isArray(o)&&Object.entries(o).every(([k,v])=>MS.test(k)&&f(v));
const opD=v=>v===undefined||v===null||v===''||DT.test(v),opM=v=>v===undefined||v===null||v===''||MS.test(v);
const CERTO={
  tx:d=>/^[rdt]$/.test(d.type)&&DT.test(d.date)&&num(d.val)&&txt(d.desc)&&(d.card?MS.test(d.im):true)&&(!d.rep||d.rep==='m'||d.rep==='p'&&d.n>=1&&d.of>=1&&(d.k0??1)>=1)&&opM(d.end)&&(d.dec===undefined||!!d.dec&&num(d.dec.v)&&MS.test(d.dec.a)&&MS.test(d.dec.z))&&objDe(d.ov,v=>v==='p'||v==='x')&&objDe(d.vs,num)&&objDe(d.ac,v=>!!v&&typeof v==='object'),
  acc:d=>txt(d.name)&&(d.ini===undefined||num(d.ini))&&opD(d.conf),card:d=>txt(d.name)&&diaMes(d.close)&&diaMes(d.due)&&(!d.limit||num(d.limit)),
  cat:d=>txt(d.name)&&/^[rd]$/.test(d.t)&&(d.subs===undefined||Array.isArray(d.subs)&&d.subs.every(txt)),bud:d=>!!d.m&&objDe(d.m,num),
  inv:d=>txt(d.card)&&MS.test(d.m)&&opD(d.on)&&(d.val===undefined||num(d.val))&&(d.mais===undefined||Array.isArray(d.mais)&&d.mais.every(p=>p&&num(p.val)&&opD(p.on))),
  goal:d=>txt(d.name)&&num(d.target)&&opD(d.due)&&opD(d.on),gmov:d=>txt(d.goal)&&num(d.val)&&opD(d.on),inve:d=>txt(d.name)&&num(d.val)&&opD(d.on)&&(!d.ap||num(d.ap))};
// null: não é uma cópia do Finvisto. Senão, os registros bons em l e as chaves dos ruins em ruins.
function lerCopia(t){let j;try{j=JSON.parse(t)}catch{return null}if(j?.app!=='planner'||j.v!==1||!j.dados||typeof j.dados!=='object')return null;const l=[],ruins=[];
  for(const c of COLS)for(const[id,d]of Object.entries(j.dados[c]||{})){if(!/^[\w.-]{1,120}$/.test(id)||/^\.+$|^__/.test(id)||!d||typeof d!=='object'||Array.isArray(d)||JSON.stringify(d).length>20000)return null;
    if(CERTO[c](d))l.push([c,id,{...d,id}]);else ruins.push(c+'/'+id)}
  return{l,ruins,em:Date.parse(j.em)||0}}
const meus=()=>LS.get('ft:meus'),qts=n=>n+(n===1?' registro':' registros'),diz=t=>{const e=$('ftm');if(e)e.textContent=t};
window.contaNuvem=()=>`<section class="sec"><div class="sh"><div><h2>FinvistoTeste ${VERSAO}</h2><p>${esc(window.meuNome())}</p></div></div><p class="cap">${meus()?`Você está usando a sua cópia do Finvisto${+meus()?' de '+new Date(+meus()).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):''}. Ela fica só neste navegador, sem senha. O que você lançar aqui não vai para o Finvisto, e o que lançar lá só aparece aqui se trouxer outra cópia.`:'Os valores são inventados e ficam só neste navegador. Nada daqui aparece no Finvisto.'}</p><div class="acts"><button type="button" class="btn pri" data-ft="traz">${meus()?'Trazer outra cópia':'Trazer meus dados do Finvisto'}</button><button type="button" class="btn" data-ft="volta">${meus()?'Apagar meus dados daqui':'Voltar aos exemplos'}</button></div><p class="cap" id="ftm" role="status">${meus()?'':'No Finvisto, abra Ajustes e toque em Baixar cópia. Depois escolha aqui o arquivo finvisto-copia.'}</p></section>`;
function traz(){const i=document.createElement('input');i.type='file';i.accept='.json,application/json';i.onchange=async()=>{const f=i.files[0];if(!f)return;let p=null;try{p=lerCopia(await f.text())}catch{}
  if(!p)return diz('Este arquivo não é uma cópia do Finvisto. Nada mudou.');if(!p.l.length)return diz('A cópia está vazia. Nada mudou.');
  if(!confirm(`Trazer ${qts(p.l.length)} do Finvisto?\n\nO que está no FinvistoTeste sai e a sua cópia entra. O Finvisto não muda.${p.ruins.length?`\n\n${qts(p.ruins.length)} com defeito ${p.ruins.length===1?'fica':'ficam'} de fora.`:''}`))return;
  const N={};for(const c of COLS)N[c]={};for(const[c,id,d]of p.l)N[c][id]=d;
  if(!LS.set(K,JSON.stringify(N)))return diz('Não coube neste navegador. Nada mudou.');LS.set('ft:meus',p.em||'sim');try{localStorage.removeItem('agentes')}catch{}location.reload()};i.click()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-ft]');if(!b)return;if(b.dataset.ft==='traz')return traz();
  if(!b.dataset.ok){b.dataset.ok=1;b.textContent=meus()?'Toque de novo para apagar e voltar aos exemplos':'Toque de novo para apagar o que você lançou aqui';return}
  LS.set(K,JSON.stringify(exemplos()));try{localStorage.removeItem('ft:meus');localStorage.removeItem('agentes')}catch{}location.reload()});

// sem pinça: alguns navegadores ignoram o pedido de desligar o zoom
if(matchMedia('(pointer:coarse)').matches)for(const t of['touchstart','touchmove'])document.addEventListener(t,e=>{if(e.touches.length>1&&e.cancelable)e.preventDefault()},{passive:false,capture:true});
const cor=()=>{if($('abre'))return;document.querySelector('meta[name=theme-color]').content=document.documentElement.dataset.theme==='light'?'#f4f4f6':'#0a0a0c'};
new MutationObserver(cor).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
// abertura: fica até os dados aparecerem
function respira(){const l=document.querySelector('.luz');if(!l)return;l.classList.remove('resp');void l.offsetWidth;l.classList.add('resp')}
{const a=$('abre');if(document.documentElement.classList.contains('re'))a?.remove();else if(a){let foi=false;const sai=()=>{if(foi)return;foi=true;ob.disconnect();a.classList.add('vai');respira();setTimeout(()=>{a.remove();cor()},260)},olha=()=>{if($('msg')?.hidden)setTimeout(sai,Math.max(0,(matchMedia('(display-mode:standalone)').matches?1600:1180)-performance.now()))},ob=new MutationObserver(olha);
  if($('msg'))ob.observe($('msg'),{attributes:true,attributeFilter:['hidden']});setTimeout(sai,6000);queueMicrotask(olha)}cor()}
// quem volta ao app depois de um tempo fora vê a luz do topo respirar de novo
let saiuEm=0;document.addEventListener('visibilitychange',()=>{if(document.hidden)saiuEm=Date.now();else if(saiuEm&&Date.now()-saiuEm>30000)respira()});
// versão nova: baixa por trás e só troca quando a pessoa toca em Atualizar
if('serviceWorker'in navigator){let pediu=false,visto=0;const sw=navigator.serviceWorker;
  sw.addEventListener('controllerchange',()=>{if(pediu)location.reload()});
  sw.register('./sw.js',{updateViaCache:'none'}).then(reg=>{
    const mostra=()=>{if(reg.waiting&&sw.controller)$('nova').hidden=false};
    const olha=()=>{if(document.visibilityState==='visible'&&navigator.onLine&&Date.now()-visto>6e4){visto=Date.now();reg.update().catch(()=>{})}};
    reg.addEventListener('updatefound',()=>{const n=reg.installing;n?.addEventListener('statechange',()=>{if(n.state==='installed')mostra()})});
    mostra();visto=Date.now();document.addEventListener('visibilitychange',olha);
    $('nova').addEventListener('click',e=>{const v=e.target.closest('[data-v]')?.dataset.v;if(!v)return;if(v==='depois'){$('nova').hidden=true;return}
      if(!reg.waiting)return location.reload();pediu=true;e.target.closest('button').disabled=true;reg.waiting.postMessage('atualiza')})}).catch(()=>{})}
})();

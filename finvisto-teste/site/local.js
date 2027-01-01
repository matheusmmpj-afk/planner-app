// FinvistoTeste: no lugar da nuvem, um banco pequeno só neste navegador. Não há login, Firebase nem caminho até os dados do Finvisto.
(()=>{'use strict';
const VERSAO=10,K='ft:dados',$=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),copia=x=>JSON.parse(JSON.stringify(x));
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
window.contaNuvem=()=>`<section class="sec"><div class="sh"><div><h2>FinvistoTeste ${VERSAO}</h2><p>${esc(window.meuNome())}</p></div></div><p class="cap">Os valores são inventados e ficam só neste navegador. Nada daqui aparece no Finvisto.</p><div class="acts"><button type="button" class="btn" data-ft="volta">Voltar aos exemplos</button></div></section>`;
document.addEventListener('click',e=>{const b=e.target.closest('[data-ft=volta]');if(!b)return;
  if(!b.dataset.ok){b.dataset.ok=1;b.textContent='Toque de novo para apagar o que você lançou aqui';return}
  LS.set(K,JSON.stringify(exemplos()));location.reload()});

// sem pinça: alguns navegadores ignoram o pedido de desligar o zoom
if(matchMedia('(pointer:coarse)').matches)for(const t of['touchstart','touchmove'])document.addEventListener(t,e=>{if(e.touches.length>1&&e.cancelable)e.preventDefault()},{passive:false,capture:true});
const cor=()=>{if($('abre'))return;document.querySelector('meta[name=theme-color]').content=document.documentElement.dataset.theme==='light'?'#f4f4f6':'#0a0a0c'};
new MutationObserver(cor).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
// abertura: fica até os dados aparecerem
{const a=$('abre');if(document.documentElement.classList.contains('re'))a?.remove();else if(a){let foi=false;const sai=()=>{if(foi)return;foi=true;ob.disconnect();a.classList.add('vai');setTimeout(()=>{a.remove();cor()},260)},olha=()=>{if($('msg')?.hidden)setTimeout(sai,Math.max(0,700-performance.now()))},ob=new MutationObserver(olha);
  if($('msg'))ob.observe($('msg'),{attributes:true,attributeFilter:['hidden']});setTimeout(sai,6000);queueMicrotask(olha)}cor()}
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

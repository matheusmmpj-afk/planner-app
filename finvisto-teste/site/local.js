// FinvistoTeste: no lugar da nuvem, um banco pequeno só neste navegador. Não há login, Firebase nem caminho até os dados do Finvisto.
(()=>{'use strict';
const VERSAO=window.versaoT=33,K='ft:dados',$=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),copia=x=>JSON.parse(JSON.stringify(x));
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
/* ---------- bloqueio do app: PIN de 6 números e, se o aparelho aceitar, digital ou rosto ----------
   Protege a tela de quem pega o celular já desbloqueado. Não cifra o que está guardado no navegador. O PIN não é gravado, só um resumo dele. */
const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))),de64=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0)),sorte=n=>crypto.getRandomValues(new Uint8Array(n));
const sg=()=>{try{const s=JSON.parse(LS.get('seg'));return s&&txt(s.h)&&txt(s.s)?s:null}catch{return null}},poeSg=s=>LS.set('seg',JSON.stringify(s)),tempoSg=s=>({0:0,1:6e4,5:3e5})[s.t]??6e4;
const resumo=async(pin,sal)=>b64(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:de64(sal),iterations:200000},await crypto.subtle.importKey('raw',new TextEncoder().encode(pin),'PBKDF2',false,['deriveBits']),256));
const fraco=p=>/^(\d)\1+$/.test(p)||'01234567890'.includes(p)||'09876543210'.includes(p),espera=s=>Math.ceil(((s.ate||0)-Date.now())/1000);
const avisoEsp=n=>`Muitas tentativas. Espere ${n<60?pls(n,'segundo'):pls(Math.ceil(n/60),'minuto')}.`,pls=(n,t)=>n+' '+t+(n===1?'':'s');
// devolve '' quando o PIN confere, ou o que dizer
async function confere(pin){const s=sg();if(!s)return'';if(espera(s)>0)return avisoEsp(espera(s));
  if(await resumo(pin,s.s)===s.h){poeSg({...s,n:0,ate:0});return''}
  const n=(s.n||0)+1,x={...s,n,ate:n<5?0:Date.now()+Math.min(9e5,3e4*2**(n-5))};poeSg(x);return n<5?`PIN errado. ${n===4?'Resta 1 tentativa':`Restam ${5-n} tentativas`} antes de uma pausa.`:avisoEsp(espera(x))}
const T=document.createElement('dialog');T.id='tranca';T.tabIndex=-1;T.setAttribute('aria-labelledby','trt');document.body.append(T);
let presa=false,pede=null,relo=0,pedB=null,nossa=false; // nossa: o aparelho está pedindo a digital por nossa causa
const abreT=HTMLDialogElement.prototype.showModal;
// nada abre por cima do bloqueio
HTMLDialogElement.prototype.showModal=function(){abreT.call(this);if(presa&&this!==T)sobe()};
const sobe=()=>{if(T.open)T.close();abreT.call(T)};
T.addEventListener('cancel',e=>{e.preventDefault();if(!presa)pede?.sair()});T.addEventListener('close',()=>{if(presa&&!T.open)setTimeout(()=>{if(presa&&!T.open)abreT.call(T)})});
function pinta(){const f=T.contains(document.activeElement)&&document.activeElement.dataset?.n;desenha();(f&&T.querySelector(`[data-n="${f}"]`)||T).focus({preventScroll:true})}
function desenha(){const{t,s,p,msg,esq,ocup}=pede,n=[1,2,3,4,5,6,7,8,9],b=(v,x,a)=>`<button type="button" data-n="${v}" ${a?`aria-label="${a}"`:''}>${x}</button>`;
  if(esq){T.innerHTML=`<div class="trc"><h2 id="trt">Esqueceu o PIN?</h2><p>Ele não pode ser recuperado. Para voltar a entrar, é preciso apagar o que está neste navegador e recomeçar com os exemplos.</p><p>O Finvisto que você usa não muda. Depois é só trazer a cópia de novo.</p><div class="tre"><button type="button" class="btn lgo" data-n="volta">Tentar o PIN de novo</button><button type="button" class="btn lgo per" data-n="apaga">Apagar e recomeçar</button></div></div>`;return}
  T.innerHTML=`<div class="trc">${presa?'':'<button type="button" class="ib trx" data-n="sair" aria-label="Cancelar"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>'}<svg class="trm" viewBox="0 0 100 100" aria-hidden="true"><path d="M13 58C36 54 58 38 57 20C56 7 43 9 40 26C36 48 36 64 32 82C29 95 17 92 21 79C25 65 38 56 48 57C56 58 57 68 61 78C67 61 76 47 90 35" fill="none" stroke="currentColor" stroke-width="8.6" stroke-linecap="round" stroke-linejoin="round"/></svg><h2 id="trt">${t}</h2><p class="${msg?'trr':''}" role="status">${msg||s||'&nbsp;'}</p>
  <div class="trp ${msg?'nao':''}" role="img" aria-label="${p.length} de 6 números">${[0,1,2,3,4,5].map(i=>`<i class="${i<p.length?'on':''}"></i>`).join('')}</div><div class="trn" ${ocup?'aria-busy="true"':''}>${n.map(x=>b(x,x)).join('')}${presa&&sg()?.bio?b('bio','<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M7.500 19c1-2 1.500-4.500 1.500-7a3 3 0 0 1 6 0c0 2.800-.4 5.400-1.200 8M12 12c0 3-.5 5.800-1.600 8.500M5 16c.6-1.200 1-2.600 1-4a6 6 0 0 1 12 0c0 2-.2 4-.6 6M4 9a9 9 0 0 1 16 0"/></svg>','Usar a digital'):'<span></span>'}${b(0,0)}${b('tira','<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6h11v12H9l-5-6zM12 9.500l5 5M17 9.500l-5 5"/></svg>','Apagar número')}</div>${presa?'<button type="button" class="tro" data-n="esq">Esqueci o PIN</button>':''}</div>`}
async function tecla(v){const q=pede;if(!q||q.ocup)return;
  if(v==='sair')return q.sair();if(v==='esq'||v==='volta'){q.esq=v==='esq';q.p='';return pinta()}if(v==='bio')return digital();
  if(v==='apaga'){LS.set(K,JSON.stringify(exemplos()));try{for(const k of['ft:meus','ft:nome','agentes','foto','folga','oferta','avok','papos','quadros','seg'])localStorage.removeItem(k)}catch{}return location.reload()}
  if(q.esq)return;if(v==='tira'){q.p=q.p.slice(0,-1);q.msg='';return pinta()}
  if(q.p.length>=6)return;if(presa&&espera(sg()||{})>0)return conta();q.p+=v;q.msg='';pinta();if(q.p.length<6)return;
  q.ocup=true;let m;try{m=await q.ok(q.p)}catch{m='Este navegador não conseguiu conferir o PIN.'}if(pede!==q)return;q.ocup=false;q.p='';q.msg=m||'';pinta();if(m&&espera(sg()||{})>0)conta()}
function conta(){clearInterval(relo);const f=()=>{const n=espera(sg()||{});if(!pede||n<=0){clearInterval(relo);if(pede){pede.msg='';if(!pede.esq)pinta()}return}pede.msg=avisoEsp(n);if(!pede.esq)pinta()};f();relo=setInterval(f,1000)}
T.addEventListener('click',e=>{const b=e.target.closest('[data-n]');if(b)tecla(b.dataset.n);else if(presa&&!nossa&&!pede?.esq&&sg()?.bio)digital()});
document.addEventListener('keydown',e=>{if(!pede||!T.open)return;if(/^\d$/.test(e.key)&&!e.ctrlKey&&!e.metaKey){e.preventDefault();tecla(e.key)}else if(e.key==='Backspace')tecla('tira')});
const fecha=()=>{clearInterval(relo);pede=null;if(T.open)T.close();T.innerHTML=''};
// perguntas feitas de dentro do app; a promessa devolve o PIN, ou null se a pessoa desistir
const pergunta=(t,s,ve)=>new Promise(r=>{pede={t,s,p:'',sair(){fecha();r(null)},async ok(p){const m=await ve(p);if(m)return m;fecha();r(p)}};pinta();sobe();if(sg()&&espera(sg())>0)conta()});
const ok0=()=>{try{sessionStorage.setItem('segok',Date.now())}catch{}};
const solta=()=>{presa=false;pedB?.abort();pedB=null;fecha();ok0();window.segMudou?.()};
function tranca(){if(presa||!sg())return;const q=pede;presa=true;if(q)q.sair();try{sessionStorage.removeItem('segok')}catch{}
  pede={t:'Digite o PIN',s:'Para abrir o FinvistoTeste',p:'',sair(){},async ok(p){const m=await confere(p);if(m)return m;solta()}};pinta();sobe();if(espera(sg())>0)conta();armaB()}
// a digital abre sozinha: se a tela ainda não acordou, tenta de novo até o leitor aparecer. Quem cancela fica no PIN até sair e voltar
let armB=false,vezB=0,errB=0,relB=0;
function armaB(){armB=true;vezB=errB=0;tentaB()}
async function tentaB(){clearTimeout(relB);if(!armB||!presa||!sg()?.bio||pede?.p||pede?.esq||document.hidden)return;
  if(nossa||!document.hasFocus()){if(++vezB<60)relB=setTimeout(tentaB,200);return}
  const t=Date.now();await digital(1);if(!presa||!armB)return;if(Date.now()-t<600&&++errB<6)relB=setTimeout(tentaB,350);else armB=false}
addEventListener('focus',()=>tentaB());addEventListener('pageshow',()=>tentaB());
async function digital(auto){const s=sg();if(!presa||!s?.bio||auto&&nossa)return;if(!auto)armB=false;pedB?.abort();nossa=true;const a=pedB=new AbortController,d=sorte(32);
  try{const c=await navigator.credentials.get({signal:a.signal,publicKey:{challenge:d,allowCredentials:[{type:'public-key',id:de64(s.bio),transports:['internal']}],userVerification:'required',timeout:60000}});
    const j=JSON.parse(new TextDecoder().decode(c.response.clientDataJSON)),f=new Uint8Array(c.response.authenticatorData)[32],igual=j.challenge.replace(/-/g,'+').replace(/_/g,'/')===b64(d).replace(/=+$/,'');
    if(presa&&pedB===a&&igual&&f&4&&b64(c.rawId)===s.bio){poeSg({...sg(),n:0,ate:0});solta()}}
  catch(e){if(!auto&&presa&&pede&&!pede.esq&&e.name!=='AbortError'){pede.msg='A digital não foi lida. Tente de novo ou use o PIN.';pinta()}}
  finally{if(pedB===a||!pedB){nossa=false}}}
let temB=false;const atualPin=()=>pergunta('PIN atual','Para mudar a segurança',confere);
window.PublicKeyCredential?.isUserVerifyingPlatformAuthenticatorAvailable?.().then(x=>{temB=x;window.segMudou?.()}).catch(()=>{});
window.seg={
  estado(){const s=sg();return{pin:!!s,bio:!!s?.bio,tem:temB,t:s?String(s.t??1):'1'}},
  async pin(){if(!crypto.subtle)return'Este navegador não permite criar PIN.';if(sg()&&!await atualPin())return'';
    const a=await pergunta('Crie um PIN','6 números que só você saiba',p=>fraco(p)?'Muito fácil de adivinhar. Escolha outro.':'');if(!a)return'';
    const b=await pergunta('Repita o PIN','Só para confirmar',p=>p===a?'':'Não é igual ao primeiro. Tente de novo.');if(!b)return'';
    const sal=b64(sorte(16)),h=await resumo(a,sal),v=sg();if(!poeSg({t:'1',...v,s:sal,h,n:0,ate:0}))return'Não coube neste navegador. Nada mudou.';ok0();return v?'PIN trocado.':'PIN criado. Ele será pedido ao abrir o app.'},
  async bio(){const s=sg();if(!s)return'';if(!await atualPin())return'';if(s.bio){const{bio,...x}=sg();poeSg(x);return'Digital desligada. O PIN continua.'}
    nossa=true;try{const c=await navigator.credentials.create({publicKey:{challenge:sorte(32),rp:{name:'FinvistoTeste'},user:{id:sorte(16),name:'FinvistoTeste',displayName:'FinvistoTeste'},pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],authenticatorSelection:{authenticatorAttachment:'platform',userVerification:'required',residentKey:'discouraged'},timeout:60000,attestation:'none'}});
      poeSg({...sg(),bio:b64(c.rawId)});return'Digital ligada.'}catch{return'A digital não foi ligada. O PIN continua valendo.'}finally{nossa=false}},
  async tira(){if(!await atualPin())return'';try{localStorage.removeItem('seg')}catch{}return'Bloqueio desligado.'},
  tempo(t){const s=sg();if(s)poeSg({...s,t})},tranca};
// recarregar logo depois de usar não pede de novo; abrir do zero, sim
const prende=()=>{const s=sg();if(!s)return;let u=0;try{u=+sessionStorage.getItem('segok')||0}catch{}const d=Date.now()-u;if(u&&d>=0&&d<Math.max(1e4,tempoSg(s)))return ok0();tranca()};
let foraEm=0;document.addEventListener('visibilitychange',()=>{if(document.hidden){foraEm=Date.now();if(!nossa)armB=true;if(!presa&&!nossa&&sg()){ok0();if(!tempoSg(sg()))tranca()}}else{const s=sg();if(s&&!presa&&!nossa&&foraEm&&Date.now()-foraEm>=tempoSg(s))tranca();else if(presa&&armB){vezB=errB=0;tentaB()}}});
addEventListener('pagehide',()=>{if(!presa&&sg())ok0()});

// abertura: fica até os dados aparecerem
function respira(){const l=document.querySelector('.luz');if(!l)return;l.classList.remove('resp');void l.offsetWidth;l.classList.add('resp')}
{const a=$('abre');if(document.documentElement.classList.contains('re')||!a){a?.remove();prende()}else if(a){let foi=false;const sai=()=>{if(foi)return;foi=true;ob.disconnect();prende();a.classList.add('vai');respira();setTimeout(()=>{a.remove();cor()},260)},olha=()=>{if($('msg')?.hidden)setTimeout(sai,Math.max(0,(matchMedia('(display-mode:standalone)').matches?1600:1180)-performance.now()))},ob=new MutationObserver(olha);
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

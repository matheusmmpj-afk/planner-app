// Bloqueio do app neste aparelho: PIN de 6 números e, se houver, digital ou rosto. Protege a tela de quem pega o celular já desbloqueado.
// Não cifra o que está guardado no navegador. O PIN não é gravado, só um resumo dele. sai(): sai da conta; devolve o que dizer se não deu.
const txt=v=>typeof v==='string',LS={get(k){try{return localStorage.getItem(k)}catch{return null}},set(k,v){try{localStorage.setItem(k,v);return true}catch{return false}}};
export function bloqueio(sai){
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
  if(esq){T.innerHTML=`<div class="trc"><h2 id="trt">Esqueceu o PIN?</h2><p>Ele não pode ser recuperado. Para voltar a entrar, saia e use seu e-mail e sua senha. O PIN é desligado neste aparelho.</p><p>Seus lançamentos continuam na nuvem. A foto, as conversas e a arrumação dos widgets deste aparelho recomeçam.</p><p class="trr" role="status">${msg||''}</p><div class="tre"><button type="button" class="btn lgo" data-n="volta">Tentar o PIN de novo</button><button type="button" class="btn lgo per" data-n="apaga" ${ocup?'disabled':''}>${ocup?'Saindo…':'Sair e entrar com a senha'}</button></div></div>`;return}
  T.innerHTML=`<div class="trc">${presa?'':'<button type="button" class="ib trx" data-n="sair" aria-label="Cancelar"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>'}<svg class="trm" viewBox="0 0 100 100" aria-hidden="true"><path d="M13 58C36 54 58 38 57 20C56 7 43 9 40 26C36 48 36 64 32 82C29 95 17 92 21 79C25 65 38 56 48 57C56 58 57 68 61 78C67 61 76 47 90 35" fill="none" stroke="currentColor" stroke-width="8.6" stroke-linecap="round" stroke-linejoin="round"/></svg><h2 id="trt">${t}</h2><p class="${msg?'trr':''}" role="status">${msg||s||'&nbsp;'}</p>
  <div class="trp ${msg?'nao':''}" role="img" aria-label="${p.length} de 6 números">${[0,1,2,3,4,5].map(i=>`<i class="${i<p.length?'on':''}"></i>`).join('')}</div><div class="trn" ${ocup?'aria-busy="true"':''}>${n.map(x=>b(x,x)).join('')}${presa&&sg()?.bio?b('bio','<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M7.500 19c1-2 1.500-4.500 1.500-7a3 3 0 0 1 6 0c0 2.800-.4 5.400-1.200 8M12 12c0 3-.5 5.800-1.600 8.500M5 16c.6-1.200 1-2.600 1-4a6 6 0 0 1 12 0c0 2-.2 4-.6 6M4 9a9 9 0 0 1 16 0"/></svg>','Usar a digital'):'<span></span>'}${b(0,0)}${b('tira','<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6h11v12H9l-5-6zM12 9.500l5 5M17 9.500l-5 5"/></svg>','Apagar número')}</div>${presa?'<button type="button" class="tro" data-n="esq">Esqueci o PIN</button>':''}</div>`}
async function tecla(v){const q=pede;if(!q||q.ocup)return;
  if(v==='sair')return q.sair();if(v==='esq'||v==='volta'){q.esq=v==='esq';q.p='';q.msg='';return pinta()}if(v==='bio')return digital();
  if(v==='apaga'){q.ocup=true;q.msg='';pinta();const m=await sai();if(pede===q){q.ocup=false;q.msg=m;pinta()}return}
  if(q.esq)return;if(v==='tira'){q.p=q.p.slice(0,-1);q.msg='';return pinta()}
  if(q.p.length>=6)return;if(presa&&espera(sg()||{})>0)return conta();q.p+=v;q.msg='';pinta();if(q.p.length<6)return;
  q.ocup=true;let m;try{m=await q.ok(q.p)}catch{m='Este navegador não conseguiu conferir o PIN.'}if(pede!==q)return;q.ocup=false;q.p='';q.msg=m||'';pinta();if(m&&espera(sg()||{})>0)conta()}
function conta(){clearInterval(relo);const f=()=>{const n=espera(sg()||{});if(!pede||n<=0){clearInterval(relo);if(pede){pede.msg='';if(!pede.esq)pinta()}return}pede.msg=avisoEsp(n);if(!pede.esq)pinta()};f();relo=setInterval(f,1000)}
// os botões daqui não chegam aos da conta (cloud.js), que usam o mesmo data-n
T.addEventListener('click',e=>{e.stopPropagation();const b=e.target.closest('[data-n]');if(b)tecla(b.dataset.n);else if(presa&&!nossa&&!pede?.esq&&sg()?.bio)digital()});
document.addEventListener('keydown',e=>{if(!pede||!T.open)return;if(/^\d$/.test(e.key)&&!e.ctrlKey&&!e.metaKey){e.preventDefault();tecla(e.key)}else if(e.key==='Backspace')tecla('tira')});
const fecha=()=>{clearInterval(relo);pede=null;if(T.open)T.close();T.innerHTML=''};
// perguntas feitas de dentro do app; a promessa devolve o PIN, ou null se a pessoa desistir
const pergunta=(t,s,ve)=>new Promise(r=>{pede={t,s,p:'',sair(){fecha();r(null)},async ok(p){const m=await ve(p);if(m)return m;fecha();r(p)}};pinta();sobe();if(sg()&&espera(sg())>0)conta()});
const ok0=()=>{try{sessionStorage.setItem('segok',Date.now())}catch{}};
const solta=()=>{presa=false;pedB?.abort();pedB=null;fecha();ok0();window.segMudou?.()};
function tranca(){if(presa||!sg())return;const q=pede;presa=true;if(q)q.sair();try{sessionStorage.removeItem('segok')}catch{}
  pede={t:'Digite o PIN',s:'Para abrir o Finvisto',p:'',sair(){},async ok(p){const m=await confere(p);if(m)return m;solta()}};pinta();sobe();if(espera(sg())>0)conta();armaB()}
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
    nossa=true;try{const c=await navigator.credentials.create({publicKey:{challenge:sorte(32),rp:{name:'Finvisto'},user:{id:sorte(16),name:'Finvisto',displayName:'Finvisto'},pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],authenticatorSelection:{authenticatorAttachment:'platform',userVerification:'required',residentKey:'discouraged'},timeout:60000,attestation:'none'}});
      poeSg({...sg(),bio:b64(c.rawId)});return'Digital ligada.'}catch{return'A digital não foi ligada. O PIN continua valendo.'}finally{nossa=false}},
  async tira(){if(!await atualPin())return'';try{localStorage.removeItem('seg')}catch{}return'Bloqueio desligado.'},
  tempo(t){const s=sg();if(s)poeSg({...s,t})},tranca};
// recarregar logo depois de usar não pede de novo; abrir do zero, sim
const prende=()=>{const s=sg();if(!s)return;let u=0;try{u=+sessionStorage.getItem('segok')||0}catch{}const d=Date.now()-u;if(u&&d>=0&&d<Math.max(1e4,tempoSg(s)))return ok0();tranca()};
let foraEm=0;document.addEventListener('visibilitychange',()=>{if(document.hidden){foraEm=Date.now();if(!nossa)armB=true;if(!presa&&!nossa&&sg()){ok0();if(!tempoSg(sg()))tranca()}}else{const s=sg();if(s&&!presa&&!nossa&&foraEm&&Date.now()-foraEm>=tempoSg(s))tranca();else if(presa&&armB){vezB=errB=0;tentaB()}}});
addEventListener('pagehide',()=>{if(!presa&&sg())ok0()});
return{prende,ok:ok0,solta:()=>{if(presa)solta()}}}

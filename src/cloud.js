// Liga o planner ao Firebase: login por e-mail e senha, gravação na nuvem e cópia no aparelho para usar sem internet.
import{initializeApp}from'firebase/app';
import{initializeAuth,indexedDBLocalPersistence,browserLocalPersistence,onAuthStateChanged,signInWithEmailAndPassword,createUserWithEmailAndPassword,sendPasswordResetEmail,signOut,connectAuthEmulator}from'firebase/auth';
import{initializeFirestore,persistentLocalCache,persistentMultipleTabManager,CACHE_SIZE_UNLIMITED,collection,doc,setDoc,deleteDoc,onSnapshot,writeBatch,waitForPendingWrites,terminate,clearIndexedDbPersistence,connectFirestoreEmulator}from'firebase/firestore';

const COLS=['tx','acc','card','cat','bud','inv','goal','gmov','inve'],cfg=window.PLANNER_CONFIG||{};
const VERSAO=19;   // aparece em Ajustes; some 1 a cada envio
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const LS={get(k){try{return localStorage.getItem(k)}catch{return null}},set(k,v){try{localStorage.setItem(k,v)}catch{}},del(k){try{localStorage.removeItem(k)}catch{}}};
const espera=ms=>new Promise(r=>setTimeout(r,ms));
let auth,fs,user=null,abre;const aberto=new Promise(r=>abre=r),last={};

/* ---------- avisos ---------- */
const aviso=(t,ms)=>{const n=$('net');n.hidden=!t;n.textContent=t||'';clearTimeout(aviso.t);if(t&&ms)aviso.t=setTimeout(rede,ms)};
const rede=()=>aviso(user&&!navigator.onLine?'Sem internet. O que você lançar fica no celular e vai para a nuvem quando a conexão voltar.':'');
addEventListener('online',rede);addEventListener('offline',rede);

/* ---------- banco com a mesma forma que o planner já usa ---------- */
const col=c=>collection(fs,'users',user.uid,c),ref=p=>{const i=p.indexOf('/');return doc(col(p.slice(0,i)),p.slice(i+1))};
const chave=c=>'n:'+user.uid+':'+c;
// Sem resposta da nuvem, o Firestore guarda no aparelho e envia depois. Então não prende a tela esperando.
async function grava(p){
  let tarde=false;p.catch(()=>{if(tarde)aviso('Uma alteração não foi aceita pela nuvem. Recarregue a página e confira o último lançamento.',15000)});
  if(!navigator.onLine){tarde=true;return}
  await Promise.race([p,espera(4000).then(()=>{tarde=true})])}
const db={
  doc:p=>({set:d=>grava(setDoc(ref(p),d)),delete:()=>grava(deleteDoc(ref(p)))}),
  collection:c=>({onSnapshot(f,erro){let ok=false;
    return onSnapshot(col(c),{includeMetadataChanges:true},s=>{
      // A cópia do aparelho só vale se a nuvem já respondeu aqui antes; senão um aparelho novo pareceria vazio.
      const n=LS.get(chave(c));
      if(!ok&&s.metadata.fromCache&&(n===null||(!s.size&&+n>0)))return;
      if(ok&&!s.docChanges().length)return;
      ok=true;LS.set(chave(c),s.size);last[c]=Object.fromEntries(s.docs.map(d=>[d.id,d.data()]));
      f({metadata:{fromCache:false},docs:s.docs.map(d=>({id:d.id,data:()=>d.data()}))})},erro)}})};
const downloads={async save({filename,data}){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'text/plain;charset=utf-8'}));a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}};
window.claude={use:async n=>n==='db'?db:n==='downloads'?downloads:null,hot:{ready:f=>aberto.then(()=>f())}};

/* ---------- entrada ---------- */
const ERR={'auth/invalid-credential':'E-mail ou senha não conferem.','auth/wrong-password':'E-mail ou senha não conferem.','auth/user-not-found':'E-mail ou senha não conferem.','auth/invalid-email':'Confira o e-mail.','auth/email-already-in-use':'Já existe uma conta com esse e-mail. Volte e entre com a senha.','auth/weak-password':'Use uma senha com pelo menos 10 caracteres.','auth/password-does-not-meet-requirements':'Use uma senha mais forte: 10 caracteres ou mais, com letras e números.','auth/too-many-requests':'Muitas tentativas. Espere alguns minutos.','auth/network-request-failed':'Sem conexão. Para entrar pela primeira vez é preciso internet.','auth/admin-restricted-operation':'A criação de contas está desligada neste planner.','auth/operation-not-allowed':'O acesso por e-mail e senha, ou a criação de contas, está desligado no Firebase.'};
let novo=false;
const logo='<div class="entl"><span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 20V10M11 20V4M17 20v-7M22 20H2"/></svg></span><b>Planner</b></div>';
function tela(msg=''){
  const e=$('em')?.value||'';$('entra').hidden=false;document.documentElement.classList.add('fora');
  if(!cfg.firebase?.apiKey){$('entra').innerHTML=`<div class="ent">${logo}<h1>Falta conectar a nuvem</h1><p>Os dados do seu projeto Firebase ainda não foram colocados no arquivo config.js.</p></div>`;return}
  $('entra').innerHTML=`<form class="ent" id="lgf" novalidate>${logo}<h1>${novo?'Criar meu acesso':'Entrar'}</h1><p>${novo?'É com este e-mail e esta senha que você abre o planner em qualquer aparelho.':'Seus dados ficam na nuvem e só abrem com o seu acesso.'}</p>
  <label>E-mail<input id="em" type="email" autocomplete="username" inputmode="email" value="${esc(e)}"></label><label>Senha<input id="pw" type="password" autocomplete="${novo?'new-password':'current-password'}"></label>${novo?'<label>Repita a senha<input id="pw2" type="password" autocomplete="new-password"></label><p class="hint">Pelo menos 10 caracteres. Não use a senha do banco nem a do e-mail.</p>':''}
  <p id="lge" role="alert">${esc(msg)}</p><button class="btn pri" id="lgb">${novo?'Criar e abrir':'Entrar'}</button>${novo?'':'<button type="button" class="lk" data-n="senha">Esqueci a senha</button>'}${cfg.signup===false?'':`<button type="button" class="lk" data-n="troca">${novo?'Já tenho acesso':'Primeiro acesso'}</button>`}</form>`}
const diz=t=>{const e=$('lge');if(e)e.textContent=t},erro=e=>diz(ERR[e?.code]||'Não deu certo agora. Tente de novo.');
document.addEventListener('submit',async e=>{if(e.target.id!=='lgf')return;e.preventDefault();e.stopImmediatePropagation();
  const m=$('em').value.trim(),p=$('pw').value,b=$('lgb');if(!m||!p)return diz('Preencha e-mail e senha.');
  if(novo&&p.length<10)return diz(ERR['auth/weak-password']);if(novo&&p!==$('pw2').value)return diz('As duas senhas não estão iguais.');
  b.disabled=true;diz('');try{await(novo?createUserWithEmailAndPassword:signInWithEmailAndPassword)(auth,m,p)}catch(x){erro(x);b.disabled=false}},true);

/* ---------- conta e cópia de segurança (em Ajustes) ---------- */
window.contaNuvem=()=>`<section class="sec"><div class="sh"><div><h2>Conta e cópia de segurança</h2><p>${esc(user?.email)}</p></div></div><p class="cap">A cópia é um arquivo com todos os seus dados, sem senha. Guarde em um lugar só seu.</p><div class="acts"><button type="button" class="btn" data-n="copia">Baixar cópia</button><button type="button" class="btn" data-n="volta">Restaurar cópia</button><button type="button" class="btn" data-n="sair">Sair</button></div><p class="cap">Versão ${VERSAO}</p></section>`;
const toast=(t)=>aviso(t,7000);
function copia(){if(COLS.some(c=>!last[c]))return toast('Espere seus dados carregarem.');const d=new Date(),h=d.toLocaleDateString('sv');downloads.save({filename:`planner-copia-${h}.json`,data:JSON.stringify({app:'planner',v:1,em:d.toISOString(),dados:last})})}
export function lerCopia(t){let j;try{j=JSON.parse(t)}catch{return null}if(j?.app!=='planner'||j.v!==1||typeof j.dados!=='object')return null;const out=[];
  for(const c of COLS)for(const[id,d]of Object.entries(j.dados[c]||{})){if(!/^[\w.-]{1,120}$/.test(id)||/^\.+$|^__/.test(id)||!d||typeof d!=='object'||Array.isArray(d)||JSON.stringify(d).length>20000)return null;out.push([c,id,{...d,id}])}return out}
async function volta(){
  if(!navigator.onLine)return toast('Para restaurar é preciso internet.');
  const i=document.createElement('input');i.type='file';i.accept='.json,application/json';i.onchange=async()=>{const f=i.files[0];if(!f)return;const l=lerCopia(await f.text());
    if(!l)return toast('Este arquivo não é uma cópia do planner. Nada mudou.');if(!l.length)return toast('A cópia está vazia. Nada mudou.');
    if(!confirm(`Restaurar ${l.length} registros?\n\nOs que já existem voltam a ser como na cópia. O que não está nela continua no planner.`))return;
    try{for(let k=0;k<l.length;k+=400){const b=writeBatch(fs);l.slice(k,k+400).forEach(([c,id,d])=>b.set(ref(c+'/'+id),d));await b.commit()}toast(`Cópia restaurada: ${l.length} registros.`)}catch{toast('A restauração parou no meio. Confira a internet e restaure de novo: nada fica duplicado.')}};
  i.click()}
async function sair(){
  if(!confirm('Sair do planner neste aparelho?\n\nSeus dados continuam na nuvem.'))return;
  const ok=await Promise.race([waitForPendingWrites(fs).then(()=>true,()=>false),espera(4000).then(()=>false)]);
  if(!ok)return toast('Há alterações que ainda não subiram para a nuvem. Conecte à internet e tente de novo.');
  COLS.forEach(c=>LS.del(chave(c)));await avDesliga();await signOut(auth);try{await terminate(fs);await clearIndexedDbPersistence(fs)}catch{}location.reload()}
document.addEventListener('click',async e=>{const n=e.target.closest('[data-n]')?.dataset.n;if(!n)return;
  if(n==='troca'){novo=!novo;tela()}else if(n==='copia')copia();else if(n==='volta')volta();else if(n==='sair')sair();else if(n==='avliga')avLiga();else if(n==='avdesliga')avDesliga().then(()=>toast('Avisos desativados.'));else if(n==='avteste')avTeste();else if(n==='avcal')avCal();
  else if(n==='senha'){const m=$('em').value.trim();if(!m)return diz('Escreva seu e-mail acima e toque de novo.');try{await sendPasswordResetEmail(auth,m);diz('Se houver uma conta com esse e-mail, o link para trocar a senha chega em instantes. Olhe também o spam.')}catch(x){erro(x)}}});

/* ---------- avisos de vencimento ----------
   A página guarda no aparelho só nome e dia das próximas contas. Quem avisa é o sw.js, quando o Android o acorda
   (periodicsync). O horário é decidido pelo Android; por isso a tela mostra a última checagem de verdade. */
const AV='avisos-planner',temAv='Notification'in window&&'serviceWorker'in navigator&&!cfg.semSW;let avT=0,avFn=null,avVisto=0,avFundo='',avPasso='';
const avOn=()=>{try{return temAv&&localStorage.getItem('avisos')==='1'&&Notification.permission==='granted'}catch{return false}};
async function avGuarda(){clearTimeout(avT);if(avOn()&&avFn){const l=avFn();await(await caches.open(AV)).put('./__contas',new Response(JSON.stringify(l)))}}
window.avisosMuda=f=>{avFn=f;if(!avOn())return;clearTimeout(avT);avT=setTimeout(()=>avGuarda().catch(()=>{}),800)};
const avCaminho='Abra as Configurações do celular, em Aplicativos, Planner, Notificações, e permita. Depois, no Samsung Internet, abra Configurações, Sites e downloads, Notificações, e libere este site. Se ainda assim não funcionar, use o calendário, logo abaixo.';
const avDentro=()=>{
  if(!temAv)return'<p>Este navegador não mostra avisos.</p>';
  if(Notification.permission==='denied')return'<p>Os avisos estão bloqueados para o planner. '+avCaminho+'</p>';
  if(!avOn())return'<p>Receba um aviso na véspera e no dia do vencimento. Ele mostra só o nome da conta, sem o valor.</p>'+(avPasso?`<p role="status"><b>${avPasso==='pede'?'Esperando sua resposta. Toque em Permitir na pergunta do celular.':avPasso==='mudo'?'O celular não mostrou a pergunta. '+avCaminho:'Sem a permissão, não dá para avisar. Toque de novo e escolha Permitir.'}</b></p>`:'')+`<div class="acts top"><button type="button" class="btn pri" data-n="avliga" ${avPasso==='pede'?'disabled':''}>${avPasso&&avPasso!=='pede'?'Tentar de novo':'Ativar avisos'}</button></div>`;
  return`<p>${avFundo==='ok'?'Ativados: na véspera e no dia do vencimento. O Android escolhe a hora de checar e pode atrasar.':avFundo==='nao'?'Permitidos, mas este navegador não deixou o planner checar com ele fechado. Instale o planner na tela inicial e ative de novo por lá.':'Verificando…'}</p>${avFundo!=='ok'&&!avVisto?'':`<p class="cap">${avVisto?'Última checagem do Android: '+new Date(avVisto).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):'O Android ainda não fez nenhuma checagem. A primeira pode levar um dia ou mais.'}</p>`}<div class="acts top"><button type="button" class="btn" data-n="avteste">Enviar um teste</button><button type="button" class="btn" data-n="avdesliga">Desativar</button></div>`};
window.avisosTela=()=>{avLe();return`<section class="sec"><div class="sh"><div><h2>Avisos de vencimento</h2><p>Valem para este aparelho</p></div></div><div id="avz">${avDentro()}</div><div class="avc"><h3>Avisar pelo calendário</h3><p>O calendário do celular avisa na véspera e no dia, às 9h, mesmo com o planner fechado. Vai só o nome da conta, sem o valor.</p><div class="acts top"><button type="button" class="btn" data-n="avcal">Levar para o calendário</button></div><p class="cap" id="avk" role="status">Mudou, pagou ou excluiu uma conta? O calendário não fica sabendo: apague o evento por lá.</p></div></section>`};
function avCal(){const r=window.agendaIcs?.(),k=$('avk');if(!r?.n){k.textContent='Nenhuma conta a vencer para levar.';return}
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([r.t],{type:'text/calendar'}));a.download='vencimentos-planner.ics';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3e4);
  k.textContent=`Arquivo baixado com ${r.n===1?'1 conta':r.n+' contas'}. Abra vencimentos-planner.ics, escolha Calendário e salve. Se for levar de novo, apague antes os eventos antigos, para não duplicar.`}
const avPinta=()=>{const e=$('avz'),h=avDentro();if(e&&e.innerHTML!==h)e.innerHTML=h};
// O navegador pode nunca responder. Nada aqui espera sem prazo.
const prazo=(p,ms)=>Promise.race([p,espera(ms).then(()=>{throw Error('sem resposta')})]);
async function avFundoLiga(){try{const reg=await prazo(navigator.serviceWorker.ready,4000);if(!reg.periodicSync)throw 0;await prazo(reg.periodicSync.register('vencimentos',{minInterval:6*36e5}),4000);avFundo='ok'}catch{avFundo='nao'}}
async function avLe(){if(!avOn())return;try{const r=await(await caches.open(AV)).match('./__visto');avVisto=r?+await r.text():0}catch{}if(!avFundo)await avFundoLiga();avPinta()}
async function avPronto(){avPasso='';avFundo='';avPinta();await avGuarda().catch(()=>{});avLe()}
async function avLiga(){
  LS.set('avisos','1');avPasso='pede';avPinta(); // fica marcado: se a permissão vier depois, pelas configurações, liga sozinho
  const t=setTimeout(()=>{if(avPasso==='pede'){avPasso='mudo';avPinta()}},8000);let p;
  try{p=await Notification.requestPermission()}catch{p='denied'}clearTimeout(t);
  if(p==='granted')return avPronto();avPasso=p==='denied'?'':'fechou';avPinta()}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState!=='visible'||!$('avz'))return;if(avPasso&&avOn())avPronto();else if(avPasso!=='pede')avPinta()});
async function avDesliga(){try{localStorage.removeItem('avisos')}catch{}clearTimeout(avT);avFundo='';avVisto=0;try{await caches.delete(AV);const reg=await navigator.serviceWorker.getRegistration();await reg?.periodicSync?.unregister('vencimentos')}catch{}avPinta()}
async function avTeste(){try{const reg=await prazo(navigator.serviceWorker.ready,4000);await prazo(reg.showNotification('Hoje vence: Energia (teste)',{body:'É assim que o aviso vai aparecer.',icon:'icon-192.png',tag:'teste'}),4000);toast('Teste enviado. Não apareceu no celular? Veja se as notificações do Planner e do Samsung Internet estão permitidas nas Configurações.')}catch{toast('O navegador não mostrou o aviso.')}}

/* ---------- sem pinça ----------
   Alguns navegadores ignoram o pedido de desligar o zoom (opção "forçar zoom"); aqui os dois dedos são barrados direto. */
if(matchMedia('(pointer:coarse)').matches)for(const t of['touchstart','touchmove'])document.addEventListener(t,e=>{if(e.touches.length>1&&e.cancelable)e.preventDefault()},{passive:false,capture:true});

/* ---------- início ---------- */
const cor=()=>{const l=document.documentElement.dataset.theme==='light';document.querySelector('meta[name=theme-color]').content=l?'#ffffff':'#242938'};
new MutationObserver(cor).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});cor();
// Versão nova: baixa por trás e espera. Só troca quando a pessoa toca em Atualizar, ou quando o app é fechado de vez.
if('serviceWorker'in navigator&&!cfg.semSW){let pediu=false,visto=0;const sw=navigator.serviceWorker;
  sw.addEventListener('controllerchange',()=>{if(pediu)location.reload()});
  sw.register('./sw.js',{updateViaCache:'none'}).then(reg=>{
    const mostra=()=>{if(reg.waiting&&sw.controller)$('nova').hidden=false};
    const olha=()=>{if(document.visibilityState==='visible'&&navigator.onLine&&Date.now()-visto>6e4){visto=Date.now();reg.update().catch(()=>{})}};
    reg.addEventListener('updatefound',()=>{const n=reg.installing;n?.addEventListener('statechange',()=>{if(n.state==='installed')mostra()})});
    mostra();visto=Date.now();document.addEventListener('visibilitychange',olha);addEventListener('online',olha);setInterval(olha,18e5);
    $('nova').addEventListener('click',e=>{const v=e.target.closest('[data-v]')?.dataset.v;if(!v)return;if(v==='depois'){$('nova').hidden=true;return}
      if(!reg.waiting)return location.reload();pediu=true;e.target.closest('button').disabled=true;reg.waiting.postMessage('atualiza')})}).catch(()=>{})}
if(!cfg.firebase?.apiKey)tela();else{
  const app=initializeApp(cfg.firebase);auth=initializeAuth(app,{persistence:[indexedDBLocalPersistence,browserLocalPersistence]});auth.languageCode='pt-BR';
  fs=initializeFirestore(app,{localCache:persistentLocalCache({tabManager:persistentMultipleTabManager(),cacheSizeBytes:CACHE_SIZE_UNLIMITED})});
  if(cfg.emulador&&location.hostname==='localhost'){connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true});connectFirestoreEmulator(fs,'127.0.0.1',8080)}
  onAuthStateChanged(auth,u=>{if(!u){if(user)return;return tela()}if(user&&user.uid!==u.uid)return location.reload();user=u;$('entra').hidden=true;$('entra').innerHTML='';document.documentElement.classList.remove('fora');navigator.storage?.persist?.().catch(()=>{});rede();abre()})}

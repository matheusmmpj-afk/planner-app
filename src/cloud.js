// Liga o planner ao Firebase: login por e-mail e senha, gravação na nuvem e cópia no aparelho para usar sem internet.
import{initializeApp}from'firebase/app';
import{initializeAuth,indexedDBLocalPersistence,browserLocalPersistence,onAuthStateChanged,signInWithEmailAndPassword,createUserWithEmailAndPassword,sendPasswordResetEmail,signOut,updateProfile,connectAuthEmulator}from'firebase/auth';
import{initializeFirestore,persistentLocalCache,persistentMultipleTabManager,CACHE_SIZE_UNLIMITED,collection,doc,FieldPath,deleteField,setDoc,deleteDoc,onSnapshot,writeBatch,waitForPendingWrites,terminate,clearIndexedDbPersistence,connectFirestoreEmulator}from'firebase/firestore';
import{bloqueio}from'./tranca.js';

const COLS=['tx','acc','card','cat','bud','inv','goal','gmov','inve'],cfg=window.PLANNER_CONFIG||{};
const VERSAO=window.versaoT=92;   // aparece em Ajustes; some 1 a cada envio
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
// Samsung Internet: instalado como app, o navegador engole as notificações sem erro. Sem o manifesto, ele cria só um atalho, e elas chegam.
const samsung=/SamsungBrowser/.test(navigator.userAgent);
if(samsung){document.querySelector('link[rel=manifest]')?.remove();const m=document.createElement('meta');m.name='mobile-web-app-capable';m.content='yes';document.head.append(m)}
const LS={get(k){try{return localStorage.getItem(k)}catch{return null}},set(k,v){try{localStorage.setItem(k,v)}catch{}},del(k){try{localStorage.removeItem(k)}catch{}}};
const espera=ms=>new Promise(r=>setTimeout(r,ms));
let auth,fs,user=null,abre;const aberto=new Promise(r=>abre=r),last={};

/* ---------- avisos ---------- */
const aviso=(t,ms)=>{const n=$('net');n.hidden=!t;n.textContent=t||'';clearTimeout(aviso.t);if(t&&ms)aviso.t=setTimeout(rede,ms)};
const rede=()=>aviso(!user?'':!navigator.onLine?'Sem internet. O que você lançar fica no celular e vai para a nuvem quando a conexão voltar.':falta?'Há alterações só neste aparelho. Elas sobem sozinhas para a nuvem. Até lá, não limpe os dados do navegador.':'');
addEventListener('online',rede);addEventListener('offline',rede);

/* ---------- banco com a mesma forma que o planner já usa ---------- */
const col=c=>collection(fs,'users',user.uid,c),ref=p=>{const i=p.indexOf('/');return doc(col(p.slice(0,i)),p.slice(i+1))};
const chave=c=>'n:'+user.uid+':'+c;
// Sem resposta da nuvem (conexão ruim ou limite do dia atingido), o Firestore guarda no aparelho e tenta de novo, calado.
// Então não prende a tela, mas também não diz que subiu: "falta" fica ligado até a nuvem confirmar tudo.
let falta=false,vigiando=false,mais=false;
window.nuvemFalta=()=>!navigator.onLine||falta;
const atrasou=()=>{if(!falta){falta=true;rede()}};
async function vigia(){
  if(vigiando){mais=true;return}vigiando=true;const t=setTimeout(atrasou,4000);
  do{mais=false;try{await waitForPendingWrites(fs)}catch{}}while(mais);
  clearTimeout(t);vigiando=false;if(falta){falta=false;aviso('Tudo salvo na nuvem.',4000)}}
async function grava(p){
  let tarde=false;p.catch(()=>{if(tarde)aviso('Uma alteração não foi aceita pela nuvem. Recarregue a página e confira o último lançamento.',15000)});
  vigia();if(!navigator.onLine||falta){tarde=true;return}
  if(await Promise.race([p.then(()=>false),espera(4000).then(()=>true)])){tarde=true;atrasou()}}
// um lote entra inteiro ou não entra; o Firestore aceita até 500 registros em cada um
const mapa=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
/* Campos que mudaram de "de" para "d". Listas por mês (pagos, valores, juros, limites) vão mês a mês: o celular marca novembro,
   o computador marca outubro, e os dois ficam. Registro que o outro aparelho excluiu não volta: a nuvem recusa a mudança. */
export function difere(de,d){
  const out=[];for(const k of new Set([...Object.keys(de),...Object.keys(d)])){const a=de[k],b=d[k];if(igual(a,b))continue;
    if((mapa(a)||a===undefined)&&(mapa(b)||b===undefined)){for(const q of new Set([...Object.keys(a||{}),...Object.keys(b||{})]))if(!igual(a?.[q],b?.[q]))out.push([[k,q],b?.[q]])}
    else out.push([[k],b])}
  return out}
const lote=ops=>{const b=writeBatch(fs);for(const[c,id,d,de]of ops){const r=ref(c+'/'+id);if(!d)b.delete(r);else if(!de)b.set(r,d);
  else{const m=difere(de,d);if(m.length)b.update(r,...m.flatMap(([p,v])=>[new FieldPath(...p),v===undefined?deleteField():v]))}}return b.commit()};
const db={
  lote:ops=>grava(lote(ops)),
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
const ERR={'auth/invalid-credential':'E-mail ou senha não conferem.','auth/wrong-password':'E-mail ou senha não conferem.','auth/user-not-found':'E-mail ou senha não conferem.','auth/invalid-email':'Confira o e-mail.','auth/email-already-in-use':'Já existe uma conta com esse e-mail. Volte e entre com a senha.','auth/weak-password':'Use uma senha com pelo menos 10 caracteres.','auth/password-does-not-meet-requirements':'Use uma senha mais forte: 10 caracteres ou mais, com letras e números.','auth/too-many-requests':'Muitas tentativas. Espere alguns minutos.','auth/network-request-failed':'Sem conexão. Para entrar pela primeira vez é preciso internet.','auth/admin-restricted-operation':'A criação de contas está desligada.','auth/operation-not-allowed':'O acesso por e-mail e senha, ou a criação de contas, está desligado no Firebase.'};
// link de convite (?convite): mostra o cadastro mesmo com signup desligado. Quem de fato permite criar conta é o Firebase.
const convite=new URLSearchParams(location.search).has('convite');let novo=convite,entrou=false;
const logo='<div class="entl"><svg viewBox="0 0 100 100" aria-hidden="true"><path d="M13 58C36 54 58 38 57 20C56 7 43 9 40 26C36 48 36 64 32 82C29 95 17 92 21 79C25 65 38 56 48 57C56 58 57 68 61 78C67 61 76 47 90 35" fill="none" stroke="currentColor" stroke-width="8.6" stroke-linecap="round" stroke-linejoin="round"/></svg><b>Finvisto</b></div>';
function tela(msg=''){
  const e=$('em')?.value||'';tr.solta();$('entra').hidden=false;document.documentElement.classList.add('fora');
  if(!cfg.firebase?.apiKey){$('entra').innerHTML=`<div class="ent">${logo}<h1>Falta conectar a nuvem</h1><p>Os dados do seu projeto Firebase ainda não foram colocados no arquivo config.js.</p></div>`;return}
  $('entra').innerHTML=`<form class="ent" id="lgf" novalidate>${logo}<h1>${novo?'Criar meu acesso':'Entrar'}</h1><p>${novo?'É com este e-mail e esta senha que você abre o Finvisto em qualquer aparelho.':'Seus dados ficam na nuvem e só abrem com o seu acesso.'}</p>
  ${novo?`<div class="entn"><label class="flo"><span>Nome</span><input id="nm" maxlength="40" autocomplete="given-name" autocapitalize="words"></label><label class="flo"><span>Sobrenome</span><input id="sb" maxlength="40" autocomplete="family-name" autocapitalize="words"></label></div>`:''}<label class="flo"><span>E-mail</span><input id="em" type="email" autocomplete="username" inputmode="email" value="${esc(e)}"></label><label class="flo"><span>Senha</span><input id="pw" type="password" autocomplete="${novo?'new-password':'current-password'}"></label>${novo?'<label class="flo"><span>Repita a senha</span><input id="pw2" type="password" autocomplete="new-password"></label><p class="hint">Pelo menos 10 caracteres. Não use a senha do banco nem a do e-mail.</p>'+(convite?'<p class="hint">O Finvisto está em teste. Seus dados ficam separados dos de outras pessoas.</p>':''):''}
  <p id="lge" role="alert">${esc(msg)}</p><button class="btn brc" id="lgb">${novo?'Criar e abrir':'Entrar'}</button>${novo?'':'<button type="button" class="lk" data-n="senha">Esqueci a senha</button>'}${cfg.signup===false&&!convite?'':`<button type="button" class="btn lgo" data-n="troca">${novo?'Já tenho acesso':'Primeiro acesso'}</button>`}</form>`}
const diz=t=>{const e=$('lge');if(e)e.textContent=t},erro=e=>diz(ERR[e?.code]||'Não deu certo agora. Tente de novo.');
document.addEventListener('submit',async e=>{if(e.target.id!=='lgf')return;e.preventDefault();e.stopImmediatePropagation();
  const m=$('em').value.trim(),p=$('pw').value,b=$('lgb'),nome=novo?juntaNome($('nm').value,$('sb').value):'';if(novo&&(!$('nm').value.trim()||!$('sb').value.trim()))return diz('Preencha seu nome e sobrenome.');if(!m||!p)return diz('Preencha e-mail e senha.');
  if(novo&&p.length<10)return diz(ERR['auth/weak-password']);if(novo&&p!==$('pw2').value)return diz('As duas senhas não estão iguais.');
  b.disabled=true;diz('');entrou=true;try{const c=await(novo?createUserWithEmailAndPassword:signInWithEmailAndPassword)(auth,m,p);if(nome)updateProfile(c.user,{displayName:nome}).then(()=>window.nomeMudou?.(),()=>{})}catch(x){entrou=false;erro(x);b.disabled=false}},true);

/* ---------- conta e cópia de segurança (em Ajustes) ---------- */
// O nome fica no perfil do acesso, junto do e-mail, e vale em todos os aparelhos.
const juntaNome=(n,s)=>[n,s].map(x=>String(x).replace(/\s+/g,' ').trim()).filter(Boolean).join(' ').slice(0,81);
window.meuNome=()=>user?.displayName||'';
window.salvaNome=async(n,s)=>{if(!navigator.onLine)return false;try{await Promise.race([updateProfile(user,{displayName:juntaNome(n,s)}),espera(10000).then(()=>{throw 0})]);return true}catch{return false}};
window.contaNuvem=()=>`<section class="sec"><div class="sh"><div><h2>Cópia de segurança</h2><p>${esc(user?.email)}</p></div></div><p class="cap">${ultCopia()?`Última cópia neste aparelho: ${dia(ultCopia())}.`:'Nenhuma cópia feita neste aparelho.'} É um arquivo com todos os seus dados, sem senha. Guarde fora do celular, em um lugar só seu.</p><div class="acts"><button type="button" class="btn" data-n="copia">Baixar cópia</button><button type="button" class="btn" data-n="volta">Restaurar cópia</button></div>${antes()?`<p class="cap">Você ${LS.get('antesT:'+user.uid)==='zero'?'apagou seus dados':'restaurou uma cópia'} em ${dia(antes())}.</p><div class="acts"><button type="button" class="btn" data-n="desvolta">${LS.get('antesT:'+user.uid)==='zero'?'Trazer meus dados de volta':'Desfazer a restauração'}</button></div>`:''}</section><section class="sec"><div class="sh"><div><h2>Começar do zero</h2></div></div><p class="cap">Apaga seus lançamentos, contas, cartões e metas em todos os aparelhos. Sua conta de acesso continua. Uma cópia é baixada antes, e dá para desfazer por 7 dias neste aparelho.</p><div class="acts"><button type="button" class="btn per" data-n="zera">Apagar meus dados</button></div></section>`;
// em Perfil, depois do nome
window.contaBotoes=()=>`<p class="cap cte">${esc(user?.email)}</p><button type="button" class="btn lgo" data-n="sair">Sair da conta</button><button type="button" class="btn lgo per" data-n="zera">Apagar meus dados</button>`;
const toast=(t)=>aviso(t,7000);
const dia=ms=>new Date(+ms).toLocaleDateString('pt-BR');
const ultCopia=()=>+LS.get('copia:'+user?.uid)||0;
const arquivo=(nome,dados)=>downloads.save({filename:`${nome}-${new Date().toLocaleDateString('sv')}.json`,data:JSON.stringify({app:'planner',v:1,em:new Date().toISOString(),dados})});
const redesenha=()=>dispatchEvent(new Event('planner:tela'));
function copia(){if(COLS.some(c=>!last[c]))return toast('Espere seus dados carregarem.');arquivo('finvisto-copia',last);LS.set('copia:'+user.uid,Date.now());$('cpb')?.remove();redesenha();toast('Cópia baixada. Guarde também fora do celular, no Drive ou no e-mail, por exemplo.')}
// faixa no Início: 30 dias sem cópia neste aparelho, ou nenhuma, depois que já há o que perder
window.copiaBanda=n=>{const u=ultCopia();return!user||n<20||Date.now()-u<30*864e5||Date.now()<+LS.get('copiaDepois:'+user.uid)?'':`<div class="bd w pc" id="cpb"><span>${u?`Sua última cópia de segurança é de ${dia(u)}.`:'Você ainda não tem uma cópia de segurança.'}</span><button type="button" data-n="copia">Baixar cópia</button><button type="button" data-n="depois">Depois</button></div>`};

/* Um registro com campo faltando ou trocado deixaria a tela em branco. Esses não são restaurados. */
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
export function lerCopia(t){let j;try{j=JSON.parse(t)}catch{return null}if(j?.app!=='planner'||j.v!==1||!j.dados||typeof j.dados!=='object')return null;const l=[],ruins=[];
  for(const c of COLS)for(const[id,d]of Object.entries(j.dados[c]||{})){if(!/^[\w.-]{1,120}$/.test(id)||/^\.+$|^__/.test(id)||!d||typeof d!=='object'||Array.isArray(d)||JSON.stringify(d).length>20000)return null;
    if(CERTO[c](d))l.push([c,id,{...d,id}]);else ruins.push(c+'/'+id)}
  return{l,ruins,em:Date.parse(j.em)||0}}
const igual=(a,b)=>{if(a===b)return true;if(!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return false;const k=Object.keys(a);return k.length===Object.keys(b).length&&k.every(x=>Object.hasOwn(b,x)&&igual(a[x],b[x]))};
/* O que muda para voltar à cópia. exata: fica igual a ela, então sai o que foi criado depois. falta: só traz de volta o que
   sumiu, sem tocar no que existe; assim uma conta que mudou de preço depois da cópia não conta em dobro. */
export function planoCopia(p,atual,modo){
  const traz=[],muda=[],sai=[],na=new Set(p.ruins);
  for(const[c,id,d]of p.l){na.add(c+'/'+id);const a=atual[c]?.[id];if(!a)traz.push([c,id,d]);else if(modo==='exata'&&!igual({...a,id},d))muda.push([c,id,d])}
  if(modo==='exata')for(const c of COLS)for(const id in atual[c]||{})if(!na.has(c+'/'+id))sai.push([c,id,null]);
  return{traz,muda,sai,ops:[...traz,...muda,...sai]}}

/* Antes de restaurar, os dados atuais ficam guardados no aparelho por 7 dias, para desfazer, e também descem como arquivo. */
const SEG='seguranca-planner',antes=()=>{const v=+LS.get('antes:'+user?.uid)||0;return Date.now()-v<7*864e5?v:0};
const esquece=async()=>{if(user){LS.del('antes:'+user.uid);LS.del('antesT:'+user.uid)}try{await caches.delete(SEG)}catch{}};
const lig=n=>`${n} ${n===1?'registro':'registros'}`;
let resto=null;
const folha=(t,h)=>{const d=$('mais');d.className='';d.innerHTML=`<div class="dh"><h2 id="mst">${t}</h2><button type="button" class="ib" data-a="xmais" aria-label="Fechar">✕</button></div>${h}`;if(!d.open)d.showModal();d.scrollTop=0};
function podeVoltar(){if(!navigator.onLine){toast('Para restaurar é preciso internet.');return false}if(falta){toast('Há alterações que ainda não subiram para a nuvem. Espere elas subirem e tente de novo.');return false}if(COLS.some(c=>!last[c])){toast('Espere seus dados carregarem.');return false}return true}
async function volta(){
  if(!podeVoltar())return;
  const i=document.createElement('input');i.type='file';i.accept='.json,application/json';i.onchange=async()=>{const f=i.files[0];if(!f)return;const p=lerCopia(await f.text());
    if(!p)return toast('Este arquivo não é uma cópia do Finvisto. Nada mudou.');if(!p.l.length)return toast('A cópia está vazia. Nada mudou.');
    resto=p;const x=planoCopia(p,last,'exata'),y=planoCopia(p,last,'falta');
    folha('Restaurar cópia',`<p class="hint">Cópia ${p.em?'de '+dia(p.em):'sem data'}, com ${lig(p.l.length)}.${p.ruins.length?` ${p.ruins.length===1?'Um registro está danificado e não será restaurado':p.ruins.length+' registros estão danificados e não serão restaurados'}.`:''}</p>${x.ops.length?`<div class="resto">
      <button type="button" class="btn" data-n="falta" ${y.ops.length?'':'disabled'}><strong>Trazer só o que falta</strong><small>${y.ops.length?`Volta o que foi apagado depois da cópia: ${lig(y.ops.length)}. O resto fica como está.`:'Não falta nada: tudo o que está na cópia ainda existe.'}</small></button>
      <button type="button" class="btn" data-n="exata"><strong>Voltar exatamente a esta cópia</strong><small>Tudo fica como estava naquele dia: ${x.traz.length} ${x.traz.length===1?'volta':'voltam'}, ${x.muda.length} ${x.muda.length===1?'muda':'mudam'} e ${x.sai.length} ${x.sai.length===1?'criado depois sai':'criados depois saem'}.</small></button></div>
      <p class="hint">Antes, o Finvisto baixa um arquivo com os dados de agora. Você também pode desfazer em Dados e arquivos por 7 dias.</p>`:'<p>Seus dados já estão iguais a esta cópia. Não há nada para restaurar.</p>'}`)};
  i.click()}
const envia=async ops=>{const e=[];for(let k=0;k<ops.length;k+=500)e.push(lote(ops.slice(k,k+500)));vigia();return Promise.race([Promise.all(e).then(()=>true),espera(20000).then(()=>false)])};
const guarda=async agora=>{try{await(await caches.open(SEG)).put('./__antes',new Response(JSON.stringify({uid:user.uid,app:'planner',v:1,em:new Date().toISOString(),dados:agora})));return true}catch{toast('Não consegui guardar os dados atuais neste aparelho. Nada mudou.');return false}};
// Começar do zero: a conta continua, os registros saem de todos os aparelhos. Dá para desfazer por 7 dias.
async function zera(){
  if(!podeVoltar())return;const agora=JSON.parse(JSON.stringify(last)),x=planoCopia({l:[],ruins:[]},agora,'exata');if(!x.ops.length)return toast('Não há nada para apagar.');
  if(!confirm(`Apagar todos os seus dados?\n\n${x.ops.length===1?'1 registro sai':x.ops.length+' registros saem'} de todos os aparelhos. Sua conta continua. Antes, um arquivo com tudo é baixado, e dá para desfazer por 7 dias em Dados e arquivos.`))return;
  if(!await guarda(agora))return;arquivo('finvisto-antes-de-apagar',agora);LS.set('antes:'+user.uid,Date.now());LS.set('antesT:'+user.uid,'zero');
  try{const foi=await envia(x.ops);for(const k of['agentes','papos','avok'])LS.del(k);toast('Dados apagados.'+(foi?'':' Ainda não subiu para a nuvem.')+' Para desfazer, vá em Dados e arquivos.');if(foi)setTimeout(()=>location.reload(),1600);else redesenha()}
  catch{redesenha();toast('A nuvem não aceitou apagar tudo. Confira a internet e tente de novo.')}}
async function restaura(modo){
  const p=resto;if(!p||!podeVoltar())return;const agora=last&&JSON.parse(JSON.stringify(last)),x=planoCopia(p,agora,modo);
  if(modo==='exata'&&x.sai.length&&!confirm(`Voltar exatamente à cópia?\n\n${x.sai.length===1?'1 registro criado depois dela será apagado':x.sai.length+' registros criados depois dela serão apagados'}.`))return;
  resto=null;$('mais').close();
  // sem a cópia de volta guardada no aparelho, não começa
  if(!await guarda(agora))return;LS.del('antesT:'+user.uid);
  arquivo('finvisto-antes-de-restaurar',agora);
  try{const foi=await envia(x.ops);LS.set('antes:'+user.uid,Date.now());redesenha();toast(`Cópia restaurada: ${lig(x.ops.length)}.${foi?'':' Ainda não subiu para a nuvem.'} Para desfazer, vá em Dados e arquivos.`)}
  catch{LS.set('antes:'+user.uid,Date.now());redesenha();toast('A nuvem não aceitou a restauração inteira. Confira a internet e tente de novo, ou desfaça em Dados e arquivos.')}}
async function desvolta(){
  if(!podeVoltar())return;let j;try{const r=await(await caches.open(SEG)).match('./__antes'),s=await r.text();if(JSON.parse(s).uid!==user.uid)throw 0;j=JSON.parse(s)}catch{return toast('Os dados de antes não estão mais neste aparelho. Use o arquivo finvisto-antes-de-restaurar.')}
  // aqui os dados saíram do próprio app: voltam todos, sem conferência
  const l=COLS.flatMap(c=>Object.entries(j.dados[c]||{}).map(([id,d])=>[c,id,d])),x=planoCopia({l,ruins:[]},last,'exata');
  const z=LS.get('antesT:'+user.uid)==='zero';if(!confirm(z?'Trazer seus dados de volta?\n\nTudo volta a ser como era antes de apagar. O que você lançou depois se perde.':`Desfazer a restauração?\n\nTudo volta a ser como era antes dela. O que você lançou ou mudou depois da restauração se perde.`))return;
  try{const foi=await envia(x.ops);await esquece();redesenha();toast((z?'Seus dados voltaram.':'Restauração desfeita.')+(foi?'':' Ainda não subiu para a nuvem.'))}catch{toast('Não deu para desfazer agora. Confira a internet e tente de novo.')}}
// devolve '' quando sai, ou o que impediu. O que é só deste aparelho (PIN, foto, conversas, widgets) sai junto
async function saiJa(){
  const ok=await Promise.race([waitForPendingWrites(fs).then(()=>true,()=>false),espera(4000).then(()=>false)]);
  if(!ok)return'Há alterações que ainda não subiram para a nuvem. Espere elas subirem e tente de novo.';
  COLS.forEach(c=>LS.del(chave(c)));await avDesliga();LS.del('ag');await esquece();await signOut(auth);for(const k of['seg','foto','papos','agentes','avok','quadros','grupos','folga','oferta'])LS.del(k);
  try{await terminate(fs);await clearIndexedDbPersistence(fs)}catch{}addEventListener('pagehide',()=>{try{sessionStorage.removeItem('tela');sessionStorage.removeItem('segok')}catch{}});location.reload();return''}
async function sair(){if(!confirm('Sair do Finvisto neste aparelho?\n\nSeus lançamentos continuam na nuvem. O PIN, a foto, as conversas e a arrumação dos widgets saem deste aparelho.'))return;const m=await saiJa();if(m)toast(m)}
const tr=bloqueio(async()=>navigator.onLine?saiJa():'Sem internet não dá para entrar com a senha. Conecte e tente de novo.');
document.addEventListener('click',async e=>{const n=e.target.closest('[data-n]')?.dataset.n;if(!n)return;
  if(n==='troca'){novo=!novo;tela()}else if(n==='copia')copia();else if(n==='volta')volta();else if(n==='exata'||n==='falta')restaura(n);else if(n==='desvolta')desvolta();else if(n==='depois'){LS.set('copiaDepois:'+user.uid,Date.now()+7*864e5);$('cpb')?.remove()}else if(n==='sair')sair();else if(n==='zera')zera();else if(n==='avliga')avLiga();else if(n==='avdesliga')avDesliga().then(()=>toast('Avisos desativados.'));else if(n==='avteste')avTeste();else if(n==='avcal')avCal();else if(n==='envia')envLiga();else if(n==='envcopia')envCopia();else if(n==='agsync')agSync();else if(n==='agpara'){LS.del('ag');agTok='';agPinta('Sincronização desligada neste aparelho. A agenda continua na sua conta Google.')}
  else if(n==='senha'){const m=$('em').value.trim();if(!m)return diz('Escreva seu e-mail acima e toque de novo.');try{await sendPasswordResetEmail(auth,m);diz('Se houver uma conta com esse e-mail, o link para trocar a senha chega em instantes. Olhe também o spam.')}catch(x){erro(x)}}});

/* ---------- avisos de vencimento ----------
   A página guarda no aparelho só nome e dia das próximas contas e dos lembretes. Quem avisa é o sw.js, quando o Android o acorda
   (periodicsync). O horário é decidido pelo Android; por isso a tela mostra a última checagem de verdade. */
const AV='avisos-planner',temAv='Notification'in window&&'serviceWorker'in navigator&&!cfg.semSW;let avT=0,avFn=null,avVisto=0,avFundo='',avPasso='';
const avOn=()=>{try{return temAv&&localStorage.getItem('avisos')==='1'&&Notification.permission==='granted'}catch{return false}};
window.avisosOn=avOn;
async function avGuarda(){clearTimeout(avT);if(avOn()&&avFn){const l=avFn();await(await caches.open(AV)).put('./__contas',new Response(JSON.stringify(l)))}}
window.avisosMuda=f=>{avFn=f;agAuto();if(!avOn())return;clearTimeout(avT);avT=setTimeout(()=>avGuarda().catch(()=>{}),800)};
const avCaminho='Abra as Configurações do celular, em Aplicativos, Finvisto (ou Planner, se você instalou antes), Notificações, e permita. Depois, no Samsung Internet, abra Configurações, Sites e downloads, Notificações, e libere este site. Se ainda assim não funcionar, use o calendário, logo abaixo.';
const avDentro=()=>{
  if(!temAv)return'<p>Este navegador não mostra avisos.</p>';
  if(Notification.permission==='denied')return'<p>Os avisos estão bloqueados para o Finvisto. '+avCaminho+'</p>';
  if(!avOn())return'<p>Receba um aviso na véspera e no dia do vencimento. Ele mostra só o nome da conta, sem o valor.</p>'+(avPasso?`<p role="status"><b>${avPasso==='pede'?'Esperando sua resposta. Toque em Permitir na pergunta do celular.':avPasso==='mudo'?'O celular não mostrou a pergunta. '+avCaminho:'Sem a permissão, não dá para avisar. Toque de novo e escolha Permitir.'}</b></p>`:'')+`<div class="acts top"><button type="button" class="btn pri" data-n="avliga" ${avPasso==='pede'?'disabled':''}>${avPasso&&avPasso!=='pede'?'Tentar de novo':'Ativar avisos'}</button></div>`;
  return`<p>${avFundo==='ok'?'Ativados: na véspera e no dia do vencimento. O Android escolhe a hora de checar e pode atrasar.':avFundo==='nao'?'Permitidos. Este navegador não checa as contas com o app fechado: para isso, use o envio diário, abaixo.':'Verificando…'}</p>${avFundo!=='ok'&&!avVisto?'':`<p class="cap">${avVisto?'Última checagem do Android: '+new Date(avVisto).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):'O Android ainda não fez nenhuma checagem. A primeira pode levar um dia ou mais.'}</p>`}<div class="acts top"><button type="button" class="btn" data-n="avteste">Enviar um teste</button><button type="button" class="btn" data-n="avdesliga">Desativar</button></div>${samsung?'<p class="cap">No Samsung Internet, os avisos podem não chegar se o Finvisto estiver instalado como aplicativo. Desinstale e use o atalho: menu do navegador, Adicionar página a, Tela inicial. Seus dados continuam na nuvem.</p>':''}${envTela()}`};
/* Envio diário: o GitHub acorda o app às 8h com um toque vazio (avisos/envia.mjs) e o sw.js avisa pela lista do aparelho.
   O código tem a chave que autoriza o envio: só existe na memória até a pessoa colar no segredo do GitHub. */
let envCod='',envVisto=0,envCaiu=false,envDiz='';
const envTela=()=>{const tem=LS.get('envio');return`<div class="avc"><h3>Envio diário</h3><p>${envCod?'Copie o código e abra o GitHub. Lá, toque em New repository secret, escreva AVISOS em Name, cole o código em Secret e toque em Add secret. Não mande o código para ninguém.':envCaiu?'O navegador cancelou o envio neste aparelho. Gere um código novo e troque o segredo AVISOS no GitHub.':envVisto?'Funcionando. Último envio recebido: '+new Date(envVisto).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})+'.':tem?'Código criado. Falta chegar o primeiro envio. Se você não colou o código no GitHub, gere outro.':'Todo dia, por volta das 8h, o Finvisto confere as contas mesmo fechado. Nomes e valores não saem do celular.'}</p>${envDiz?`<p role="status"><b>${envDiz}</b></p>`:''}<div class="acts top">${envCod?'<button type="button" class="btn pri" data-n="envcopia">Copiar código</button><a class="btn" href="https://github.com/matheusmmpj-afk/planner-app/settings/secrets/actions" target="_blank" rel="noopener">Abrir o GitHub</a>':`<button type="button" class="btn ${tem?'':'pri'}" data-n="envia">${tem?'Gerar outro código':'Gerar código'}</button>`}</div></div>`};
async function envLiga(){
  if(LS.get('envio')&&!envCaiu&&!confirm('Gerar outro código?\n\nO anterior para de funcionar, e será preciso trocar o segredo no GitHub.'))return;
  envDiz='Gerando…';avPinta();try{
    const par=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign','verify']),j=await crypto.subtle.exportKey('jwk',par.privateKey),pub=new Uint8Array(await crypto.subtle.exportKey('raw',par.publicKey));
    const reg=await prazo(navigator.serviceWorker.ready,4000);await(await reg.pushManager.getSubscription())?.unsubscribe();
    const e=(await prazo(reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:pub}),20000)).endpoint;
    envCod=btoa(JSON.stringify({e,k:{kty:j.kty,crv:j.crv,x:j.x,y:j.y,d:j.d}})).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');LS.set('envio',e);envCaiu=false;envVisto=0;await(await caches.open(AV)).delete('./__envio');envDiz=''
  }catch(x){envDiz='O navegador não liberou o envio ('+esc(x?.name||'erro')+'). Confira a internet e tente de novo.'}avPinta()}
async function envCopia(){try{await navigator.clipboard.writeText(envCod);envDiz='Código copiado.'}catch{envDiz='Não deu para copiar. Toque de novo.'}avPinta()}
window.avisosTela=()=>{avLe();return`<section class="sec"><div class="sh"><div><h2>Avisos no celular</h2><p>Vencimentos e lembretes, só neste aparelho</p></div></div><div id="avz">${avDentro()}</div>${cfg.googleId?agTela():`<div class="avc"><h3>Avisar pelo calendário</h3><p>O calendário do celular avisa na véspera e no dia, às 9h, mesmo com o Finvisto fechado. Vai só o nome da conta, sem o valor.</p><div class="acts top"><button type="button" class="btn" data-n="avcal">Levar para o calendário</button></div><p class="cap" id="avk" role="status">Mudou, pagou ou excluiu uma conta? O calendário não fica sabendo: apague o evento por lá.</p></div>`}</section>`};
function avCal(){const r=window.agendaIcs?.(),k=$('avk');if(!r?.n){k.textContent='Nenhuma conta a vencer para levar.';return}
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([r.t],{type:'text/calendar'}));a.download='vencimentos-finvisto.ics';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3e4);
  k.textContent=`Arquivo baixado com ${r.n===1?'1 conta':r.n+' contas'}. Abra vencimentos-finvisto.ics, escolha Calendário e salve. Se for levar de novo, apague antes os eventos antigos, para não duplicar.`}
const avPinta=()=>{const e=$('avz'),h=avDentro();if(e&&e.innerHTML!==h)e.innerHTML=h};
// O navegador pode nunca responder. Nada aqui espera sem prazo.
const prazo=(p,ms)=>Promise.race([p,espera(ms).then(()=>{throw Error('sem resposta')})]);
async function avFundoLiga(){try{const reg=await prazo(navigator.serviceWorker.ready,4000);if(!reg.periodicSync)throw 0;await prazo(reg.periodicSync.register('vencimentos',{minInterval:6*36e5}),4000);avFundo='ok'}catch{avFundo='nao'}}
async function avLe(){if(!avOn())return;try{const r=await(await caches.open(AV)).match('./__visto');avVisto=r?+await r.text():0;const v=await(await caches.open(AV)).match('./__envio');envVisto=v?+await v.text():0;if(LS.get('envio')){const g=await prazo(navigator.serviceWorker.ready,4000);envCaiu=(await g.pushManager.getSubscription())?.endpoint!==LS.get('envio')}}catch{}if(!avFundo)await avFundoLiga();avPinta()}
async function avPronto(){avPasso='';avFundo='';avPinta();await avGuarda().catch(()=>{});avLe()}
async function avLiga(){
  LS.set('avisos','1');avPasso='pede';avPinta(); // fica marcado: se a permissão vier depois, pelas configurações, liga sozinho
  const t=setTimeout(()=>{window.semCheia=false;if(avPasso==='pede'){avPasso='mudo';avPinta()}},8000);let p;
  // Em tela cheia a pergunta do navegador pode não aparecer: sai antes e só volta depois da resposta.
  window.semCheia=true;try{if(document.fullscreenElement)await prazo(document.exitFullscreen(),1500)}catch{}
  try{p=await Notification.requestPermission()}catch{p='denied'}clearTimeout(t);window.semCheia=false;
  if(p==='granted')return avPronto();avPasso=p==='denied'?'':'fechou';avPinta()}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState!=='visible'||!$('avz'))return;if(avPasso&&avOn())avPronto();else if(avPasso!=='pede')avPinta()});
async function avDesliga(){try{localStorage.removeItem('avisos')}catch{}clearTimeout(avT);avFundo='';avVisto=0;try{await caches.delete(AV);LS.del('envio');envCod='';envVisto=0;const reg=await navigator.serviceWorker.getRegistration();await(await reg?.pushManager?.getSubscription())?.unsubscribe();await reg?.periodicSync?.unregister('vencimentos')}catch{}avPinta()}
async function avTeste(){try{const reg=await prazo(navigator.serviceWorker.ready,4000);await prazo(reg.showNotification('Vence hoje',{body:'Energia (teste)',icon:'icon-192.png',badge:'badge.png',tag:'teste'}),4000);toast('Teste enviado. Não apareceu no celular? '+(samsung?'Veja a orientação sobre o Samsung Internet, logo abaixo.':'Nas Configurações do celular, em Aplicativos, permita as notificações do Finvisto e do navegador que você usa.'))}catch{toast('O navegador não mostrou o aviso.')}}

/* ---------- Google Agenda ----------
   A permissão calendar.app.created só alcança agendas criadas pelo planner: as outras ficam invisíveis para ele.
   Cada conta tem um id fixo de evento, então repetir nunca duplica. O acesso dura 1 hora e fica só na memória.
   'ag' guarda o dia e a impressão do que foi enviado: comparando com a mesma data, só mudança de verdade conta. */
const AG='https://www.googleapis.com/calendar/v3/calendars',agCal=()=>LS.get('agcal')||last.bud?._agenda?.cal||'';
let agTok='',agAte=0,agRoda=false,agDeNovo=false,agT=0,agLib=null,agDiz='';
const agTem=()=>agTok&&Date.now()<agAte,agFoi=()=>{try{return JSON.parse(LS.get('ag'))}catch{return null}};
const agMarca=l=>JSON.stringify(l),agMudou=()=>{const g=agFoi();return!!(cfg.googleId&&g&&window.agendaEventos&&agMarca(window.agendaEventos(g.td))!==g.h)};
const agCorpo=()=>{const g=agFoi();return`<h3>Google Agenda</h3><p>${g?'As contas ficam em uma agenda separada na sua conta Google. O que você muda aqui vai para lá, sem duplicar.':'Suas contas vão para uma agenda separada, “Finvisto: vencimentos”, com aviso na véspera e no dia, às 9h. O Finvisto só mexe nessa agenda. Vai só o nome, sem o valor.'}</p><div class="acts top"><button type="button" class="btn ${g?'':'pri'}" data-n="agsync" ${agRoda?'disabled':''}>${agRoda?'Atualizando…':g?'Atualizar agora':'Conectar'}</button>${g?'<button type="button" class="btn" data-n="agpara">Desligar</button>':''}</div><p class="cap" role="status">${agDiz||(g?(agMudou()?'Há mudanças para enviar. ':'')+'Última atualização: '+new Date(g.em).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):'')}</p>`};
const agTela=()=>{agCarrega().catch(()=>{});return`<div class="avc" id="agz">${agCorpo()}</div>`};
const agPinta=(t='')=>{agDiz=t;const e=$('agz');if(e)e.innerHTML=agCorpo()};
window.agBanda=()=>agMudou()&&!agTem()?'<div class="bd w pc" id="agb"><span>Há mudanças para enviar à Google Agenda</span><button type="button" data-n="agsync">Atualizar</button></div>':'';
function agAuto(){if(!cfg.googleId||!agFoi())return;if(!agTem()){agCarrega().catch(()=>{});return}clearTimeout(agT);agT=setTimeout(()=>{if(agMudou())agSync(true)},1200)}
const agCarrega=()=>agLib||=new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.onload=ok;s.onerror=()=>{agLib=null;s.remove();no(Error('rede'))};document.head.append(s)});
async function agEntra(){await agCarrega();return new Promise((ok,no)=>google.accounts.oauth2.initTokenClient({client_id:cfg.googleId,scope:'https://www.googleapis.com/auth/calendar.app.created',prompt:'',
  callback:r=>{if(r.error||!google.accounts.oauth2.hasGrantedAllScopes(r,'https://www.googleapis.com/auth/calendar.app.created'))return no(Error('negado'));agTok=r.access_token;agAte=Date.now()+(r.expires_in-120)*1e3;ok()},
  error_callback:e=>no(Error(e?.type==='popup_failed_to_open'?'janela':'negado'))}).requestAccessToken())}
async function agPede(met,url,corpo,n=0){
  const r=await fetch(AG+url,{method:met,headers:{Authorization:'Bearer '+agTok,...(corpo?{'Content-Type':'application/json'}:{})},body:corpo&&JSON.stringify(corpo)});
  if(r.ok)return r.status===204?null:r.json();
  const j=await r.json().catch(()=>null),m=j?.error?.errors?.[0]?.reason||'';
  if(n<4&&(r.status===429||r.status>=500||/rateLimit/i.test(m))){await espera(600*2**n);return agPede(met,url,corpo,n+1)}
  if(r.status===401)agTok='';const e=Error(m||'http');e.st=r.status;throw e}
const agId=async t=>'p'+[...new Uint8Array(await crypto.subtle.digest('SHA-1',new TextEncoder().encode(t)))].map(b=>b.toString(16).padStart(2,'0')).join('');
async function agCria(){const c=await agPede('POST','',{summary:'Finvisto: vencimentos',description:'Criada pelo Finvisto. As mudanças feitas nele substituem o que estiver aqui.',timeZone:Intl.DateTimeFormat().resolvedOptions().timeZone});
  LS.set('agcal',c.id);if(user)await grava(setDoc(ref('bud/_agenda'),{id:'_agenda',m:{},cal:c.id}));return c.id}
async function agEnvia(L){
  let cal=agCal(),tem=null;
  if(cal)try{tem=await agLista(cal)}catch(e){if(e.st!==404&&e.st!==410)throw e}
  if(!tem){cal=await agCria();tem=new Map}
  const u='/'+encodeURIComponent(cal)+'/events',tz=Intl.DateTimeFormat().resolvedOptions().timeZone,fila=[],n={c:0,m:0,x:0},quer=new Set;
  for(const e of L){const id=await agId(e.id),v=(await agId(JSON.stringify([1,tz,e]))).slice(1,17);quer.add(id);if(tem.get(id)===v)continue;
    const b={id,status:'confirmed',summary:'Pagar '+e.nome,description:e.est?'Confirme o valor no Finvisto.':'Confira no Finvisto.',transparency:'transparent',start:{dateTime:e.d+'T09:00:00',timeZone:tz},end:{dateTime:e.d+'T09:15:00',timeZone:tz},
      recurrence:e.regra?['RRULE:'+e.regra,...(e.fora.length?['EXDATE:'+e.fora.map(window.agZ).join(',')]:[])]:[],reminders:{useDefault:false,overrides:[{method:'popup',minutes:0},{method:'popup',minutes:1440}]},extendedProperties:{private:{v}}};
    if(tem.has(id))fila.push(async()=>{await agPede('PUT',u+'/'+id,b);n.m++});
    // 409: já existiu e foi apagado. O PUT traz de volta
    else fila.push(async()=>{try{await agPede('POST',u,b)}catch(x){if(x.st!==409)throw x;await agPede('PUT',u+'/'+id,b)}n.c++})}
  for(const id of tem.keys())if(!quer.has(id))fila.push(async()=>{try{await agPede('DELETE',u+'/'+id)}catch(x){if(x.st!==404&&x.st!==410)throw x}n.x++});
  let erro=null;await Promise.all([0,1,2].map(async()=>{for(let f;!erro&&(f=fila.shift());)await f().catch(x=>erro??=x)}));if(erro)throw erro;return n}
async function agLista(cal){const m=new Map;let pg='';do{const r=await agPede('GET','/'+encodeURIComponent(cal)+'/events?maxResults=2500&fields=nextPageToken,items(id,extendedProperties)'+(pg&&'&pageToken='+encodeURIComponent(pg)));
  for(const e of r.items||[])if(/^p[0-9a-f]{40}$/.test(e.id))m.set(e.id,e.extendedProperties?.private?.v||'');pg=r.nextPageToken||''}while(pg);return m} // o que você criar à mão nessa agenda fica de fora
async function agSync(auto){
  if(agRoda){agDeNovo=true;return}if(!window.agendaEventos||user&&!last.bud)return toast('Espere seus dados carregarem.');
  if(!navigator.onLine)return auto?0:toast('Para atualizar a agenda é preciso internet.');
  agRoda=true;agPinta();let msg='';
  try{if(!agTem()){if(auto)return;await agEntra()}
    const td=new Date().toLocaleDateString('sv'),L=window.agendaEventos(td),n=await agEnvia(L),k=n.c+n.m+n.x;LS.set('ag',JSON.stringify({td,h:agMarca(L),em:Date.now()}));$('agb')?.remove();
    msg=k?'Agenda atualizada: '+[[n.c,'incluída','incluídas'],[n.m,'alterada','alteradas'],[n.x,'apagada','apagadas']].filter(x=>x[0]).map(x=>x[0]+' '+x[x[0]>1?2:1]).join(', ')+'.':'A agenda já estava em dia.';toast(msg)}
  catch(e){msg=e.message==='negado'?'O acesso à Google Agenda não foi liberado.':e.message==='janela'?'O navegador bloqueou a janela do Google. Permita e tente de novo.':e.st===401?'O acesso venceu. Toque em Atualizar de novo.':e.message==='accessNotConfigured'?'Falta ativar a Google Calendar API no projeto.':'A agenda não foi atualizada por completo. Tente de novo: nada fica duplicado.';toast(msg)}
  finally{agRoda=false;agPinta(msg);if(agDeNovo){agDeNovo=false;if(agTem())agSync(true)}}}

/* ---------- sem pinça ----------
   Alguns navegadores ignoram o pedido de desligar o zoom (opção "forçar zoom"); aqui os dois dedos são barrados direto. */
if(matchMedia('(pointer:coarse)').matches)for(const t of['touchstart','touchmove'])document.addEventListener(t,e=>{if(e.touches.length>1&&e.cancelable)e.preventDefault()},{passive:false,capture:true});

/* ---------- abertura ----------
   Fica até os dados ou a tela de entrada aparecerem. O mínimo, contado desde o começo da página, só deixa o visto terminar.
   Ao recarregar não aparece: antes.js marca a página com .re. */
// o bloqueio entra antes de os dados aparecerem: com o logo na tela, quando ele sai; sem o logo, quando a conta é conhecida
let coberta=!!$('abre')&&!document.documentElement.classList.contains('re');
const prende=()=>{if(!user||coberta)return;if(entrou){entrou=false;tr.ok()}else tr.prende()};
const respira=()=>{const l=document.querySelector('.luz');if(!l)return;l.classList.remove('resp');void l.offsetWidth;l.classList.add('resp')};
{const a=$('abre'),pronto=()=>$('msg')?.hidden||!$('entra').hidden;let foi=false;if(!coberta)a?.remove();
  const sai=()=>{if(foi)return;foi=true;ob.disconnect();coberta=false;prende();a.classList.add('vai');respira();setTimeout(()=>{a.remove();cor()},260)};
  const olha=()=>{if(pronto())setTimeout(sai,Math.max(0,(matchMedia('(display-mode:standalone)').matches?1600:1180)-performance.now()))},ob=new MutationObserver(olha);
  if(coberta){for(const i of['msg','entra'])if($(i))ob.observe($(i),{attributes:true,attributeFilter:['hidden']});setTimeout(sai,6000);queueMicrotask(olha)}}
// quem volta ao app depois de um tempo fora vê a luz do topo respirar de novo
let saiuEm=0;document.addEventListener('visibilitychange',()=>{if(document.hidden)saiuEm=Date.now();else if(saiuEm&&Date.now()-saiuEm>30000)respira()});

/* ---------- início ---------- */
const cor=()=>{if($('abre'))return;const l=document.documentElement.dataset.theme==='light';document.querySelector('meta[name=theme-color]').content=l?'#f4f4f6':'#0a0a0c'};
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
      if(!reg.waiting)return location.reload();pediu=true;e.target.closest('button').disabled=true;reg.waiting.postMessage('atualiza');setTimeout(()=>location.reload(),5000)})}).catch(()=>{})}
if(!cfg.firebase?.apiKey)tela();else{
  /* Abrir sem esperar a internet: o Firebase confere a conta na nuvem antes de entregar o que já está no aparelho. Enquanto ele abre,
     esse pedido volta como "sem rede", o mesmo caminho de quem abre offline. Logo depois a conta é conferida de verdade (confere).
     Sem conta guardada não há pedido, e entrar com senha só acontece depois. Os dados da nuvem continuam exigindo o login válido. */
  const rede0=window.fetch;let abrindo=true;
  window.fetch=function(u,o){return abrindo&&/\/(identitytoolkit|securetoken)\.googleapis\.com\//.test(u?.url||u)?Promise.reject(new TypeError('abrindo')):rede0.call(window,u,o)};
  const pronta=()=>{if(abrindo){abrindo=false;window.fetch=rede0}};
  const confere=async u=>{const n=u.displayName;try{await u.reload();if(u.displayName!==n)window.nomeMudou?.()}catch{if(!auth.currentUser)location.reload()}};
  const app=initializeApp(cfg.firebase);auth=initializeAuth(app,{persistence:[indexedDBLocalPersistence,browserLocalPersistence]});auth.languageCode='pt-BR';
  fs=initializeFirestore(app,{localCache:persistentLocalCache({tabManager:persistentMultipleTabManager(),cacheSizeBytes:CACHE_SIZE_UNLIMITED})});
  if(cfg.emulador&&location.hostname==='localhost'){connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true});connectFirestoreEmulator(fs,'127.0.0.1',8080)}
  onAuthStateChanged(auth,u=>{const era=abrindo;pronta();if(!u){if(user)return;return tela()}if(user&&user.uid!==u.uid)return location.reload();user=u;$('entra').hidden=true;$('entra').innerHTML='';document.documentElement.classList.remove('fora');navigator.storage?.persist?.().catch(()=>{});prende();rede();vigia();abre();if(era)setTimeout(()=>confere(u),1500)})}

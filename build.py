import re,subprocess,json,shutil,hashlib,os
s=open('src/planner.html',encoding='utf8').read()
# planner.html, telas.js, marcas.js, telas.css e extra.css são iguais aos do FinvistoTeste; o que muda entre os dois é trocado aqui embaixo
assert s.count('/*TELAS*/')==1;s=s.replace('/*TELAS*/',open('src/telas.js',encoding='utf8').read().replace('/*MARCAS*/',open('src/marcas.js',encoding='utf8').read())).replace('</style>',open('src/telas.css',encoding='utf8').read()+'</style>')
def sub(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)
s=re.sub(r'<meta name="claude:search"[^>]*>\n','',s);s=re.sub(r'<link rel="preconnect"[^>]*>\n<link rel="stylesheet"[^>]*>\n','',s)
sub("matchMedia('(pointer:coarse)').matches;\nlet modoFs","matchMedia('(pointer:coarse)').matches&&!matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches;\nlet modoFs")
sub('FinvistoTeste ${window.versaoT','Finvisto ${window.versaoT')
sub('<button type="button" class="btn lgo per" data-ft="volta">Apagar meus dados daqui</button>',"${window.contaBotoes?.()||''}")
sub('return abasIni()+sauda()+vozFeito()+(novo?',"return abasIni()+sauda()+vozFeito()+(window.copiaBanda?.(Object.keys(S.tx).length)||'')+(novo?") # lembrete de cópia de segurança
sub('se esquecer, será preciso recomeçar neste navegador.','se esquecer, saia e entre de novo com seu e-mail e sua senha.')
sub('Entre na sua conta do Claude para abrir seu planner.','Entre para abrir seu planner.')
css=re.search(r'<style>\n(.*?)</style>',s,re.S);js=re.search(r'<script>\n(.*?)</script>',s,re.S)
# O navegador pode forçar o escuro e inverter light-dark(). Aqui cada cor vira duas listas fixas: escuro por padrão, claro com data-theme.
def lado(t,k):
    o='';i=0
    while(j:=t.find('light-dark(',i))>=0:
        o+=t[i:j];n=1;p=j+11;ini=p;corte=None
        while n:
            c=t[p]
            if c=='(':n+=1
            elif c==')':n-=1
            elif c==','and n==1 and corte is None:corte=p
            p+=1
        o+=(t[ini:corte] if k==0 else t[corte+1:p-1]).strip();i=p
    return o+t[i:]
def cores(c):
    raiz=re.search(r':root\{color-scheme:dark;(.*?)\}',c,re.S);claras=';'.join(d.strip() for d in re.split(r';\s*',raiz[1]) if 'light-dark(' in d)
    # as que usam outra cor precisam ser refeitas junto
    c=c.replace(raiz[0],':root{color-scheme:only dark;'+lado(raiz[1],1)+'}')
    assert c.count(':root[data-theme=light]{color-scheme:light}')==1
    c=c.replace(':root[data-theme=light]{color-scheme:light}',':root[data-theme=light]{color-scheme:only light;'+lado(claras,0)+'}')
    assert 'light-dark(' not in c;return c
body=s[s.index('<body>')+6:js.start()]
assert 'claude.ai' not in s and 'FinvistoTeste' not in s and 'data-ft' not in s and s.count('<style')==1 and s.count('<script')==1
os.makedirs('docs',exist_ok=True)
extra,n=re.subn(r'/\* selo do FinvistoTeste \*/\nbody::after\{[^}]*\}\n?','',open('src/extra.css',encoding='utf8').read());assert n==1
W=lambda n,t:open('docs/'+n,'w',encoding='utf8').write(t)
W('app.css',cores(css[1])+extra+open('src/nuvem.css',encoding='utf8').read());W('app.js',js[1])
subprocess.run(['npx','esbuild','src/cloud.js','--bundle','--minify','--format=iife','--target=chrome110','--legal-comments=none','--outfile=docs/cloud.js','--log-level=warning'],check=True)
# O Firestore compara os caminhos letra por letra mesmo quando são iguais, e isso era um terço da abertura. Iguais já dão 0; aqui só se responde antes.
c=open('docs/cloud.js',encoding='utf8').read()
c,n=re.subn(r'(function [\w$]+\((\w+),(\w+)\)\{)(let (\w+)=Math\.min\(\2\.length,\3\.length\);for\(let (\w+)=0;\6<\5;\6\+\+\)\{let \w+=\2\.charAt\(\6\))',r'\1if(\2===\3)return 0;\4',c)
assert n==1,'compareUtf8Strings do Firestore mudou: conferir';W('cloud.js',c)
shutil.copy('node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2','docs/geist.woff2')
for n in('pdf.min.mjs','pdf.worker.min.mjs'):shutil.copy('node_modules/pdfjs-dist/legacy/build/'+n,'docs/'+n) # leitor de PDF, baixado só ao importar uma fatura em PDF
os.makedirs('docs/ocr',exist_ok=True)
for n in('tesseract.js/dist/tesseract.esm.min.js','tesseract.js/dist/worker.min.js','tesseract.js-core/tesseract-core-simd-lstm.wasm.js','@tesseract.js-data/por/4.0.0_best_int/por.traineddata.gz'):shutil.copy('node_modules/'+n,'docs/ocr/') # leitor de imagem, só para fatura que vem como foto
shutil.copy('src/config.js','docs/config.js');W('antes.js',open('src/antes.js',encoding='utf8').read().replace("'#ffffff':'#1c1f22'","'#f4f4f6':'#0a0a0c'"));assert '#0a0a0c' in open('docs/antes.js').read();W('.nojekyll','')
csp="default-src 'none'; script-src 'self' https://accounts.google.com/gsi/client; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; manifest-src 'self'; worker-src 'self'; connect-src 'self' https://firestore.googleapis.com https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://www.googleapis.com/calendar/ https://raw.githubusercontent.com/matheusmmpj-afk/planner-app/ https://accounts.google.com/gsi/; frame-src https://accounts.google.com/gsi/; base-uri 'none'; form-action 'none'"
W('index.html',f'''<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<title>Finvisto</title>
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="{csp}">
<meta name="referrer" content="no-referrer">
<meta name="robots" content="noindex,nofollow">
<meta name="theme-color" content="#0a0a0c">
<meta name="color-scheme" content="light dark">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="icon-192.png">
<link rel="apple-touch-icon" href="icon-192.png">
<script src="antes.js"></script>
<link rel="stylesheet" href="app.css">
<script src="config.js" defer></script>
<script src="cloud.js" defer></script>
<script src="app.js" defer></script>
</head>
<body>
<div id="abre" role="status" aria-label="Abrindo o Finvisto"><svg viewBox="0 0 100 100" aria-hidden="true"><path pathLength="100" d="M13 58C36 54 58 38 57 20C56 7 43 9 40 26C36 48 36 64 32 82C29 95 17 92 21 79C25 65 38 56 48 57C56 58 57 68 61 78C67 61 76 47 90 35" fill="none" stroke="currentColor" stroke-width="8.6" stroke-linecap="round" stroke-linejoin="round"/></svg><b aria-hidden="true">Finvisto</b></div>
<div id="net" role="status" hidden></div>
<div id="nova" role="status" hidden><span><b>Nova versão</b><small>Seus dados não mudam.</small></span><button type="button" data-v="depois">Depois</button><button type="button" class="ja" data-v="ja">Atualizar</button></div>
<div id="entra" hidden></div>{body}</body>
</html>
''')
# atalhos ao segurar o dedo no ícone; quem abre é abreJa, em planner.html
ATALHOS=[('novo','Novo lançamento'),('voz','Falar um gasto'),('importar','Importar fatura')]
W('manifest.webmanifest',json.dumps({"id":"./","name":"Finvisto","short_name":"Finvisto","description":"Contas, cartões e metas em um só lugar","lang":"pt-BR","start_url":"./","scope":"./","display":"standalone","background_color":"#0a0a0c","theme_color":"#0a0a0c","icons":[{"src":"icon-192.png","sizes":"192x192","type":"image/png"},{"src":"icon-512.png","sizes":"512x512","type":"image/png"},{"src":"icon-mask.png","sizes":"512x512","type":"image/png","purpose":"maskable"}],"shortcuts":[{"name":n,"short_name":n,"url":"./?abre="+v,"icons":[{"src":f"at-{v}.png","sizes":"192x192","type":"image/png","purpose":p}for p in("any","maskable")]}for v,n in ATALHOS]},indent=1))
for n in('icon-192','icon-512','icon-mask','badge','at-novo','at-voz','at-importar'):shutil.copy(f'src/{n}.png',f'docs/{n}.png')
F=['index.html','antes.js','app.css','app.js','cloud.js','config.js','geist.woff2','manifest.webmanifest','icon-192.png','icon-512.png']
v=hashlib.sha256(b''.join(open('docs/'+f,'rb').read() for f in F)).hexdigest()[:10]
W('sw.js',f'''// Guarda os arquivos do planner no aparelho, para abrir rápido e sem internet. Os valores não passam por aqui; só nome e dia das contas, se os avisos estiverem ligados.
const V='planner-{v}',F={json.dumps(['./']+F[1:])};
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(u=>new Request(u,{{cache:'reload'}}))))));
self.addEventListener('message',e=>{{if(e.data==='atualiza')self.skipWaiting()}});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('planner-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith(caches.open(V).then(c=>c.match(e.request.mode==='navigate'?'./':e.request,{{ignoreSearch:true}})).then(r=>r||fetch(e.request)))}});
// Avisos de vencimento: a página deixa a lista pronta em AV; aqui só se olha a data e avisa, uma vez por conta e dia.
const AV='avisos-planner',dia=n=>{{const d=new Date;d.setDate(d.getDate()+n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}};
async function avisa(){{
  if(!await caches.has(AV)||Notification.permission!=='granted')return;let foi=0;
  const c=await caches.open(AV),le=async(k,v)=>{{const r=await c.match(k);return r?r.json():v}},poe=(k,v)=>c.put(k,new Response(JSON.stringify(v)));
  await poe('./__visto',Date.now());const h=new Date().getHours();if(h<7||h>21)return;
  const L=await le('./__contas',[]),E=await le('./__enviados',{{}}),hj=dia(0),am=dia(1),nv=(p,f)=>L.filter(x=>!x.l&&f(x)&&!E[p+x.k]);
  const G=[['h',nv('h',x=>x.d===hj),'Vence hoje'],['a',nv('a',x=>x.d===am),'Vence amanhã'],['h',nv('h',x=>x.d<hj&&x.d>=dia(-3)),'Em atraso']];
  for(const[i,[p,l,tit]]of G.entries()){{if(!l.length)continue;foi++;const e=l.some(x=>x.e);
    await self.registration.showNotification(tit,{{body:l.map(x=>x.t).join(', ')+(e?'. Toque para confirmar o valor.':''),icon:'icon-192.png',badge:'badge.png',tag:'venc-'+hj+'-'+i,lang:'pt-BR'}});
    for(const x of l)E[p+x.k]=x.d}}
  for(const x of L)if(x.l&&x.d===hj&&!E['l'+x.k]){{foi++;await self.registration.showNotification(x.n||'Lembrete',{{body:x.t,icon:'icon-192.png',badge:'badge.png',tag:'lem-'+x.k,data:{{abre:x.v}},lang:'pt-BR'}});E['l'+x.k]=x.d}}
  for(const k in E)if(E[k]<dia(-10))delete E[k];await poe('./__enviados',E);return foi}}
self.addEventListener('periodicsync',e=>{{if(e.tag==='vencimentos')e.waitUntil(avisa())}});
// Envio diário: chega vazio, só para acordar. O navegador exige mostrar algo a cada envio; sem conta para avisar, sai um aviso sem som.
self.addEventListener('push',e=>e.waitUntil((async()=>{{
  if(!await caches.has(AV)||Notification.permission!=='granted')return;
  const foi=await avisa().catch(()=>0);await(await caches.open(AV)).put('./__envio',new Response(JSON.stringify(Date.now())));
  if(!foi)await self.registration.showNotification('Nada novo hoje',{{body:'Nenhum aviso novo de vencimento.',icon:'icon-192.png',badge:'badge.png',tag:'dia',silent:true,lang:'pt-BR'}})}})()));
self.addEventListener('notificationclick',e=>{{e.notification.close();const v=e.notification.data?.abre;e.waitUntil(self.clients.matchAll({{type:'window'}}).then(l=>{{if(!l[0])return self.clients.openWindow(v?'./?abre='+v:'./');if(v)l[0].postMessage({{abre:v}});return l[0].focus()}}))}});
''')
print('ok',v,{f:os.path.getsize('docs/'+f)//1024 for f in F})

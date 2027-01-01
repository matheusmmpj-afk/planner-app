# Monta o FinvistoTeste em site/. Rode de dentro desta pasta. O Finvisto de verdade é o build.py da raiz.
import re,subprocess,json,shutil,hashlib,os
s=open('src/planner.html',encoding='utf8').read()
assert s.count('/*TELAS*/')==1;s=s.replace('/*TELAS*/',open('src/telas.js',encoding='utf8').read().replace('/*MARCAS*/',open('src/marcas.js',encoding='utf8').read())).replace('</style>',open('src/telas.css',encoding='utf8').read()+'</style>')
def sub(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)
s=re.sub(r'<meta name="claude:search"[^>]*>\n','',s);s=re.sub(r'<link rel="preconnect"[^>]*>\n<link rel="stylesheet"[^>]*>\n','',s)
sub("matchMedia('(pointer:coarse)').matches;\nlet modoFs","matchMedia('(pointer:coarse)').matches&&!matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches;\nlet modoFs")
sub('data-v="cartoes"\')}</div></section>`}','data-v="cartoes"\')}</div></section>`+(window.contaNuvem?.()||\'\')}')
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
assert 'claude.ai' not in s and s.count('<style')==1 and s.count('<script')==1
os.makedirs('site',exist_ok=True)
W=lambda n,t:open('site/'+n,'w',encoding='utf8').write(t)
W('app.css',cores(css[1])+open('src/extra.css',encoding='utf8').read());W('app.js',js[1])
W('local.js',open('src/local.js',encoding='utf8').read());W('exemplos.js',open('src/exemplos.js',encoding='utf8').read())
shutil.copy('../node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2','site/geist.woff2')
shutil.copy('src/antes.js','site/antes.js') # os leitores de PDF e de imagem vêm de docs/ na hora de enviar
csp="default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; manifest-src 'self'; worker-src 'self'; connect-src 'self' https://raw.githubusercontent.com/matheusmmpj-afk/planner-app/; base-uri 'none'; form-action 'none'"
W('index.html',f'''<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<title>FinvistoTeste</title>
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
<script src="exemplos.js" defer></script>
<script src="local.js" defer></script>
<script src="app.js" defer></script>
</head>
<body>
<div id="abre" role="status" aria-label="Abrindo o FinvistoTeste"><svg viewBox="0 0 100 100" aria-hidden="true"><path pathLength="100" d="M13 58C36 54 58 38 57 20C56 7 43 9 40 26C36 48 36 64 32 82C29 95 17 92 21 79C25 65 38 56 48 57C56 58 57 68 61 78C67 61 76 47 90 35" fill="none" stroke="currentColor" stroke-width="8.6" stroke-linecap="round" stroke-linejoin="round"/></svg><b aria-hidden="true">FinvistoTeste</b></div>
<div id="net" role="status" hidden></div>
<div id="nova" role="status" hidden><span><b>Nova versão</b><small>Seus dados não mudam.</small></span><button type="button" data-v="depois">Depois</button><button type="button" class="ja" data-v="ja">Atualizar</button></div>
<div id="entra" hidden></div>{body}</body>
</html>
''')
# atalhos ao segurar o dedo no ícone; quem abre é abreJa, em planner.html
ATALHOS=[('novo','Novo lançamento'),('voz','Falar um gasto'),('importar','Importar fatura')]
W('manifest.webmanifest',json.dumps({"id":"./","name":"FinvistoTeste","short_name":"FinvistoTeste","description":"Contas, cartões e metas em um só lugar","lang":"pt-BR","start_url":"./","scope":"./","display":"standalone","background_color":"#0a0a0c","theme_color":"#0a0a0c","icons":[{"src":"icon-192.png","sizes":"192x192","type":"image/png"},{"src":"icon-512.png","sizes":"512x512","type":"image/png"},{"src":"icon-mask.png","sizes":"512x512","type":"image/png","purpose":"maskable"}],"shortcuts":[{"name":n,"short_name":n,"url":"./?abre="+v,"icons":[{"src":f"at-{v}.png","sizes":"192x192","type":"image/png","purpose":p}for p in("any","maskable")]}for v,n in ATALHOS]},indent=1))
for n in('icon-192','icon-512','icon-mask','badge','at-novo','at-voz','at-importar'):shutil.copy(f'src/{n}.png',f'site/{n}.png')
F=['index.html','antes.js','app.css','app.js','exemplos.js','local.js','geist.woff2','manifest.webmanifest','icon-192.png','icon-512.png']
v=hashlib.sha256(b''.join(open('site/'+f,'rb').read() for f in F)).hexdigest()[:10]
W('sw.js',f'''// Guarda os arquivos do planner no aparelho, para abrir rápido e sem internet. Os valores não passam por aqui; só nome e dia das contas, se os avisos estiverem ligados.
const V='teste-{v}',F={json.dumps(['./']+F[1:])};
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(u=>new Request(u,{{cache:'reload'}}))))));
self.addEventListener('message',e=>{{if(e.data==='atualiza')self.skipWaiting()}});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('teste-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith(caches.open(V).then(c=>c.match(e.request.mode==='navigate'?'./':e.request,{{ignoreSearch:true}})).then(r=>r||fetch(e.request)))}});
''')
print('ok',v,{f:os.path.getsize('site/'+f)//1024 for f in F})

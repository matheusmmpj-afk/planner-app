// Publica a pasta docs em finvisto.web.app pela API do Firebase Hosting. Só manda o que mudou. TOKEN vem do GitHub Actions e dura pouco.
import{readFileSync,readdirSync}from'node:fs';import{gzipSync}from'node:zlib';import{createHash}from'node:crypto';import{fileURLToPath}from'node:url';
const SITE='finvisto',API=process.env.API||'https://firebasehosting.googleapis.com/v1beta1',DIR=fileURLToPath(new URL('../docs/',import.meta.url)),H={authorization:'Bearer '+process.env.TOKEN};
const pede=async(m,u,b)=>{const r=await fetch(u.startsWith('http')?u:API+'/'+u,{method:m,headers:b instanceof Buffer?{...H,'content-type':'application/octet-stream'}:{...H,'content-type':'application/json'},body:b instanceof Buffer?b:b&&JSON.stringify(b),signal:AbortSignal.timeout(60000)}),t=await r.text();if(!r.ok)throw Error(`${m} ${r.status}: ${t.slice(0,400)}`);return t&&!(b instanceof Buffer)?JSON.parse(t):null};
const files={},por={};for(const f of readdirSync(DIR,{recursive:true,withFileTypes:true})){if(!f.isFile()||f.name.startsWith('.'))continue;const c=(f.parentPath||f.path).replace(/\/?$/,'/')+f.name,z=gzipSync(readFileSync(c),{level:9}),h=createHash('sha256').update(z).digest('hex');files['/'+c.slice(DIR.length)]=h;por[h]=z}
const cab=(glob,h)=>({glob,headers:h}),v=await pede('POST',`sites/${SITE}/versions`,{config:{headers:[cab('**',{'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Referrer-Policy':'no-referrer'})]}});
const p=await pede('POST',v.name+':populateFiles',{files}),up=p.uploadRequiredHashes||[];
for(const h of up)await pede('POST',p.uploadUrl+'/'+h,por[h]);
await pede('PATCH',v.name+'?update_mask=status',{status:'FINALIZED'});await pede('POST',`sites/${SITE}/releases?versionName=${encodeURIComponent(v.name)}`);
console.log(`publicado: ${Object.keys(files).length} arquivos, ${up.length} enviados`);

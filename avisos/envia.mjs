// Acorda o app no celular uma vez por dia. Vai um toque vazio: nenhum dado de conta passa por aqui; o celular olha a própria lista.
// AVISOS é o código que o app gera em Ajustes. Fica só nos segredos do GitHub e nunca é impresso.
import{createPrivateKey,sign}from'node:crypto';
const sai=(m,n)=>{console.log(m);process.exit(n)},b=x=>Buffer.from(x).toString('base64url');
if(!process.env.AVISOS)sai('Sem o segredo AVISOS: nada a enviar.',process.env.MANUAL==='true'?1:0);
let c;try{c=JSON.parse(Buffer.from(process.env.AVISOS.trim(),'base64url').toString());new URL(c.e);if(!c.k?.d)throw 0}catch{sai('O segredo AVISOS está incompleto. Gere o código de novo no app e cole inteiro.',1)}
const pub=Buffer.concat([Buffer.from([4]),Buffer.from(c.k.x,'base64url'),Buffer.from(c.k.y,'base64url')]).toString('base64url');
const t=b(JSON.stringify({typ:'JWT',alg:'ES256'}))+'.'+b(JSON.stringify({aud:new URL(c.e).origin,exp:Math.floor(Date.now()/1000)+36000,sub:'mailto:avisos@example.com'}));
const s=sign('sha256',Buffer.from(t),{key:createPrivateKey({key:c.k,format:'jwk'}),dsaEncoding:'ieee-p1363'}).toString('base64url');
for(let i=0;i<3;i++){let r;try{r=await fetch(c.e,{method:'POST',headers:{TTL:'36000',Urgency:'high',Authorization:`vapid t=${t}.${s}, k=${pub}`},signal:AbortSignal.timeout(15000)})}catch{}
  if(r?.ok)sai('Enviado.',0);
  if(r&&r.status<500&&r.status!==429)sai(r.status===404||r.status===410?'O celular não aceita mais este código. Gere outro no app e troque o segredo AVISOS.':'O serviço de avisos recusou o envio: '+r.status,1);
  await new Promise(f=>setTimeout(f,+process.env.PAUSA||5000))}
sai('O serviço de avisos não respondeu.',1);

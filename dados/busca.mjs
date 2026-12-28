// Busca Selic, CDI, IPCA e poupança no Banco Central (séries do SGS) e grava em dados/indices.json, que o app lê. São dados públicos.
// Só regrava quando um valor muda ou a cada 6 dias, para não encher o histórico. Se uma série falhar, mantém o valor anterior dela.
import{readFileSync,writeFileSync}from'node:fs';
const F=new URL('./indices.json',import.meta.url),SER={selic:432,cdi:4389,ipca12:13522,ipca:433,poup:195},FX={selic:[0,60],cdi:[0,60],ipca12:[-10,60],ipca:[-5,20],poup:[0,3]};
let old={};try{old=JSON.parse(readFileSync(F,'utf8'))}catch{}
const pega=async n=>{for(let i=0;i<3;i++)try{
  const r=await fetch(`https://api.bcb.gov.br/dados/serie/bcdata.sgs.${n}/dados/ultimos/1?formato=json`,{headers:{accept:'application/json'},signal:AbortSignal.timeout(20000)});if(!r.ok)throw Error('HTTP '+r.status);return(await r.json())[0]}
  catch(e){console.log('série',n,'tentativa',i+1,e.message);await new Promise(r=>setTimeout(r,4000*(i+1)))}return null};
const hoje=new Date().toLocaleDateString('sv-SE',{timeZone:'America/Sao_Paulo'}),novo={...old},N=Object.keys(SER).length;let boas=0;
for(const[k,n]of Object.entries(SER)){const x=await pega(n),v=x?.valor===undefined||x.valor===''?NaN:+x.valor,[d,m,a]=(x?.data||'').split('/');
  if(!(v>=FX[k][0]&&v<=FX[k][1])||!a){console.log('série',n,'sem valor válido');continue}
  boas++;const ref=`${a}-${m}-${d}`;novo[k]={v,ref:old[k]?.v===v&&!/^ipca|poup/.test(k)?old[k].ref:ref}}
if(!boas){console.log('Nenhuma série respondeu.');process.exit(1)}
if(boas===N)novo.em=hoje;
// a da poupança (% ao mês) oscila um pouco todo dia: só conta como mudança a partir de 0,03 ponto
const mudou=Object.keys(SER).some(k=>k==='poup'?novo.poup&&!(Math.abs(novo.poup.v-old.poup?.v)<.03):JSON.stringify(old[k])!==JSON.stringify(novo[k])),velho=!old.em||(Date.parse(hoje)-Date.parse(old.em))/864e5>=6;
console.log(JSON.stringify(novo));if(mudou||velho&&boas===N){writeFileSync(F,JSON.stringify(novo)+'\n');console.log('gravado')}else console.log('sem mudança');

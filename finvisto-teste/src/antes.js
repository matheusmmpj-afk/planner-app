// Roda antes do primeiro desenho: ao recarregar, tira o logo de abertura e já entra no tema escolhido, sem piscar.
if(performance.getEntriesByType('navigation')[0]?.type==='reload'){
  const r=document.documentElement;r.classList.add('re');let l=false;
  try{const t=localStorage.getItem('theme');if(t==='dark'||t==='light')r.dataset.theme=t;l=t==='light'}catch{}
  document.querySelector('meta[name=theme-color]').content=l?'#f4f4f6':'#0a0a0c';
}

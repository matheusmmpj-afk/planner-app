// Vai direto a uma tela, pelo mesmo caminho de um toque em qualquer botão que leva até ela.
module.exports=(p,v)=>p.evaluate(v=>{const b=document.createElement('button');b.dataset.a='view';b.dataset.v=v;document.querySelector('#main').append(b);b.click();b.remove()},v);

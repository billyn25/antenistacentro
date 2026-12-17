(() => {
  const hoja=document.querySelector('#hoja-entrega');
  const imprimir=document.querySelector('#imprimir-hoja-entrega');
  if (!hoja || !imprimir || typeof window.print!=='function') return;
  const root=document.documentElement;
  const campos=[...hoja.querySelectorAll('[data-entrega]')];
  let solicitada=false;
  const preparar=()=>{
    for(const campo of campos){
      const valor=campo.nextElementSibling;
      const texto=campo.value.trim();
      valor.textContent=texto && campo.type==='date' ? texto.split('-').reverse().join('/') : texto;
    }
  };
  imprimir.hidden=false;
  imprimir.addEventListener('click',()=>{
    preparar();solicitada=true;root.classList.add('entrega-imprimiendo');
    try{window.print()}catch{solicitada=false;root.classList.remove('entrega-imprimiendo')}
  });
  window.addEventListener('beforeprint',()=>{if(solicitada)preparar()});
  window.addEventListener('afterprint',()=>{
    solicitada=false;root.classList.remove('entrega-imprimiendo');
  });
})();

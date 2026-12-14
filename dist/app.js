const form=document.querySelector('#brief');
const output=document.querySelector('#output');
const summary=document.querySelector('#summary');
const status=document.querySelector('#status');
const guidance={
 vivienda:'Antes de la visita: conviene saber si ese mismo canal falla en otra toma.',
 comunidad:'Antes de la visita: conviene anotar plantas o portales afectados y si pierden los mismos canales.',
 instalacion:'Antes de la visita: conviene indicar cuántas tomas hacen falta y qué instalación existe.'
};
for(const a of document.querySelectorAll('[data-zone],[data-service]'))a.addEventListener('click',()=>{
 if(a.dataset.zone)form.elements.zona.value=a.dataset.zone;
 if(a.dataset.service)form.elements.servicio.value=a.dataset.service;
});
form.addEventListener('submit',e=>{
 e.preventDefault();
 const d=new FormData(form),service=form.elements.servicio.selectedOptions[0].textContent;
 if(!d.get('pueblo').trim()){form.elements.pueblo.focus();return;}
 summary.value=[d.get('pueblo').trim()+' ('+d.get('zona')+') · '+service,d.get('detalle').trim(),guidance[d.get('servicio')]].filter(Boolean).join('\n');
 status.textContent='';output.hidden=false;summary.focus();
});
document.querySelector('#copy').addEventListener('click',async()=>{
 try{await navigator.clipboard.writeText(summary.value);status.textContent='Resumen copiado.';}catch{summary.select();status.textContent='Texto seleccionado para copiar.';}
});
form.hidden=false;

const startHash=location.hash.match(/^#consulta\?(.+)$/);
if(startHash){
 const params=new URLSearchParams(startHash[1]);
 const provinces={madrid:'Madrid',toledo:'Toledo',guadalajara:'Guadalajara'};
 const zone=params.get('zona'),place=params.get('lugar');
 if(Object.hasOwn(provinces,zone)){
  form.elements.zona.value=provinces[zone];
  if(place)form.elements.pueblo.value=place.slice(0,form.elements.pueblo.maxLength);
  history.replaceState(null,'','#consulta');
  document.querySelector('#consulta').scrollIntoView();
 }
}

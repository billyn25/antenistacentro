'use strict';
const form=document.querySelector('#brief');
const output=document.querySelector('#output');
const summary=document.querySelector('#summary');
const status=document.querySelector('#status');
const hint=document.querySelector('#hint');
const zoneNames={madrid:'Madrid',toledo:'Toledo',guadalajara:'Guadalajara'};
const guidance={
 antenas:'Canal de ejemplo y si falla una toma, varias o toda la comunidad.',
 porteros:'Di si falla la llamada, el audio, la imagen o la apertura, y a cuántas viviendas les pasa.',
 videoportero:'Indica cuántas puertas o viviendas hay y si existe un portero previo.',
 camaras:'Indica los accesos a cubrir y si hay corriente, internet y grabador.',
 alarmas:'Describe el inmueble y si quieres una alarma nueva o revisar un fallo.',
 otro:'Describe qué quieres resolver, sin incluir datos privados.'
};
function updateHint(){hint.textContent=guidance[form.elements.servicio.value]??'';}
function applyHash(){
 const match=location.hash.match(/^#consulta\?(.+)$/);
 if(!match)return;
 const params=new URLSearchParams(match[1]);
 if(params.get('tipo')==='comunidad') form.elements.tipo.value='comunidad';
 const zone=params.get('zona'),place=params.get('lugar'),service=params.get('servicio');
 if(Object.hasOwn(zoneNames,zone)){
  form.elements.zona.value=zone;
  if(place)form.elements.pueblo.value=place.slice(0,form.elements.pueblo.maxLength);
 }
 if(Object.hasOwn(guidance,service))form.elements.servicio.value=service;
 updateHint();
 history.replaceState(null,'','#consulta');
 document.querySelector('#consulta').scrollIntoView();
}
form.addEventListener('change',updateHint);
form.addEventListener('input',()=>{if(!output.hidden){output.hidden=true;status.textContent='';}});
form.addEventListener('submit',e=>{
 e.preventDefault();
 const d=new FormData(form),s=form.elements.servicio,t=form.elements.tipo,v=d.get('pueblo').trim();
 if(!v){form.elements.pueblo.focus();return;}
 summary.value=[v+' · '+zoneNames[d.get('zona')],s.selectedOptions[0].textContent,d.get('tipo')?t.selectedOptions[0].textContent:'',d.get('detalle').trim()].filter(Boolean).join('\n');
 status.textContent='';output.hidden=false;summary.focus();
});
document.querySelector('#copy').addEventListener('click',async()=>{
 try{await navigator.clipboard.writeText(summary.value);status.textContent='Resumen copiado.';}catch{summary.select();status.textContent='Texto seleccionado para copiar.';}
});
form.hidden=false;
applyHash();
window.addEventListener('hashchange',applyHash);

'use strict';
const form=document.querySelector('#brief');
const output=document.querySelector('#output');
const summary=document.querySelector('#summary');
const status=document.querySelector('#status');
const share=document.querySelector('#enviar-whatsapp');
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
function clearSummary(){output.hidden=true;summary.value='';status.textContent='';}
function applyHash(){
 const match=location.hash.match(/^#consulta\?(.+)$/);
 if(!match)return;
 const params=new URLSearchParams(match[1]);
 const zone=params.get('zona'),place=params.get('lugar'),service=params.get('servicio');
 if(Object.hasOwn(zoneNames,zone)){
  const nextPlace=place?.slice(0,form.elements.pueblo.maxLength)??'';
  if(form.elements.zona.value!==zone||(place&&form.elements.pueblo.value.trim()!==nextPlace)){
   form.elements.detalle.value='';
   form.elements.tipo.value='';
   form.elements.servicio.value='';
   form.elements.pueblo.value=nextPlace;
  }
  form.elements.zona.value=zone;
 }
 if(params.get('tipo')==='comunidad') form.elements.tipo.value='comunidad';
 if(Object.hasOwn(guidance,service))form.elements.servicio.value=service;
 clearSummary();
 updateHint();
 history.replaceState(null,'','#consulta');
 document.querySelector('#consulta').scrollIntoView();
}
form.addEventListener('change',()=>{clearSummary();updateHint();});
form.addEventListener('input',clearSummary);
form.addEventListener('submit',e=>{
 e.preventDefault();
 const d=new FormData(form),s=form.elements.servicio,t=form.elements.tipo,v=d.get('pueblo').trim();
 if(!v){form.elements.pueblo.focus();return;}
 summary.value=[v+' · '+zoneNames[d.get('zona')],s.selectedOptions[0].textContent,d.get('tipo')?t.selectedOptions[0].textContent:'',d.get('detalle').trim()].filter(Boolean).join('\n');
 status.textContent='';output.hidden=false;summary.focus();
});
document.querySelector('#copy').addEventListener('click',async()=>{
 const current=summary.value;
 if(output.hidden||!current)return;
 try{await navigator.clipboard.writeText(current);if(!output.hidden&&summary.value===current)status.textContent='Resumen copiado.';}
 catch{if(!output.hidden&&summary.value===current){summary.select();status.textContent='Texto seleccionado para copiar.';}}
});
share?.addEventListener('click',()=>{
 if(output.hidden||!summary.value)return;
 const url=new URL(share.dataset.destino);
 url.searchParams.set('text','Hola, os escribo desde Antenista Centro.\n'+summary.value);
 location.assign(url.href);
});
form.hidden=false;
applyHash();
window.addEventListener('hashchange',applyHash);

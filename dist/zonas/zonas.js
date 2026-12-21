'use strict';
const form=document.querySelector('#buscar-zona');
const box=document.querySelector('#lugar');
const area=document.querySelector('#provincia');
const list=document.querySelector('#lista-lugares');
const status=document.querySelector('#resultados-zona');
const more=document.querySelector('#mas-lugares');
const start=new URLSearchParams(location.search);
const provinces={madrid:'Madrid',toledo:'Toledo',guadalajara:'Guadalajara'};
const key=s=>s.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const articleFirst=s=>s.replace(/^(.+), (El|La|Los|Las)$/u,'$2 $1');
const aliases={'san blas canillejas':['san blas'],'puente de vallecas':['vallecas'],'villa de vallecas':['vallecas'],'yebes':['valdeluz'],'torremocha del campo':['torrecuadrada de los valles']};
let data,pending,run=0,filtered=[],visible=0;
const size=18;
function load(){
 if(data)return Promise.resolve(data);
 if(!pending)pending=fetch('/zonas/lugares.json',{credentials:'same-origin'}).then(r=>{if(!r.ok)throw Error('directorio');return r.json();}).then(r=>{data=r.entries;return data;}).catch(err=>{pending=null;throw err;});
 return pending;
}
function item([,name,province,level,parent,page]){
 const label=level==='municipio'?articleFirst(name):name;
 const li=document.createElement('li'),a=document.createElement('a'),title=document.createElement('strong'),hint=document.createElement('span');
 title.textContent=label;
 hint.textContent=level==='barrio'?parent+' · barrio de Madrid':level==='distrito'?'Madrid capital · distrito':provinces[province]+' · municipio';
 const place=level==='municipio'?label:level==='distrito'?'Madrid · '+label:'Madrid · '+label+' ('+parent+')';
 a.href=page&&page.url.startsWith('/zonas/')?page.url:'/#consulta?'+new URLSearchParams({zona:province,lugar:place});
 hint.textContent+=page?(page.editorial?' · guía local':' · ver ficha'):' · preparar consulta';
 a.append(title,hint);li.append(a);return li;
}
function showNext(focus=false){
 const next=filtered.slice(visible,visible+size).map(x=>item(x.r));
 list.append(...next);visible+=next.length;more.hidden=visible>=filtered.length;
 if(focus&&next.length)next[0].querySelector('a').focus();
 status.textContent=!filtered.length?'Sin coincidencias. Prueba otro nombre o cambia la provincia.':
 filtered.length===1?'1 resultado. Abre la localidad para ver sus opciones.':
 visible<filtered.length?`Mostrando ${visible} de ${filtered.length} resultados.`:`${filtered.length} resultados.`;
}
async function search(){
 const serial=++run,q=key(box.value),selected=area.value;
 list.replaceChildren();visible=0;filtered=[];more.hidden=true;
 if(q.length<2&&!selected){status.textContent='Escribe al menos dos letras o elige una provincia.';return;}
 if(!data)status.textContent='Abriendo el directorio…';
 let entries;
 try{entries=await load();}catch{if(serial===run)status.textContent='No se pudo cargar el directorio. Puedes abrir las fichas enlazadas en esta página.';return;}
 if(serial!==run)return;
 filtered=entries.map(r=>{
  const n=key(r[1]),p=key(r[4]??''),aa=[...(aliases[n]??[])];
  const normal=r[3]==='municipio'?key(articleFirst(r[1])):n;
  if(normal!==n)aa.push(normal);
  return {r,rank:!q?0:n===q||aa.includes(q)?0:n.startsWith(q)||aa.some(x=>x.startsWith(q))?1:n.includes(q)?2:p.includes(q)?3:9};
 }).filter(x=>x.rank<9&&(!selected||x.r[2]===selected))
 .sort((a,b)=>a.rank-b.rank||(b.r[5]?1:0)-(a.r[5]?1:0)||a.r[1].localeCompare(b.r[1],'es')||a.r[2].localeCompare(b.r[2],'es'));
 showNext();
}
form.hidden=false;
form.addEventListener('submit',e=>{e.preventDefault();search();});
box.addEventListener('input',search);
area.addEventListener('change',search);
more.addEventListener('click',()=>showNext(true));
const selected=start.get('provincia')??document.querySelector('[data-default-zone]')?.dataset.defaultZone;
if(Object.hasOwn(provinces,selected))area.value=selected;
if(start.has('lugar'))box.value=start.get('lugar').slice(0,95);
if(box.value||area.value)search();

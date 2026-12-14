'use strict';
const form=document.querySelector('#buscar-zona');
const box=document.querySelector('#lugar');
const area=document.querySelector('#provincia');
const list=document.querySelector('#lista-lugares');
const status=document.querySelector('#resultados-zona');
const start=new URLSearchParams(location.search);
const provinces={madrid:'Madrid',toledo:'Toledo',guadalajara:'Guadalajara'};
const key=s=>s.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const aliases={'san blas canillejas':'san blas','puente de vallecas':'vallecas','villa de vallecas':'vallecas'};
const localPages={'toledo:ocana':'toledo/ocana/','guadalajara:torija':'guadalajara/torija/','madrid:san blas canillejas':'madrid/san-blas-canillejas/'};
let data,pending,run=0;
function load(){
 if(data)return Promise.resolve(data);
 if(!pending)pending=fetch('lugares.json',{credentials:'omit'}).then(r=>{if(!r.ok)throw Error('directorio');return r.json();}).then(r=>{data=r.entries;return data;}).catch(err=>{pending=null;throw err;});
 return pending;
}
function item([,name,province,level,parent]){
 const li=document.createElement('li'), a=document.createElement('a'), title=document.createElement('strong'), hint=document.createElement('span');
 title.textContent=name;
 hint.textContent=level==='barrio'?parent+' · barrio de Madrid':level==='distrito'?'Madrid capital · distrito':provinces[province]+' · municipio';
 const place=level==='municipio'?name:level==='distrito'?'Madrid · '+name:'Madrid · '+name+' ('+parent+')';
 const page=Object.hasOwn(localPages,province+':'+key(name)) ? localPages[province+':'+key(name)] : null;
 a.href=page||('../#consulta?'+new URLSearchParams({zona:province,lugar:place}));
 if(page) hint.textContent += ' · ver ficha';
 a.append(title,hint);li.append(a);return li;
}
async function search(){
 const serial=++run, q=key(box.value), selected=area.value;
 list.replaceChildren();
 if(q.length<2&&!selected){status.textContent='Escribe al menos dos letras o elige una provincia.';return;}
 if(!data)status.textContent='Abriendo el directorio…';
 let entries;
 try{entries=await load();}catch {if(serial===run)status.textContent='No se pudo cargar el directorio. Puedes abrir las tres zonas más abajo.';return;}
 if(serial!==run)return;
 let filtered=entries.map(r=>{
  const n=key(r[1]), p=key(r[4]??'');
  const rank=!q?0:n===q||aliases[n]===q?0:n.startsWith(q)?1:n.includes(q)?2:p.includes(q)?3:9;
  return {r,rank};
 }).filter(x=>x.rank<9&&(!selected||x.r[2]===selected))
 .sort((a,b)=>a.rank-b.rank||a.r[1].localeCompare(b.r[1],'es')||a.r[2].localeCompare(b.r[2],'es'));
 const max=16;
 list.replaceChildren(...filtered.slice(0,max).map(x=>item(x.r)));
 status.textContent=filtered.length===0?'Sin coincidencias. Prueba otro nombre o cambia la provincia.':
 filtered.length===1?'1 coincidencia. Abre la localidad para ver sus opciones.':
 filtered.length>max?`Mostrando ${max} de ${filtered.length}. Escribe más letras para acotar.`:`${filtered.length} coincidencias. Elige tu localidad.`;
}
form.hidden=false;
form.addEventListener('submit',e=>{ e.preventDefault();search(); });
box.addEventListener('input',search);
area.addEventListener('change',search);
if(Object.hasOwn(provinces,start.get('provincia')))area.value=start.get('provincia');
if(start.has('lugar'))box.value=start.get('lugar').slice(0,70);
if(box.value||area.value)search();

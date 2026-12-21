import fs from 'node:fs';
import path from 'node:path';
import {geometry,municipalContext} from './municipios-centro.mjs';
import {amplificationCases} from './amplificacion-madrid.mjs';
const root=process.cwd();
const read=(file)=>JSON.parse(fs.readFileSync(path.join(root,file),'utf8'));
const local=read('content/localidades.json'), services=read('content/servicios.json'), dir=read('content/directorio.json');
const zones={madrid:{name:'Madrid',about:'Busca por municipio o distingue distrito y barrio dentro de Madrid capital.'},toledo:{name:'Toledo',about:'Fichas de antenas, porteros y alarmas en municipios de Toledo.'},guadalajara:{name:'Guadalajara',about:'Fichas de antenas, videoporteros, cámaras y alarmas en municipios de Guadalajara.'}};
const E=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const P=(z,slug)=>'/zonas/'+z+'/'+(slug?slug+'/':'');
const S=id=>'/servicios/'+services[id].slug+'/';
const link=(url,label,attr='')=>`<a href="${E(url)}"${attr?' '+attr:''}>${E(label)}</a>`;
const placeName=x=>x.kind==='distrito'?'Madrid · '+x.name:x.name;
const query=(x,service)=>'/#consulta'+(x||service?'?'+new URLSearchParams({...(x?{zona:x.p,lugar:placeName(x)}:{}),...(service?{servicio:service}:{})}):'');
const equipment=read('content/equipos.json');
const localAntennas=read('content/televes-local.json');
const antennaNote=x=>{
 const a=localAntennas.towns[x.slug]; if(!a)return '';
 const m=localAntennas.models[a.model];
 const diagrams={
  coax:['antena-ruta-coaxial.svg',640,164,'Antena activa, cable coaxial y fuente de alimentación'],
  signal:['tdt-recorrido-senal.svg',720,270,'Antena, cabecera y tomas de una instalación colectiva']
 };
 const d=diagrams[a.visual];
 return `<section class="local-antenna" id="antena-televes"><p class="eyebrow">MODELO DE ANTENA</p><h2>${E(a.heading)}</h2><p class="local-model">${E(m.label)} <span>Ref. ${E(m.ref)}</span></p><p>${E(a.body)}</p>${d?`<img src="/assets/${E(d[0])}" width="${d[1]}" height="${d[2]}" alt="${E(d[3])}" loading="lazy" decoding="async">`:''}<p>${link(m.url,'Ver la foto y ficha oficial de '+m.label+' →')}</p></section>`;
};

const picture=(x,attr='')=>`<img ${attr} src="/assets/equipo-${E(x.image)}.webp" width="900" height="600" alt="${E(x.alt)}" loading="lazy" decoding="async">`;
const brands=x=>`<ul class="equipment-brands" aria-label="Marcas">${x.brands.map(b=>`<li>${E(b)}</li>`).join('')}</ul>`;
const equipmentHome=()=>`<section class="band equipment-home" id="equipos-marcas"><div class="shell block"><div class="section-head"><p class="eyebrow">EQUIPOS Y MARCAS</p><h2>Qué montamos y qué reparamos</h2></div><div class="equipment-grid">${Object.values(equipment).map(x=>`<article class="equipment-card"><figure>${picture(x)}<figcaption>Foto de referencia</figcaption></figure><div class="equipment-body"><h3>${E(x.title)}</h3><p>${E(x.summary)}</p>${brands(x)}${link(x.href,'Ver equipos y compatibilidad →')}</div></article>`).join('')}</div></div></section>`;
const equipmentService=id=>{
 const x=equipment[id==='videoportero'?'porteros':id]; if(!x)return '';
 if(id==='videoportero')return `<section class="block compact equipment-service" id="equipos-del-servicio"><h2>Marcas y compatibilidad antes del montaje</h2>${brands(x)}<p>Al instalar un videoportero, verifica la placa, el número de entradas y si se conservarán monitores anteriores. En una comunidad conviene pedir una prueba con una vivienda antes de decidir el modelo para todas.</p>${link(x.href,'Ver el ejemplo de Tegui y BTicino')}</section>`;
 return `<section class="block compact equipment-service" id="equipos-del-servicio"><h2>${E(x.label)}: equipos y marcas</h2><figure>${picture(x)}<figcaption>Foto de referencia · ${E(x.photoCaption)}</figcaption></figure>${brands(x)}<h3>${E(x.example)}</h3><p>${E(x.details)}</p><p>${E(x.second)}</p><p class="equipment-source">${link(x.source[1],x.source[0]+' →')}</p></section>`;
};
const townEquipment={
 'orgaz':['antenas','Fotografía el conjunto desde el suelo y señala dónde queda la pieza suelta. No subas a leer la marca.'],
 'abanades':['antenas','Una vista del conjunto y un registro de cuándo se corta la TDT sirven más que una foto en la que solo se ve el televisor apagado.'],
 'coslada':['porteros','Con una foto frontal se distingue si el lector está separado del videoportero. No muestres el código del portal ni los datos de los vecinos.'],
 'pastrana':['porteros','Una foto de frente y otra lateral ayudan a ver el hueco y el espacio disponible. No desmontes el módulo para fotografiarlo.'],
 'san-blas-canillejas':['camaras','Fotografía la entrada del garaje desde dentro, sin vecinos ni matrículas, e indica si los faros apuntan directamente al objetivo.'],
 'cabanillas-del-campo':['camaras','Indica si necesitas ver la puerta, confirmar una maniobra o recuperar una grabación; son tres pruebas distintas en un acceso de carga.']
};
const townPicture=x=>{
 const item=townEquipment[x.slug];
 const antenna=localAntennas.towns[x.slug];
 const real=antenna?.photo?localAntennas.photos[antenna.photo]:null;
 if(!item&&!real)return '';
 const [id,note]=item??[];
 const eq=equipment[id];
 const photo=real?`<img src="/assets/${E(real.file)}" width="960" height="640" alt="${E(real.alt)}" loading="lazy" decoding="async"> <figcaption>${E(real.caption)}. <span class="photo-credit">${link(real.source,real.author)} · ${link('https://creativecommons.org/licenses/by-sa/4.0/','CC BY-SA 4.0')} · versión WebP.</span></figcaption>`:
  `${picture(eq)}<figcaption>Foto de referencia · ${E(eq.photoCaption)}</figcaption>`;
 return `<figure class="local-equipment${real?' local-televes-photo':''}"${real?' id="foto-antena"':''}>${photo}${note?`<details><summary>Qué foto o dato ayuda para este aviso</summary><p>${E(note)}</p>${link(eq.href,'Ver marcas y equipos relacionados')}</details>`:''}</figure>`;
};
const tipBank=read('content/consejos.json');
function tipBox(seed,ids){
 const list=tipBank.filter(t=>ids.includes(t[0]));
 if(list.length<2)return '';
 const open=[...String(seed)].reduce((h,ch)=>(Math.imul(h,31)+ch.codePointAt(0))>>>0,7)%list.length;
 const [,heading,body,url]=list[open];
 return `<section class="guide-tips" data-consejos="${E(ids.join(','))}" data-consejo-indice="${open}" aria-label="Consejos para tu consulta"><div class="guide-tips-head"><p class="eyebrow">Consejo de las guías</p><button class="guide-tips-next" type="button" data-otro-consejo hidden>Otro consejo</button></div><article aria-live="polite"><h3 data-consejo-titulo>${E(heading)}</h3><p data-consejo-texto>${E(body)}</p>${link(url,'Leer guía →','data-consejo-enlace')}</article><p class="fine" data-consejo-estado role="status" hidden></p></section>`;
}
const topics=(items)=>`<ul class="link-list">${items.map(x=>`<li>${link(P(x.p,x.slug),x.name)}<span>${E(x.topic)}</span></li>`).join('')}</ul>`;
const refs=(...sources)=>`<details class="refs"><summary>Fuentes y contexto</summary><ul>${sources.filter(Boolean).map(([l,u])=>`<li>${link(u,l)}</li>`).join('')}</ul></details>`;
const paths={
 antenna:'M4 21l6-11m0 0L5 5m5 5l5-5m-5 5v11m5-10a5 5 0 0 0 0-7m3 10a9 9 0 0 0 0-13',
 bell:'M18 8a6 6 0 0 0-12 0v6l-2 3h16l-2-3V8m-8 12a2 2 0 0 0 4 0',
 screen:'M3 4h18v13H3zM8 21h8m-4-4v4m-3-7l3-3 2 2 3-3',
 camera:'M4 6h12v12H4zM16 10l5-3v10l-5-3M7 9h3',
 shield:'M12 3l8 3v5c0 5-3 8-8 10-5-2-8-5-8-10V6l8-3zm-3 9l2 2 4-4',
 mark:'M3 19h18M5 16h14M7 13h10m-5 0V5m-4 3a5 5 0 0 1 8 0m-11-3a9 9 0 0 1 14 0'
};
const icon=id=>`<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[id]}"/></svg>`;
const phone='614 78 99 45', call='tel:+34614789945', whatsapp='https://wa.me/'+call.slice(5);
const coverage='Nos desplazamos a todos los pueblos de Madrid, Toledo y Guadalajara con cita previa.';
const contact=`<button hidden type="button" class="button float-contact" data-contact-open aria-haspopup="dialog" aria-controls="contacto-rapido">Contactar</button>
<dialog id="contacto-rapido" class="contact-sheet" aria-labelledby="contact-title">
 <div class="contact-inner"><form method="dialog"><button class="contact-close" aria-label="Cerrar contacto" autofocus>×</button></form>
 <h2 id="contact-title">Contactar con el técnico</h2><p>Madrid, Toledo y Guadalajara</p>
 <span class="contact-number">${E(phone)}</span>
 <div class="contact-actions">
  ${link(call,'Llamar','class="button"')}
  ${link(whatsapp,'WhatsApp','class="button secondary"')}
 </div>
 <p class="fine">${coverage}</p></div>
</dialog>`;
const brandMark='/assets/monograma-ac.svg?v=1';
function page({title,desc,body,tab='',script='',hero=false,vida=false,entrega=false}){
 return `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex,nofollow"><meta name="description" content="${E(desc)}"><meta name="theme-color" content="#202f40"><link rel="icon" type="image/svg+xml" href="${brandMark}"><title>${E(title)} | Antenista Centro</title><link rel="stylesheet" href="/style.css?v=centro-provincias-1">${vida?'<link rel="stylesheet" href="/vida-local.css?v=1">':''}${entrega?'<link rel="stylesheet" href="/comunidades/entrega.css?v=1"><script src="/comunidades/entrega.js?v=1" defer></script>':''}${hero?'<link rel="preload" as="image" href="/assets/tejado-centro.webp">':''}${script?`<script src="${E(script)}" defer></script>`:''}<script src="/contacto.js?v=1" defer></script>${body.includes('data-consejos')?'<script src="/consejos.js?v=2" defer></script>':''}</head>
<body><a class="skip" href="#contenido">Saltar al contenido</a><header class="site-header"><div class="shell head"><a class="brand" href="/"><img class="brand-symbol" src="${brandMark}" width="38" height="38" alt="">Antenista <strong>Centro</strong></a><nav aria-label="Principal">${link('/#servicios','Servicios',tab==='servicios'?'aria-current="true"':'')}${link('/zonas/','Pueblos y barrios',tab==='zonas'?'aria-current="true"':'')}${link('/comunidades/','Comunidades',tab==='comunidades'?'aria-current="page"':'')}${link('/#consulta','Consulta')}</nav></div></header>
<main id="contenido">${body}</main>
<footer id="contacto" class="site-footer"><div class="shell footer-centro">
 <div class="footer-contact"><a class="brand" href="/"><img class="brand-symbol" src="${brandMark}" width="36" height="36" alt="">Antenista <strong>Centro</strong></a>
 <p>Antenas, porteros automáticos y videoporteros.</p><p>${coverage}</p>
 ${link(call,phone,'class="foot-phone" aria-label="Llamar al 614 78 99 45"')}</div>
 <nav aria-label="Servicios en el pie"><h2>Servicios</h2><ul><li>${link(S('antenas'),'Antenas y TDT')}</li><li>${link(S('porteros'),'Reparación de porteros')}</li><li>${link(S('videoportero'),'Instalación de videoporteros')}</li><li>${link('/comunidades/','Comunidades de vecinos')}</li></ul></nav>
 <nav aria-label="Zonas en el pie"><h2>Zonas</h2><ul><li>${link(P('madrid'),'Madrid')}</li><li>${link(P('toledo'),'Toledo')}</li><li>${link(P('guadalajara'),'Guadalajara')}</li><li>${link('/zonas/','Buscar pueblo o barrio')}</li><li>${link('/privacidad/','Privacidad')}</li><li>${link('/privacidad/#cookies','Cookies')}</li></ul></nav>
 </div></footer>${contact}</body></html>\n`;
}
function put(url,html){
 const file=path.join(root,'dist',url.replace(/^\//,''),'index.html');
 fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,html);
}
const title=(label,h,desc)=>`<div class="intro"><p class="eyebrow">${E(label)}</p><h1>${E(h)}</h1><p class="lead">${E(desc)}</p></div>`;
const crumbs=(xs)=>`<nav aria-label="Ruta de navegación" class="crumb">${xs.map(([u,t])=>u?link(u,t):`<span aria-current="page">${E(t)}</span>`).join('<span aria-hidden="true">/</span>')}</nav>`;
const block=(items)=>items.map(([name,p])=>`<section class="text-step"><h3>${E(name)}</h3><p>${E(p)}</p></section>`).join('');
const tdtMadrid=read('content/tdt-madrid.json');
const madridDemarc=new Map();
for (const [id,label,uhf,list] of tdtMadrid.groups) {
 if (!/^TL[0-9]{2}M$/.test(id) || !Number.isInteger(uhf) || uhf<21 || uhf>48) throw new Error('Demarcación de TDT no válida: '+id);
 for (const slug of list.split(' ')) {
  const values=madridDemarc.get(slug)||[];
  if (values.some(x=>x[0]===id)) throw new Error('Municipio repetido en '+id+': '+slug);
  values.push([id,label,uhf]);
  madridDemarc.set(slug,values);
 }
}
const madridTx=new Map();
for (const item of tdtMadrid.network) for (const slug of item.slugs.split(' ')) {
 if (madridTx.has(slug)) throw new Error('Emisores duplicados en '+slug);
 madridTx.set(slug,item);
}
const madridTdtCard=x=>{
 if(x.p!=='madrid'||x.kind==='distrito')return '';
 const groups=madridDemarc.get(x.slug)||[], center=madridTx.get(x.slug);
 if(!groups.length&&!center)return '';
 return `<section class="tdt-town-note" id="tdt-local"><h2>TDT local en ${E(x.name)}</h2>${groups.length?`<p><strong>Televisión local planificada:</strong> ${groups.map(([id,label,uhf])=>link(P('madrid')+'#'+id,label+' · UHF '+uhf)).join(' · ')}. No confirma qué cadenas están emitiendo ni la recepción en tu toma.</p>`:''}${center?`<p><strong>${E(center.name)}.</strong> ${E(center.note)}</p><p>${link(tdtMadrid.regional,'Actuación documentada por la Comunidad de Madrid')}</p>`:''}<p>${link(P('madrid')+'#tdt-por-zonas','Cómo comprobar la recepción y ver las fuentes')}</p></section>`;
};
const madridTdtDirectory=()=>`<section class="tdt-directory block" id="tdt-por-zonas" aria-labelledby="tdt-directory-heading">
 <div class="section-head tdt-directory-head"><h2 id="tdt-directory-heading">Emisores y televisión local en Madrid</h2><p>Un repetidor es una instalación que emite señal. Una demarcación reúne municipios y un canal UHF para TV local, pero no identifica desde qué torre recibe cada edificio.</p></div>
 <div class="tdt-panels">
  <section class="tdt-panel" aria-labelledby="tdt-panel-centers"><header><h3 id="tdt-panel-centers">Emisores documentados</h3><p>Actuaciones publicadas por la Comunidad de Madrid.</p></header>
   <ul class="tdt-centers">${tdtMadrid.network.map(x=>`<li>${link(P('madrid',x.slugs.split(' ')[0])+'#tdt-local',x.name)}<span>${E(x.slugs.split(' ').map(slug=>madridMunicipalNames.get(slug)).join(', '))}</span></li>`).join('')}</ul>
  </section>
  <section class="tdt-panel" aria-labelledby="tdt-panel-districts"><header><h3 id="tdt-panel-districts">Canales UHF de TV local</h3><p>Abre una demarcación para ver los municipios que incluye.</p></header>
   <div class="tdt-districts">${tdtMadrid.groups.map(([id,label,uhf,list])=>`<details class="tdt-district" id="${E(id)}"><summary><span>${E(label)}</span><span class="tdt-uhf">UHF ${uhf}</span></summary><div class="tdt-district-body"><p>Referencia del plan: ${E(id)}</p><ul class="simple-list">${list.split(' ').map(slug=>`<li>${link(P('madrid',slug)+'#tdt-local',madridMunicipalNames.get(slug))}</li>`).join('')}</ul></div></details>`).join('')}</div>
  </section>
 </div>
 <div class="tdt-directory-notes"><p>El UHF no es el número del mando. Antes de reorientar la antena o poner un filtro, comprueba los canales que fallan y si el problema se repite en otra toma.</p><details class="refs"><summary>Fuentes oficiales y consulta de cobertura</summary><ul class="simple-list"><li>${link(tdtMadrid.plan,'Ministerio · demarcaciones de televisión local')}</li><li>${link(tdtMadrid.regional,'Comunidad de Madrid · actuaciones en la red TDT')}</li><li>${link(tdtMadrid.coverage,'Consulta oficial de cobertura por código postal')}</li></ul></details></div>
</section>`;
const incidentData=read('content/incidencias-tdt.json');
const tvIncident=x=>{
 const a=incidentData[x.p+'/'+x.slug]; if(!a)return '';
 const deadline=new Intl.DateTimeFormat('es-ES',{dateStyle:'long',timeZone:'UTC'}).format(new Date(a.end+'T00:00:00Z'));
 return `<section class="block compact" id="incidencias-tdt"><h2>${E(a.title)}</h2><p>${E(a.test)}</p><p>${E(a.scope)}</p>${a.check?`<p>${link(a.check[1],a.check[0])} · ${link('tel:+34900833999','Llega700: 900 833 999')}. Plazo del comunicado: <time datetime="${E(a.end)}">${E(deadline)}</time>.</p>`:''}<p>${link(query(x,'antenas'),'Preparar revisión de la instalación','class="button secondary"')}</p><details class="refs"><summary>Comunicado municipal · <time datetime="${E(a.end)}">${E(deadline)}</time></summary><p>${E(a.notice)}</p><p>${link(a.source[1],a.source[0])}</p></details></section>`;
};
const tdtChoices=x=>x.choices?`<section class="block compact" id="elige-averia"><h2>¿Qué necesitas revisar?</h2><nav class="community-jumps" aria-label="Opciones de antena">${x.choices.map(([id,label])=>link('#'+id,label)).join('')}</nav>${x.choices.map(([id,label,body])=>`<section class="local-choice" id="${E(id)}"><h3>${E(label)}</h3><p>${E(body)}</p></section>`).join('')}</section>`:'';
const speakerCase=x=>x.speakerCase?`<section class="coverage" id="${E(x.speakerCase[0])}"><h2>${E(x.speakerCase[1])}</h2><p>${E(x.speakerCase[2])}</p><p>${link(x.speakerCase[4],x.speakerCase[3])}</p></section>`:'';
const madridAmplification=()=>{
 const focus=[
  ['pinto','Desaparecen Telemadrid y laOtra','Si pasan de verse bien a faltar las dos juntas, apunta qué otros canales se siguen viendo en el edificio.'],
  ['ciempozuelos','No vuelve la TDT tras un apagón','Compara otra toma. Si la antena es colectiva, pregunta también a otro piso antes de revisar tu equipo.'],
  ['velilla-de-san-antonio','Solo se corta cuando llueve','Anota si se corta en más de una toma y si vuelve sola. No hace falta resintonizar para comprobarlo.']
 ];
 const focused=new Set(focus.map(([slug])=>slug));
 const items=focus.map(([slug,heading,tip])=>{
  const x=local.find(q=>q.p==='madrid'&&q.slug===slug);
  if(!x||!amplificationCases[slug])throw new Error('Falta la guía de Madrid: '+slug);
  return `<article class="local-guide-card"><p class="home-start-label">${E(x.name)}</p><h3>${E(heading)}</h3><p>${E(tip)}</p>${link(P('madrid',slug)+'#comprobar-amplificacion','Ver guía de '+x.name,'class="home-start-link"')}</article>`;
 }).join('');
 const others=Object.entries(amplificationCases).filter(([slug])=>!focused.has(slug)).map(([slug,[,heading]])=>{
  const x=local.find(q=>q.p==='madrid'&&q.slug===slug);
  if(!x)throw new Error('Falta la guía de amplificación: '+slug);
  return `<li>${link(P('madrid',slug)+'#comprobar-amplificacion',x.name)}<span>${E(heading)}</span></li>`;
 }).join('');
 return `<section class="block compact" id="amplificacion-madrid"><div class="section-head"><h2>¿La TDT necesita un amplificador o una reparación?</h2><p>Empieza por el síntoma. No conviene cambiar el amplificador sin saber dónde se degrada la señal.</p></div><div class="local-guide-grid">${items}</div><details class="vida-more"><summary>Otras cuatro guías de señal en Madrid</summary><ul class="link-list">${others}</ul></details><p>${link(S('antenas')+'#amplificacion-tdt','Comparar amplificadores de interior, mástil y cabeceras')}</p></section>`;
};
const localAmplification=x=>{const a=x.p==='madrid'&&amplificationCases[x.slug];return a?`<section class="local-context" id="comprobar-amplificacion"><h2>${E(a[1])}</h2><p>${E(a[2])}</p><p>${link(S('antenas')+'#'+a[0],'Guía: '+a[1].split(':')[0])}</p></section>`:'';};
const toledoIncidents=()=>`<section class="block compact" id="incidencias-y-servicios"><div class="section-head"><h2>Antenas en Toledo: qué problema tienes</h2><p>Elige por síntoma o por el trabajo que necesitas en casa o en la comunidad.</p></div><ul class="link-list">${[
 ['toledo','#elige-averia','Añadir una toma, recuperar la TDT o revisar la parabólica','Toledo capital'],
 ['sesena','#ejemplo-aviso-tdt','La imagen se corta en varias escaleras','Seseña'],
 ['consuegra','#incidencias-tdt','Se pixelan varios canales','Consuegra'],
 ['bargas','','Empeora la imagen al subir el amplificador','Bargas'],
 ['ugena','','El televisor falla al cambiar de habitación','Ugena'],
 ['illescas','#dos-accesos','Poner videoportero en una vivienda con dos accesos','Illescas']
 ].map(([slug,hash,label,town])=>`<li>${link(P('toledo',slug)+hash,label)}<span>${E(town)}</span></li>`).join('')}</ul></section>`;
const handoffSheet=x=>x.sheet?
 `<section class="coverage local-handoff" id="hoja-para-la-comunidad"><h2>${E(x.sheet.title)}</h2><p>${E(x.sheet.intro)}</p><dl>${x.sheet.rows.map(([heading,text])=>`<dt><strong>${E(heading)}</strong></dt><dd>${E(text)}</dd>`).join('')}</dl></section>`:'';
const opt=(values)=>values.map(([val,name])=>`<option value="${E(val)}">${E(name)}</option>`).join('');
const canonicalName=s=>s.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const ign=read('content/datos-municipales-ign.json');
const town=geometry(dir.entries,local,ign.datos);
const madridMunicipalNames=new Map(town.rows.filter(a=>a.p==='madrid').map(a=>[a.slug,a.name]));
for(const slug of new Set([...madridDemarc.keys(),...madridTx.keys()]))if(!madridMunicipalNames.has(slug))throw new Error('TDT: municipio no reconocido: '+slug);
// Stable recommendations. Share destinations, not guide copy, and avoid using
// the same first recommendation in the nearby municipalities shown on a card.
const tdtLinks=[
 ['entrada','Qué revisar si la tele dice «Sin señal»'],
 ['pixel','Qué hacer si la imagen se pixela'],
 ['canales','Por qué faltan unos canales y otros no'],
 ['intermitente','Cómo anotar los cortes intermitentes'],
 ['sintonizar-tdt','Cómo sintonizar la TDT paso a paso'],
 ['nuevos-canales-tdt','Cómo encontrar La Séptima y comprobar el UHD'],
 ['tv-autonomica',a=>a.p==='madrid'?'Telemadrid, laOtra y los canales locales':'CMM y la televisión local'],
 ['/comunidades/#tdt','Qué revisar si faltan canales en la comunidad'],
];
const guideSeed=s=>[...s].reduce((h,ch)=>Math.imul(h^ch.codePointAt(0),16777619)>>>0,2166136261);
// Keep promoted fichas in the recommendation roster so other towns do not reshuffle.
const rosterKeep=new Set(local.filter(x=>x.stableGuideRoster).map(x=>x.p+':'+x.slug));
const baseTowns=town.rows.filter(a=>!a.editorial || rosterKeep.has(a.p+':'+a.slug));
const tdtNeighbors=new Map(baseTowns.map(a=>[a.id,new Set()]));
for(const a of baseTowns) for(const {b} of a.near) if(tdtNeighbors.has(b.id)){
 tdtNeighbors.get(a.id).add(b.id);
 tdtNeighbors.get(b.id).add(a.id);
}
function distributeGuides(list){
const chosen=new Map(), usage=list.map(()=>0);
for(const a of [...baseTowns].sort((a,b)=>tdtNeighbors.get(b.id).size-tdtNeighbors.get(a.id).size||guideSeed(a.id)-guideSeed(b.id)||a.id.localeCompare(b.id))){
 const used=[...tdtNeighbors.get(a.id)].map(k=>chosen.get(k));
 const options=list.map((_,i)=>({i,duplicate:used.filter(x=>x===i).length,seed:guideSeed(a.id+':'+list[i][0])}));
 options.sort((a,b)=>a.duplicate-b.duplicate||usage[a.i]-usage[b.i]||a.seed-b.seed);
 const i=options[0].i;
 chosen.set(a.id,i);
 usage[i]++;
}
return chosen;
}
const portalLinks=[
 ['pantalla-sin-imagen','Pantalla azul o negra con llamada'],
 ['monitor-no-enciende','Qué comprobar si el monitor no enciende'],
 ['monitor-wifi','El monitor funciona, pero el móvil no avisa'],
 ['lector-rfid','El lector de llaveros no abre la puerta'],
 ['grupo-fonico','Cuándo revisar el grupo fónico de la placa'],
 ['llamada-y-apertura','Suena y se oye, pero la puerta no abre'],
 ['una-vivienda-o-portal','Qué mirar si solo un piso no recibe llamadas'],
];
const chosenTdt=distributeGuides(tdtLinks), chosenPortal=distributeGuides(portalLinks);
const guideFor=(a,id,list,chosen,attr)=>{
 const [target,label]=list[chosen.get(a.id)];
 return link(target.startsWith('/')?target:S(id)+'#'+target,typeof label==='function'?label(a):label,attr);
};
const tdtLink=a=>guideFor(a,'antenas',tdtLinks,chosenTdt,'data-guia-tdt');
const portalLink=a=>guideFor(a,'porteros',portalLinks,chosenPortal,'data-guia-portal');
const context=a=>municipalContext(a,{E,P,link,zones,source:ign.fuente});
const provinceList=(id,inDirectory=false)=>`<details class="refs province-list"${inDirectory?' name="municipios-por-provincia"':''}><summary>${inDirectory?zones[id].name+' ('+zones[id].municipios+' municipios)':'Ver los '+zones[id].municipios+' municipios con ficha'}</summary><ul>${town.rows.filter(a=>a.p===id).sort((a,b)=>a.name.localeCompare(b.name,'es')).map(a=>`<li>${link(P(id,a.slug),a.name)}</li>`).join('')}</ul></details>`;
const placesBy={};
for(const [id,value] of Object.entries(zones)){
 value.municipios=dir.entries.filter(e=>e[2]===id&&e[3]==='municipio').length;
 placesBy[id]=local.filter(x=>x.p===id);
}
const provinceCard=(scope,id,z,places)=>`<section class="home-province" aria-labelledby="${scope}-provincia-${id}"><header class="home-province-head"><h3 id="${scope}-provincia-${id}"><a href="${P(id)}"><span><small>Provincia</small>${E(z.name)}</span><span class="home-province-arrow" aria-hidden="true">→</span></a></h3><p>${z.municipios} municipios con ficha</p></header><div class="home-province-towns">${topics(places)}</div></section>`;
let home=fs.readFileSync('content/portada.html','utf8').replace('<!-- equipos-marcas -->',equipmentHome())+`<div class="shell tip-home">${tipBox('centro',['antenas','porteros','videoportero','comunidades'])}</div>`+`<section class="band"><div class="shell block"><div class="section-head"><h2>Pueblos y barrios</h2><p>${coverage}</p></div><div class="province-row home-provinces">${Object.entries(zones).map(([id,z])=>provinceCard('portada',id,z,[...placesBy[id]].sort((a,b)=>a.kind===b.kind?a.name.localeCompare(b.name,'es'):a.kind==='distrito'?1:-1))).join('')}</div><p><a class="quiet-link" href="/zonas/">Abrir el buscador completo →</a></p></div></section>
<section id="consulta" class="shell block"><div class="section-head"><h2>Prepara tu consulta</h2><p>Prepara un resumen de la avería para tenerlo a mano al pedir cita.</p></div><form id="brief" class="brief" hidden><div class="fields"><label>Provincia<select name="zona" required>${opt(Object.entries(zones).map(([k,v])=>[k,v.name]))}</select></label><label>Municipio, distrito o barrio<input name="pueblo" maxlength="95" placeholder="P. ej., Ocaña" required></label><label>Servicio<select name="servicio" required>${opt([['','Elige un servicio'],...Object.entries(services).map(([k,v])=>[k,v.name]),['otro','No lo tengo claro']])}</select></label><label>Tipo de lugar<select name="tipo">${opt([['','No indicado'],['vivienda','Vivienda'],['comunidad','Comunidad'],['local','Local o nave'],['finca','Finca']])}</select></label></div><label>¿Qué ocurre? <span class="fine">(opcional)</span><textarea name="detalle" rows="3" maxlength="600" placeholder="No incluyas contraseñas, códigos ni datos de otras personas."></textarea></label><p id="hint" class="form-hint" aria-live="polite"></p><button class="button" type="submit">Preparar resumen</button></form><noscript><p>Para preparar el resumen hace falta JavaScript. Puedes seguir leyendo las fichas y guías.</p></noscript><div id="output" class="brief result" hidden><label>Tu resumen<textarea id="summary" readonly rows="6"></textarea></label><p class="fine">Puedes revisar el resumen en WhatsApp antes de enviarlo.</p><div class="summary-actions"><button id="enviar-whatsapp" data-destino="${E(whatsapp)}" class="button" type="button">Abrir WhatsApp con el resumen</button>${link(call,'Llamar para pedir cita','class="button"')}<button id="copy" class="button secondary" type="button">Copiar resumen</button></div><p id="status" role="status"></p></div></section>`;
put('/',page({title:'Antenas y videoporteros en Madrid, Toledo y Guadalajara',desc:'Busca antenista por municipio. Orientación sobre TDT, instalación y reparación de porteros automáticos y videoporteros en Madrid, Toledo y Guadalajara.',body:home,vida:true,script:'/app.js?v=resumen-whatsapp-1'}));
const allInc='El buscador contiene 671 municipios y, en Madrid capital, sus 21 distritos y 131 barrios.';
const searchBlock=(id='')=>`<form id="buscar-zona" class="finder" hidden role="search"><label>Municipio, distrito o barrio<input type="search" id="lugar" placeholder="P. ej., Vallecas, Ocaña o Cabanillas" maxlength="95"></label><label>Provincia<select id="provincia">${opt([['','Todas'],...Object.entries(zones).map(([k,v])=>[k,v.name])])}</select></label><button type="submit" class="button">Buscar</button></form><p id="resultados-zona" class="fine" role="status"></p><ul id="lista-lugares" class="places" aria-label="Resultados"></ul><button type="button" id="mas-lugares" class="button secondary" hidden>Ver más localidades</button><noscript><p>Sin JavaScript, puedes abrir las fichas enlazadas por provincia.</p></noscript>`;
put('/zonas/',page({title:'Pueblos y barrios de Madrid, Toledo y Guadalajara',desc:'Busca tu municipio, distrito o barrio para consultar antenas, reparación de porteros automáticos e instalación de videoporteros.',tab:'zonas',script:'/zonas/zonas.js?v=articulos-1',body:`<div class="shell">${title('Directorio','Busca tu pueblo o barrio',allInc)}<p class="coverage">${coverage} «Guía local» señala una ficha con un caso explicado en detalle.</p>${searchBlock()}<section class="block directory-guides"><div class="section-head"><h2>Guías locales y fichas por provincia</h2></div><div class="province-row home-provinces">${Object.entries(zones).map(([id,z])=>provinceCard('directorio',id,z,placesBy[id])).join('')}</div><div class="directory-all"><h3>Todos los municipios por provincia</h3>${Object.keys(zones).map(id=>provinceList(id,true)).join('')}</div>${refs(['INE · relación de municipios 2026','https://www.ine.es/dyngs/INEbase/es/operacion.htm?c=Estadistica_C&cid=1254736177031&idp=1254734710990'],['Ayuntamiento de Madrid · barrios (CC BY 4.0)','https://datos.madrid.es/dataset/300496-0-barrios-madrid'],['Ayuntamiento de Madrid · distritos (CC BY 4.0)','https://datos.madrid.es/dataset/300497-0-distritos-municipales-madrid'])}</section></div>`}));
const madridSurGroup=[
 ['Televisión terrestre y satélite',['pinto','ciempozuelos','san-martin-de-la-vega','grinon','torrejon-de-velasco','casarrubuelos','batres']],
 ['Reparar el portero o el acceso',['parla','humanes-de-madrid','cubas-de-la-sagra','moraleja-de-enmedio']],
 ['Elegir o renovar un videoportero',['valdemoro','torrejon-de-la-calzada','serranillos-del-valle','navalcarnero']]
];
const madridNorthGroups=[
 ['Madrid Norte',['alcobendas','tres-cantos','colmenar-viejo','algete','san-agustin-del-guadalix']],
 ['Henares y entorno',['daganzo-de-arriba','cobena','paracuellos-de-jarama','meco','san-fernando-de-henares','velilla-de-san-antonio','mejorada-del-campo']]
];
const focusMadridSet=new Set([...madridSurGroup,...madridNorthGroups].flatMap(([,slugs])=>slugs));
const madridNorth=()=>`<section class="block compact madrid-north" id="madrid-norte-henares"><div class="section-head"><h2>Madrid Norte y corredor del Henares</h2><p>Guías para averías y encargos concretos en vivienda, portal y local.</p></div><div class="madrid-north-grid">${madridNorthGroups.map(([heading,slugs])=>`<div><h3>${E(heading)}</h3>${topics(slugs.map(slug=>local.find(x=>x.p==='madrid'&&x.slug===slug)))}</div>`).join('')}</div></section>`;
const madridOesteGroups=[["Señal, cable y alimentación",["valdemaqueda","robledo-de-chavela","santa-maria-de-la-alameda","zarzalejo","fresnedillas-de-la-oliva","navalagamella","villamanta"]],["Tomas, reparto y antenas colectivas",["colmenar-del-arroyo","chapineria","navas-del-rey","pelayos-de-la-presa","san-martin-de-valdeiglesias","villa-del-prado","valdemorillo","cenicientos","cadalso-de-los-vidrios"]],["Porteros y videoporteros",["aldea-del-fresno","rozas-de-puerto-real","quijorna","villamantilla","villanueva-de-perales"]]];
const madridOesteSet=new Set(madridOesteGroups.flatMap(([,slugs])=>slugs));
const madridOeste=()=>`<section class="block compact madrid-north" id="sierra-oeste"><div class="section-head"><h2>Sierra Oeste: guías de TDT y porteros</h2><p>Elige tu municipio y comprueba por dónde empezar antes de cambiar un equipo.</p></div><div class="madrid-north-grid">${madridOesteGroups.map(([heading,slugs])=>`<section><h3>${E(heading)}</h3>${topics(slugs.map(slug=>local.find(x=>x.p==='madrid'&&x.slug===slug)))}</section>`).join('')}</div></section>`;
const madridSierraNorteSlugs=new Set(['buitrago-del-lozoya','rascafria','venturada','puebla-de-la-sierra','puentes-viejas','patones','lozoyuela-navas-sieteiglesias', 'la-hiruela','torrelaguna','horcajuelo-de-la-sierra']);
const madridSierraNorte=()=>{
 const items=[...madridSierraNorteSlugs].map(slug=>{
  const x=local.find(q=>q.p==='madrid'&&q.slug===slug);
  if(!x||!x.localAnchor)throw new Error('Falta la guía de Sierra Norte: '+slug);
  return `<li>${link(P('madrid',slug)+'#'+x.localAnchor,x.name)}<span>${E(x.topic)}</span></li>`;
 }).join('');
 return `<section class="block compact madrid-north" id="sierra-norte"><div class="section-head"><h2>Sierra Norte: antenas, satélite y porteros</h2><p>Elige la localidad y el síntoma para saber qué revisar antes de pedir cita.</p></div><ul class="link-list">${items}</ul></section>`;
};
const madridServiceCards=()=>`<section class="block compact madrid-service-start" id="servicios-madrid"><div class="section-head"><h2>Qué hacemos en Madrid</h2><p>Atendemos viviendas y comunidades con cita previa. Empieza por el tipo de instalación o busca tu localidad.</p></div>
 <div class="madrid-service-grid">
 ${[
   ['antenas','Antenas y TDT','Canales que desaparecen, tomas nuevas, antenas colectivas y parabólicas.'],
   ['porteros','Reparar el portero','El portal no llama, no se oye o no abre desde la vivienda.'],
   ['videoportero','Instalar un videoportero','Pasa de audio a vídeo o prepara una instalación nueva. Revisamos antes si se puede conservar el cableado.']
 ].map(([id,title,copy])=>`<a class="madrid-service-card" href="${S(id)}"><strong>${E(title)}</strong><span>${E(copy)}</span></a>`).join('')}
 </div><div class="madrid-service-extra">${link(S('camaras'),'Cámaras y CCTV')}${link(S('alarmas'),'Alarmas')}${link(S('videoportero')+'#control-accesos','Control de accesos')}${link('/comunidades/','Comunidades de vecinos')}${link('#buscar-municipio','Buscar por pueblo o barrio')}</div>
 </section>`;
const madridCoverage=()=>`<section class="block compact province-all" id="cobertura-madrid"><div class="section-head"><h2>Cobertura en toda la Comunidad de Madrid</h2><p>Atendemos los 179 municipios y Madrid capital con cita previa. Indica si es una vivienda, una comunidad de vecinos o un local para concretar la revisión de la antena, el portero o el videoportero.</p></div><p>${link('#municipios','Ver los 179 municipios') } · ${link('#buscar-municipio','Buscar municipio, distrito o barrio')}</p><details class="refs province-list"><summary>Ver los 21 distritos de Madrid capital</summary><ul>${dir.entries.filter(a=>a[3]==='distrito').sort((a,b)=>a[1].localeCompare(b[1],'es')).map(a=>{const x=local.find(q=>q.p==='madrid'&&q.kind==='distrito'&&q.name===a[1]);return `<li>${link(x?P('madrid',x.slug):query({p:'madrid',kind:'distrito',name:a[1]}),a[1])}</li>`;}).join('')}</ul></details></section>`;
const madridSur=()=>`<section class="block compact" id="madrid-sur"><div class="section-head"><h2>Madrid Sur y Suroeste: guías por avería</h2><p>Elige tu municipio y consulta qué puedes comprobar antes de pedir cita.</p></div><div class="province-row">${madridSurGroup.map(([heading,slugs])=>`<div><h3>${E(heading)}</h3>${topics(slugs.map(slug=>local.find(x=>x.p==='madrid'&&x.slug===slug)))}</div>`).join('')}</div></section>`;
for(const [id,z] of Object.entries(zones)){
 put(P(id),page({title:id==='madrid'?'Antenista en Madrid: antenas, porteros y videoporteros':'Antenas, porteros y videoporteros en '+z.name,desc:id==='madrid'?'Instalación y reparación de antenas TDT, porteros automáticos y videoporteros en los 179 municipios de Madrid y en los 21 distritos de la capital. Visitas con cita previa.':z.about,tab:'zonas',vida:id==='madrid',script:'/zonas/zonas.js?v=articulos-1',body:`<div class="shell" data-default-zone="${id}">${crumbs([['/zonas/','Pueblos y barrios'],['',z.name]])}${title('Provincia',id==='madrid'?'Antenista en Madrid: antenas, porteros y videoporteros':'Antenas, porteros y videoporteros en '+z.name,'Nos desplazamos a todos los municipios de '+z.name+' con cita previa.')}<nav class="community-jumps province-jumps" aria-label="En esta provincia">${id==='madrid'?'<a href="#servicios-madrid">Servicios</a><a href="#cobertura-madrid">Cobertura</a><a href="#madrid-norte-henares">Norte y Henares</a><a href="#madrid-sur">Sur y Suroeste</a><a href="#tdt-por-zonas">Emisores y TV local</a><a href="#amplificacion-madrid">Amplificación TDT</a><a href="#sierra-norte">Sierra Norte</a><a href="#sierra-oeste">Sierra Oeste</a>':''}<a href="#guias-locales">Guías destacadas</a><a href="#municipios">Todos los municipios</a><a href="#buscar-municipio">Buscar localidad</a></nav>${id==='toledo'?toledoIncidents():id==='madrid'?madridServiceCards()+madridCoverage()+madridAmplification()+madridSierraNorte()+madridNorth()+madridSur()+madridOeste()+madridTdtDirectory():''}<section class="block compact province-guides" id="guias-locales"><div class="section-head"><h2>${id==='madrid'?'Más guías de Madrid':'Guías locales destacadas'}</h2></div>${topics(id==='madrid'?placesBy[id].filter(x=>!focusMadridSet.has(x.slug)&&!madridOesteSet.has(x.slug)&&!madridSierraNorteSlugs.has(x.slug)):placesBy[id])}</section><section class="block compact directory-all province-all" id="municipios"><h2>Municipios de ${E(z.name)}</h2>${provinceList(id)}</section><section class="block compact province-find" id="buscar-municipio"><div class="section-head"><h2>Buscar por nombre${id==='madrid'?' o barrio':''}</h2><p>${z.municipios} municipios${id==='madrid'?', además de distritos y barrios de la capital':''}.</p></div>${searchBlock()}</section></div>`}));
}
for(const [id,s] of Object.entries(services)){
 const related=local.filter(x=>x.services.includes(id));
 put(S(id),page({title:s.h,desc:s.desc,tab:'servicios',body:`<div class="shell">${crumbs([['/#servicios','Servicios'],['',s.name]])}${title('Servicio',s.h,s.lead)}<div class="article-grid"><article><h2>Qué revisar primero</h2>${id==='porteros'?fs.readFileSync('content/porteros-sintomas.html','utf8'):block(s.blocks)}${id==='antenas'?fs.readFileSync('content/tdt-sintomas.html','utf8')+fs.readFileSync('content/tdt-amplificacion.html','utf8'):''}${id==='videoportero'?'<section class="text-step" id="control-accesos"><h3>Placas con lector RFID: conservar los llaveros</h3><p>Identifica si el lector está integrado en la placa o conectado a una central independiente. Pide probar una muestra de los llaveros antes de aceptar el presupuesto y acordad quién se encargará de altas y bajas. Dos llaveros de la misma forma pueden usar tecnologías distintas.</p></section><section class="text-step" id="elegir-monitor-wifi"><h3>Antes de instalar un monitor Wi‑Fi</h3><p>Comprueba si el modelo es compatible con la placa y el cableado, si hay cobertura donde irá el monitor y si la conexión depende del Wi‑Fi de la vivienda o del sistema del edificio. En la entrega, probad una llamada en el monitor y otra al móvil con la pantalla bloqueada.</p></section>':''}${equipmentService(id)}${s.links.length?`<details class="refs"><summary>Más información</summary><ul>${s.links.map(([l,u])=>`<li>${link(u,l)}</li>`).join('')}</ul></details>`:''}</article><aside class="brief side"><h2>Prepara el aviso</h2><p>${E(s.tip)}</p><p class="fine">La consulta no se envía ni confirma una cita.</p>${link(query(null,id),'Preparar consulta','class="button"')}</aside></div><section class="block compact"><h2>Fichas locales relacionadas</h2>${topics(related)}<p>${link('/zonas/','Buscar otra localidad →')}</p></section></div>`}));
}
for(const x of local){
 const related=placesBy[x.p].filter(y=>x!==y&&y.services.some(s=>x.services.includes(s))).slice(0,3);
 put(P(x.p,x.slug),page({title:x.h,desc:x.desc,tab:'zonas',body:`<div class="shell">${crumbs([['/zonas/','Pueblos y barrios'],[P(x.p),zones[x.p].name],['',x.name]])}${title(x.kind==='distrito'?'Distrito de Madrid':'Municipio de '+zones[x.p].name,x.h,x.lead)}<div class="article-grid"><article><section class="local-context"${x.localAnchor?` id="${E(x.localAnchor)}"`:''}><h2>Qué cambia en esta zona</h2><p>${E(x.local)}</p></section>${tdtChoices(x)}${speakerCase(x)}${tvIncident(x)}${localAntennas.towns[x.slug]?.photo?townPicture(x):''}<h2>Qué revisar según tu caso</h2>${block(x.tips)}${localAmplification(x)}${handoffSheet(x)}${x.decision?`<section class="coverage"><h2>${E(x.decision[0])}</h2><p>${E(x.decision[1])}</p></section>`:''}${x.tdtGuide?`<p>${link(S('antenas')+'#'+x.tdtGuide[1],x.tdtGuide[0])}</p>`:''}${x.portalGuide?`<p>${link(S('porteros')+'#'+x.portalGuide[1],x.portalGuide[0])}</p>`:''}${x.communityGuide?`<p>${link('/comunidades/#'+x.communityGuide[0],x.communityGuide[1])}</p>`:''}${!localAntennas.towns[x.slug]?.photo?townPicture(x):''}${antennaNote(x)}${refs(x.source,x.extra)}</article><aside class="brief side"><p class="eyebrow">Visitas con cita previa</p><h2>Prepara la consulta</h2><p>${E(x.ask)}</p><ul class="simple-list">${x.services.map(id=>`<li>${link(query(x,id),services[id].name)}</li>`).join('')}</ul><p class="fine">${link(call,'Llamar para pedir cita')}</p></aside></div><section class="block compact"><h2>Guías sobre el servicio</h2><ul class="simple-list">${x.services.map(id=>`<li>${link(S(id),services[id].name)}</li>`).join('')}</ul>${x.districtLinks?`<h2>Guías por distrito de Madrid capital</h2><ul class="simple-list">${x.districtLinks.map(([slug,label])=>`<li>${link(P('madrid',slug),label)}</li>`).join('')}</ul>`:''}${x.kind==='distrito'&&related.length?`<h2>También en ${zones[x.p].name}</h2>${topics(related)}`:''}</section>${madridTdtCard(x)}${context(x.kind!=='distrito'?town.byKey.get(x.p+':'+canonicalName(x.name)):null)}${tipBox(x.slug,[...x.services,'comunidades'])}</div>`}));
}
for(const a of town.rows.filter(a=>!a.editorial)){
 const z=zones[a.p].name, route=P(a.p,a.slug);
 const h='Antenas y videoporteros en '+a.name;
 const group=[['antenas','TDT y antenas'],['porteros','Reparar el portero'],['videoportero','Instalar un videoportero']];
 const localTitle=`<div class="intro"><p class="eyebrow">${E(z)} · ficha municipal</p><h1>${E(h)}</h1><p class="lead">Localiza ${E(a.name)}, consulta sus pueblos cercanos y prepara un resumen de lo que falla en tu antena, portero automático o videoportero. Nos desplazamos a ${E(a.name)} con cita previa.</p></div>`;
 put(route,page({title:h,desc:'Ficha de '+a.name+' ('+z+'): pueblos cercanos y cómo preparar una consulta de TDT, portero automático o videoportero.',tab:'zonas',body:`<div class="shell">${crumbs([['/zonas/','Pueblos y barrios'],[P(a.p),z],['',a.name]])}${localTitle}${tvIncident(a)}${madridTdtCard(a)}${context(a)}<section class="block compact"><h2>Prepara el aviso según lo que necesitas</h2><div class="town-service-lines">${group.map(([id,label])=>`<section><h3>${E(label)}</h3><p>${id==='antenas'?tdtLink(a):id==='porteros'?portalLink(a):link(S(id),'Abrir guía')} · ${link(query(a,id),'Preparar resumen en '+a.name)}</p></section>`).join('')}</div><p>${link('/comunidades/','Guía para comunidades de vecinos')}</p></section>${tipBox(a.id,['antenas','porteros','videoportero','comunidades'])}</div>`}));
}
put('/aprovechar-instalacion/',page({title:'Cómo saber si puedes aprovechar tu instalación de TV',desc:'Qué comprobar al recuperar TDT, añadir una toma o reformar la instalación antes de empezar de cero.',tab:'servicios',body:`<div class="shell">${crumbs([[S('antenas'),'Antenas y TDT'],['','Aprovechar la instalación']])}${title('Guía de antenas','¿Se puede aprovechar mi instalación de TV?','Antes de desmontar cable o comprar amplificación, deja claro qué tiene que conseguir la instalación nueva y en qué puntos falla la actual.')}<div class="article-grid"><article><h2>Tres casos distintos</h2>${block([['Añadir una toma','Anota el lugar de la nueva toma y qué registro se puede abrir. Mide o pide medir en una toma existente antes de añadir una derivación; así tendrás una referencia para la entrega.'],['Recuperar canales','Apunta cuáles conservas y cuáles faltan. Si una vivienda falla y otra no, conviene comprobar los ramales antes de decidir que la antena de cubierta es la causa.'],['Reformar toda la vivienda','Pide un croquis de las canalizaciones que se conservan y qué tomas se van a comprobar al final. Que un tubo exista no significa que esté libre ni que sirva para cualquier recorrido.']])}</article><aside class="brief side"><h2>Resume tu caso</h2><p>Indica el tipo de actuación y cuántos puntos de TV necesitas.</p>${link(query(null,'antenas'),'Preparar consulta','class="button"')}</aside></div></div>`}));
const hojaEntrega=()=>{
 const tests=['Llamada','Audio','Imagen','Apertura'];
 const opts='<option value="">Sin probar</option><option>Correcto</option><option>Falla</option><option>No aplica</option>';
 const rows=Array.from({length:4},(_,i)=>`<div class="entrega-row" role="group" aria-label="Punto de prueba ${i+1}"><label><span>Entrada ${i+1}</span><input type="text" maxlength="38" autocomplete="off" data-entrega><span class="entrega-valor"></span></label>${tests.map((test)=>`<label><span>${test}</span><select data-entrega>${opts}</select><span class="entrega-valor" data-blank="—"></span></label>`).join('')}</div>`).join('');
 return fs.readFileSync('content/hoja-entrega.html','utf8').replace('<!-- filas-entrega -->',rows);
};
put('/comunidades/',page({title:'Antenas colectivas y porteros para comunidades de vecinos',desc:'Guía para comunidades y administradores: cómo preparar avisos de antena colectiva, reparar o renovar el videoportero y comparar presupuestos.',tab:'comunidades',entrega:true,body:fs.readFileSync('content/comunidades.html','utf8').replace('<!-- hoja-entrega -->',hojaEntrega())}));

put('/privacidad/',page({
 title:'Privacidad y cookies',
 desc:'Quién es el responsable de Antenista Centro y cómo funcionan la privacidad y las cookies en esta web.',
 body:`<div class="shell">${crumbs([['/','Inicio'],['','Privacidad y cookies']])}${title('Información de la web','Privacidad y cookies','Responsable: Roberto Fuentes González.') }
 <article class="block compact">
 <h2 id="privacidad">Privacidad</h2>
 <p>El buscador y el preparador de consultas funcionan en tu navegador. Lo que escribes no se envía desde la web. Si copias el resumen, queda en el portapapeles de tu dispositivo.</p>
 <p>Si llamas o nos escribes por WhatsApp, usamos el número y la información que nos facilites para responder a tu consulta y, si lo pides, organizar la visita. La base es atender tu solicitud antes de contratar o gestionar el servicio contratado. Los datos se conservan según lo que requiera la consulta o el servicio y los plazos legales que correspondan.</p>
 <p>La web se aloja en Netlify. Como parte del servicio de alojamiento, Netlify procesa información de conexión, como la dirección IP. Puedes consultar su ${link('https://www.netlify.com/privacy/','política de privacidad')}.</p>
 <p>Para ejercer tus derechos de acceso, rectificación, supresión, oposición, limitación o portabilidad, cuando procedan, puedes contactar con Roberto Fuentes González en el ${link(call,phone)}. También puedes presentar una reclamación ante la ${link('https://www.aepd.es/','Agencia Española de Protección de Datos')}.</p>
 <p>Al pulsar WhatsApp se abre ese servicio. La web no envía ningún mensaje: tú decides qué compartir desde WhatsApp.</p>
 <h2 id="cookies">Cookies</h2>
 <p>Esta web no instala cookies ni usa almacenamiento del navegador para analizar visitas o mostrar publicidad. Si abres un enlace a otra web, se aplican las políticas de esa web.</p>
 </article></div>`
}));

const m=new Map(local.map(x=>[x.p+':'+canonicalName(x.name),{url:P(x.p,x.slug),topic:x.topic}]));
const found=new Set();
dir.entries.forEach(row=>{
 const a=town.byId.get(row[0]);
 const k=row[3]==='municipio'&&a?a.k:row[2]+':'+canonicalName(row[1]);
 const page=m.get(k);
 if(page&&(row[3]==='municipio'||row[3]==='distrito')){row.push({...page,editorial:true});found.add(k);}
 else if(row[3]==='municipio'&&a){row.push({url:P(a.p,a.slug),topic:'ficha municipal',editorial:false});}
});
if(found.size!==m.size)throw new Error('Fichas sin entrada en el directorio: '+[...m.keys()].filter(k=>!found.has(k)));
fs.writeFileSync('dist/zonas/lugares.json',JSON.stringify(dir)+'\n');
fs.writeFileSync('dist/consejos.json',JSON.stringify(tipBank)+'\n');
console.log(JSON.stringify({total:dir.entries.length,fichas:Object.fromEntries(Object.entries(placesBy).map(([k,v])=>[k,v.length]))}));

const key=s=>s.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const orderName=s=>s.replace(/^(.+), (El|La|Los|Las)$/u,'$2 $1');
const rad=Math.PI/180, km=v=>new Intl.NumberFormat('es-ES',{maximumFractionDigits:v<10?1:0}).format(v);
function distance(a,b){
 const dlat=(b.lat-a.lat)*rad,dlon=(b.lon-a.lon)*rad;
 const h=Math.sin(dlat/2)**2+Math.cos(a.lat*rad)*Math.cos(b.lat*rad)*Math.sin(dlon/2)**2;
 return 12742*Math.asin(Math.min(1,Math.sqrt(h)));
}
export function geometry(entries,editorial,data){
 const municipal=entries.filter(x=>x[3]==='municipio');
 const ed=new Map(editorial.map(x=>[x.p+':'+key(x.name),x]));
 const keys=new Set();
 const rows=municipal.map(([id,n,p])=>{
  const name=orderName(n), k=p+':'+key(name), x=ed.get(k);
  if(!data[id]||keys.has(k))throw Error('Datos municipales incompletos o repetidos: '+id);
  keys.add(k);
  const [capital,lat,lon]=data[id]; return {id,p,name,k,capital,lat,lon,slug:x?.slug??key(name).replaceAll(' ','-'),editorial:!!x};
 });
 const byKey=new Map(rows.map(x=>[x.k,x])), byId=new Map(rows.map(x=>[x.id,x]));
 if(new Set(rows.map(x=>x.p+'/'+x.slug)).size!==rows.length)throw Error('Rutas municipales repetidas');
 for(const a of rows) a.near=rows.filter(b=>b!==a).map(b=>({b,d:distance(a,b)})).sort((x,y)=>x.d-y.d||x.b.id.localeCompare(y.b.id)).slice(0,4);
 return {rows,byKey,byId};
}
export function municipalContext(a,{E,P,link,zones,source}){
 if(!a)return '';
 const points=[a,...a.near.map(n=>n.b)];
 const xs=points.map(b=>(b.lon-a.lon)*Math.cos(a.lat*rad)),ys=points.map(b=>b.lat-a.lat);
 const scale=Math.min(92/Math.max(.00001,...xs.map(Math.abs)),47/Math.max(.00001,...ys.map(Math.abs)));
 const xy=i=>[120+xs[i]*scale,69-ys[i]*scale];
 const lines=points.slice(1).map((_,j)=>{const [x,y]=xy(j+1);return `<path d="M120 69L${x.toFixed(1)} ${y.toFixed(1)}" stroke="#b48164" stroke-dasharray="3 4"/>`;}).join('');
 const dots=points.map((_,i)=>{const [x,y]=xy(i);return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${i>0?8:11}" fill="${i>0?'#fff':'#253c55'}" stroke="#253c55" stroke-width="1.2"/><text x="${x.toFixed(1)}" y="${(y+3.1).toFixed(1)}" font-size="9" fill="${i>0?'#253c55':'#fff'}" text-anchor="middle">${i>0?i:'•'}</text>`;}).join('');
 const list=a.near.map(({b,d})=>`<li>${link(P(b.p,b.slug),b.name)}<span>${km(d)} km${b.p!==a.p?' · '+E(zones[b.p].name):''}</span></li>`).join('');
 const capital=key(a.capital)===key(a.name)?'':`<p>La capital municipal que recoge el IGN es <strong>${E(a.capital)}</strong>. Si el aviso corresponde a otro núcleo, indícalo junto al municipio.</p>`;
 return `<section class="block compact municipal-context" aria-labelledby="municipios-cercanos"><p class="eyebrow">Entorno municipal</p><h2 id="municipios-cercanos">Pueblos cerca de ${E(a.name)}</h2>${capital}<div class="near-layout"><svg class="near-sketch" viewBox="0 0 240 138" aria-hidden="true"><rect width="240" height="138" rx="8" fill="#f8f0e5"/><path d="M15 69H225 M120 11V127" stroke="#e0caba"/><path d="M218 28l4-9 4 9" fill="none" stroke="#253c55"/><text x="222" y="16" font-size="8" text-anchor="middle" fill="#253c55">N</text>${lines}${dots}</svg><ol class="near-links">${list}</ol></div><p class="fine">Distancias aproximadas en línea recta entre puntos del ${link(source,'IGN')}. No son kilómetros por carretera ni tiempos de visita.</p></section>`;
}

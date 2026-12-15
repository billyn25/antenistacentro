from lxml import html
from collections import Counter
from itertools import combinations
from pathlib import Path
from urllib.parse import urlsplit
import json,re
root=Path('dist')
files=sorted(root.rglob('*.html'))
seen=Counter()
local=json.loads(Path('content/localidades.json').read_text())
directory=json.loads((root/'zonas/lugares.json').read_text())
pages={e[5]['url'] for e in directory['entries'] if len(e)==6 and e[5].get('editorial')}
municipal={e[5]['url'] for e in directory['entries'] if e[3]=='municipio'}
assert len(municipal)==671
municipal_ids={e[0] for e in directory['entries'] if e[3]=='municipio'}
ign=json.loads(Path('content/datos-municipales-ign.json').read_text())
assert municipal_ids==ign['datos'].keys()
observed=set()
routes=municipal|pages
poster=[]
for p in files:
 soup=html.parse(str(p))
 assert len(soup.xpath('//h1'))==1,p
 assert len(soup.xpath('//title'))==1,p
 assert soup.xpath('//link[@rel="icon"]/@href')==['/assets/monograma-ac.svg?v=1'],p
 assert soup.xpath('//img[@class="brand-symbol"]/@src')==['/assets/monograma-ac.svg?v=1']*2,p
 assert soup.xpath('//meta[@name="robots"]/@content')[0]=='noindex,nofollow',p
 assert soup.getroot().get('lang')=='es',p
 assert not soup.xpath('//link[@rel="canonical"]'),p
 desc=soup.xpath('//meta[@name="description"]/@content')[0]
 assert 40 <= len(desc) <= 175,(p,len(desc))
 for field,value in [('title',soup.xpath('normalize-space(//title)')),('desc',desc),('h1',soup.xpath('normalize-space(//h1)'))]:
  seen[field,value]+=1
 ids=soup.xpath('//*[@id]/@id')
 assert len(ids)==len(set(ids)),p
 assert soup.xpath('//button[@aria-controls="contacto-rapido"]/text()')==['Contactar'],p
 assert soup.xpath('//dialog[@id="contacto-rapido" and not(@open)]'),p
 assert soup.xpath('//dialog//a[@href="tel:+34614789945"]/text()')==['Llamar'],p
 assert soup.xpath('//dialog//a[@href="https://wa.me/34614789945"]/text()')==['WhatsApp'],p
 assert soup.xpath('count(//a[contains(@href,"wa.me/")])')==1,p
 assert soup.xpath('count(//footer//a[@href="tel:+34614789945"])')==1,p
 assert soup.xpath('//footer//a[@href="/privacidad/"]/text()')==['Privacidad'],p
 assert soup.xpath('//footer//a[@href="/privacidad/#cookies"]/text()')==['Cookies'],p
 assert 'Nos desplazamos a todos los pueblos de Madrid, Toledo y Guadalajara con cita previa.' in soup.xpath('normalize-space(//footer)'),p

 for l in soup.xpath('//*[@href or @src]'):
  u=urlsplit(l.get('href') or l.get('src'))
  if u.scheme=='tel':
   centro=u.geturl()=='tel:+34614789945'
   official=(u.geturl()=='tel:+34900833999' and p.parent.name in {'horche','torrelodones'}
             and bool(l.xpath('ancestor::section[@id="incidencias-tdt"]')))
   assert l.tag=='a' and (centro or official),(p,u.geturl())
   continue
  if u.scheme or u.netloc:
   assert u.scheme=='https', (p,u.geturl())
   continue
  target=(root/u.path.lstrip('/')) if u.path.startswith('/') else p.parent/u.path if u.path else p
  if target.is_dir(): target=target/'index.html'
  assert target.exists(),(p,target)
  if u.fragment and '?' not in u.fragment and target.suffix=='.html':
   assert html.parse(str(target)).xpath('//*[@id=$id]',id=u.fragment),(p,u.geturl())
 url='/' + str(p.relative_to(root)).removesuffix('index.html')
 if url=='/':
  assert soup.xpath('//div[@id="output" and @hidden]//a[@href="tel:+34614789945"]/text()')==['Llamar para pedir cita']
  assert soup.xpath('//div[@id="output"]//button[@id="copy" and @type="button"]/text()')==['Copiar resumen']
  assert not soup.xpath('//form[@id="brief"]/@action')
 if url in municipal:
  observed.add(url)
  near=soup.xpath('//*[@id="municipios-cercanos"]/../div/ol/li/a/@href')
  assert len(near)==len(set(near))==4 and set(near)<=municipal and url not in near,p
  assert soup.xpath('//*[@id="municipios-cercanos"]/../div/*[local-name()="svg"]'),p
  if url not in pages:
   effective=soup.xpath('//*[@class="town-service-lines"]//a[contains(@href,"#consulta?")]/@href')
   assert len(effective)==3 and all('lugar=' in v and 'zona=' in v for v in effective),p
 if url in pages:
  assert soup.xpath('//article//*[@class="local-context"]/p') and len(soup.xpath('//article//*[@class="text-step"]'))==3,p
  assert soup.xpath('normalize-space(//aside//*[@class="eyebrow"])')=='Visitas con cita previa',p
  prose=[' '.join(v.text_content().split()) for v in soup.xpath('//main//p[@class="lead"] | //*[@class="local-context" or @class="text-step"]/p')]
  poster.append((p,prose))
assert all(v==1 for v in seen.values()),[(k,v) for k,v in seen.items() if v>1]
prose=[s.casefold() for p,ps in poster for s in ps]
assert len(prose)==len(set(prose))
def shingle(ss):
 words=re.findall(r'\w+', ' '.join(ss).casefold())
 return set(zip(words,words[1:],words[2:]))
pairs=[]
for (pa,a),(pb,b) in combinations(poster,2):
 sa,sb=shingle(a),shingle(b)
 score=len(sa&sb)/len(sa|sb)
 pairs.append((score,str(pa),str(pb)))
mx=max(pairs)
assert mx[0]<0.12,mx
expect={f"/zonas/{r['p']}/{r['slug']}/" for r in local}
assert pages==expect and len(poster)==len(local) and observed==municipal
counts=Counter((e[2],e[3]) for e in directory['entries'])
assert counts=={('madrid','municipio'):179,('toledo','municipio'):204,('guadalajara','municipio'):288,('madrid','distrito'):21,('madrid','barrio'):131},counts
assert not (root/'sitemap.xml').exists()
assert not list(root.glob('_*'))
assert (root/'assets/tejado-centro.webp').stat().st_size<110000
def lum(color):
 nums=[int(color[i:i+2],16)/255 for i in range(0,6,2)]
 norm=[v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4 for v in nums]
 return sum(a*b for a,b in zip(norm,(.2126,.7152,.0722)))
ratios={}
for a,b in [('ffffff','a1462b'),('253c55','f7f3ed'),('495668','f7f3ed'),('9b391d','f7f3ed'),('202f40','ffffff')]:
 x,y=sorted((lum(a),lum(b))); val=(y+.05)/(x+.05)
 assert val>=4.5,(a,b,val)
 ratios[f'{a}/{b}']=round(val,2)
print(f'{len(files)} HTML: metadatos, noindex, enlaces, id, guías y fichas correctos.')
print(f'{len(municipal)} municipios con ficha y cuatro enlaces de cercanía cada uno.')
print(f'{len(poster)} fichas editoriales, {len(prose)} párrafos locales sin repetición exacta. Similitud máxima de tríos: {mx[0]:.2%}.')
print(f'{len(directory["entries"])} entradas territoriales; contrastes comprobados: {ratios}')
print(Counter(x['p'] for x in local), Counter(x.get('kind','municipio') for x in local))

# A guide recommendation is one link, never another copy of the guide.
assign,near={},{}
for route in municipal-pages:
 page=html.parse(str(root/route.strip('/')/'index.html'))
 links=page.xpath('//a[@data-guia-tdt]/@href')
 assert len(links)==1,(route,links)
 assign[route]=links[0]
 near[route]=page.xpath('//ol[contains(@class,"near-links")]//a/@href')
distribution=Counter(assign.values())
assert len(distribution)==8,distribution
assert all(assign.get(n)!=assign[route] for route,ns in near.items() for n in ns), 'Repeated guide between nearby base pages'
print(f'{len(assign)} fichas base: ocho recomendaciones de TDT, sin repetir entre sus vecinos de ficha base.')

portal={}
for route in municipal-pages:
 page=html.parse(str(root/route.strip('/')/'index.html'))
 links=page.xpath('//a[@data-guia-portal]/@href')
 assert len(links)==1,(route,links)
 portal[route]=links[0]
assert len(Counter(portal.values()))==7
assert all(portal.get(n)!=portal[r] for r,ns in near.items() for n in ns)
print(f'{len(portal)} fichas base: siete guías de averías de portero repartidas.')

#!/usr/bin/env python3
"""Check one due article in the actual snapshot being reviewed or deployed.
Run for preview and packaged production. A pass does not replace a full read,
source check or inspecting rendered mobile and desktop from header to footer.
"""
import argparse,json,re
from pathlib import Path
from urllib.parse import urlsplit,unquote
from xml.etree import ElementTree as ET
from bs4 import BeautifulSoup as BS

ap=argparse.ArgumentParser();ap.add_argument('root',type=Path);ap.add_argument('slug');ap.add_argument('edition',choices=['preview','official'])
ap.add_argument('--catalog-root',type=Path,help='Source checkout with the full story catalog, required for a compact official package')
a=ap.parse_args();root=a.root.resolve();slug=a.slug

def parse(p):return BS(p.read_text(),'html.parser')
def read(css,doc):
 rows=doc.select(css);assert len(rows)==1,(css,len(rows));return rows[0]
def norm(text):return re.sub(r'\s+','',text)

def plain(el):
 x=BS(str(el),'html.parser');[s.decompose() for s in x.select('sup')];return norm(x.get_text())

def read_stories(directory):
 sh=(directory/'stories.js').read_text(encoding='utf-8')
 return json.loads(sh[sh.index('['):].strip().rstrip(';'))

page=root/'articles'/slug/'index.html'; d=parse(page)
rows=read_stories(root)
if a.catalog_root:
 if a.edition!='official': ap.error('--catalog-root is only for official packages')
 catalog=read_stories(a.catalog_root)
 if rows != [{'id':item['id'], 'num':item['num']} for item in catalog]:
  raise SystemExit('Packaged story index differs from the source catalog projection')
 rows=catalog
elif rows and set(rows[0]) == {'id','num'}:
 ap.error('Compact package requires --catalog-root with the matching source checkout')
matches=[x for x in rows if x['id']==slug];assert len(matches)==1; e=matches[0]; num=e['num']; date=e['official_date'] if a.edition=='official' else e['date'];assert date
assert d.html.get('lang')=='zh-Hant' and d.body.get('data-id')==slug
assert read('.reader-head h1',d).get_text(strip=True)==e['title'];assert read('.reader-head .dek',d).get_text(strip=True)==e['subtitle'];assert str(e['minutes'])+' 分鐘閱讀' in read('.reader-head div.meta',d).get_text()
assert read('.reader-head .eyebrow',d).get_text(strip=True)=='FIELD NOTES / '+num
assert [t.get_text(strip=True) for t in d.select('.reader-meta .tag')]==e['tags']
badge=read('.reader-meta .meta',d).get_text(strip=True)
if a.edition=='official':
 assert badge==f'正式刊期 {date}' and not e['review_only']; assert date+' 刊出' in read('.reader-head div.meta',d).get_text()
else:assert e['review_only'] and ('預覽' in badge or '發布前複核' in badge)
root_url='https://journal-for-far.pages.dev' if a.edition=='official' else 'https://plus-pro-max-ultra.github.io/remote-journal'; url=f'{root_url}/articles/{slug}/';assert read('link[rel=canonical]',d)['href']==read('meta[property="og:url"]',d)['content']==url
b=read('.reader-body',d); heads=b.select('h2'); digits='一二三四五六七八九十'; labels=[h.get_text(strip=True) for h in heads];assert labels and len(labels)<=len(digits) and [s[:2] for s in labels]==[i+'、' for i in digits[:len(labels)]],('invalid section headings',labels)
assert labels==[x if isinstance(x,str) else x['heading'] for x in e['sections']];assert norm(BS(e['body'],'html.parser').get_text())==norm(b.get_text());assert plain(b.find('p'))==norm(e['intro'])
for sel in ['#bookmarkBtn','#printBtn','#copyLinkBtn','.topbar .brandmark','.next-read','footer','details .reflection','#reflectionNote']:
 read(sel,d)
assert norm(read('.reflection p',d).get_text())==norm(e['reflection']); order=read('.sources ol',d).find_all('li',recursive=False);assert len(order)==len(e['sources']) and order
assert read('.sources > details:first-of-type .src-count',d).get_text(strip=True)==f'{len(order)} 項'
for j,(li,s) in enumerate(zip(order,e['sources']),1):assert li['id']==f'src-{j}' and li.a['href']==s['url']
refs=b.select('a[href^="#src-"]')
if a.edition=='preview':
 assert list(dict.fromkeys(x['href'] for x in refs))==[f'#src-{i}' for i in range(1,len(order)+1)]
 assert all(x.get_text(strip=True)==f'[{x["href"][5:]}]' for x in refs)
else:
 assert not refs and not re.search(r'\[\s*\d+(?:\s*[,、–-]\s*\d+)*\s*\]',b.get_text()), 'legacy body citation'
 sources={x['href'] for li in order for x in li.select('a[href]')}
 direct={x['href'] for x in b.select('p a[href]') if x.get_text(strip=True) and urlsplit(x['href']).scheme in ('http','https')}
 assert direct & sources, 'no descriptive direct citation to a listed original source'; assert b.select('p a[href]')

for img in d.select('img'):
 src=img.get('src',''); assert src
 if not urlsplit(src).scheme: assert (page.parent/unquote(urlsplit(src).path)).is_file(),src
 if img.find_parent(class_='reader-body'):assert img.get('alt') and (img.find_parent('figure') and img.find_parent('figure').figcaption),src
for p,selector in [('index.html',f'article[data-id="{slug}"]'),('archive/index.html',f'a[data-id="{slug}"]')]:
 mirror=read(selector,parse(root/p)); assert e['title'] in mirror.get_text() and norm(e['subtitle']) in norm(mirror['data-search'])
feed=ET.parse(root/'feed.xml'); items=[i for i in feed.findall('./channel/item') if i.findtext('title')==e['title']];assert len(items)==1 and items[0].findtext('description')==e['subtitle']
if a.edition=='official':assert items[0].findtext('link')==url
assert any(el.text==url for el in ET.parse(root/'sitemap.xml').iter('{http://www.sitemaps.org/schemas/sitemap/0.9}loc'))
print(f'PASS {slug} [{a.edition}]: reader identity; edition/date/canonical; complete numbered sections, body, intro and heading mirror; citation targets and order; controls, reflection, footer, images; home/archive/feed/sitemap')

#!/usr/bin/env python3
"""Validate and package the approved directly edited website. Do not regenerate it from legacy templates."""
from pathlib import Path
import shutil,json,re
from apply_verification_meta import apply as apply_verification_meta
ROOT=Path(__file__).resolve().parents[1]
def main():
    apply_verification_meta(ROOT)
    files=['404.html','_headers','about','archive','articles','assets','favicon-16.png','favicon-32.png','feed.xml','icon-180.png','icon-192.png','icon-512.png','index.html','manifest.webmanifest','preview','privacy','robots.txt','ads.txt','sitemap.xml','stories.js','sw.js','article-identifiers.json']
    mapping=json.loads((ROOT/'article-identifiers.json').read_text())['aliases']
    for old,new in mapping.items():
        assert (ROOT/'articles'/new/'index.html').is_file(),new
        assert (ROOT/'articles'/old/'index.html').is_file(),old
    stories_text=(ROOT/'stories.js').read_text()
    stories=json.loads(stories_text[stories_text.index('['):].strip().rstrip(';'))
    nums=sorted(int(s['num']) for s in stories if s['num'].isdigit())
    assert len({story['id'] for story in stories})==len(stories), 'duplicate story ids'
    assert nums==list(range(1,len(nums)+1)), 'issue numbers must run 1..N without gaps'
    for story in stories:
        page=(ROOT/'articles'/story['id']/'index.html').read_text()
        assert 'reader-body' in page and 'class="sources"' in page,story['id']
        assert '品質控管' not in page,story['id']
        assert 'https://journal-for-far.pages.dev/articles/'+story['id']+'/' in page,story['id']
        assert not re.search(r'</(?:p|h2|h3|figure|figcaption|li|ul|ol|div|section)><(?:p|h2|h3|figure|figcaption|li|ul|ol|div|section)\\b', page), 'one block per line: '+story['id']
    for filename in ['feed.xml','sitemap.xml']:
        assert '017-antibiotic-course' in (ROOT/filename).read_text()
        assert '018-seven-day-week' in (ROOT/filename).read_text()
    out=ROOT/'dist'
    if out.exists():shutil.rmtree(out)
    out.mkdir()
    for name in files:
        p=ROOT/name
        if p.is_dir():shutil.copytree(p,out/name)
        else:shutil.copy2(p,out/name)
    # Keep the displayed homepage total tied to the published catalog.
    # Derive this after copying, without changing article or layout files.
    archive = (out/'archive/index.html').read_text()
    assert re.findall(r'id="archiveCount"[^>]*>共 (\d+) 篇<', archive) == [str(len(stories))]
    home = out/'index.html'
    updated, count = re.subn(r'查看全部文章（共 \d+ 篇）',f'查看全部文章（共 {len(stories)} 篇）',home.read_text())
    assert count == 1
    home.write_text(updated)
    (out/'.nojekyll').write_text('')
    print(f'Direct-edit official001–{nums[-1]:03d} validated and packaged.')
    return 0
if __name__=='__main__':raise SystemExit(main())

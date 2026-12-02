#!/usr/bin/env python3
"""Build a host-migrated copy of the official site tree.
usage: migrate_host.py SRC_TREE OUT_DIR [--noindex]
Replaces the old workers.dev host with the new pages.dev host, adds ads.txt,
updates the privacy hosting sentence. No article body text is changed."""
import sys,shutil,subprocess,re
from pathlib import Path
OLD='journal-for-far.learnman.workers.dev';NEW='journal-for-far.pages.dev'
src=Path(sys.argv[1]);out=Path(sys.argv[2]);noindex='--noindex' in sys.argv
if out.exists():shutil.rmtree(out)
files=subprocess.check_output(['git','-C',str(src),'ls-files'],text=True).splitlines()
n=0
for f in files:
    if f.startswith('dist/') or f.startswith('.git'):continue
    p=src/f;q=out/f;q.parent.mkdir(parents=True,exist_ok=True)
    if p.suffix in('.html','.xml','.txt','.js','.json','.webmanifest','.md','.py'):
        t=p.read_text(encoding='utf-8')
        if OLD in t:t=t.replace(OLD,NEW);n+=1
        if f=='privacy/index.html':
            t=t.replace('使用 Cloudflare Workers','使用 Cloudflare Pages')
        if noindex and f.endswith('.html') and 'name="robots"' not in t:
            t=t.replace('<head>','<head><meta name="robots" content="noindex,nofollow">',1)
        q.write_text(t,encoding='utf-8')
    else:shutil.copy2(p,q)
(out/'ads.txt').write_text('google.com, pub-8421067241348763, DIRECT, f08c47fec0942fa0\n')
print('files with host replaced:',n)

#!/usr/bin/env python3
"""Apply the owner-approved verification-only metadata without regenerating page bodies."""
from pathlib import Path
import re
TAG = '<meta name="google-adsense-account" content="ca-pub-8421067241348763">'
def apply(root):
    count=0
    for p in root.rglob('*.html'):
        if any(x in {'.git','dist','daily','research','node_modules'} for x in p.relative_to(root).parts):continue
        s=p.read_text();n=s.count('name="google-adsense-account"')
        if n:
            assert n==1 and TAG in s,p
            continue
        if re.search(r'</head\s*>',s,re.I):
            s=re.sub(r'</head\s*>',lambda m:TAG+'\n'+m[0],s,count=1,flags=re.I)
        else:
            # Legacy redirects omit explicit head/body. Make the existing implicit head explicit.
            match=re.search(r'<html[^>]*>',s,re.I);assert match,p
            s=s[:match.end()]+'<head>'+TAG+s[match.end():]
            end=re.search(r'</title\s*>',s,re.I);assert end,p
            s=s[:end.end()]+'</head>'+s[end.end():]
        p.write_text(s);count+=1
    return count
if __name__=='__main__':
    import sys
    print('Verification-only meta added:',apply(Path(sys.argv[1]) if len(sys.argv)>1 else Path(__file__).resolve().parents[1]))

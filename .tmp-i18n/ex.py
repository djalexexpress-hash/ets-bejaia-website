import re,glob,json
files=glob.glob('src/routes/**/*.tsx',recursive=True)+glob.glob('src/components/*.tsx')+['src/data/site-content.ts','src/data/transit-lines.ts']
S=set()
pat=re.compile(r'''t\(\s*(?:"(?:[^"\\]|\\.)*"|`[^`]*`|'(?:[^'\\]|\\.)*'|[\w.\[\]]+)\s*,\s*("(?:[^"\\]|\\.)*"|`[^`]*`|'(?:[^'\\]|\\.)*')''',re.S)
pat2=re.compile(r'''\w+En:\s*("(?:[^"\\]|\\.)*")''')
for f in files:
  s=open(f).read()
  for m in pat.finditer(s): S.add(m.group(1))
  for m in pat2.finditer(s): S.add(m.group(1))
S=sorted(S)
json.dump(S,open('.tmp-i18n/en.json','w'),ensure_ascii=False,indent=0)
print(len(S))
for x in S: print(x)

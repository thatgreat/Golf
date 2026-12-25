import json,sys,re
from PIL import Image
c=json.load(open(sys.argv[1]));d=sys.argv[2]
# Link bản nháp (staging) trong giáo trình đổi sang trang chính thức
def fixurl(u): return u.replace('https://staging-na.titleist.com/','https://www.titleist.com/')
used=set()
def fix(pages):
  for p in pages:
    nb=[]
    for b in p['blocks']:
      if 'url' in b: b['url']=fixurl(b['url'])
      for l in b.get('links',[]): l['url']=fixurl(l['url'])
      if b['t']=='img':
        w,h=Image.open(f"{d}/{b['src']}").size;b['ar']=round(w/h,3);used.add(b['src'])
      if b['t']=='small' and re.search(r'_{5,}',b['text']) and p.get('kicker','').startswith('KẾ HOẠCH'): continue
      nb.append(b)
    p['blocks']=nb
fix(c['intro']);fix(c['appendix'])
for L in c['lessons']: fix(L['pages'])
json.dump(c,open(sys.argv[3],'w'),ensure_ascii=False)
with open(sys.argv[4],'w') as f:
  f.write('// Tự sinh từ giáo trình. Không sửa tay.\nexport const images: Record<string, number> = {\n')
  for s in sorted(used,key=lambda x:int(re.findall(r'\d+',x)[0])): f.write(f"  '{s}': require('../../assets/lessons/{s}'),\n")
  f.write('};\n')
print(len(used))

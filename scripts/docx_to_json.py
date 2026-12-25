import sys, json, re, docx
from docx.oxml.ns import qn
d=docx.Document(sys.argv[1])
rels={r.rId:r for r in d.part.rels.values()}
def ptext(el):
    # text including hyperlink runs
    out=[];links=[]
    for node in el.iter():
        if node.tag==qn('w:t'): out.append(node.text or '')
        elif node.tag in (qn('w:br'),): out.append('\n')
        elif node.tag==qn('w:tab'): out.append(' ')
    for h in el.findall('.//'+qn('w:hyperlink')):
        rid=h.get(qn('r:id'))
        if rid and rid in rels and rels[rid].is_external:
            links.append({'text':''.join(t.text or '' for t in h.iter(qn('w:t'))),'url':rels[rid].target_ref})
    return ''.join(out).strip(), links
pages=[];cur=None
front={'kicker':'GIỚI THIỆU','title':'Golf cho người mới','blocks':[]}
cur=front;pages.append(cur)
for el in d.element.body.iterchildren():
    tag=el.tag.split('}')[1]
    if tag=='p':
        p=docx.text.paragraph.Paragraph(el,d); st=p.style.name
        txt,links=ptext(el)
        blips=el.findall('.//'+qn('a:blip'))
        if blips:
            for b in blips:
                rid=b.get(qn('r:embed')); cur['blocks'].append({'t':'img','src':rels[rid].target_ref.split('/')[-1]})
            continue
        if not txt: continue
        if st=='Kicker':
            if cur is front and not cur['blocks'] and 'GIÁO TRÌNH' not in txt and 'LOUIS' not in txt: pass
            if 'LOUIS' in txt or 'GIÁO TRÌNH ĐÀO TẠO' in txt: continue
            cur={'kicker':re.sub(r'\s+',' ',txt),'title':'','blocks':[]};pages.append(cur);continue
        if st=='Heading 1' and not cur['title']: cur['title']=txt;continue
        if st=='Caption':
            if cur['blocks'] and cur['blocks'][-1]['t']=='img': cur['blocks'][-1]['caption']=txt
            continue
        if st=='Small' and re.match(r'^VIDEO THỊ PHẠM\s+•\s+XEM VÀ TẬP$',txt):
            cur['_vid']=True;continue
        m=re.match(r'^Video thị phạm:\s*(.+)$',txt)
        if st=='Small' and links and len(links)==1 and (cur.get('_vid') or m):
            t=links[0]['text'];note=txt[len(t):].lstrip(' —–-').strip() if txt.startswith(t) else ''
            cur['blocks'].append({'t':'video','title':t,'note':note,'url':links[0]['url']});continue
        cur.pop('_vid',None)
        b={'t':{'Heading 1':'h2','Heading 2':'h2','Sub':'sub','Small':'small'}.get(st,'p'),'text':txt}
        if txt.startswith('•'): b={'t':'bullet','text':txt.lstrip('• ').strip()}
        if links: b['links']=links
        cur['blocks'].append(b)
    elif tag=='tbl':
        cur.pop('_vid',None)
        t=docx.table.Table(el,d)
        rows=[[ptext(c._tc)[0] for c in r.cells] for r in t.rows]
        if len(rows)==1 and len(rows[0])==1:
            m=re.match(r'^([A-ZÀ-Ỹ0-9 ĐƯƠÂÊÔĂ–\-]+?)\s{2,}(.*)$',rows[0][0],re.S)
            if m: cur['blocks'].append({'t':'callout','label':m.group(1).strip(),'text':m.group(2).strip()})
            else: cur['blocks'].append({'t':'callout','label':'','text':rows[0][0]})
        else:
            # dedupe merged cells
            rows=[[c for i,c in enumerate(r) if i==0 or r[i-1] is not c] for r in rows]
            cur['blocks'].append({'t':'table','rows':rows})
# group into lessons
lessons={};appendix=[];intro=[]
for pg in pages:
    m=re.match(r'BUỔI (\d+) / (.+?) • (.+)$',pg['kicker'])
    if m:
        n=int(m.group(1));L=lessons.setdefault(n,{'id':n,'title':m.group(2).strip(),'pages':[]})
        pg['kicker']=m.group(3).strip();L['pages'].append(pg)
    elif pg['kicker'].startswith('PHỤ LỤC'): appendix.append(pg)
    else: intro.append(pg)
for pg in pages: pg.pop('_vid',None)
json.dump({'intro':intro,'lessons':[lessons[k] for k in sorted(lessons)],'appendix':appendix},open(sys.argv[2],'w'),ensure_ascii=False,indent=1)

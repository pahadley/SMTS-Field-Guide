import re,json
raw=open('/tmp/pcc.txt').read().split('\n')
secs=[("pcc-background","foundations","Prolonged casualty care background","PROLONGED CASUALTY CARE BACKGROUND"),
("pcc-principles","foundations","PCC principles","PCC PRINCIPLES  "),
("pcc-user-notes","foundations","Guideline user notes","Guideline User Notes  "),
("pcc-mascal","foundations","MASCAL / triage","MASCAL/T RIAGE  - PCC "),
("pcc-hemorrhage","march","Massive hemorrhage","MASSIVE HEMORRHAGE  - PCC "),
("pcc-airway","march","Airway management","AIRWAY MANAGEMENT  - PCC "),
("pcc-respiration","march","Respiration and ventilation","RESPIRATION AND VENTILATION  - PCC "),
("pcc-circulation","march","Circulation and resuscitation","CIRCULATION AND RESUSCITATION  - PCC "),
("pcc-communication","march","Communication and documentation","COMMUNICATION AND  DOCUMENTATION  - PCC "),
("pcc-hypothermia","march","Hypothermia","HYPOTHERMIA  - PCC "),
("pcc-hyperthermia","march","Hyperthermia","HYPERTHERMIA  - PCC "),
("pcc-head-injury","march","Head injury / TBI","HEAD INJURY /TBI - PCC "),
("pcc-pain","paws","Pain management (analgesia and sedation)","PAIN MANAGEMENT (ANALGESIA AND SEDATION ) FOR PCC "),
("pcc-antibiotics","paws","Antibiotics, sepsis, and other drugs","ANTIBIOTICS , SEPSIS , AND OTHER DRUGS  - PCC "),
("pcc-wounds","paws","Wound care and nursing","WOUND CARE AND NURSING  - PCC "),
("pcc-splinting","paws","Splinting and fracture management","SPLINTING AND FRACTURE MANAGEMENT - PCC "),
("pcc-burns","paws","Burn treatment","BURN TREATMENT  - PCC  "),
("pcc-logistics","paws","Logistics","LOGISTICS  - PCC "),
(None,None,None,"REFERENCES  ")]
badges={"pcc-hemorrhage":"M","pcc-airway":"A","pcc-respiration":"R","pcc-circulation":"C","pcc-communication":"C","pcc-hypothermia":"H","pcc-hyperthermia":"H","pcc-head-injury":"H","pcc-pain":"P","pcc-antibiotics":"A","pcc-wounds":"W","pcc-splinting":"S","pcc-burns":"W","pcc-logistics":"L"}
tones={"foundations":"amber","march":"rose","paws":"cyan"}
# annotate page per line
lines=[];page=0
for l in raw:
  m=re.match(r'=====PAGE (\d+)',l)
  if m: page=int(m.group(1)); continue
  lines.append((page,l))
starts=[]
for s in secs:
  idx=next(i for i,(p,l) in enumerate(lines) if p>=5 and l.rstrip()==s[3].rstrip())
  starts.append(idx)
HEAD=re.compile(r'^(Background|(Table|Figure) \d+\. .*|Pre-deployment.*[Cc]onsiderations:?|Additional Considerations|Heat exhaustion|Heat stroke|Treatment Guidelines|Sepsis Management|Sepsis Treatment|Ancillary Medications|General Principles|Drips and Infusions|Special Considerations|Burn Characteristics|Chemical Burns|Electrical Burns|Pediatric Burn Injuries|Rule of Nines|MASCAL Decision Points|Key Considerations in MASCAL|Priorities of Care.*|Documentation of Care|Communication|Patient Monitoring during Sedation|Analgesia and Sedation for Expectant.*|The PCC Pain Management Guideline Tables)$')
IMG={33,34,35,36,38,39,40,41,53}
out=[]
for k,s in enumerate(secs[:-1]):
  chunk=lines[starts[k]+1:starts[k+1]]
  pages=sorted({p for p,_ in chunk}|{lines[starts[k]][0]})
  blocks=[];cur=None;seen=set()
  for p,l in chunk:
    if p in IMG:
      if p not in seen:
        seen.add(p)
        if cur: blocks.append(cur);cur=None
        blocks.append(f'![Original PCC guideline page {p} (table or figure)](source-page:{p})')
      continue
    s2=l.strip()
    if s2.startswith('Prolonged Casualty Care Guidelines CPG ID') or s2.startswith('Guideline Only/Not a Substitute'): continue
    if s2=='' : 
      if cur: blocks.append(cur);cur=None
      continue
    if re.fullmatch(r'[A-Z\-]',s2): continue
    s2=re.sub(r'\s+',' ',s2)
    bullet=None
    if HEAD.match(s2):
      if cur: blocks.append(cur)
      blocks.append('### '+s2.rstrip(' :')); cur=None; continue
    if s2.startswith('\uf0a7') or s2.startswith('\uf09e') or s2.startswith('•'): bullet='- '; s2=s2[1:].strip()
    elif s2.startswith('\uf06e'): bullet='- '; s2=s2[1:].strip()
    elif re.match(r'^(Role \d[a-c]?|Role 1[a-c]|\* All Personnel)',s2): bullet='\n**'
    elif re.match(r'^(\d+|[a-z])\. ',s2): bullet='- ' if False else ''
    s2=s2.replace('\uf0a7','\n- ').replace('\uf06e','\n- ')
    if bullet is not None or re.match(r'^(\d+|[a-z])\. ',s2) or (cur and re.search(r'[.:]$',cur) and len(s2)<70 and not s2[0].islower()):
      if cur: blocks.append(cur)
      if bullet=='\n**':
        m=re.match(r'^(Role \d[a-c]?|\* All Personnel[^:]*:?)\s*(.*)',s2)
        cur='**'+m.group(1).strip()+'** '+m.group(2) if m.group(1).startswith('Role') else s2
      else: cur=(bullet or '')+s2
    else:
      cur = (cur+' '+s2) if cur else s2
  if cur: blocks.append(cur)
  body='\n\n'.join(re.sub(r'^(\*\*Role [^*]+\*\*) -\s+',r'\1 ',b.strip()) for b in blocks)
  body=re.sub(r'(\S) (\d{1,2})( |$)(?=[A-Z]|$)',r'\1\3',body) if False else body
  out.append(dict(id=s[0],phase=s[1],title=s[2],body=body,pages=pages,badge=badges.get(s[0],f"{len(out)+1:02d}"),tone=tones[s[1]]))
json.dump(out,open('/tmp/pcc-protocols.json','w'),ensure_ascii=False,indent=1)
for o in out: print(o['id'],o['pages'],len(o['body']))

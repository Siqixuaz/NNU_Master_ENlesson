import json,re,shutil
from pathlib import Path
from zipfile import ZipFile
from xml.etree import ElementTree as E
root=Path(__file__).resolve().parents[1]
ns={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
questions=[]
for paper in (1,2):
 p=root/'dist/papers'/f'stage1-paper-{paper}.docx'
 paragraphs=[''.join(t.itertext()).strip() for t in E.fromstring(ZipFile(p).read('word/document.xml')).findall('.//w:p',ns)]
 body=[];keys={};answer_mode=False
 for line in paragraphs:
  if line.startswith('参考答案'):answer_mode=True;continue
  if not line:continue
  if line.startswith('Part'):answer_mode=False;continue
  if answer_mode:
   pairs=re.findall(r'(\d+)\.\s*(.*?)(?=\s+\d+\.|$)',line)
   if pairs and all((int(n)<=40 and a in 'ABC' and len(a)==1) or (int(n)>40 and len(a)<100 and '____' not in a and '（' not in a) for n,a in pairs):
    for n,a in pairs:keys[int(n)]=a.strip()
    continue
   answer_mode=False
  body.append(line)
 text='\n'.join(body)
 chunks=list(re.finditer(r'(?:^|\n)(\d+)\.\s*(.*?)(?=\n\d+\.|\Z)',text,re.S))
 assert len(chunks)==50,(paper,len(chunks))
 assert set(keys)==set(range(1,51)),(paper,keys)
 for m in chunks:
  n=int(m[1]);content=re.sub(r'^（[^）]+）\s*','',m[2]).strip()
  parts=re.split(r'\n[ABC]\.\s*',content)
  choice=n<=40
  assert len(parts)==(4 if choice else 1),(paper,n)
  q=dict(id=f's1-p{paper}-{n}',paper=paper,number=n,type='choice' if choice else 'fill',category='选择题' if choice else '填空题',prompt=parts[0],answer=keys[n],explanation='',points=2)
  if choice:q['options']=parts[1:]
  else:q['accepted']=keys[n].split('；')
  questions.append(q)

assert len(questions)==100
(root/'dist/stage1-questions.js').write_text('window.STAGE1_QUESTIONS = '+json.dumps(questions,ensure_ascii=False,indent=2)+';\n',encoding='utf-8')
print('Verified: Stage 1: 2 papers, 80 choices, 20 fills, all 100 keys; source alternatives retained.')

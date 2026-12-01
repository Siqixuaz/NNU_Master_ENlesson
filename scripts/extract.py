import re,json,shutil
from pathlib import Path
from pypdf import PdfReader
ROOT=Path(__file__).resolve().parents[1]
questions=[]
def clean(s):
    s=re.sub(r'---PAGE \d+---','',s)
    s=re.sub(r'《学术英语翻译》第二阶段测试[^\n]*','',s)
    return s
def join(s):
    lines=[x.strip() for x in s.strip().splitlines() if x.strip()]
    result=''
    for line in lines:
        if result and not ('\u4e00'<=result[-1]<='\u9fff' and '\u4e00'<=line[0]<='\u9fff'):
            result+=' '
        result+=line
    return result
for paper,han in enumerate('一二三四',1):
    p=ROOT/'dist/papers'/f'paper-{paper}.pdf'
    reader=PdfReader(p)
    raw='\n'.join(page.extract_text() for page in reader.pages)
    raw=clean(raw)
    front,back=raw.split('参考答案与解析',1)
    choices,translations=front.split('二、句子翻译',1)
    explanations=back.split('二、逐题解析',1)[1].split('三、句子翻译',1)[0]
    refs=back.split('三、句子翻译',1)[1]
    chunks=lambda text: {int(m.group(1)):m.group(2) for m in re.finditer(r'(?:^|\n)(\d+)．(.*?)(?=\n\d+．|\Z)',text,re.S)}
    exp=chunks(explanations); trans=chunks(translations); ref=chunks(refs)
    key={int(a):b for a,b in re.findall(r'\b(\d+)\s+([ABC])\b',back.split('二、逐题解析')[0])}
    for n,body in chunks(choices).items():
        parts=re.split(r'(?:^|\n)([ABC])．',body)
        assert len(parts)==7,(paper,n,parts)
        q=dict(id=f'p{paper}-{n}',paper=paper,number=n,type='choice',category='词汇与术语' if n<=6 else '语法结构' if n<=10 else '英译汉选择' if n<=20 else '汉译英选择',prompt=join(parts[0]),options=[join(parts[i]) for i in [2,4,6]],answer=key[n],explanation=join(exp[n])[1:].strip())
        questions.append(q)
    for n in range(31,36):
        answer=ref[n].split('【参考译文】')[1]
        answer,*tip=answer.split('【评分提示】')
        questions.append(dict(id=f'p{paper}-{n}',paper=paper,number=n,type='translation',category='英译汉翻译' if n<=33 else '汉译英翻译',prompt=join(trans[n]),answer=join(answer),explanation=join(tip[0]) if tip else '以达意、通顺、正确为标准，译文不必与参考答案完全一致。'))
    assert len([q for q in questions if q['paper']==paper])==35
    target=ROOT/'dist'/'papers';target.mkdir(exist_ok=True)

assert len(questions)==140
(ROOT/'dist'/'questions.js').write_text('window.QUESTIONS = '+json.dumps(questions,ensure_ascii=False,indent=2)+';\n',encoding='utf-8')
print('Verified: 4 papers, 120 choices with keys and explanations, 20 translations with references.')

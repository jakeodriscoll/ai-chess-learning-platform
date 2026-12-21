import json, chess, subprocess, random, sys, os, tempfile
HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE)
SITE=os.path.join(os.path.dirname(HERE),'site'); TMP=tempfile.mkdtemp()
from lessons_src import UNITS, L, START
random.seed(11)
P=json.load(open(os.path.join(SITE,'data','puzzles.json')))
used=set(); errs=[]
def pick(theme, lo, hi):
    c=[p for p in P if theme in p[4].split() and lo<=p[3]<=hi and p[0] not in used]
    short=[p for p in c if len(p[2].split())<= (4 if hi<1300 else 6)]
    c = short or c
    if not c: errs.append(f'no puzzle {theme} {lo}-{hi}'); return None
    p=random.choice(c); used.add(p[0]); return p
sfjobs=[]
out=[]
for les in L:
    steps=[]
    for st in les['steps']:
        s=dict(st); k=s['k']
        if k=='puzzle':
            p=pick(s['theme'],*s['r'])
            if not p: continue
            s={'k':'puzzle','id':p[0],'fen':p[1],'moves':p[2],'rating':p[3],'theme':s['theme'],'text':s['text']}
            steps.append(s); continue
        b=chess.Board(s.get('fen') or START)
        if 'pgn' in s:
            for t in s['pgn'].split(): b.push_san(t)
            del s['pgn']
        if not b.is_valid(): errs.append(f"{les['id']} invalid fen {b.fen()} {b.status()}")
        s['fen']=b.fen()
        if k=='move':
            bb=b.copy(); uci=[]
            for t in s['line']:
                m=bb.parse_san(t); uci.append(m.uci()); bb.push(m)
            acc=[]
            for t in s.get('accept',[]):
                acc.append(b.parse_san(t).uci())
            if s.get('mate'):
                mates=[]
                for m in b.legal_moves:
                    b.push(m)
                    if b.is_checkmate(): mates.append(m.uci())
                    b.pop()
                if not mates: errs.append(les['id']+' no mate in '+s['fen'])
                acc=mates
            s['line']=uci; s['accept']=acc
            sfjobs.append({'fen':s['fen'],'depth':16,'multipv':4,'les':les['id'],'want':(uci[:1]+acc)})
            # also check the position after each user move for opponent auto replies
        if k=='drill':
            sfjobs.append({'fen':s['fen'],'depth':18,'multipv':1,'les':les['id'],'drill':s['goal']})
        if 'arrows' in s:
            s['arrows']=[[a[:2],a[2:4],a[5:] or 'g'] for a in s['arrows']]
        steps.append(s)
    out.append({k:les[k] for k in ('unit','id','title','summary','practice')}|{'steps':steps})
json.dump(sfjobs,open(os.path.join(TMP,'sfjobs.json'),'w'))
subprocess.run(['node',os.path.join(HERE,'sfeval.js'),os.path.join(TMP,'sfjobs.json'),os.path.join(TMP,'sfout.json')],check=True)
res=json.load(open(os.path.join(TMP,'sfout.json')))
for j,r in zip(sfjobs,res):
    ls=r['lines']; best=ls[0]
    def sc(l): return 10000-abs(l['mate'])*10 if l['mate'] and l['mate']>0 else (-10000 if l['mate'] else l['cp'])
    if 'drill' in j:
        print('DRILL',j['les'],j['drill'],best)
    else:
        top=sc(best)
        for w in j['want']:
            l=[x for x in ls if x['move']==w]
            st='OK' if l and (sc(l[0])>=top-60 or sc(l[0])>=300) else 'CHECK'
            print(st,j['les'],w,'best',best['move'],top, (l[0] if l else 'not in top4'))
print('\n'.join(errs) or 'no errors')
js='// Curriculum. Puzzle steps come from the Lichess puzzle database (CC0).\nexport const UNITS='+json.dumps(UNITS,ensure_ascii=False)+';\nexport const LESSONS='+json.dumps(out,ensure_ascii=False,indent=0)+';\n'
open(os.path.join(SITE,'js','lessons.js'),'w').write(js)
print('lessons',len(out),'steps',sum(len(l['steps']) for l in out))

import csv, json, chess, random, collections, os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW=os.path.join(ROOT,'data_raw'); OUT=os.path.join(ROOT,'site','data')
random.seed(7)
# Openings
ops=[]
for f in 'abcde':
    for r in csv.DictReader(open(os.path.join(RAW,f'{f}.tsv')),delimiter='\t'):
        b=chess.Board(); san=[]; uci=[]
        for tok in r['pgn'].split():
            if tok.endswith('.'): continue
            m=b.parse_san(tok); san.append(b.san(m)); uci.append(m.uci()); b.push(m)
        ops.append({'e':r['eco'],'n':r['name'],'m':' '.join(uci),'s':' '.join(san),'f':b.epd()})
json.dump(ops,open(os.path.join(OUT,'openings.json'),'w'),separators=(',',':'))
print('openings',len(ops))
# Puzzles
rows=[]
for r in csv.DictReader(open(os.path.join(RAW,'puzzles_sample.csv'))):
    try:
        rt=int(r['Rating']); rd=int(r['RatingDeviation']); pop=int(r['Popularity']); n=int(r['NbPlays'])
    except: continue
    if rd>95 or pop<75 or n<300: continue
    rows.append((r['PuzzleId'],r['FEN'],r['Moves'],rt,r['Themes'],r['OpeningTags']))
print('eligible',len(rows))
random.shuffle(rows)
buckets=collections.defaultdict(list)
for x in rows: buckets[min(max(x[3]//100,3),27)].append(x)
chosen={}
for k,v in buckets.items():
    for x in v[:330]: chosen[x[0]]=x
tc=collections.Counter(t for x in chosen.values() for t in x[4].split())
for x in rows:
    ts=x[4].split()
    if any(tc[t]<60 for t in ts) and x[0] not in chosen and 400<=x[3]<=2400:
        chosen[x[0]]=x
        for t in ts: tc[t]+=1
out=[[x[0],x[1],x[2],x[3],x[4]] for x in sorted(chosen.values(),key=lambda x:x[3])]
# validate
for p in out[:]:
    b=chess.Board(p[1])
    for u in p[2].split(): 
        m=chess.Move.from_uci(u); assert m in b.legal_moves; b.push(m)
json.dump(out,open(os.path.join(OUT,'puzzles.json'),'w'),separators=(',',':'))
print('puzzles',len(out), collections.Counter(p[3]//200*200 for p in out))
print(sorted(tc.items(),key=lambda x:-x[1]))

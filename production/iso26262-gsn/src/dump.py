import json,re,sys
pl=lambda h:re.sub(r'<[^>]+>','',h)
for c in json.load(open(sys.argv[1])):
    if 'panels' not in c: continue
    print(f"\n## {c['id']} {c['no']} {c['title']} / {c['sub']} lab={c.get('lab')}")
    P=c['panels']+c.get('panels2',[])
    for i,p in enumerate(P):
        if i==len(c['panels']): print('-- panels2')
        if p.get('n'): print(f'p{i}_n',p['n'])
        if p.get('cap'): print(f'p{i}_cap',pl(p['cap']))
        for j,b in enumerate(p.get('b',[])): print(f'p{i}_b{j}',b[0][:2],pl(b[2]))
    if c.get('lesson'): print('LESSON',re.sub(r'\s+',' ',re.sub(r'</(h4|li|tr|p)>',' ¶ ',c['lesson'])and pl(re.sub(r'</(h4|li|tr|p)>',' ¶ ',c['lesson']))))

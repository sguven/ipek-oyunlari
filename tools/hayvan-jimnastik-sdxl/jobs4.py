import json
M = json.load(open('/home/user/ipek-oyunlari/hayvan-jimnastik/assets/manifest.json'))
def gsize(w, h):
    if w == h: return 512, 512
    if w > h: W = 768; H = int(768 * h / w) // 8 * 8; return W, H
    H = 768 if h / w >= 1.4 else 680; W = int(H * w / h) // 8 * 8; return W, H
fix = {'assets/outfits/kart-tac.webp': 'Square picture card showing a small gold-coloured gymnastics tiara with tiny sparkling stones on a soft cream background, single clear subject.'}
jobs = []
for a in M['assets']:
    f = a['file']
    if a.get('status') == 'final' or not f.endswith('.webp') or '/animals/' in f: continue
    pr = fix.get(f, a['prompt'])
    for x in ('Square picture card: ', 'Portrait picture card: ', 'Square picture card showing ', 'Square picture card that suggests '):
        pr = pr.replace(x, '')
    pr = pr.replace('on a fully transparent background', 'on a plain seamless light grey background')
    pr = pr.replace(' without any text or notes', '').replace(', readable at small size', '')
    style = 'realistic photograph, ' if 'music' not in f else 'realistic photograph, '
    W, H = gsize(*a['size'])
    for seed in (1, 2, 3):
        jobs.append({'out': 'cand/' + f.replace('assets/', '').replace('.webp', f'_{seed}.png'), 'prompt': style + pr + ' Soft natural light, no text.', 'w': W, 'h': H, 'seed': seed, 'steps': 3})
json.dump(jobs, open('jobs4.json', 'w'), indent=0); print(len(jobs)); print(set((j['w'], j['h']) for j in jobs))

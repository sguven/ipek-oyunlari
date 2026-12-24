import json, re
M = json.load(open('/home/user/ipek-oyunlari/hayvan-jimnastik/assets/manifest.json'))
def clean(pr):
    pr = pr.replace('on a fully transparent background with no ground shadow', 'on a plain seamless light grey studio background').replace('on a fully transparent background', 'on a plain seamless light grey background')
    return pr
jobs = []
for a in M['assets']:
    f = a['file']
    if '/animals/' in f and f.endswith('idle.webp'):
        an = f.split('/')[2]
        for s in range(4):
            jobs.append({'out': f'cand/{an}/idle_{s}.png', 'prompt': 'wildlife photograph, ' + clean(a['prompt']), 'w': 512, 'h': 512, 'seed': 11 + s})
json.dump(jobs, open('jobs1.json', 'w'), indent=0); print(len(jobs))

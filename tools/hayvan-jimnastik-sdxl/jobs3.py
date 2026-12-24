import json, sys
M = json.load(open('/home/user/ipek-oyunlari/hayvan-jimnastik/assets/manifest.json'))
P = {a['file']: a['prompt'] for a in M['assets']}
picks = json.load(open('picks.json'))
ST = {'happy': (0.55,(1,2)), 'thinking': (0.65,(1,2)), 'jumping': (0.95,(3,4,5)), 'balancing': (0.8,(1,2))}
only = sys.argv[1:] or list(picks)
def desc(an):
    pr = P[f'assets/animals/{an}/idle.webp']; return pr[:pr.find(', full body')]
jobs = []
for an in only:
    for pose, (s, seeds) in ST.items():
        pr = P[f'assets/animals/{an}/{pose}.webp']; k = pr.find('shadow,'); pose_txt = pr[k + 7:] if k > 0 else pr
        pose_txt = pose_txt.replace('exactly the same pose and framing as the idle image, ', '').split('. ')[0]
        for seed in seeds:
            jobs.append({'out': f'cand/{an}/{pose}_{seed}.png', 'force': pose in ('thinking',) and an in ('tavsan','kedi'), 'init': f'cand/{an}/{picks[an]}.png', 'strength': s,
                         'prompt': f'wildlife photograph, {desc(an)}, full body, {pose_txt}, plain seamless light grey studio background, soft warm light', 'w': 512, 'h': 512, 'seed': seed})
json.dump(jobs, open('jobs3.json', 'w'), indent=0); print(len(jobs)); print(jobs[6]['prompt'])

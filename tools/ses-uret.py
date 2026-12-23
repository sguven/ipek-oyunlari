#!/usr/bin/env python3
"""Record spoken lines for a game with a Microsoft Edge neural voice.

English lines (SES_LANG=en) are all made with this tool. The main Turkish voice of the games is
made with tools/ses-anne.py; here Turkish is Emel, used for letters and syllables (harf/) and drafts.

Usage:
    pip install edge-tts          (ffmpeg must be installed too)
    python3 tools/ses-uret.py <game-folder> lines.txt     # one sentence per line
    python3 tools/ses-uret.py <game-folder> "Aferin İpek!" "Harika!"

Each sentence becomes <game>/audio/kadin/<sha1(text)[:12]>.mp3 and is added to
<game>/audio/manifest.json ({"voices": ["kadin"], "clips": {text: id}}).
Sentences that already have a clip are skipped. The games look a sentence up by its
exact text, so the text must match the string in index.html character for character.

Voice: Microsoft Edge neural voice tr-TR-EmelNeural (natural, accent-free Turkish).
A line can pick another voice and/or speed with a prefix, e.g.
"@tr-TR-AhmetNeural|Ben Yılmaz!" or "@-30%|ba" (slower, for letters and syllables);
the prefix is not part of the text. Defaults for a whole run can be set with the
environment variables SES_DIR (the voice folder, e.g. emma), SES_VOICE, SES_RATE (e.g. -10%) and SES_PITCH (e.g. -2Hz);
SES_LANG=en records English lines: audio/en/<id>.mp3, listed under "en" in the manifest, voice
en-US-AvaMultilingualNeural at -8%.
SES_JOBS=8 records several lines at once, SES_PRUNE=1 removes the game's clips whose
sentence is not in the given lines (use it with the full list of a game's lines). Audio is trimmed, loudness normalised to
-16 LUFS and saved as 24 kHz mono MP3, like the existing clips.
"""
import asyncio, hashlib, json, os, subprocess, sys, tempfile

EN = os.environ.get('SES_LANG') == 'en'
VOICE = os.environ.get('SES_VOICE', 'en-US-AvaMultilingualNeural' if EN else 'tr-TR-EmelNeural')
RATE = os.environ.get('SES_RATE', '-8%' if EN else '+0%')
PITCH = os.environ.get('SES_PITCH', '+0Hz')
# a game can offer several voices: each is a folder in <game>/audio/ (default 'kadin'), listed in the manifest's "voices"
DIR = 'en' if EN else os.environ.get('SES_DIR', 'kadin')


def spoken(text):
    """What the voice reads: Turkish names spelled so an English voice says them right (not 'eye-pek')."""
    if EN:
        for name, say in {'Ipek': 'Eepek', 'Yılmaz': 'Yilmaz', 'Bıcır': 'Bijir'}.items():
            text = text.replace(name, say)
    return text


def clip_id(text):
    return hashlib.sha1(text.encode('utf-8')).hexdigest()[:12]


async def synth(text, voice, out_mp3, rate='+0%', pitch='+0Hz'):
    import edge_tts
    proxy = os.environ.get('HTTPS_PROXY') or os.environ.get('https_proxy')
    with tempfile.TemporaryDirectory() as td:
        raw = os.path.join(td, 'raw.mp3')
        for attempt in range(4):
            try:
                await edge_tts.Communicate(spoken(text), voice, rate=rate, pitch=pitch, proxy=proxy).save(raw)
                if os.path.getsize(raw) > 0:
                    break
            except Exception as e:  # network hiccup: retry
                if attempt == 3:
                    raise
                await asyncio.sleep(2 * (attempt + 1))
        af = ('silenceremove=start_periods=1:start_threshold=-50dB,areverse,'
              'silenceremove=start_periods=1:start_threshold=-50dB,areverse,'
              'adelay=40,apad=pad_dur=0.08,loudnorm=I=-16:TP=-1.5:LRA=11')
        subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-i', raw,
                        '-af', af, '-ar', '24000', '-ac', '1', '-b:a', '64k', out_mp3], check=True)


async def main():
    if len(sys.argv) < 3:
        print(__doc__)
        sys.exit(1)
    game = sys.argv[1].rstrip('/')
    args = sys.argv[2:]
    if len(args) == 1 and os.path.isfile(args[0]):
        lines = [l.strip() for l in open(args[0], encoding='utf-8')]
    else:
        lines = args
    lines = [l for l in lines if l and not l.startswith('#')]
    audio = os.path.join(game, 'audio')
    os.makedirs(os.path.join(audio, DIR), exist_ok=True)
    mpath = os.path.join(audio, 'manifest.json')
    man = {'voices': ['kadin'], 'clips': {}}
    if os.path.exists(mpath):
        man = json.load(open(mpath, encoding='utf-8'))
    clips = man.setdefault('en', {}) if EN else man['clips']
    if not EN and DIR not in man.setdefault('voices', []):
        man['voices'].append(DIR)
    todo = []
    keep = set()
    for line in lines:
        voice, rate = VOICE, RATE
        if line.startswith('@') and '|' in line:
            opts, line = line[1:].split('|', 1)
            for o in opts.split(','):
                if o.endswith('%'):
                    rate = o if o[0] in '+-' else '+' + o
                elif o:
                    voice = o
        cid = clip_id(line)
        keep.add(line)
        out = os.path.join(audio, DIR, cid + '.mp3')
        if clips.get(line) == cid and os.path.exists(out):
            continue
        todo.append((line, voice, rate, cid, out))
    sem = asyncio.Semaphore(int(os.environ.get('SES_JOBS', '1')))

    async def one(item):
        line, voice, rate, cid, out = item
        async with sem:
            await synth(line, voice, out, rate, PITCH)
        clips[line] = cid
        print('  +', line)
    await asyncio.gather(*(one(t) for t in todo))
    made = len(todo)
    if os.environ.get('SES_PRUNE') == '1':
        for line in [l for l in clips if l not in keep]:
            cid = clips.pop(line)
            for v in (['en'] if EN else man['voices']):
                f = os.path.join(audio, v, cid + '.mp3')
                if os.path.exists(f):
                    os.remove(f)
            print('  -', line)
    with open(mpath, 'w', encoding='utf-8') as f:
        json.dump(man, f, ensure_ascii=False, indent=1)
    print(f'{game}: {made} new clip(s), {len(clips)} in total')


asyncio.run(main())

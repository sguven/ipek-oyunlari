#!/usr/bin/env python3
"""Hayvan Jimnastik Okulu: record every line of content/voice-lines.json and write content/VOICE_REVIEW.md.

    python3 tools/hayvan-jimnastik-ses.py                     # records lines that have no clip yet (or whose text changed)
    python3 tools/hayvan-jimnastik-ses.py --only aferin_1 bitis
    python3 tools/hayvan-jimnastik-ses.py --force             # records everything again (never a "human": true line)
    python3 tools/hayvan-jimnastik-ses.py --review            # only rewrites VOICE_REVIEW.md
    SES_SAGLAYICI=elevenlabs python3 tools/hayvan-jimnastik-ses.py

Output: hayvan-jimnastik/audio/tr/<id>.mp3 (24 kHz mono, -16 LUFS) and audio/tr/_kayit.json (which provider,
seed and text made each clip). The game plays audio/tr/<id>.mp3 by id, so a human recording saved under the same
file name replaces a clip with no code change: also set "human": true on that line so this tool never overwrites it.

Providers (SES_SAGLAYICI, default voxcpm). Keys are read from a .env file at the repository root or from the
environment; they are only used here and never reach the game.
  voxcpm      the project's chosen narrator ("sevecen anne"): VoxCPM2 continuing a fixed reference recording.
              Needs ses-anne.py + ses-anne.flac (tools/ once the voice PR is merged, or SES_ANNE_DIR=<folder>).
  elevenlabs  ELEVENLABS_API_KEY, ELEVENLABS_VOICE_ID, optional ELEVENLABS_MODEL (default eleven_multilingual_v2)
  google      Google Cloud Text-to-Speech, Chirp 3 HD: GOOGLE_TTS_API_KEY, optional GOOGLE_TTS_VOICE
              (default tr-TR-Chirp3-HD-Aoede; check the current voice list in the Google docs), GOOGLE_TTS_RATE (0.92)
  edge        Microsoft Edge neural voice tr-TR-EmelNeural (free, no key; the games' earlier voice)
Switching provider re-records nothing by itself: use --force (or delete clips) to move every line to the new voice,
so the whole game keeps one narrator.
"""
import datetime, importlib.util, json, os, subprocess, sys, tempfile, urllib.request

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
GAME = os.path.join(ROOT, 'hayvan-jimnastik')
LINES = os.path.join(GAME, 'content', 'voice-lines.json')
AF = ('silenceremove=start_periods=1:start_threshold=-45dB,areverse,'
      'silenceremove=start_periods=1:start_threshold=-45dB,areverse,'
      'adelay=40,apad=pad_dur=0.08,loudnorm=I=-16:TP=-1.5:LRA=11')


def load_env():
    p = os.path.join(ROOT, '.env')
    if os.path.exists(p):
        for line in open(p, encoding='utf-8'):
            line = line.strip()
            if line and not line.startswith('#') and '=' in line:
                k, v = line.split('=', 1)
                os.environ.setdefault(k.strip(), v.strip().strip('"\''))


def finish(src, mp3):
    subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-i', src,
                    '-af', AF, '-ar', '24000', '-ac', '1', '-b:a', '64k', mp3], check=True)


def post(url, body, headers):
    req = urllib.request.Request(url, data=json.dumps(body).encode(), headers={'Content-Type': 'application/json', **headers})
    with urllib.request.urlopen(req, timeout=120) as r:
        return r.read()


class VoxCPM:
    name = 'voxcpm'

    def __init__(self):
        folder = os.environ.get('SES_ANNE_DIR') or os.path.join(ROOT, 'tools')
        path = os.path.join(folder, 'ses-anne.py')
        if not os.path.exists(path):
            sys.exit(f'ses-anne.py not found in {folder}: set SES_ANNE_DIR to the folder with ses-anne.py and ses-anne.flac')
        spec = importlib.util.spec_from_file_location('ses_anne', path)
        self.mod = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(self.mod)
        self.voice = None
        self.seed = int(os.environ.get('SES_SEED', '1'))

    def make(self, text, out_src):
        import soundfile
        self.voice = self.voice or self.mod.Voice()
        soundfile.write(out_src + '.wav', self.voice.say(text, self.seed), self.voice.rate)
        return out_src + '.wav'


class ElevenLabs:
    name = 'elevenlabs'

    def __init__(self):
        self.key, self.voice = os.environ.get('ELEVENLABS_API_KEY'), os.environ.get('ELEVENLABS_VOICE_ID')
        if not self.key or not self.voice:
            sys.exit('ELEVENLABS_API_KEY and ELEVENLABS_VOICE_ID are needed (.env)')
        self.model = os.environ.get('ELEVENLABS_MODEL', 'eleven_multilingual_v2')
        self.seed = None

    def make(self, text, out_src):
        audio = post(f'https://api.elevenlabs.io/v1/text-to-speech/{self.voice}?output_format=mp3_44100_128',
                     {'text': text, 'model_id': self.model, 'language_code': 'tr',
                      'voice_settings': {'stability': 0.6, 'similarity_boost': 0.8, 'style': 0.15, 'speed': 0.92}},
                     {'xi-api-key': self.key})
        open(out_src + '.mp3', 'wb').write(audio)
        return out_src + '.mp3'


class Google:
    name = 'google'

    def __init__(self):
        self.key = os.environ.get('GOOGLE_TTS_API_KEY')
        if not self.key:
            sys.exit('GOOGLE_TTS_API_KEY is needed (.env)')
        self.voice = os.environ.get('GOOGLE_TTS_VOICE', 'tr-TR-Chirp3-HD-Aoede')
        self.rate = float(os.environ.get('GOOGLE_TTS_RATE', '0.92'))
        self.seed = None

    def make(self, text, out_src):
        import base64
        r = json.loads(post(f'https://texttospeech.googleapis.com/v1/text:synthesize?key={self.key}',
                            {'input': {'text': text}, 'voice': {'languageCode': 'tr-TR', 'name': self.voice},
                             'audioConfig': {'audioEncoding': 'LINEAR16', 'speakingRate': self.rate, 'sampleRateHertz': 24000}}, {}))
        open(out_src + '.wav', 'wb').write(base64.b64decode(r['audioContent']))
        return out_src + '.wav'


class Edge:
    name = 'edge'

    def __init__(self):
        self.voice = os.environ.get('SES_VOICE', 'tr-TR-EmelNeural')
        self.seed = None

    def make(self, text, out_src):
        import asyncio, edge_tts
        proxy = os.environ.get('HTTPS_PROXY') or os.environ.get('https_proxy')
        asyncio.run(edge_tts.Communicate(text, self.voice, rate='-8%', proxy=proxy).save(out_src + '.mp3'))
        return out_src + '.mp3'


PROVIDERS = {'voxcpm': VoxCPM, 'elevenlabs': ElevenLabs, 'google': Google, 'edge': Edge}


def words(text):
    return len(text.replace('...', ' ').replace('…', ' ').split())


def review(data, log):
    folder = os.path.join(GAME, data['narrator']['folder'])
    out = ['# Hayvan Jimnastik Okulu: seslendirme kontrol listesi', '',
           'Bu dosya `tools/hayvan-jimnastik-ses.py` ile `content/voice-lines.json` dosyasından üretilir. '
           'Ana dili Türkçe olan biri her satırı dinleyip son sütunu doldurmalı. '
           '**Hece** işaretli satırları mutlaka elle dinleyin: ses modeli tek hece ve kısa kelimelerde yanılabilir.', '',
           f"Anlatıcı: {data['narrator']['description']}", '',
           'Bir satırı insan kaydıyla değiştirmek için aynı adla `audio/tr/<id>.mp3` koyun ve satıra `"human": true` ekleyin.', '',
           '| # | id | Cümle | Kelime | Nerede | Dosya | Kaynak | Elle dinle | Dinleyen notu |', '|---|---|---|---|---|---|---|---|---|']
    for i, l in enumerate(data['lines'], 1):
        f = os.path.join(folder, l['id'] + '.mp3')
        rec = log.get(l['id'], {})
        status = 'var' if os.path.exists(f) else '**YOK**'
        if os.path.exists(f) and rec.get('text') not in (None, l['text']) and not l.get('human'):
            status = '**eski metin**'
        src = 'insan kaydı' if l.get('human') else (rec.get('provider', '-') + (f" (seed {rec['seed']})" if rec.get('seed') else ''))
        flag = '**EVET (hece)**' if l.get('syllable') else ''
        if rec.get('stt'):
            flag = (flag + ' ' if flag else '') + '**' + rec['stt'] + '**'
        wc = words(l['text'])
        wc_s = f'{wc}' + (' (ebeveyn metni)' if l.get('fixedByParent') else (' **>8**' if wc > 8 else ''))
        out.append(f"| {i} | `{l['id']}` | {l['text']} | {wc_s} | {l.get('where', '')} | {status} | {src} | {flag} | |")
    groups = {}
    for l in data['lines']:
        groups.setdefault(l['group'], []).append(l['id'])
    out += ['', '## Değişkenli gruplar', '', 'Oyun bu gruplardan rastgele seçer ve aynı satırı arka arkaya çalmaz.', '']
    for g, ids in groups.items():
        if len(ids) > 1:
            out.append(f'- `{g}`: {len(ids)} satır')
    open(os.path.join(GAME, 'content', 'VOICE_REVIEW.md'), 'w', encoding='utf-8').write('\n'.join(out) + '\n')


def main():
    load_env()
    args = sys.argv[1:]
    data = json.load(open(LINES, encoding='utf-8'))
    folder = os.path.join(GAME, data['narrator']['folder'])
    os.makedirs(folder, exist_ok=True)
    logp = os.path.join(folder, '_kayit.json')
    log = json.load(open(logp, encoding='utf-8')) if os.path.exists(logp) else {}
    ids = [l['id'] for l in data['lines']]
    if len(ids) != len(set(ids)):
        sys.exit('duplicate ids in voice-lines.json')
    if '--review' not in args:
        force = '--force' in args
        only = set(args[args.index('--only') + 1:]) if '--only' in args else None
        prov = None
        for l in data['lines']:
            if only is not None and l['id'] not in only:
                continue
            out = os.path.join(folder, l['id'] + '.mp3')
            if l.get('human'):
                continue                                   # a person's recording is never overwritten
            fresh = os.path.exists(out) and log.get(l['id'], {}).get('text') == l['text']
            if fresh and not force and only is None:
                continue
            prov = prov or PROVIDERS[os.environ.get('SES_SAGLAYICI', 'voxcpm')]()
            for attempt in range(3):          # very short lines (one syllable) sometimes come out empty: try another take
                try:
                    with tempfile.TemporaryDirectory() as td:
                        finish(prov.make(l['text'], os.path.join(td, 'a')), out)
                    break
                except subprocess.CalledProcessError:
                    if os.path.exists(out):
                        os.remove(out)
                    if attempt == 2 or prov.seed is None:
                        print('  ! could not record', l['id'], flush=True)
                        break
                    prov.seed += 1
            if not os.path.exists(out):
                continue
            log[l['id']] = {'text': l['text'], 'provider': prov.name, 'seed': prov.seed,
                            'date': datetime.date.today().isoformat()}
            json.dump(log, open(logp, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
            print('  +', l['id'], l['text'], flush=True)
    review(data, log)
    print('VOICE_REVIEW.md written')


if __name__ == '__main__':
    main()

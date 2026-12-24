#!/usr/bin/env python3
"""Record Turkish lines with the games' main voice: a warm young mother talking to her little girl.

Usage:
    pip install voxcpm soundfile        (ffmpeg too; the model is a 5 GB download, no GPU needed)
    python3 tools/ses-anne.py <game-folder> lines.txt     # one sentence per line
    python3 tools/ses-anne.py <game-folder> "Aferin İpek!" "Harika!"

Writes <game>/audio/kadin/<sha1(text)[:12]>.mp3 and lists it in <game>/audio/manifest.json, like
tools/ses-uret.py. Lines that already have a clip are skipped; SES_FORCE=1 records them again and
SES_SEED=7 gives another take when a word came out wrong.

The voice is synthetic: it was made from a written description with VoxCPM2 (Apache-2.0,
https://huggingface.co/openbmb/VoxCPM2) and belongs to no real person. tools/ses-anne.flac is the sample
every clip continues from, so do not replace it unless every clip is recorded again.
On a 4-core CPU a second of speech takes about 4 seconds. One process needs about 7 GB of memory.
Listen to (or transcribe) new clips: single letters and syllables often come out wrong, use ses-uret.py for them.
VOXCPM_DIR can point to an already downloaded copy of the model.
"""
import hashlib, json, os, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
REF = os.path.join(HERE, 'ses-anne.flac')
REF_TEXT = 'Merhaba İpek! Haydi ağacımızı birlikte süsleyelim! Kırmızı topu bul ve ağaca as. Aferin, çok güzel oldu!'
STEPS = 6
# trims only real silence: a higher threshold cuts the soft start or end of short words (Fil, Soğan, Baş)
AF = ('silenceremove=start_periods=1:start_threshold=-60dB:start_silence=0.1,areverse,'
      'silenceremove=start_periods=1:start_threshold=-60dB:start_silence=0.12,areverse,'
      'adelay=20,apad=pad_dur=0.08,loudnorm=I=-16:TP=-1.5:LRA=11')


def clip_id(text):
    return hashlib.sha1(text.encode('utf-8')).hexdigest()[:12]


def to_mp3(wav, mp3):
    subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-i', wav,
                    '-af', AF, '-ar', '24000', '-ac', '1', '-b:a', '64k', mp3], check=True)


class Voice:
    def __init__(self):
        import torch
        if not hasattr(torch.jit, 'script'):  # voxcpm still uses it, new torch versions dropped it
            torch.jit.script = lambda f, *a, **k: f
        from voxcpm import VoxCPM
        self.torch = torch
        self.model = VoxCPM.from_pretrained(os.environ.get('VOXCPM_DIR', 'openbmb/VoxCPM2'),
                                            load_denoiser=False, optimize=False)
        self.rate = self.model.tts_model.sample_rate

    def say(self, text, seed):
        self.torch.manual_seed(seed)
        return self.model.generate(text=text, prompt_wav_path=REF, prompt_text=REF_TEXT, reference_wav_path=REF,
                                   inference_timesteps=STEPS, max_len=int(12 + len(text) * 1.1), retry_badcase=False)


def main():
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    import soundfile
    game, args = sys.argv[1].rstrip('/'), sys.argv[2:]
    if len(args) == 1 and os.path.isfile(args[0]):
        args = open(args[0], encoding='utf-8').read().splitlines()
    lines = [l.strip() for l in args if l.strip() and not l.startswith('#')]
    folder = os.path.join(game, 'audio', 'kadin')
    os.makedirs(folder, exist_ok=True)
    mpath = os.path.join(game, 'audio', 'manifest.json')
    man = json.load(open(mpath, encoding='utf-8')) if os.path.exists(mpath) else {'voices': ['kadin'], 'clips': {}}
    force, seed, voice = os.environ.get('SES_FORCE') == '1', int(os.environ.get('SES_SEED', '1')), None
    for line in lines:
        cid = clip_id(line)
        out = os.path.join(folder, cid + '.mp3')
        if not force and man['clips'].get(line) == cid and os.path.exists(out):
            continue
        voice = voice or Voice()
        with tempfile.TemporaryDirectory() as td:
            wav = os.path.join(td, 'a.wav')
            soundfile.write(wav, voice.say(line, seed), voice.rate)
            to_mp3(wav, out)
        man['clips'][line] = cid
        print('  +', line, flush=True)
    with open(mpath, 'w', encoding='utf-8') as f:
        json.dump(man, f, ensure_ascii=False, indent=1)
    print(f'{game}: {len(man["clips"])} Turkish clips')


if __name__ == '__main__':
    main()

#!/usr/bin/env python3
"""Hayvan Jimnastik Okulu: özgün müzik döngüleri ve alkış sesi üretir (lisans sorunu yok, CC0).

    python3 tools/hayvan-jimnastik-muzik.py            # eksik dosyaları üretir
    python3 tools/hayvan-jimnastik-muzik.py --force    # hepsini yeniden üretir

Gerekenler: numpy ve ffmpeg. Çıktılar hayvan-jimnastik/assets/music/*.mp3 ve assets/sounds/alkis.mp3.
Melodiler bu dosyada nota nota yazılıdır; başka bir eserden alınmamıştır. Bir parça beğenilmezse aynı adla
gerçek bir kayıt (lisansı assets/manifest.json'a yazılarak) konabilir.
"""
import os, subprocess, sys
import numpy as np

SR = 44100
GAME = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'hayvan-jimnastik')
rng = np.random.default_rng(7)

def hz(midi): return 440.0 * 2 ** ((midi - 69) / 12)

def env(n, a=0.005, d=0.25):
    t = np.arange(n) / SR
    e = np.minimum(1, t / a) * np.exp(-t / d)
    return e

def marimba(f, dur, vol=0.3):
    n = int(dur * SR); t = np.arange(n) / SR
    s = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t / 0.05)
    return vol * s * env(n, 0.003, 0.35)

def bell(f, dur, vol=0.25):
    n = int(dur * SR); t = np.arange(n) / SR
    s = np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 2.01 * t) * np.exp(-t / 0.4) + 0.15 * np.sin(2 * np.pi * f * 3 * t) * np.exp(-t / 0.2)
    return vol * s * env(n, 0.004, 0.9)

def pluck(f, dur, vol=0.22):
    n = int(dur * SR); t = np.arange(n) / SR
    s = sum(np.sin(2 * np.pi * f * k * t) / k ** 1.4 for k in range(1, 6))
    return vol * s * env(n, 0.002, 0.18)

def bass(f, dur, vol=0.28):
    n = int(dur * SR); t = np.arange(n) / SR
    s = np.sin(2 * np.pi * f * t) + 0.2 * np.sin(2 * np.pi * f * 2 * t)
    return vol * s * env(n, 0.01, 0.45)

def shaker(dur, vol=0.04):
    n = int(dur * SR)
    x = rng.standard_normal(n)
    x = np.diff(np.concatenate([[0], x]))          # tiz gürültü
    return vol * x * env(n, 0.002, 0.03)

def render(bpm, bars, parts, beats_per_bar=4):
    beat = 60.0 / bpm
    total = int(bars * beats_per_bar * beat * SR)
    out = np.zeros(total + SR * 2)
    for inst, notes in parts:
        for start, midi, length in notes:
            i = int(start * beat * SR)
            s = inst(hz(midi), length * beat) if midi is not None else inst(length * beat)
            out[i:i + len(s)] += s
    # döngü: taşan kuyruğu başa ekle ki dikiş duyulmasın
    tail = out[total:]; out = out[:total]; out[:len(tail)] += tail[:total]
    return out

def chords_to_notes(prog, beats_per_chord, octave_shift=0):
    notes = []
    for i, ch in enumerate(prog):
        for j, m in enumerate(ch):
            notes.append((i * beats_per_chord + j * (beats_per_chord / len(ch)), m + octave_shift, beats_per_chord / len(ch) * 1.6))
    return notes

def seq(pattern, start=0):
    """pattern: [(midi|None, beats), ...] ardışık"""
    t = start; out = []
    for m, b in pattern:
        if m is not None: out.append((t, m, b))
        t += b
    return out

# --- parçalar (hepsi özgün) ---
def salon():
    F, Dm, Bb, C = [53, 57, 60, 65], [50, 53, 57, 62], [46, 50, 53, 58], [48, 52, 55, 60]
    prog = [F, Dm, Bb, C, F, Dm, Bb, C]
    arps = chords_to_notes([[n + 12 for n in c] for c in prog], 4)
    bl = [(i * 4, c[0] - 12, 3.5) for i, c in enumerate(prog)]
    return render(90, 8, [(lambda f, d: marimba(f, d, 0.16), arps), (lambda f, d: bass(f, d, 0.18), bl)])

def neseli():
    C, Am, F, G = [60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]
    prog = [C, Am, F, G, C, Am, F, G]
    mel = seq([(72, .5), (74, .5), (76, 1), (79, 1), (76, 1),
               (72, .5), (74, .5), (76, 1), (72, 2),
               (77, .5), (76, .5), (74, 1), (72, 1), (69, 1),
               (71, .5), (72, .5), (74, 1), (79, 2),
               (72, .5), (74, .5), (76, 1), (79, 1), (81, 1),
               (79, .5), (77, .5), (76, 1), (72, 2),
               (77, .5), (76, .5), (74, 1), (72, 1), (74, 1),
               (76, 1), (74, 1), (72, 2)])
    comp = [(i * 4 + k, c[k % 3], 0.9) for i, c in enumerate(prog) for k in (1, 3)]
    bl = [(i * 4 + k, c[0] - 12, 1.8) for i, c in enumerate(prog) for k in (0, 2)]
    sh = [(i * 0.5, None, 0.5) for i in range(64)]
    return render(120, 8, [(lambda f, d: marimba(f, d, 0.2), mel), (lambda f, d: pluck(f, d, 0.12), comp),
                           (lambda f, d: bass(f, d, 0.22), bl), (lambda d: shaker(d, 0.03), sh)])

def sakin():
    G, Em, C, D = [55, 59, 62], [52, 55, 59], [48, 52, 55], [50, 54, 57]
    prog = [G, Em, C, D, G, Em, C, D]
    mel = seq([(74, 2), (71, 1), (72, 1), (74, 3), (None, 1),
               (76, 2), (74, 1), (72, 1), (71, 3), (None, 1),
               (72, 2), (71, 1), (69, 1), (67, 2), (69, 2),
               (71, 2), (69, 1), (66, 1), (67, 4)])
    arps = chords_to_notes(prog, 4)
    return render(72, 8, [(lambda f, d: bell(f, d, 0.16), mel), (lambda f, d: marimba(f, d, 0.08), arps),
                          (lambda f, d: bass(f, d, 0.12), [(i * 4, c[0] - 12, 4) for i, c in enumerate(prog)])])

def enerjik():
    A, D, E, Fs = [57, 61, 64], [50, 54, 57], [52, 56, 59], [54, 57, 61]
    prog = [A, D, A, E, A, D, Fs, E]
    riff = []
    for i, c in enumerate(prog):
        for k, m in enumerate([c[0] + 12, c[1] + 12, c[2] + 12, c[1] + 12, c[2] + 12, c[0] + 24, c[2] + 12, c[1] + 12]):
            riff.append((i * 4 + k * 0.5, m, 0.45))
    bl = [(i * 4 + k, c[0] - 12, 0.9) for i, c in enumerate(prog) for k in range(4)]
    sh = [(i * 0.5, None, 0.5) for i in range(64)]
    return render(132, 8, [(lambda f, d: pluck(f, d, 0.16), riff), (lambda f, d: bass(f, d, 0.22), bl), (lambda d: shaker(d, 0.04), sh)])

def alkis():
    dur = 4.5; n = int(dur * SR); out = np.zeros(n)
    t = np.arange(n) / SR
    density = np.interp(t, [0, 0.6, 2.8, 4.5], [5, 90, 70, 0])   # saniyede alkış sayısı
    for i in range(int(density.sum() / SR)):
        when = rng.choice(n, p=density / density.sum())
        L = int(0.025 * SR)
        x = rng.standard_normal(L)
        # el çırpma: kısa, tiz, hızlı sönen gürültü; her el biraz farklı tınlar
        b = rng.uniform(0.6, 1.0)
        x = np.convolve(x, [1, -b], 'same') * np.exp(-np.arange(L) / (rng.uniform(0.003, 0.007) * SR))
        out[when:when + L] += x[:max(0, min(L, n - when))] * rng.uniform(0.2, 0.5)
    out *= np.interp(t, [0, 0.4, 3.6, 4.5], [0.3, 1, 0.8, 0])
    return out

TRACKS = {'assets/music/salon.mp3': salon, 'assets/music/neseli.mp3': neseli, 'assets/music/sakin.mp3': sakin,
          'assets/music/enerjik.mp3': enerjik, 'assets/sounds/alkis.mp3': alkis}

def save(path, x):
    x = x / (np.max(np.abs(x)) + 1e-9) * 0.7
    pcm = (x * 32767).astype('<i2').tobytes()
    os.makedirs(os.path.dirname(path), exist_ok=True)
    subprocess.run(['ffmpeg', '-v', 'quiet', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '96k', path], input=pcm, check=True)

if __name__ == '__main__':
    force = '--force' in sys.argv
    for rel, fn in TRACKS.items():
        p = os.path.join(GAME, rel)
        if os.path.exists(p) and not force: continue
        save(p, fn()); print('  +', rel)

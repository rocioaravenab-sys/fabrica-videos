"""Compone y sintetiza riffs de metal originales (sin muestras ni derechos de terceros).

    python3 tools/riffs.py apps/metalchile/music

Necesita numpy, scipy y ffmpeg. Deja riff-<nombre>.m4a de ~32 s cada uno.
Afinación drop D: la cuerda más grave es D2 (73.4 Hz). Cada riff se describe en semicorcheas.
"""
import subprocess
import sys
from pathlib import Path

import numpy as np
from scipy.signal import butter, sosfilt

SR = 44100
RNG = np.random.default_rng(7)
D2 = 73.42


def lp(x, f, order=4):
    return sosfilt(butter(order, f, 'low', fs=SR, output='sos'), x)


def hp(x, f, order=2):
    return sosfilt(butter(order, f, 'high', fs=SR, output='sos'), x)


def bp(x, lo, hi):
    return sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), x)


def saw(f, t, phase):
    return 2 * ((t * f + phase) % 1) - 1


def guitar_track(events, step, total, detune, jitter):
    """events: (paso, largo_en_pasos, semitono_sobre_D, apagado, tipo) → pista DI y luego distorsionada."""
    di = np.zeros(total)
    for start, length, semi, mute, kind in events:
        f = D2 * 2 ** (semi / 12)
        dur = length * step + (0.02 if mute else 0.25)
        n = int(dur * SR)
        t = np.arange(n) / SR
        ratios = {'5': [1, 1.4983, 2], '1': [1, 2], 'b5': [1, 1.4142, 2]}[kind]
        note = np.zeros(n)
        for r in ratios:
            c = 2 ** (RNG.uniform(-detune, detune) / 1200)
            note += saw(f * r * c, t, RNG.random())
        tau = 0.07 if mute else 2.0
        env = np.minimum(t / 0.002, 1) * np.exp(-t / tau)
        if not mute:
            env *= np.clip((length * step + 0.05 - t) / 0.05, 0, 1)
        note = note * env
        note = lp(note, 700 if mute else 2600, 2)
        note[: int(0.004 * SR)] += RNG.normal(0, 0.6, int(0.004 * SR))  # púa
        i = int((start * step + RNG.uniform(0, jitter)) * SR)
        j = min(total, i + n)
        di[i:j] += note[: j - i]
    di = hp(di, 100)
    wet = np.tanh(18 * di)
    wet = np.tanh(3 * lp(wet, 5000))  # segunda etapa del amplificador
    wet = lp(hp(wet, 90), 5500)  # gabinete
    return wet / (np.max(np.abs(wet)) + 1e-9)


def bass_track(events, step, total):
    out = np.zeros(total)
    for start, length, semi, mute, kind in events:
        f = D2 / 2 * 2 ** (semi / 12)
        n = int((length * step + 0.01) * SR)
        t = np.arange(n) / SR
        x = 0.7 * np.sin(2 * np.pi * f * t) + 0.3 * saw(f, t, 0)
        x *= np.minimum(t / 0.003, 1) * np.clip((length * step - t) / 0.02, 0, 1)
        i = int(start * step * SR)
        j = min(total, i + n)
        out[i:j] += x[: j - i]
    return lp(np.tanh(2 * out), 500)


def kick(n=0.35):
    t = np.arange(int(n * SR)) / SR
    f = 50 + 110 * np.exp(-t / 0.03)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.18)
    x[: int(0.003 * SR)] += RNG.normal(0, 0.5, int(0.003 * SR))
    return x


def snare(n=0.3):
    t = np.arange(int(n * SR)) / SR
    noise = bp(RNG.normal(0, 1, len(t)), 1200, 7000) * np.exp(-t / 0.09)
    tone = np.sin(2 * np.pi * 190 * t) * np.exp(-t / 0.05)
    return 0.9 * noise + 0.6 * tone


def hat(n=0.06):
    t = np.arange(int(n * SR)) / SR
    return hp(RNG.normal(0, 1, len(t)), 7000) * np.exp(-t / 0.018) * 0.35


def crash(n=2.0):
    t = np.arange(int(n * SR)) / SR
    return hp(RNG.normal(0, 1, len(t)), 3500) * np.exp(-t / 0.7) * 0.4


def drum_track(bars, step, total, steps_per_bar=16):
    """bars: lista de dicts {'k': '...', 's': '...', 'h': '...', 'c': '...'} con 'x' en los pasos que suenan."""
    out = np.zeros(total)
    sounds = {'k': kick(), 's': snare(), 'h': hat(), 'c': crash()}
    for b, bar in enumerate(bars):
        for key, pat in bar.items():
            for s, ch in enumerate(pat):
                if ch != 'x':
                    continue
                i = int(((b * steps_per_bar + s) * step + RNG.uniform(0, 0.004)) * SR)
                x = sounds[key] * RNG.uniform(0.85, 1.0)
                j = min(total, i + len(x))
                out[i:j] += x[: j - i]
    return out


def song(bpm, bars_events, drum_bars, repeat):
    step = 60 / bpm / 4
    events = []
    bar_len = 16
    for r in range(repeat):
        for b, ev in enumerate(bars_events):
            off = (r * len(bars_events) + b) * bar_len
            events += [(s + off, l, n, m, k) for s, l, n, m, k in ev]
    drums = []
    for r in range(repeat):
        drums += drum_bars(r)
    total = int((len(drums) * bar_len * step + 2.5) * SR)
    gl = guitar_track(events, step, total, detune=6, jitter=0.006)
    gr = guitar_track(events, step, total, detune=8, jitter=0.009)
    bass = bass_track(events, step, total)
    dr = drum_track(drums, step, total)
    dr /= np.max(np.abs(dr)) + 1e-9
    left = 0.55 * gl + 0.15 * gr + 0.35 * bass + 0.6 * dr
    right = 0.15 * gl + 0.55 * gr + 0.35 * bass + 0.6 * dr
    st = np.stack([left, right], 1)
    st = np.tanh(1.1 * st / np.max(np.abs(st)))
    st = np.stack([lp(st[:, 0], 11000, 2), lp(st[:, 1], 11000, 2)], 1)
    return st / np.max(np.abs(st)) * 0.95


M = True   # apagado con la palma
O = False  # abierto


def chug(steps, semi=0, kind='1'):
    return [(s, 1, semi, M, kind) for s in steps]


# 1) Thrash: galope rápido en D con acentos que suben.
def thrash():
    gallop = [0, 2, 3, 4, 6, 7, 8, 10, 11]
    a = chug(gallop) + [(12, 2, 3, O, '5'), (14, 2, 5, O, '5')]
    b = chug(gallop) + [(12, 2, 6, O, 'b5'), (14, 2, 5, O, '5')]
    c = chug(gallop) + [(12, 1, 8, O, '5'), (13, 1, 7, O, '5'), (14, 2, 6, O, 'b5')]
    d = [(0, 4, 3, O, '5'), (4, 4, 1, O, '5'), (8, 8, 0, O, '5')]
    beat = {'k': 'x.x.x.x.x.x.x.x.', 's': '....x.......x...', 'h': 'x.x.x.x.x.x.x.x.'}
    fill = {'k': 'x.x.x.x.x.......', 's': '....x.....xxxxxx', 'h': 'x.x.x.x.........'}

    def drums(r):
        first = dict(beat, c='x...............') if r == 0 else beat
        return [first, beat, beat, fill]

    return 176, [a, b, c, d], drums, 4


# 2) Groove: síncopas pesadas a medio tiempo.
def groove():
    a = chug([0, 1, 3, 6, 7, 9]) + [(10, 2, 1, O, '5'), (12, 1, 0, M, '1'), (13, 1, 0, M, '1'), (14, 2, 3, O, '5')]
    b = chug([0, 1, 3, 6, 7, 9]) + [(10, 3, 5, O, '5'), (13, 3, 6, O, 'b5')]
    c = chug([0, 1, 3, 6, 7, 9]) + [(10, 2, 1, O, '5'), (12, 4, 10, O, '5')]
    d = [(0, 6, 8, O, '5'), (6, 2, 7, O, '5'), (8, 8, 0, O, '5')]
    beat = {'k': 'xx.x..xx.x......', 's': '........x.......', 'h': 'x...x...x...x...'}

    def drums(r):
        return [dict(beat, c='x...............'), beat, beat, {'k': 'x.....x.........', 's': '........x...xxxx', 'h': 'x...x...........'}]

    return 104, [a, b, c, d], drums, 4


# 3) Pesado y lento, con acordes largos y doble bombo.
def doom():
    a = [(0, 6, 0, O, '5'), (6, 2, 3, O, '5'), (8, 8, 1, O, '5')]
    b = [(0, 6, 0, O, '5'), (6, 2, 5, O, '5'), (8, 4, 6, O, 'b5'), (12, 4, 5, O, '5')]
    beat = {'k': 'x.xxx.xxx.xxx.xx', 's': '....x.......x...', 'h': 'x.x.x.x.x.x.x.x.'}

    def drums(r):
        return [dict(beat, c='x...............'), beat]

    return 84, [a, b], drums, 5


if __name__ == '__main__':
    out = Path(sys.argv[1] if len(sys.argv) > 1 else '.')
    out.mkdir(parents=True, exist_ok=True)
    for name, fn in [('thrash', thrash), ('groove', groove), ('pesado', doom)]:
        bpm, bars, drums, rep = fn()
        st = song(bpm, bars, drums, rep)
        wav = out / f'riff-{name}.wav'
        from scipy.io import wavfile
        wavfile.write(wav, SR, (st * 32767).astype(np.int16))
        m4a = out / f'riff-{name}.m4a'
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', str(wav), '-c:a', 'aac', '-b:a', '160k', str(m4a)], check=True)
        wav.unlink()
        print(m4a, f'{len(st) / SR:.1f} s')

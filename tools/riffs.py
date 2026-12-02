"""Compone y sintetiza riffs de metal originales (sin muestras ni derechos de terceros).

    python3 tools/riffs.py apps/metalchile/music

Necesita numpy, scipy y ffmpeg. Deja riff-<nombre>.m4a de ~32 s cada uno.
Afinación drop D: la cuerda más grave es D2 (73.4 Hz). Cada riff se describe en semicorcheas.
"""
import subprocess
import sys
from pathlib import Path

import numpy as np
from scipy.signal import butter, fftconvolve, lfilter, sosfilt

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


def peak(x, f, gain_db, q=1.0):
    """Ecualizador de campana (RBJ)."""
    a = 10 ** (gain_db / 40)
    w = 2 * np.pi * f / SR
    al = np.sin(w) / (2 * q)
    b = [1 + al * a, -2 * np.cos(w), 1 - al * a]
    den = [1 + al / a, -2 * np.cos(w), 1 - al / a]
    return lfilter(np.array(b) / den[0], np.array(den) / den[0], x)


def pluck(f, n, damp, bright):
    """Cuerda pulsada (Karplus-Strong): ruido que recorre un retardo con pérdidas, como una cuerda real."""
    N = max(2, int(round(SR / f)))
    exc = RNG.normal(0, 1, N)
    exc = lp(exc, bright, 1)
    x = np.zeros(n)
    x[:N] = exc
    a = np.zeros(N + 2)
    a[0] = 1
    a[N] = -damp / 2
    a[N + 1] = -damp / 2
    return lfilter([1], a, x)


def room(x, secs=1.1, wet=0.14):
    n = int(secs * SR)
    t = np.arange(n) / SR
    ir = lp(RNG.normal(0, 1, n), 6000, 1) * np.exp(-t / (secs / 5))
    ir[: int(0.012 * SR)] = 0
    ir /= np.sqrt(np.sum(ir ** 2))
    return (1 - wet) * x + wet * fftconvolve(x, ir)[: len(x)]


def real_guitar_track(events, step, total, jitter, seed):
    """Guitarra más natural: cada acorde son 3 cuerdas pulsadas con rasgueo, apagado con la palma,
    amplificador con dos etapas de saturación asimétrica y gabinete 4x12 aproximado."""
    rng = np.random.default_rng(seed)
    di = np.zeros(total)
    for start, length, semi, mute, kind in events:
        f = D2 * 2 ** (semi / 12)
        dur = length * step + (0.03 if mute else 0.35)
        n = int(dur * SR)
        ratios = {'5': [1, 1.4983, 2], '1': [1, 2], 'b5': [1, 1.4142, 2]}[kind]
        vel = rng.uniform(0.8, 1.0)
        note = np.zeros(n)
        for k, r in enumerate(ratios):
            c = 2 ** (rng.uniform(-4, 4) / 1200)
            s_ = pluck(f * r * c, n, 0.986 if mute else 0.9985, 1800 if mute else 5000)
            off = int(k * rng.uniform(0.002, 0.006) * SR)  # rasgueo: las cuerdas no suenan a la vez
            note[off:] += s_[: n - off] * (1 - 0.15 * k)
        if not mute:
            t = np.arange(n) / SR
            note *= np.clip((length * step + 0.04 - t) / 0.04, 0, 1)
        i = int((start * step + rng.uniform(0, jitter)) * SR)
        j = min(total, i + n)
        di[i:j] += vel * note[: j - i]
    di /= np.max(np.abs(di)) + 1e-9
    x = hp(di, 110)  # "tight" antes del amplificador
    x = peak(x, 800, 4, 0.8)
    x = np.tanh(9 * x + 0.15) - np.tanh(0.15)  # válvula asimétrica
    x = hp(x, 60)
    x = np.tanh(2.5 * lp(x, 7000))
    # Gabinete 4x12: cuerpo en graves, mitad algo hundida, presencia y caída fuerte arriba de 5 kHz.
    x = peak(x, 110, 4, 1.2)
    x = peak(x, 450, -4, 1.0)
    x = peak(x, 2600, 3, 1.5)
    x = lp(hp(x, 75), 5000, 6)
    return x / (np.max(np.abs(x)) + 1e-9)


def real_bass_track(events, step, total):
    out = np.zeros(total)
    for start, length, semi, mute, kind in events:
        f = D2 / 2 * 2 ** (semi / 12)
        n = int((length * step + 0.02) * SR)
        s_ = pluck(f, n, 0.997, 1200)
        t = np.arange(n) / SR
        s_ *= np.clip((length * step + 0.02 - t) / 0.02, 0, 1)
        i = int(start * step * SR)
        j = min(total, i + n)
        out[i:j] += s_[: j - i]
    out /= np.max(np.abs(out)) + 1e-9
    return lp(np.tanh(2.5 * out), 900)


def real_kick(n=0.4):
    t = np.arange(int(n * SR)) / SR
    f = 48 + 90 * np.exp(-t / 0.025)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.16)
    click = bp(RNG.normal(0, 1, len(t)), 2500, 7000) * np.exp(-t / 0.004) * 0.5
    return body + click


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


def drum_track(bars, step, total, steps_per_bar=16, real=False):
    """bars: lista de dicts {'k': '...', 's': '...', 'h': '...', 'c': '...'} con 'x' en los pasos que suenan."""
    out = np.zeros(total)
    sounds = {'k': real_kick() if real else kick(), 's': snare(), 'h': hat(), 'c': crash()}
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


def song(bpm, bars_events, drum_bars, repeat, real=False):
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
    if real:
        # Dos tomas distintas de guitarra (izquierda y derecha), como se graba en estudio.
        gl = real_guitar_track(events, step, total, 0.008, 1)
        gr = real_guitar_track(events, step, total, 0.010, 2)
        bass = real_bass_track(events, step, total)
        dr = drum_track(drums, step, total, real=True)
        dr = room(dr / (np.max(np.abs(dr)) + 1e-9), 1.3, 0.22)
        gl, gr = room(gl, 0.9, 0.10), room(gr, 0.9, 0.10)
    else:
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

    return 84, [a, b], drums, 5, True


if __name__ == '__main__':
    out = Path(sys.argv[1] if len(sys.argv) > 1 else '.')
    out.mkdir(parents=True, exist_ok=True)
    only = sys.argv[2:]
    for name, fn in [('thrash', thrash), ('groove', groove), ('pesado', doom)]:
        if only and name not in only:
            continue
        bpm, bars, drums, rep, *real = fn()
        st = song(bpm, bars, drums, rep, real=bool(real))
        wav = out / f'riff-{name}.wav'
        from scipy.io import wavfile
        wavfile.write(wav, SR, (st * 32767).astype(np.int16))
        m4a = out / f'riff-{name}.m4a'
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', str(wav), '-c:a', 'aac', '-b:a', '160k', str(m4a)], check=True)
        wav.unlink()
        print(m4a, f'{len(st) / SR:.1f} s')

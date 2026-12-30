"""Compone y sintetiza música original estilo videojuego de 16 bits (sin muestras ni derechos de terceros).

    python3 tools/chiptune.py apps/miheroepixel/music aventura jefe navidad
    python3 tools/chiptune.py apps/we2games/music lechugazo

Necesita numpy, scipy y ffmpeg. Deja chip-<nombre>.m4a de ~30 s cada uno, que se pueden repetir en bucle.
Voces: melodía en onda de pulso con vibrato, armonía en pulso suave, bajo en triángulo, batería de ruido,
y un eco corto con reverberación, como en las consolas de 16 bits.
"""
import subprocess
import sys
from pathlib import Path

import numpy as np
from scipy.signal import butter, sosfilt

SR = 44100
RNG = np.random.default_rng(16)
NOTE = {'C': 0, 'C#': 1, 'Db': 1, 'D': 2, 'D#': 3, 'Eb': 3, 'E': 4, 'F': 5, 'F#': 6, 'Gb': 6, 'G': 7, 'G#': 8, 'Ab': 8, 'A': 9, 'A#': 10, 'Bb': 10, 'B': 11}


def hz(n):
    if n in (None, '-', '.'):
        return None
    name, octv = n[:-1], int(n[-1])
    return 440.0 * 2 ** ((NOTE[name] + 12 * (octv + 1) - 69) / 12)


def lp(x, f):
    return sosfilt(butter(2, f, 'low', fs=SR, output='sos'), x)


def hp(x, f):
    return sosfilt(butter(1, f, 'high', fs=SR, output='sos'), x)


def env(n, a=0.004, d=0.08, s=0.7, r=0.04):
    t = np.arange(n) / SR
    e = np.where(t < a, t / a, s + (1 - s) * np.exp(-(t - a) / d))
    rel = int(r * SR)
    if rel < n:
        e[-rel:] *= np.linspace(1, 0, rel)
    return e


def pulse(f, n, duty=0.5, vib=0.0, vib_delay=0.12):
    t = np.arange(n) / SR
    v = vib * np.sin(2 * np.pi * 5.5 * t) * np.clip((t - vib_delay) / 0.1, 0, 1)
    ph = np.cumsum(f * 2 ** (v / 12) / SR)
    return np.where((ph % 1) < duty, 1.0, -1.0)


def tri(f, n):
    ph = (np.arange(n) * f / SR) % 1
    return 4 * np.abs(ph - 0.5) - 1


def voice(seq, step, kind, gain, total, **kw):
    """seq: lista de (nota, pasos). Una nota se sostiene la cantidad de pasos indicada."""
    out = np.zeros(total)
    pos = 0
    for note, steps in seq:
        n = int(steps * step * SR)
        f = hz(note)
        if f and pos < total:
            m = min(n, total - pos)
            if kind == 'pulse':
                w = pulse(f, m, kw.get('duty', 0.5), kw.get('vib', 0.0)) * env(m, d=kw.get('decay', 0.18), s=kw.get('sustain', 0.6))
            else:
                w = tri(f, m) * env(m, a=0.002, d=0.12, s=0.85, r=0.02)
            out[pos:pos + m] += gain * w
        pos += n
    return out


def drums(pattern, step, total, gain=0.5):
    """pattern: cadena por paso: k = bombo, s = caja, h = platillo, . = nada."""
    out = np.zeros(total)
    n = int(step * SR)
    for i in range(total // n):
        c = pattern[i % len(pattern)]
        t = np.arange(n) / SR
        if c == 'k':
            f = 150 * np.exp(-t * 28) + 45
            w = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 14)
        elif c == 's':
            w = (lp(RNG.uniform(-1, 1, n), 6000) * 0.8 + 0.3 * np.sin(2 * np.pi * 190 * t)) * np.exp(-t * 22)
        elif c == 'h':
            w = hp(RNG.uniform(-1, 1, n), 7000) * np.exp(-t * 60) * 0.45
        else:
            continue
        out[i * n:(i + 1) * n] += gain * w
    return out


def echo(x, delay, fb=0.3, mix=0.25):
    d = int(delay * SR)
    y = x.copy()
    for k in range(1, 4):
        y[d * k:] += x[:-d * k] * (fb ** k) * mix / fb
    return y


def parse(s):
    """'C5:2 E5 G5:2 -:2' → [(C5,2),(E5,1),(G5,2),(-,2)]"""
    out = []
    for tok in s.split():
        name, _, steps = tok.partition(':')
        out.append((name, float(steps or 1)))
    return out


def chords_to_arp(chords, steps_per_chord, pattern=(0, 1, 2, 1)):
    out = []
    for ch in chords:
        notes = ch.split('-')
        for i in range(steps_per_chord):
            out.append((notes[pattern[i % len(pattern)] % len(notes)], 1))
    return out


def bassline(roots, steps_per_chord, style='oct'):
    out = []
    for r in roots:
        lo, hi = r + '2', r + '3'
        for i in range(steps_per_chord // 2):
            out.append((lo if i % 2 == 0 or style != 'oct' else hi, 2))
    return out


SONGS = {
    # Aventura alegre en Do mayor, 150 bpm: corre por el barrio a rescatar al peluche.
    'aventura': dict(
        bpm=150,
        lead='E5:2 G5:2 C6:3 B5 A5:2 G5:2 E5:4 F5:2 A5:2 C6:3 B5 A5:2 G5:6 -:2 '
             'E5:2 G5:2 C6:3 D6 E6:2 D6:2 C6:4 A5:2 B5:2 C6:2 D6:2 G5:6 -:2 '
             'A5:2 C6:2 E6:3 D6 C6:2 A5:2 G5:4 F5:2 A5:2 G5:2 F5:2 E5:6 -:2 '
             'D5:2 F5:2 A5:3 G5 F5:2 D5:2 E5:4 G5:2 B5:2 D6:2 B5:2 C6:6 -:2',
        chords=['C4-E4-G4', 'C4-E4-G4', 'F4-A4-C5', 'G4-B4-D5', 'C4-E4-G4', 'E4-G4-B4', 'F4-A4-C5', 'G4-B4-D5',
                'A3-C4-E4', 'C4-E4-G4', 'F4-A4-C5', 'C4-E4-G4', 'D4-F4-A4', 'C4-E4-G4', 'G4-B4-D5', 'C4-E4-G4'],
        roots=['C', 'C', 'F', 'G', 'C', 'E', 'F', 'G', 'A', 'C', 'F', 'C', 'D', 'C', 'G', 'C'],
        drums='k.h.s.h.k.k.s.h.',
    ),
    # Jefe: La menor, 168 bpm, más tensión.
    'jefe': dict(
        bpm=168,
        lead='A5:2 C6:2 E6:2 A5:2 G5:3 F5 E5:4 F5:2 A5:2 D6:2 F5:2 E5:6 -:2 '
             'A5:2 C6:2 E6:2 G6:2 F6:3 E6 D6:4 C6:2 B5:2 C6:2 D6:2 E6:6 -:2 '
             'F6:2 E6:2 D6:2 C6:2 B5:3 C6 D6:4 E6:2 D6:2 C6:2 B5:2 A5:6 -:2 '
             'F5:2 A5:2 C6:2 F6:2 E6:3 D6 C6:4 B5:2 G#5:2 B5:2 E6:2 A5:6 -:2',
        chords=['A3-C4-E4', 'A3-C4-E4', 'D4-F4-A4', 'E4-G#4-B4', 'A3-C4-E4', 'C4-E4-G4', 'D4-F4-A4', 'E4-G#4-B4',
                'F4-A4-C5', 'G4-B4-D5', 'E4-G#4-B4', 'A3-C4-E4', 'F4-A4-C5', 'A3-C4-E4', 'E4-G#4-B4', 'A3-C4-E4'],
        roots=['A', 'A', 'D', 'E', 'A', 'C', 'D', 'E', 'F', 'G', 'E', 'A', 'F', 'A', 'E', 'A'],
        drums='k.hkshk.k.hks.hs',
    ),
    # Navidad: Sol mayor, 132 bpm, con campanitas (pulso fino en octava alta).
    'navidad': dict(
        bpm=132,
        lead='D5:2 G5:2 G5 A5 B5:2 G5:2 E5:2 C5:2 E5:4 D5:2 F#5:2 A5:2 C6:2 B5:6 -:2 '
             'D5:2 G5:2 G5 A5 B5:2 D6:2 E6:2 C6:2 A5:4 F#5:2 A5:2 D6:2 C6:2 B5:6 -:2 '
             'E5:2 G5:2 C6:2 E6:2 D6:3 C6 B5:4 C5:2 E5:2 A5:2 G5:2 F#5:6 -:2 '
             'D5:2 G5:2 B5:2 D6:2 C6:3 A5 F#5:4 A5:2 C6:2 B5:2 A5:2 G5:6 -:2',
        chords=['G3-B3-D4', 'G3-B3-D4', 'C4-E4-G4', 'D4-F#4-A4', 'G3-B3-D4', 'E4-G4-B4', 'C4-E4-G4', 'D4-F#4-A4',
                'C4-E4-G4', 'G3-B3-D4', 'A3-C4-E4', 'D4-F#4-A4', 'G3-B3-D4', 'A3-C4-E4', 'D4-F#4-A4', 'G3-B3-D4'],
        roots=['G', 'G', 'C', 'D', 'G', 'E', 'C', 'D', 'C', 'G', 'A', 'D', 'G', 'A', 'D', 'G'],
        drums='k.h.s.hhk.h.s.h.',
        bells=True,
    ),
    # Lechugazo: cueca de feria en Re mayor, compás de 6/8 (12 pasos por compás), para los juegos de We2Games.
    'lechugazo': dict(
        bpm=172,
        lead='A5:2 F#5:2 A5:2 D6:4 C#6:2 B5:2 A5:2 G5:2 F#5:4 -:2 G5:2 E5:2 G5:2 C#6:4 B5:2 A5:2 G5:2 E5:2 F#5:4 -:2 '
             'A5:2 F#5:2 A5:2 D6:4 E6:2 F#6:2 E6:2 D6:2 B5:4 -:2 A5:2 B5:2 C#6:2 E6:4 C#6:2 D6:6 -:6 '
             'B5:2 B5:2 D6:2 G6:4 F#6:2 E6:2 D6:2 B5:2 A5:4 -:2 A5:2 A5:2 C#6:2 E6:4 G6:2 F#6:2 E6:2 D6:2 A5:4 -:2 '
             'B5:2 D6:2 B5:2 A5:4 F#5:2 G5:2 A5:2 B5:2 A5:4 -:2 C#6:2 B5:2 A5:2 G5:2 F#5:2 E5:2 D5:6 -:6',
        chords=['D4-F#4-A4', 'D4-F#4-A4', 'A3-C#4-E4', 'D4-F#4-A4', 'D4-F#4-A4', 'G4-B4-D5', 'A3-C#4-E4', 'D4-F#4-A4',
                'G4-B4-D5', 'D4-F#4-A4', 'A3-C#4-E4', 'D4-F#4-A4', 'G4-B4-D5', 'D4-F#4-A4', 'A3-C#4-E4', 'D4-F#4-A4'],
        roots=['D', 'D', 'A', 'D', 'D', 'G', 'A', 'D', 'G', 'D', 'A', 'D', 'G', 'D', 'A', 'D'],
        drums='k.h.s.k.s.h.',
    ),
}


def render(spec):
    step = 60 / spec['bpm'] / 4  # semicorchea
    lead = parse(spec['lead'])
    steps = int(sum(s for _, s in lead))
    total = int(steps * step * SR) + SR
    spc = steps // len(spec['chords'])
    mel = voice(lead, step, 'pulse', 0.16, total, duty=0.25, vib=0.25, decay=0.25, sustain=0.55)
    harm = voice(chords_to_arp(spec['chords'], spc), step, 'pulse', 0.07, total, duty=0.5, decay=0.06, sustain=0.3)
    bass = voice(bassline(spec['roots'], spc), step, 'tri', 0.3, total)
    drm = drums(spec['drums'], step, total, 0.32)
    mix = echo(mel, step * 3, 0.35, 0.35) + harm + bass + drm
    if spec.get('bells'):
        up = [(n[:-1] + str(int(n[-1]) + 1) if n not in ('-',) else n, s) for n, s in lead]
        mix += echo(voice(up, step, 'pulse', 0.035, total, duty=0.125, decay=0.07, sustain=0.1), step * 2, 0.4, 0.5)
    mix = lp(mix, 11000)
    mix = mix[: int(steps * step * SR)]
    mix /= np.max(np.abs(mix)) + 1e-9
    return (mix * 0.89).astype(np.float32)


def main(out_dir, names=()):
    out = Path(out_dir)
    out.mkdir(parents=True, exist_ok=True)
    for name, spec in SONGS.items():
        if names and name not in names:
            continue
        x = render(spec)
        loop = np.concatenate([x, x])  # dos vueltas: ~30 s
        stereo = np.stack([loop, np.roll(loop, int(0.012 * SR)) * 0.96], axis=1)
        raw = (stereo * 32767).astype('<i2').tobytes()
        file = out / f'chip-{name}.m4a'
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '2', '-i', 'pipe:0', '-c:a', 'aac', '-b:a', '160k', str(file)], input=raw, check=True)
        print(file, f'{len(loop) / SR:.1f} s')


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else 'apps/miheroepixel/music', sys.argv[2:])

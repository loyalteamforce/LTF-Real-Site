# -*- coding: utf-8 -*-
"""
LTF tema müziği üretici — tamamen özgün, kodla sentezlenir (örnek/sample kullanılmaz).
Çıktı: muzik/tema.mp3 (dikişsiz döngü). Telif: sitenin kendisine aittir, CREDITS.md'de yazılı.

Kullanım:  python3 araclar/muzik-uret.py   (numpy, scipy ve ffmpeg gerekir)

Yapı: Re majör, 70 BPM, 16 ölçü (~55 sn).
  - pad: yavaş açılan yumuşak akorlar (az harmonikli, hafif kayık iki ses)
  - bas: kök notalarda yumuşak sinüs
  - müzik kutusu: çan benzeri kısmi seslerle sade bir melodi
  - parıltı: çok kısık yüksek tınılar
  - yankı: üretilmiş uzun salon yankısı; kuyruğu döngü başına sarılır, dikiş duyulmaz
"""
import os, subprocess, tempfile
import numpy as np
from scipy.signal import fftconvolve, butter, sosfilt
from scipy.io import wavfile

SR = 44100
BPM = 70
VURUS = 60 / BPM
OLCU = 4 * VURUS
OLCU_SAY = 16
UZ = OLCU * OLCU_SAY
N = int(UZ * SR)
rng = np.random.default_rng(20261213)

def hz(m):  # MIDI → Hz
    return 440.0 * 2 ** ((m - 69) / 12)

sol = np.zeros(N + SR * 6)
sag = np.zeros(N + SR * 6)

def ekle(sig, t0, pan=0.0, kaz=1.0):
    i = int(t0 * SR)
    j = min(i + len(sig), len(sol))
    s = sig[: j - i] * kaz
    sol[i:j] += s * np.sqrt(0.5 * (1 - pan))
    sag[i:j] += s * np.sqrt(0.5 * (1 + pan))

def zarf(n, atak, birak):
    e = np.ones(n)
    a = max(1, int(atak * SR)); r = max(1, int(birak * SR))
    e[:a] = np.sin(np.linspace(0, np.pi / 2, a)) ** 2
    e[-r:] *= np.cos(np.linspace(0, np.pi / 2, r)) ** 2
    return e

# ---------- akorlar (her biri 2 ölçü) ----------
# D maj7, Bm9, Gmaj7(9), A sus4→A ; ikinci yarı: Bm7, Gmaj7, D/F#, Asus2
AKOR = [
    (50, [62, 66, 69, 73]),        # D: D4 F#4 A4 C#5
    (47, [62, 66, 69, 73]),        # Bm9: D4 F#4 A4 C#5 (Bm üstü)
    (43, [62, 66, 71, 74]),        # Gmaj7: D4 F#4 B4 D5
    (45, [62, 64, 69, 73]),        # A(sus2): D4 E4 A4 C#5
    (47, [62, 66, 69, 74]),        # Bm7
    (43, [59, 66, 71, 74]),        # Gmaj7
    (42, [62, 66, 69, 74]),        # D/F#
    (45, [61, 64, 69, 76]),        # A: C#4 E4 A4 E5
]

def pad_ses(f, sure):
    n = int(sure * SR); t = np.arange(n) / SR
    s = np.zeros(n)
    for k, a in [(1, 1.0), (2, .32), (3, .12), (4, .05)]:
        for det in (-0.12, 0.12):           # iki hafif kayık ses → yumuşak koro
            ff = f * k * 2 ** (det / 1200 * 10)
            s += a * np.sin(2 * np.pi * ff * t + rng.uniform(0, 6.28))
    titr = 1 + 0.06 * np.sin(2 * np.pi * 0.18 * t + rng.uniform(0, 6.28))   # yavaş nefes
    return s * titr * zarf(n, 1.6, 1.8) / 8

def bas_ses(f, sure):
    n = int(sure * SR); t = np.arange(n) / SR
    s = np.sin(2 * np.pi * f * t) + 0.18 * np.sin(2 * np.pi * 2 * f * t)
    return s * zarf(n, 0.25, 1.2) * np.exp(-t * 0.25)

def can_ses(f, sure=3.2):
    """müzik kutusu / çelesta: çan benzeri kısmi sesler, hızlı vuruş, uzun sönüm"""
    n = int(sure * SR); t = np.arange(n) / SR
    s = (np.sin(2 * np.pi * f * t) * np.exp(-t * 1.6)
         + 0.35 * np.sin(2 * np.pi * f * 2.0 * t) * np.exp(-t * 2.6)
         + 0.12 * np.sin(2 * np.pi * f * 3.01 * t) * np.exp(-t * 4.0)
         + 0.06 * np.sin(2 * np.pi * f * 4.17 * t) * np.exp(-t * 6.0))
    a = int(0.004 * SR); s[:a] *= np.linspace(0, 1, a)
    return s

for i, (kok, notalar) in enumerate(AKOR):
    t0 = i * 2 * OLCU
    sure = 2 * OLCU + 1.8
    for k, m in enumerate(notalar):
        ekle(pad_ses(hz(m), sure), t0, pan=(-0.5 + k / 3), kaz=0.55)
    ekle(bas_ses(hz(kok), 2 * OLCU + 1.0), t0, kaz=0.42)

# ---------- melodi (vuruş, MIDI, süre vuruş) ----------
# Re majör pentatonik etrafında, sade ve nefesli; boşluklar bilerek bırakıldı.
MEL = [
    # ölçü 1-4 (D, Bm)
    (0, 78, 2), (2, 76, 1), (3, 73, 1), (4, 74, 3), (8, 81, 2), (10, 78, 1), (11, 76, 1), (12, 78, 4),
    # ölçü 5-8 (G, A)
    (16, 79, 2), (18, 78, 1), (19, 74, 1), (20, 76, 3), (24, 73, 1.5), (25.5, 74, .5), (26, 76, 2), (28, 69, 4),
    # ölçü 9-12 (Bm, G)
    (32, 74, 2), (34, 76, 1), (35, 78, 1), (36, 81, 3), (40, 83, 2), (42, 81, 1), (43, 78, 1), (44, 79, 4),
    # ölçü 13-16 (D/F#, A) — başa dönüşe hazırlar
    (48, 78, 2), (50, 76, 1), (51, 74, 1), (52, 76, 3), (56, 73, 2), (58, 71, 1), (59, 73, 1), (60, 69, 4),
]
for b, m, d in MEL:
    pan = 0.25 * np.sin(b * 0.7)
    ekle(can_ses(hz(m)), b * VURUS, pan=pan, kaz=0.30)
    # yumuşak oktav gölgesi
    ekle(can_ses(hz(m + 12), 2.0), b * VURUS + 0.012, pan=-pan, kaz=0.045)

# ---------- parıltı: arada bir çok kısık yüksek tını ----------
for b in np.arange(2, OLCU_SAY * 4, 6.5):
    m = rng.choice([86, 88, 90, 93])
    ekle(can_ses(hz(m), 2.4), b * VURUS + rng.uniform(0, .2), pan=rng.uniform(-.8, .8), kaz=0.035)

# ---------- yankı (üretilmiş salon) ----------
def ir(sure=3.4, cur=0.0):
    n = int(sure * SR); t = np.arange(n) / SR
    g = rng.standard_normal(n) * np.exp(-t * 2.1)
    sos = butter(2, 5200, 'low', fs=SR, output='sos')
    g = sosfilt(sos, g)
    g[: int(0.018 * SR)] = 0                  # ön gecikme
    return g / np.sqrt(np.sum(g ** 2))

kuru_l, kuru_r = sol.copy(), sag.copy()
ys_l = fftconvolve(kuru_l, ir())[: len(sol)]
ys_r = fftconvolve(kuru_r, ir())[: len(sag)]
mix_l = kuru_l * 0.62 + ys_l * 0.55
mix_r = kuru_r * 0.62 + ys_r * 0.55

# ---------- dikişsiz döngü: N'den sonrası başa eklenir ----------
def sar(x):
    y = x[:N].copy()
    kuyruk = x[N:]
    y[: len(kuyruk)] += kuyruk
    return y
L, R = sar(mix_l), sar(mix_r)

# hafif alçak geçiren + DC temizliği, sonra seviye
sos = butter(1, 30, 'high', fs=SR, output='sos')
L, R = sosfilt(sos, L), sosfilt(sos, R)
tepe = max(np.max(np.abs(L)), np.max(np.abs(R)))
L, R = L / tepe * 0.7, R / tepe * 0.7          # yaklaşık -3 dBFS tepe; arka plan müziği

kok = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.makedirs(os.path.join(kok, 'muzik'), exist_ok=True)
cikti = os.path.join(kok, 'muzik', 'tema.mp3')
with tempfile.TemporaryDirectory() as d:
    w = os.path.join(d, 't.wav')
    wavfile.write(w, SR, (np.stack([L, R], 1) * 32767).astype(np.int16))
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', w, '-codec:a', 'libmp3lame', '-b:a', '128k',
                    '-metadata', 'title=LTF Tema', '-metadata', 'artist=Loyal Elite Force', cikti], check=True)
print('yazıldı:', cikti, f'{UZ:.1f} sn')

#!/usr/bin/env python3
"""Altın tonlarını tek aileye indirir: CSS bağlamındaki altın renkli hex/rgba değerleri
var(--altin-0/1/2) tokenlarına çevirir. Canvas (fillStyle, addColorStop), three.js ve
SVG öznitelikleri (fill="#..") dokunulmaz, çünkü orada var() çalışmaz.
Kullanım: python3 araclar/altin-birlestir.py [--yaz] dosya...
"""
import re, sys, colorsys

YAZ = '--yaz' in sys.argv
DOSYALAR = [a for a in sys.argv[1:] if not a.startswith('--')]
CSS_OZ = re.compile(r'(?:^|[;{\s"\'`])(?:color|background(?:-color|-image)?|border(?:-[a-z]+)*|box-shadow|text-shadow|outline(?:-color)?|fill|stroke|filter|caret-color|accent-color|text-decoration-color|--[a-z0-9-]+)\s*:')
YASAK = re.compile(r'fillStyle|strokeStyle|addColorStop|shadowColor|new THREE|Color\(|setHex|0x[0-9a-f]{6}|=\s*["\']#|stop-color=|fill=["\']|stroke=["\']')
HEX = re.compile(r'#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b(?![0-9a-fA-F])')
RGBA = re.compile(r'rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+)\s*)?\)')


def altin_mi(r, g, b):
    h, l, s = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
    hu = h * 360
    return 36 <= hu <= 56 and s > .35 and .35 < l < .9, l


def token(l):
    return '--altin-0' if l >= .8 else ('--altin-1' if l >= .58 else '--altin-2')


def satir_cevir(line):
    if YASAK.search(line) or not CSS_OZ.search(line):
        return line, 0
    n = 0

    def hx(m):
        nonlocal n
        h = m.group(1)
        if len(h) == 3:
            h = ''.join(c * 2 for c in h)
        r, g, b = (int(h[i:i + 2], 16) for i in (0, 2, 4))
        ok, l = altin_mi(r, g, b)
        if not ok:
            return m.group(0)
        n += 1
        return 'var(%s)' % token(l)

    def rg(m):
        nonlocal n
        r, g, b = int(m.group(1)), int(m.group(2)), int(m.group(3))
        ok, l = altin_mi(r, g, b)
        if not ok:
            return m.group(0)
        n += 1
        a = m.group(4)
        if a is None or float(a) >= 1:
            return 'var(%s)' % token(l)
        return 'color-mix(in srgb,var(%s) %s%%,transparent)' % (token(l), ('%g' % (float(a) * 100)))

    line = HEX.sub(hx, line)
    line = RGBA.sub(rg, line)
    return line, n


toplam = 0
for f in DOSYALAR:
    src = open(f, encoding='utf8').read()
    out, say = [], 0
    for ln in src.split('\n'):
        y, n = satir_cevir(ln)
        out.append(y); say += n
    toplam += say
    print('%-24s %d' % (f, say))
    if YAZ and say:
        open(f, 'w', encoding='utf8').write('\n'.join(out))
print('TOPLAM', toplam, '(yazıldı)' if YAZ else '(deneme)')

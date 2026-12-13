#!/usr/bin/env python3
"""Beyaz/siyah saydam renkleri ve gri yazı hex'lerini tokenlara çevirir.
Canvas / three / SVG öznitelik satırları atlanır. Kullanım: saydam-birlestir.py [--yaz] dosya..."""
import re, sys
yaz = '--yaz' in sys.argv
dosyalar = [a for a in sys.argv[1:] if not a.startswith('--')]
ATLA = re.compile(r'fillStyle|strokeStyle|addColorStop|shadowColor|ctx\.|\bg\.|THREE|new Color|setHex|stop-color=|fill="|stroke="')
RGBA = re.compile(r'rgba\(\s*(255\s*,\s*255\s*,\s*255|0\s*,\s*0\s*,\s*0)\s*,\s*(0?\.\d+|1|0)\s*\)')
GRI = {'#9ca3af': 'var(--yazi-2)', '#6b7280': 'var(--yazi-3)', '#cfd3da': 'var(--yazi-2)', '#e5e7eb': 'var(--yazi-1)', '#d1d5db': 'var(--yazi-2)'}
toplam = 0
for d in dosyalar:
    s = open(d, encoding='utf-8').read(); out = []; n = 0
    for sat in s.split('\n'):
        if ATLA.search(sat): out.append(sat); continue
        def r(m):
            global n
            a = float(m.group(2)); tok = 'var(--fildisi-1)' if m.group(1).startswith('255') else 'var(--gece-0)'
            n += 1
            return 'color-mix(in srgb,%s %g%%,transparent)' % (tok, round(a * 100, 1))
        n0 = n
        sat = RGBA.sub(r, sat)
        for k, v in GRI.items():
            c = len(re.findall(re.escape(k) + r'(?![0-9a-fA-F])', sat, flags=re.I)); n += c
            sat = re.sub(re.escape(k) + r'(?![0-9a-fA-F])', v, sat, flags=re.I)
        out.append(sat)
    print(f'{d}: {n}'); toplam += n
    if yaz and n: open(d, 'w', encoding='utf-8').write('\n'.join(out))
print('TOPLAM', toplam)

#!/usr/bin/env python3
"""Nötr renkleri (siyah, beyaz, gri) tema tokenlarına çevirir. Yalnızca CSS bağlamı.
Özelliğe göre karar verir: yazı rengi (color) koyuysa --murekkep-1, açıksa --yazi-1/2;
zemin ve çizgi koyuysa --gece-0..3, beyazsa --fildisi-1.
Kullanım: python3 araclar/notr-birlestir.py [--yaz] dosya...
"""
import re, sys, colorsys

YAZ = '--yaz' in sys.argv
DOSYALAR = [a for a in sys.argv[1:] if not a.startswith('--')]
YASAK = re.compile(r'fillStyle|strokeStyle|addColorStop|shadowColor|new THREE|Color\(|setHex|0x[0-9a-f]{6}|=\s*["\']#|stop-color=|fill=["\']|stroke=["\']|\.style\.[a-zA-Z]+\s*=')
OZ = re.compile(r'(?:^|[;{\s"\'`(])((?:color|background(?:-color|-image)?|border(?:-[a-z]+)*|box-shadow|text-shadow|outline(?:-color)?|fill|stroke|caret-color|accent-color|text-decoration-color|--[a-z0-9-]+))\s*:')
HEX = re.compile(r'#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b(?![0-9a-fA-F])')


def karar(prop, r, g, b):
    h, l, s = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
    if s > .14 and .08 < l < .92:
        return None                      # renkli: dokunma
    yazi = prop == 'color' or prop == 'caret-color'
    if yazi:
        if l < .4: return '--murekkep-1'
        if l < .55: return '--murekkep-2'
        if l < .8: return '--yazi-2'
        return '--yazi-1'
    if prop in ('text-shadow', 'box-shadow') and l < .1:
        return '--gece-0'
    if l < .045: return '--gece-0'
    if l < .085: return '--gece-1'
    if l < .15: return '--gece-2'
    if l < .3: return '--gece-3'
    if l < .55: return '--murekkep-2'
    if l < .8: return '--yazi-2'
    if l < .9: return '--fildisi-2'
    return '--fildisi-1'


def satir(line):
    if YASAK.search(line):
        return line, 0
    ozler = [(m.end(), m.group(1)) for m in OZ.finditer(line)]
    if not ozler:
        return line, 0
    n = 0
    out, son = [], 0
    for m in HEX.finditer(line):
        onceki = [p for (e, p) in ozler if e <= m.start()]
        if not onceki:
            continue
        prop = onceki[-1]
        if prop.startswith('border'): prop = 'border'
        hx = m.group(1)
        if len(hx) == 3: hx = ''.join(c * 2 for c in hx)
        r, g, b = (int(hx[i:i + 2], 16) for i in (0, 2, 4))
        t = karar(prop, r, g, b)
        if not t:
            continue
        out.append(line[son:m.start()]); out.append('var(%s)' % t); son = m.end(); n += 1
    out.append(line[son:])
    return ''.join(out), n


toplam = 0
for f in DOSYALAR:
    src = open(f, encoding='utf8').read()
    res, say = [], 0
    for ln in src.split('\n'):
        y, n = satir(ln); res.append(y); say += n
    toplam += say
    if say: print('%-24s %d' % (f, say))
    if YAZ and say:
        open(f, 'w', encoding='utf8').write('\n'.join(res))
print('TOPLAM', toplam, '(yazıldı)' if YAZ else '(deneme)')
